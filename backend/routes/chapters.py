from flask import Blueprint, jsonify, request
from database import get_session
from models import NCERTContent
import logging

logger = logging.getLogger(__name__)
bp = Blueprint("chapters", __name__)

@bp.route("/chapters", methods=["GET"])
def get_chapters():
    """Get chapters for a specific class and subject"""
    class_no = request.args.get("class", type=int)
    subject = request.args.get("subject")

    if not class_no or not subject:
        return jsonify({"error": "class and subject parameters required"}), 400

    session = get_session()
    try:
        rows = session.query(
            NCERTContent.id,
            NCERTContent.chapter,
            NCERTContent.video_link,
            NCERTContent.notes_link,
        ).filter(
            NCERTContent.class_level == class_no,
            NCERTContent.subject == subject,
        ).all()

        chapters = [
            {
                "id": r[0],
                "chapter": r[1],
                "video_link": r[2],
                "notes_link": r[3],
            }
            for r in rows
        ]

        return jsonify({
            "success": True,
            "class": class_no,
            "subject": subject,
            "chapters": chapters
        }), 200
    except Exception as e:
        logger.error(f"Error fetching chapters: {e}")
        return jsonify({"error": "Failed to fetch chapters"}), 500
    finally:
        session.close()