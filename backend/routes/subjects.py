from flask import Blueprint, jsonify, request
from database import get_session
from models import NCERTContent
from sqlalchemy import func
import logging

logger = logging.getLogger(__name__)
bp = Blueprint("subjects", __name__)

@bp.route("/subjects", methods=["GET"])
def get_subjects():
    """Get subjects for a specific class"""
    class_no = request.args.get("class", type=int)
    
    if not class_no:
        return jsonify({"error": "class parameter required"}), 400

    session = get_session()
    try:
        rows = session.query(func.distinct(NCERTContent.subject))\
            .filter(NCERTContent.class_level == class_no)\
            .order_by(NCERTContent.subject).all()
        subjects = [r[0] for r in rows]
        
        return jsonify({
            "success": True,
            "class": class_no,
            "subjects": subjects
        }), 200
    except Exception as e:
        logger.error(f"Error fetching subjects: {e}")
        return jsonify({"error": "Failed to fetch subjects"}), 500
    finally:
        session.close()