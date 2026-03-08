from flask import Blueprint, jsonify, request, abort
from database import get_session
from models import MCQBank
from sqlalchemy import or_
import math
import logging
from services.quiz_service import QuizService

logger = logging.getLogger(__name__)
bp = Blueprint("mcq", __name__)

def paginate(q, page, per_page):
    """Paginate query results"""
    total = q.order_by(None).count()
    pages = math.ceil(total / per_page) if per_page else 1
    items = q.offset((page - 1) * per_page).limit(per_page).all()
    return total, pages, items

@bp.route("/mcqs", methods=["GET"])
def list_mcqs():
    """Get MCQs with filtering and pagination"""
    class_no = request.args.get("class", type=int)
    subject = request.args.get("subject")
    chapter = request.args.get("chapter")
    search = request.args.get("search")

    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)

    session = get_session()
    try:
        q = session.query(MCQBank)

        if class_no:
            q = q.filter(MCQBank.class_level == class_no)
        if subject:
            q = q.filter(MCQBank.subject == subject)
        if chapter:
            q = q.filter(MCQBank.chapter == chapter)
        if search:
            s = f"%{search}%"
            q = q.filter(
                or_(
                    MCQBank.question.ilike(s),
                    MCQBank.option_a.ilike(s),
                    MCQBank.option_b.ilike(s),
                    MCQBank.option_c.ilike(s),
                    MCQBank.option_d.ilike(s),
                )
            )

        total, pages, results = paginate(q, page, per_page)

        return jsonify({
            "success": True,
            "total": total,
            "pages": pages,
            "page": page,
            "mcqs": [
                {
                    "id": m.id,
                    "class": m.class_level,
                    "subject": m.subject,
                    "chapter": m.chapter,
                    "question": m.question,
                    "options": {
                        "A": m.option_a,
                        "B": m.option_b,
                        "C": m.option_c,
                        "D": m.option_d,
                    },
                }
                for m in results
            ],
        }), 200

    except Exception as e:
        logger.error(f"Error fetching MCQs: {e}")
        return jsonify({"error": "Failed to fetch MCQs"}), 500
    finally:
        session.close()

@bp.route("/mcq/<int:mcq_id>/answer", methods=["GET"])
def get_answer(mcq_id):
    """Get correct answer for an MCQ (after user answers)"""
    session = get_session()
    try:
        mcq = session.query(MCQBank).get(mcq_id)
        if not mcq:
            return jsonify({"error": "MCQ not found"}), 404
        return jsonify({
            "success": True,
            "id": mcq.id,
            "correct_answer": mcq.correct_answer
        }), 200
    except Exception as e:
        logger.error(f"Error fetching answer: {e}")
        return jsonify({"error": "Server error"}), 500
    finally:
        session.close()

@bp.route("/mcq/check", methods=["POST"])
def check_mcq():
    """Check if user's answer is correct"""
    try:
        data = request.get_json() or {}
        mcq_id = data.get("mcq_id")
        selected = data.get("selected")

        if not mcq_id or not selected:
            return jsonify({"error": "mcq_id and selected required"}), 400

        session = get_session()
        try:
            mcq = session.query(MCQBank).get(mcq_id)
            if not mcq:
                return jsonify({"error": "MCQ not found"}), 404

            correct = mcq.correct_answer.upper() == selected.upper()

            return jsonify({
                "success": True,
                "correct": correct,
                "correct_answer": mcq.correct_answer
            }), 200

        finally:
            session.close()
    except Exception as e:
        logger.error(f"Error checking MCQ: {e}")
        return jsonify({"error": "Server error"}), 500

@bp.route("/mcq/generate", methods=["POST"])
def generate_mcqs():
    """Generate MCQs for a chapter using AI or templates"""
    try:
        data = request.get_json() or {}
        class_level = data.get("class")
        subject = data.get("subject")
        chapter = data.get("chapter")
        count = data.get("count", 5)

        if not all([class_level, subject, chapter]):
            return jsonify({"error": "class, subject, and chapter are required"}), 400

        # Initialize service
        service = QuizService()
        
        # Generate questions
        questions = service.generate_questions(class_level, subject, chapter, count)
        
        # Save to DB
        success = service.save_questions_to_db(questions, class_level, subject, chapter)
        
        if success:
            return jsonify({
                "success": True,
                "message": f"Generated and saved {len(questions)} questions",
                "questions": questions
            }), 201
        else:
            return jsonify({"error": "Failed to save questions"}), 500

    except Exception as e:
        logger.error(f"Error generating MCQs: {e}")
        return jsonify({"error": str(e)}), 500