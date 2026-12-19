from flask import Blueprint, jsonify, session
from sqlalchemy.exc import IntegrityError
from extensions import db
from models import User
from services import (
    get_json_object,
    is_valid_email,
    login_required,
    normalize_email,
    validate_password_strength,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api/v1/auth")


@auth_bp.post("/register")
def register():
    payload, err = get_json_object()
    if err:
        return err

    raw_name = payload.get("full_name")
    raw_email = payload.get("email")
    raw_password = payload.get("password")
    accepted_terms = payload.get("accepted_terms")

    if not isinstance(raw_name, str) or len(raw_name.strip()) < 2:
        return jsonify({"error": "Full name must be at least 2 characters."}), 400
    full_name = raw_name.strip()
    if len(full_name) > 120:
        return jsonify({"error": "Full name must not exceed 120 characters."}), 400

    if not isinstance(raw_email, str) or not is_valid_email(raw_email):
        return jsonify({"error": "Please enter a valid email address."}), 400
    email = normalize_email(raw_email)

    password_error = validate_password_strength(raw_password)
    if password_error:
        return jsonify({"error": password_error}), 400

    if accepted_terms is not True:
        return jsonify({"error": "You must accept the terms of service to create an account."}), 400

    if User.query.filter_by(email=email).first() is not None:
        return jsonify({"error": "An account with this email address already exists."}), 409

    user = User(
        full_name=full_name,
        email=email,
        avatar_preset="orbit-blue",
    )
    user.set_password(raw_password)

    try:
        db.session.add(user)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "An account with this email address already exists."}), 409

    session.clear()
    session["user_id"] = user.id
    session.permanent = False

    return jsonify({"user": user.to_dict()}), 201


@auth_bp.post("/login")
def login():
    payload, err = get_json_object()
    if err:
        return err

    raw_email = payload.get("email")
    raw_password = payload.get("password")
    remember_me = bool(payload.get("remember_me", False))

    if not isinstance(raw_email, str) or not is_valid_email(raw_email):
        return jsonify({"error": "Please enter a valid email address."}), 400
    if not isinstance(raw_password, str) or not raw_password:
        return jsonify({"error": "Password is required."}), 400

    email = normalize_email(raw_email)
    user = User.query.filter_by(email=email).first()

    if user is None or not user.check_password(raw_password):
        return jsonify({"error": "Invalid email or password."}), 401

    session.clear()
    session["user_id"] = user.id
    session.permanent = remember_me

    return jsonify({"user": user.to_dict()}), 200


@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"message": "Signed out successfully."}), 200


@auth_bp.get("/me")
@login_required
def current_user_info(current_user: User):
    return jsonify({"user": current_user.to_dict()}), 200


@auth_bp.post("/forgot-password")
def forgot_password():
    payload, err = get_json_object()
    if err:
        return err

    raw_email = payload.get("email")
    if not isinstance(raw_email, str) or not is_valid_email(raw_email):
        return jsonify({"error": "Please enter a valid email address."}), 400

    return (
        jsonify(
            {
                "error": (
                    "Password reset email delivery is not configured on this development "
                    "server yet."
                )
            }
        ),
        501,
    )
