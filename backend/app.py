import os
from flask import Flask, jsonify
from sqlalchemy import event, text
from config import Config
from extensions import cors, db
import models  # noqa: F401 — ensure all SQLAlchemy models are registered with metadata
from routes import register_blueprints


def _configure_sqlite_foreign_keys(app: Flask) -> None:
    uri = app.config.get("SQLALCHEMY_DATABASE_URI", "")
    if not uri.startswith("sqlite"):
        return

    with app.app_context():
        @event.listens_for(db.engine, "connect")
        def set_sqlite_pragma(dbapi_connection, _connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()


def create_app(config_class: type[Config] = Config) -> Flask:
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(config_class)

    os.makedirs(app.instance_path, exist_ok=True)

    db.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    _configure_sqlite_foreign_keys(app)
    register_blueprints(app)

    @app.get("/api/v1/health")
    def health_check():
        db.session.execute(text("SELECT 1"))
        return jsonify({"status": "ok", "database": "sqlite"}), 200

    @app.errorhandler(400)
    def handle_bad_request(_error):
        return jsonify({"error": "Bad request."}), 400

    @app.errorhandler(404)
    def handle_not_found(_error):
        return jsonify({"error": "Requested API endpoint was not found."}), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(_error):
        return jsonify({"error": "HTTP method not allowed for this endpoint."}), 405

    @app.errorhandler(413)
    def handle_payload_too_large(_error):
        return jsonify({"error": "Request payload exceeds the maximum allowed size."}), 413

    @app.errorhandler(500)
    def handle_internal_error(_error):
        db.session.rollback()
        return jsonify({"error": "Internal server error."}), 500

    @app.cli.command("init-db")
    def init_db_command():
        """Create all SQLite database tables."""
        db.create_all()
        print("Initialized SQLite database tables.")

    return app


app = create_app()


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    port = int(os.environ.get("PORT", 5000))
    app.run(host="127.0.0.1", port=port, debug=app.config["DEBUG"])
