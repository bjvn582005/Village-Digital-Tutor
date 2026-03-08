from flask import Blueprint, jsonify
from database import get_session
from models import NCERTContent
from sqlalchemy import func
import logging

logger = logging.getLogger(__name__)
bp = Blueprint("classes", __name__)

@bp.route("/classes", methods=["GET"])
def list_classes():
    """Get all available class levels"""
    session = get_session()
    try:
        rows = session.query(func.distinct(NCERTContent.class_level))\
            .order_by(NCERTContent.class_level).all()
        classes = [r[0] for r in rows]
        return jsonify({
            "success": True,
            "classes": classes
        }), 200
    except Exception as e:
        logger.error(f"Error fetching classes: {e}")
        return jsonify({"error": "Failed to fetch classes"}), 500
    finally:
        session.close()