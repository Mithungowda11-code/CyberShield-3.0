import json
from typing import Any
from flask import Blueprint, jsonify
from extensions import db
from models import Scan, User, generate_scan_id
from services import get_json_object, login_required

scans_bp = Blueprint("scans", __name__, url_prefix="/api/v1/scans")

VALID_SCAN_CATEGORIES = {"Phishing", "Digital Arrest", "Malicious App"}
VALID_RISK_LEVELS = {"Low Risk", "Suspicious", "High Risk"}
VALID_SEVERITIES = {"low", "medium", "high"}
FORBIDDEN_SENSITIVE_KEYS = {
    "password",
    "password_hash",
    "current_password",
    "new_password",
    "session",
    "cookie",
    "secret",
    "secret_key",
}


def _first_present(payload: dict[str, Any], *keys: str) -> Any:
    for key in keys:
        if key in payload and payload[key] is not None:
            return payload[key]
    return None


def _validate_indicators(raw_indicators: Any) -> tuple[list[dict[str, str]] | None, str | None]:
    if not isinstance(raw_indicators, list):
        return None, "indicators (findings) must be a JSON array."

    cleaned: list[dict[str, str]] = []
    for idx, item in enumerate(raw_indicators):
        if not isinstance(item, dict):
            return None, f"Indicator at index {idx} must be an object."

        label = item.get("label")
        detail = item.get("detail")
        severity = item.get("severity", "medium")
        ind_id = item.get("id") or f"ind-{idx + 1}"

        if not isinstance(label, str) or not label.strip():
            return None, f"Indicator at index {idx} must include a non-empty label."
        if not isinstance(detail, str) or not detail.strip():
            return None, f"Indicator at index {idx} must include a non-empty detail."
        if not isinstance(severity, str) or severity not in VALID_SEVERITIES:
            return None, f"Indicator at index {idx} has invalid severity."
        if not isinstance(ind_id, str) or not ind_id.strip():
            ind_id = f"ind-{idx + 1}"

        cleaned.append(
            {
                "id": ind_id.strip()[:64],
                "label": label.strip()[:200],
                "severity": severity,
                "detail": detail.strip()[:1000],
            }
        )

    return cleaned, None


def _validate_recommendations(raw_recs: Any) -> tuple[list[str] | None, str | None]:
    if not isinstance(raw_recs, list):
        return None, "recommendations must be a JSON array of strings."

    cleaned: list[str] = []
    for idx, item in enumerate(raw_recs):
        if not isinstance(item, str) or not item.strip():
            return None, f"Recommendation at index {idx} must be a non-empty string."
        cleaned.append(item.strip()[:500])

    return cleaned, None


@scans_bp.post("")
@login_required
def create_scan(current_user: User):
    payload, err = get_json_object()
    if err:
        return err

    if any(k.lower() in FORBIDDEN_SENSITIVE_KEYS for k in payload.keys()):
        return (
            jsonify(
                {"error": "Sensitive authentication fields are not permitted in scan records."}
            ),
            400,
        )

    category = _first_present(payload, "category", "scan_type", "scanType")
    if not isinstance(category, str) or category not in VALID_SCAN_CATEGORIES:
        return (
            jsonify(
                {
                    "error": (
                        "category must be one of: Phishing, Digital Arrest, Malicious App."
                    )
                }
            ),
            400,
        )

    raw_target = _first_present(payload, "target", "input")
    if not isinstance(raw_target, str) or not raw_target.strip():
        return jsonify({"error": "target (scan input) must be a non-empty string."}), 400
    target = raw_target.strip()
    if len(target) > 500:
        target = target[:497] + "..."

    raw_source = _first_present(payload, "channelOrSource", "channel_or_source")
    if not isinstance(raw_source, str) or not raw_source.strip():
        return jsonify({"error": "channelOrSource must be a non-empty string."}), 400
    channel_or_source = raw_source.strip()[:120]

    risk_level = _first_present(payload, "riskLevel", "risk_level")
    if not isinstance(risk_level, str) or risk_level not in VALID_RISK_LEVELS:
        return (
            jsonify(
                {"error": "riskLevel must be one of: Low Risk, Suspicious, High Risk."}
            ),
            400,
        )

    risk_score = _first_present(payload, "riskScore", "risk_score")
    if isinstance(risk_score, bool) or not isinstance(risk_score, int) or not (0 <= risk_score <= 100):
        return jsonify({"error": "riskScore must be an integer between 0 and 100."}), 400

    raw_summary = payload.get("summary")
    if not isinstance(raw_summary, str) or not raw_summary.strip():
        return jsonify({"error": "summary must be a non-empty string."}), 400
    summary = raw_summary.strip()[:2000]

    raw_indicators = _first_present(payload, "indicators", "findings")
    indicators, ind_err = _validate_indicators(raw_indicators)
    if ind_err or indicators is None:
        return jsonify({"error": ind_err}), 400

    raw_recommendations = payload.get("recommendations")
    recommendations, rec_err = _validate_recommendations(raw_recommendations)
    if rec_err or recommendations is None:
        return jsonify({"error": rec_err}), 400

    is_sample_demo = _first_present(
        payload, "isSampleDemonstration", "is_sample_demonstration"
    )
    if is_sample_demo is None:
        is_sample_demo = True
    elif not isinstance(is_sample_demo, bool):
        return jsonify({"error": "isSampleDemonstration must be a boolean."}), 400

    analysis_engine = _first_present(payload, "analysisEngine", "analysis_engine")
    if analysis_engine is None:
        analysis_engine = "Client Demonstration Engine"
    elif not isinstance(analysis_engine, str) or not analysis_engine.strip():
        return jsonify({"error": "analysisEngine must be a non-empty string."}), 400
    else:
        analysis_engine = analysis_engine.strip()[:64]

    scan = Scan(
        id=generate_scan_id(),
        user_id=current_user.id,
        category=category,
        target=target,
        channel_or_source=channel_or_source,
        risk_level=risk_level,
        risk_score=risk_score,
        summary=summary,
        indicators_json=json.dumps(indicators),
        recommendations_json=json.dumps(recommendations),
        is_sample_demonstration=is_sample_demo,
        analysis_engine=analysis_engine,
    )

    db.session.add(scan)
    db.session.commit()

    return jsonify({"scan": scan.to_dict()}), 201


@scans_bp.get("")
@login_required
def list_scans(current_user: User):
    scans = (
        Scan.query.filter_by(user_id=current_user.id)
        .order_by(Scan.created_at.desc())
        .all()
    )
    return jsonify({"scans": [scan.to_dict() for scan in scans]}), 200


@scans_bp.get("/<string:scan_id>")
@login_required
def get_scan(current_user: User, scan_id: str):
    scan = db.session.get(Scan, scan_id)
    if scan is None:
        return jsonify({"error": "Scan record not found."}), 404
    if scan.user_id != current_user.id:
        return jsonify({"error": "You do not have permission to access this scan."}), 403
    return jsonify({"scan": scan.to_dict()}), 200


@scans_bp.delete("/<string:scan_id>")
@login_required
def delete_scan(current_user: User, scan_id: str):
    scan = db.session.get(Scan, scan_id)
    if scan is None:
        return jsonify({"error": "Scan record not found."}), 404
    if scan.user_id != current_user.id:
        return jsonify({"error": "You do not have permission to delete this scan."}), 403

    db.session.delete(scan)
    db.session.commit()
    return jsonify({"message": "Scan deleted successfully.", "id": scan_id}), 200
