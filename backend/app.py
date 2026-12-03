"""Local Flask API for the PATHFINDER career guidance demo."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

from flask import Flask, jsonify, request

from career_engine import get_roadmap, match_sample_jobs, recommend_careers, review_resume_text


app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 1024 * 1024
DEFAULT_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173"


def load_local_environment():
    """Read a simple backend/.env file without requiring another package."""
    env_file = Path(__file__).with_name(".env")
    if not env_file.is_file():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        entry = line.strip()
        if not entry or entry.startswith("#") or "=" not in entry:
            continue
        key, value = entry.split("=", 1)
        key = key.strip()
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
            value = value[1:-1]
        if key:
            os.environ.setdefault(key, value)


load_local_environment()
ALLOWED_ORIGINS = {
    origin.strip()
    for origin in os.getenv("FRONTEND_ORIGINS", DEFAULT_ORIGINS).split(",")
    if origin.strip()
}


@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        return "", 204
    return None


@app.after_request
def add_local_cors_headers(response):
    origin = request.headers.get("Origin")
    if origin in ALLOWED_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


def read_payload() -> dict[str, Any]:
    payload = request.get_json(silent=True)
    if payload is None:
        return {}
    if not isinstance(payload, dict):
        raise ValueError("Send a JSON object.")
    return payload


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "pathfinder-demo-api", "mode": "rule_based_demo"})


@app.post("/api/career-recommendations")
def career_recommendations():
    try:
        result = recommend_careers(read_payload())
        return jsonify(result)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@app.post("/api/roadmap")
def roadmap():
    try:
        payload = read_payload()
        return jsonify(get_roadmap(payload.get("role") or payload.get("target")))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@app.post("/api/job-match")
def job_match():
    try:
        return jsonify(match_sample_jobs(read_payload()))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@app.post("/api/resume-feedback")
def resume_feedback():
    try:
        payload = read_payload()
        return jsonify(review_resume_text(payload.get("text", ""), payload.get("role", "")))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@app.errorhandler(413)
def request_too_large(_error):
    return jsonify({"error": "The request is too large. Keep pasted resume text under 20,000 characters."}), 413


if __name__ == "__main__":
    app.run(host=os.getenv("HOST", "127.0.0.1"), port=int(os.getenv("PORT", "5000")), debug=False)
