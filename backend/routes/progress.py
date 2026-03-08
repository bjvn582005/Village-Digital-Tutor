from flask import Blueprint, jsonify, request, current_app
from database import get_session
from models import UserActivity, User, NCERTContent
from sqlalchemy import func, case
import jwt
import logging
import json

logger = logging.getLogger(__name__)
bp = Blueprint("progress", __name__)


def _get_user_id():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header or not auth_header.startswith("Bearer "):
        return None
    token = auth_header.split(" ")[1]
    try:
        payload = jwt.decode(
            token,
            current_app.config.get("SECRET_KEY", "dev-key"),
            algorithms=["HS256"],
        )
        return payload.get("user_id")
    except jwt.InvalidTokenError as exc:
        logger.warning("Invalid JWT token: %s", exc)
        return None


@bp.route("/event", methods=["POST"])
def record_event():
    """Store a single activity event for the authenticated user."""
    user_id = _get_user_id()
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.get_json() or {}
    event_type = data.get("event_type")
    if not event_type:
        return jsonify({"error": "event_type is required"}), 400

    duration = data.get("duration_seconds") or 0
    try:
        duration = int(duration)
    except (TypeError, ValueError):
        duration = 0

    details = data.get("details")
    if isinstance(details, (dict, list)):
        details = json.dumps(details)

    session = get_session()
    try:
        activity = UserActivity(
            user_id=user_id,
            event_type=event_type,
            class_level=data.get("class_level"),
            subject=data.get("subject"),
            chapter=data.get("chapter"),
            quiz_id=data.get("quiz_id"),
            duration_seconds=max(duration, 0),
            correct=data.get("correct"),
            details=details,
            archived=False,
        )
        session.add(activity)
        session.commit()
        return jsonify({"success": True}), 201
    except Exception as exc:
        session.rollback()
        logger.error("Failed to store activity: %s", exc)
        return jsonify({"error": "Failed to record activity"}), 500
    finally:
        session.close()


