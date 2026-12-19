from flask import Flask
from routes.account import account_bp
from routes.auth import auth_bp
from routes.scans import scans_bp

__all__ = ["auth_bp", "account_bp", "scans_bp", "register_blueprints"]


def register_blueprints(app: Flask) -> None:
    app.register_blueprint(auth_bp)
    app.register_blueprint(account_bp)
    app.register_blueprint(scans_bp)
