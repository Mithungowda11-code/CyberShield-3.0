from datetime import datetime, timezone
import json
import uuid
from werkzeug.security import check_password_hash, generate_password_hash
from extensions import db


DEFAULT_NOTIFICATIONS = {
    "phishingAlerts": True,
    "digitalArrestBulletins": True,
    "weeklyDigest": True,
    "quizReminders": False,
}

VALID_AVATAR_PRESETS = {
    "shield-cyan",
    "orbit-blue",
    "node-violet",
    "matrix-emerald",
}


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def iso_utc(dt: datetime | None) -> str:
    if dt is None:
        return utcnow().isoformat().replace("+00:00", "Z")
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def generate_user_id() -> str:
    return f"USR-{uuid.uuid4().hex[:8].upper()}"


def generate_scan_id() -> str:
    return f"SCN-2026-{uuid.uuid4().hex[:8].upper()}"


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.String(36), primary_key=True, default=generate_user_id)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role_label = db.Column(db.String(120), nullable=False, default="Security Awareness Member")
    avatar_preset = db.Column(db.String(32), nullable=False, default="shield-cyan")
    avatar_url = db.Column(db.Text, nullable=True)
    two_factor_enabled = db.Column(db.Boolean, nullable=False, default=False)
    notifications_json = db.Column(
        db.Text,
        nullable=False,
        default=lambda: json.dumps(DEFAULT_NOTIFICATIONS),
    )
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow)

    scans = db.relationship(
        "Scan",
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    quiz_attempts = db.relationship(
        "QuizAttempt",
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    awareness_progress = db.relationship(
        "AwarenessModuleProgress",
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    password_resets = db.relationship(
        "PasswordResetToken",
        back_populates="user",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    def set_password(self, raw_password: str) -> None:
        self.password_hash = generate_password_hash(raw_password)

    def check_password(self, raw_password: str) -> bool:
        return check_password_hash(self.password_hash, raw_password)

    def get_notifications(self) -> dict[str, bool]:
        try:
            parsed = json.loads(self.notifications_json)
            if isinstance(parsed, dict):
                return {
                    "phishingAlerts": bool(parsed.get("phishingAlerts", True)),
                    "digitalArrestBulletins": bool(parsed.get("digitalArrestBulletins", True)),
                    "weeklyDigest": bool(parsed.get("weeklyDigest", True)),
                    "quizReminders": bool(parsed.get("quizReminders", False)),
                }
        except (TypeError, ValueError):
            pass
        return dict(DEFAULT_NOTIFICATIONS)

    def set_notifications(self, payload: dict) -> None:
        current = self.get_notifications()
        for key in DEFAULT_NOTIFICATIONS:
            if key in payload and isinstance(payload[key], bool):
                current[key] = payload[key]
        self.notifications_json = json.dumps(current)

    def to_dict(self) -> dict:
        data = {
            "id": self.id,
            "fullName": self.full_name,
            "email": self.email,
            "avatarPreset": self.avatar_preset,
            "createdAt": iso_utc(self.created_at),
            "roleLabel": self.role_label,
            "twoFactorEnabled": bool(self.two_factor_enabled),
            "notifications": self.get_notifications(),
        }
        if self.avatar_url:
            data["avatarUrl"] = self.avatar_url
        return data


class Scan(db.Model):
    __tablename__ = "scans"

    id = db.Column(db.String(40), primary_key=True, default=generate_scan_id)
    user_id = db.Column(
        db.String(36),
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    category = db.Column(db.String(40), nullable=False)
    target = db.Column(db.String(500), nullable=False)
    channel_or_source = db.Column(db.String(120), nullable=False)
    risk_level = db.Column(db.String(32), nullable=False)
    risk_score = db.Column(db.Integer, nullable=False)
    summary = db.Column(db.Text, nullable=False)
    indicators_json = db.Column(db.Text, nullable=False)
    recommendations_json = db.Column(db.Text, nullable=False)
    is_sample_demonstration = db.Column(db.Boolean, nullable=False, default=True)
    analysis_engine = db.Column(db.String(64), nullable=False, default="Flask API Backend")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow, index=True)

    user = db.relationship("User", back_populates="scans")

    def to_dict(self) -> dict:
        try:
            indicators = json.loads(self.indicators_json)
        except (TypeError, ValueError):
            indicators = []
        try:
            recommendations = json.loads(self.recommendations_json)
        except (TypeError, ValueError):
            recommendations = []

        return {
            "id": self.id,
            "category": self.category,
            "target": self.target,
            "channelOrSource": self.channel_or_source,
            "riskLevel": self.risk_level,
            "riskScore": self.risk_score,
            "summary": self.summary,
            "indicators": indicators,
            "recommendations": recommendations,
            "createdAt": iso_utc(self.created_at),
            "isSampleDemonstration": bool(self.is_sample_demonstration),
            "analysisEngine": self.analysis_engine,
        }


class QuizAttempt(db.Model):
    __tablename__ = "quiz_attempts"

    id = db.Column(db.String(40), primary_key=True)
    user_id = db.Column(
        db.String(36),
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    score = db.Column(db.Integer, nullable=False)
    total = db.Column(db.Integer, nullable=False)
    category_filter = db.Column(db.String(64), nullable=False)
    completed_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)

    user = db.relationship("User", back_populates="quiz_attempts")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "completedAt": iso_utc(self.completed_at),
            "score": self.score,
            "total": self.total,
            "categoryFilter": self.category_filter,
        }


class AwarenessModuleProgress(db.Model):
    __tablename__ = "awareness_module_progress"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(
        db.String(36),
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    module_id = db.Column(db.String(64), nullable=False)
    completed_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)

    user = db.relationship("User", back_populates="awareness_progress")

    __table_args__ = (
        db.UniqueConstraint("user_id", "module_id", name="uq_user_awareness_module"),
    )


class PasswordResetToken(db.Model):
    __tablename__ = "password_reset_tokens"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(
        db.String(36),
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    token_hash = db.Column(db.String(128), nullable=False, unique=True)
    expires_at = db.Column(db.DateTime(timezone=True), nullable=False)
    used_at = db.Column(db.DateTime(timezone=True), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)

    user = db.relationship("User", back_populates="password_resets")
