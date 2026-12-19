from functools import wraps
import re
from typing import Any, Callable
from flask import g, jsonify, request, session
from extensions import db
from models import User

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
SAFE_DATA_IMAGE_REGEX = re.compile(
    r"^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$",
    re.IGNORECASE,
)
MAX_AVATAR_URL_LENGTH = 1_500_000


def normalize_email(email: str) -> str:
    return email.strip().lower()


def is_valid_email(email: str) -> bool:
    if not isinstance(email, str):
        return False
    cleaned = email.strip()
    return 3 <= len(cleaned) <= 255 and bool(EMAIL_REGEX.match(cleaned))


def validate_password_strength(password: Any) -> str | None:
    if not isinstance(password, str):
        return "Password must be a string."
    if len(password) < 8:
        return "Password must be at least 8 characters long."
    if len(password) > 128:
        return "Password must not exceed 128 characters."

    classes_passed = sum(
        [
            bool(re.search(r"[a-z]", password)),
            bool(re.search(r"[A-Z]", password)),
            bool(re.search(r"\d", password)),
            bool(re.search(r"[^A-Za-z0-9]", password)),
        ]
    )
    if classes_passed < 2:
        return "Password must include at least two character types (letters, numbers, or symbols)."
    return None


def validate_avatar_url(value: Any) -> tuple[bool, str | None, str | None]:
    if value is None:
        return True, None, None
    if not isinstance(value, str):
        return False, None, "Avatar URL must be a string or null."
    cleaned = value.strip()
    if not cleaned:
        return True, None, None
    if len(cleaned) > MAX_AVATAR_URL_LENGTH:
        return False, None, "Avatar image payload exceeds the maximum allowed size."
    if cleaned.startswith(("https://", "http://")):
        return True, cleaned, None
    if SAFE_DATA_IMAGE_REGEX.match(cleaned):
        return True, cleaned, None
    return (
        False,
        None,
        "Avatar URL must be an http(s) URL or a valid PNG/JPEG/WEBP/GIF base64 image.",
    )


def get_json_object() -> tuple[dict[str, Any] | None, tuple[Any, int] | None]:
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return None, (jsonify({"error": "Request body must be a valid JSON object."}), 400)
    return payload, None


def get_current_user() -> User | None:
    user_id = session.get("user_id")
    if not user_id or not isinstance(user_id, str):
        return None
    user = db.session.get(User, user_id)
    if user is None:
        session.clear()
        return None
    return user


def login_required(view_fn: Callable[..., Any]) -> Callable[..., Any]:
    @wraps(view_fn)
    def wrapped(*args: Any, **kwargs: Any) -> Any:
        user = get_current_user()
        if user is None:
            return jsonify({"error": "Authentication required. Please sign in."}), 401
        g.current_user = user
        return view_fn(user, *args, **kwargs)

    return wrapped
