from flask import Blueprint, jsonify, request
from database import get_session
from models import NCERTContent, AdminUpload
import logging

logger = logging.getLogger(__name__)
bp = Blueprint("resources", __name__)

@bp.route("/resources", methods=["GET"])
def get_resources():
    """Get all resources (NCERT content + admin uploads) for a class/subject"""
    class_no = request.args.get("class", type=int)
    subject = request.args.get("subject")

    if not class_no or not subject:
        return jsonify({"error": "class and subject parameters required"}), 400

    session = get_session()
    try:
        resources = []

        # Get NCERT content (videos, notes)
        rows = session.query(
            NCERTContent.chapter,
            NCERTContent.video_link,
            NCERTContent.notes_link,
        ).filter(
            NCERTContent.class_level == class_no,
            NCERTContent.subject == subject,
        ).all()

        for r in rows:
            resources.append({
                "type": "chapter",
                "chapter": r[0],
                "video_link": r[1],
                "notes_link": r[2],
            })

        # Get admin uploads for this grade
        uploads = session.query(AdminUpload).filter(AdminUpload.grade == class_no).all()

        for u in uploads:
            resources.append({
                "type": u.type,
                "id": u.id,
                "title": u.title,
                "file_url": u.file_url,
                "uploaded_at": u.created_at.isoformat()
            })

        return jsonify({
            "success": True,
            "class": class_no,
            "subject": subject,
            "resources": resources
        }), 200

    except Exception as e:
        logger.error(f"Error fetching resources: {e}")
        return jsonify({"error": "Failed to fetch resources"}), 500
    finally:
        session.close()