@bp.route("/summary", methods=["GET"])
def activity_summary():
    """Return aggregate stats for the authenticated user."""
    user_id = _get_user_id()
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    session = get_session()
    try:
        base_query = session.query(UserActivity).filter(UserActivity.user_id == user_id)

        total_seconds = (
            session.query(func.coalesce(func.sum(UserActivity.duration_seconds), 0))
            .filter(UserActivity.user_id == user_id)
            .scalar()
        )

        chapter_count = (
            session.query(
                func.count(func.distinct(UserActivity.chapter))
            )
            .filter(
                UserActivity.user_id == user_id,
                UserActivity.chapter.isnot(None),
                UserActivity.chapter != "",
            )
            .scalar()
        )

        quiz_attempts = (
            session.query(func.count())
            .filter(
                UserActivity.user_id == user_id,
                UserActivity.event_type == "quiz_attempt",
            )
            .scalar()
        )

        quiz_correct = (
            session.query(
                func.coalesce(
                    func.sum(
                        case((UserActivity.correct.is_(True), 1), else_=0)
                    ),
                    0,
                )
            )
            .filter(
                UserActivity.user_id == user_id,
                UserActivity.event_type == "quiz_attempt",
            )
            .scalar()
        )

        last_activity = (
            session.query(func.max(UserActivity.created_at))
            .filter(UserActivity.user_id == user_id)
            .scalar()
        )

        # Calculate subject-wise progress
        user = session.query(User).get(user_id)
        user_grade = user.grade if user else None
        
        # If user has no grade set, try to infer from last activity
        if user_grade is None:
            last_event = session.query(UserActivity.class_level).filter(
                UserActivity.user_id == user_id,
                UserActivity.class_level.isnot(None)
            ).order_by(UserActivity.created_at.desc()).first()
            if last_event:
                user_grade = last_event[0]

        # Get all distinct subjects the user has interacted with
        distinct_subjects = session.query(func.distinct(UserActivity.subject)).filter(
            UserActivity.user_id == user_id,
            UserActivity.subject.isnot(None),
            UserActivity.subject != ""
        ).all()
        
        subject_progress = []
        for (subj_name,) in distinct_subjects:
            # Get total chapters for this subject and grade
            query_all = session.query(NCERTContent.chapter).filter(
                NCERTContent.subject == subj_name
            )
            if user_grade:
                query_all = query_all.filter(NCERTContent.class_level == user_grade)
            
            all_chapters = [c[0] for c in query_all.all()]
            total_chapters = len(all_chapters)
            
            # Identify unviewed chapters (Recommendations)
            viewed_chapters_set = set(
                row[0] for row in session.query(func.distinct(UserActivity.chapter)).filter(
                    UserActivity.user_id == user_id,
                    UserActivity.subject == subj_name,
                    UserActivity.chapter.isnot(None)
                ).all()
            )
            
            recommended = [ch for ch in all_chapters if ch not in viewed_chapters_set]
            
            # Calculate quiz score for this subject
            quiz_stats = session.query(
                func.count(UserActivity.id),
                func.sum(case((UserActivity.correct.is_(True), 1), else_=0))
            ).filter(
                UserActivity.user_id == user_id,
                UserActivity.subject == subj_name,
                UserActivity.event_type == "quiz_attempt"
            ).first()
            
            total_attempts, correct_attempts = quiz_stats
            quiz_score = None
            incorrect_count = 0
            if total_attempts and total_attempts > 0:
                quiz_score = round((correct_attempts / total_attempts) * 100)
                incorrect_count = total_attempts - (correct_attempts or 0)
            
            percentage = 0
            if total_chapters > 0:
                percentage = min(round((len(viewed_chapters_set) / total_chapters) * 100), 100)
            
            subject_progress.append({
                "subject": subj_name,
                "viewed": len(viewed_chapters_set),
                "total": total_chapters,
                "percentage": percentage,
                "quiz_score": quiz_score,
                "incorrect_count": incorrect_count,
                "grade": user_grade,
                "recommended_chapters": recommended[:3]  # Top 3 unviewed
            })

        recent_events = (
            base_query.filter(UserActivity.archived.is_(False))
            .order_by(UserActivity.created_at.desc())
            .limit(10)
            .all()
        )

        return jsonify(
            {
                "success": True,
                "total_seconds": total_seconds or 0,
                "total_hours": round((total_seconds or 0) / 3600, 2),
                "chapters_viewed": chapter_count or 0,
                "quiz_attempts": quiz_attempts or 0,
                "quiz_correct": quiz_correct or 0,
                "last_activity": last_activity.isoformat() if last_activity else None,
                "subject_progress": subject_progress,
                "recent_events": [
                    {
                        "id": evt.id,
                        "event_type": evt.event_type,
                        "class_level": evt.class_level,
                        "subject": evt.subject,
                        "chapter": evt.chapter,
                        "quiz_id": evt.quiz_id,
                        "duration_seconds": evt.duration_seconds,
                        "correct": evt.correct,
                        "created_at": evt.created_at.isoformat() if evt.created_at else None,
                    }
                    for evt in recent_events
                ],
            }
        ), 200
    except Exception as exc:
        logger.error("Failed to build activity summary: %s", exc)
        return jsonify({"error": "Failed to fetch summary"}), 500
    finally:
        session.close()


@bp.route("/history", methods=["DELETE"])
def clear_history():
    """Archive recent events without affecting summary totals."""
    user_id = _get_user_id()
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    session = get_session()
    try:
        updated = (
            session.query(UserActivity)
            .filter(UserActivity.user_id == user_id, UserActivity.archived.is_(False))
            .update({"archived": True})
        )
        session.commit()
        return jsonify({"success": True, "cleared": updated}), 200
    except Exception as exc:
        session.rollback()
        logger.error("Failed to clear history: %s", exc)
        return jsonify({"error": "Failed to clear history"}), 500
    finally:
        session.close()

