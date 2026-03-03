from pathlib import Path

from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from db import build_database_uri, db, get_allowed_origins
from routes.content import content_bp

load_dotenv(Path(__file__).resolve().parent / ".env")
load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def create_app() -> Flask:
    base_dir = Path(__file__).resolve().parent
    root_dir = base_dir.parent
    app = Flask(__name__, static_folder=str(root_dir / "static"), static_url_path="/static")

    app.config["SQLALCHEMY_DATABASE_URI"] = build_database_uri(str(base_dir))
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    db.init_app(app)

    CORS(
        app,
        resources={r"/*": {"origins": get_allowed_origins()}},
    )

    app.register_blueprint(content_bp)

    with app.app_context():
        db.create_all()

    @app.get("/health")
    def health() -> tuple:
        return jsonify({"status": "ok", "service": "vidya-kunj-api"}), 200

    @app.get("/openapi.json")
    def openapi_spec():
        spec = {
            "openapi": "3.0.3",
            "info": {
                "title": "Vidya Kunj API",
                "version": "1.0.0",
                "description": "Backend API documentation for Vidya Kunj",
            },
            "servers": [{"url": "http://127.0.0.1:5000"}],
            "paths": {
                "/health": {
                    "get": {
                        "summary": "Health check",
                        "responses": {
                            "200": {"description": "Service is healthy"}
                        },
                    }
                },
                "/": {
                    "get": {
                        "summary": "Home page content",
                        "responses": {"200": {"description": "OK"}},
                    }
                },
                "/about": {"get": {"summary": "About page content", "responses": {"200": {"description": "OK"}}}},
                "/courses": {"get": {"summary": "Courses page content", "responses": {"200": {"description": "OK"}}}},
                "/teachers": {"get": {"summary": "Teachers list", "responses": {"200": {"description": "OK"}}}},
                "/teachers/home": {"get": {"summary": "Home teachers list", "responses": {"200": {"description": "OK"}}}},
                "/feedback": {
                    "get": {"summary": "List feedback entries", "responses": {"200": {"description": "OK"}}},
                    "post": {"summary": "Create feedback entry", "responses": {"201": {"description": "Created"}}},
                },
                "/feedback/public": {"get": {"summary": "Public feedback list", "responses": {"200": {"description": "OK"}}}},
                "/results": {"get": {"summary": "Results page content", "responses": {"200": {"description": "OK"}}}},
                "/facilities": {"get": {"summary": "Facilities page content", "responses": {"200": {"description": "OK"}}}},
                "/gallery": {"get": {"summary": "Gallery page content", "responses": {"200": {"description": "OK"}}}},
                "/gallery/folder": {"get": {"summary": "Gallery images from folder", "responses": {"200": {"description": "OK"}}}},
                "/faq": {"get": {"summary": "FAQ page content", "responses": {"200": {"description": "OK"}}}},
                "/contact": {"get": {"summary": "Contact page content", "responses": {"200": {"description": "OK"}}}},
            },
        }
        return jsonify(spec)

    @app.get("/apidocs/")
    def api_docs():
        return """
<!doctype html>
<html>
  <head>
    <meta charset=\"utf-8\" />
    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />
    <title>Vidya Kunj API Docs</title>
    <script src=\"https://cdn.jsdelivr.net/npm/redoc@next/bundles/redoc.standalone.js\"></script>
    <style>
      body { margin: 0; }
    </style>
  </head>
  <body>
    <redoc spec-url=\"/openapi.json\"></redoc>
  </body>
</html>
""", 200, {"Content-Type": "text/html; charset=utf-8"}

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"error": "Resource not found"}), 404

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True)
