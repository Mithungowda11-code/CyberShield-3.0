from flask import Blueprint, jsonify, session
from sqlalchemy.exc import IntegrityError
from extensions import db
from models import DEFAULT_NOTIFICATIONS, VALID_AVATAR_PRESETS, User
from services import (
    get_json_object,
    is_valid_email,
    login_required,
    normalize_email,
    validate_avatar_url,
    validate_password_strength,
)

account_bp = Blueprint("account", __name__, url_prefix="/api/v1/account")


@account_bp.get("/profile")
@login_required
def get_profile(current_user: User):
    return jsonify({"user": current_user.to_dict()}), 200


@account_bp.patch("/profile")
@login_required
def update_profile(current_user: User):
    payload, err = get_json_object()
    if err:
        return err

    updatable_keys = {
        "full_name",
        "email",
        "role_label",
        "avatar_preset",
        "avatar_url",
        "two_factor_enabled",
        "notifications",
    }
    if not any(key in payload for key in updatable_keys):
        return jsonify({"error": "No valid profile fields provided to update."}), 400

    if "full_name" in payload:
        raw_name = payload["full_name"]
        if not isinstance(raw_name, str) or len(raw_name.strip()) < 2:
            return jsonify({"error": "Full name must be at least 2 characters."}), 400
        cleaned_name = raw_name.strip()
        if len(cleaned_name) > 120:
            return jsonify({"error": "Full name must not exceed 120 characters."}), 400
        current_user.full_name = cleaned_name

    if "email" in payload:
        raw_email = payload["email"]
        if not isinstance(raw_email, str) or not is_valid_email(raw_email):
            return jsonify({"error": "Please enter a valid email address."}), 400
        next_email = normalize_email(raw_email)
        if next_email != current_user.email:
            existing = User.query.filter_by(email=next_email).first()
            if existing is not None and existing.id != current_user.id:
                return jsonify({"error": "An account with this email address already exists."}), 409
            current_user.email = next_email

    if "role_label" in payload:
        raw_role = payload["role_label"]
        if not isinstance(raw_role, str):
            return jsonify({"error": "Role label must be a string."}), 400
        cleaned_role = raw_role.strip()
        if not cleaned_role:
            cleaned_role = "Security Awareness Member"
        if len(cleaned_role) > 120:
            return jsonify({"error": "Role label must not exceed 120 characters."}), 400
        current_user.role_label = cleaned_role

    if "avatar_preset" in payload:
        preset = payload["avatar_preset"]
        if not isinstance(preset, str) or preset not in VALID_AVATAR_PRESETS:
            return jsonify({"error": "Invalid avatar preset selection."}), 400
        current_user.avatar_preset = preset

    if "avatar_url" in payload:
        valid_avatar, normalized_avatar, avatar_err = validate_avatar_url(payload["avatar_url"])
        if not valid_avatar:
            return jsonify({"error": avatar_err}), 400
        current_user.avatar_url = normalized_avatar

    if "two_factor_enabled" in payload:
        two_factor = payload["two_factor_enabled"]
        if not isinstance(two_factor, bool):
            return jsonify({"error": "two_factor_enabled must be a boolean."}), 400
        current_user.two_factor_enabled = two_factor

    if "notifications" in payload:
        notif_payload = payload["notifications"]
        if not isinstance(notif_payload, dict):
            return jsonify({"error": "notifications must be a JSON object."}), 400
        for key in DEFAULT_NOTIFICATIONS:
            if key in notif_payload and not isinstance(notif_payload[key], bool):
                return jsonify({"error": f"Notification preference '{key}' must be a boolean."}), 400
        current_user.set_notifications(notif_payload)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "An account with this email address already exists."}), 409

    return jsonify({"user": current_user.to_dict()}), 200


@account_bp.post("/change-password")
@login_required
def change_password(current_user: User):
    payload, err = get_json_object()
    if err:
        return err

    current_password = payload.get("current_password")
    new_password = payload.get("new_password")

    if not isinstance(current_password, str) or not current_password:
        return jsonify({"error": "Current password is required."}), 400

    if not current_user.check_password(current_password):
        return jsonify({"error": "Current password is incorrect."}), 401

    password_error = validate_password_strength(new_password)
    if password_error:
        return jsonify({"error": password_error}), 400

    if new_password == current_password:
        return jsonify({"error": "New password must be different from your current password."}), 400

    current_user.set_password(new_password)
    db.session.commit()

    return jsonify({"message": "Password updated successfully."}), 200


@account_bp.delete("")
@login_required
def delete_account(current_user: User):
    db.session.delete(current_user)
    db.session.commit()
    session.clear()
    return jsonify({"message": "Account permanently deleted."}), 200
