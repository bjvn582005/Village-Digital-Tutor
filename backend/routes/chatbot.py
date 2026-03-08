# backend/routes/chatbot.py
from flask import Blueprint, request, jsonify, current_app
from services.chatbot_service import ChatbotService
import jwt
import logging

logger = logging.getLogger(__name__)

chatbot_bp = Blueprint('chatbot', __name__)
chatbot_service = ChatbotService()


def _get_user_id():
    """Extract user ID from JWT token."""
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


@chatbot_bp.route('/ask', methods=['POST'])
def ask_chatbot():
    """
    Handle chatbot questions from students.
    
    Request body:
    {
        "message": "What is photosynthesis?",
        "context": {
            "class": 10,
            "subject": "Science",
            "chapter": "Life Processes"
        },
        "history": [
            {"role": "user", "content": "previous question"},
            {"role": "assistant", "content": "previous answer"}
        ]
    }
    """
    user_id = _get_user_id()
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401
    
    try:
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({"error": "Message is required"}), 400
        
        message = data.get('message', '').strip()
        if not message:
            return jsonify({"error": "Message cannot be empty"}), 400
        
        context = data.get('context')
        history = data.get('history', [])
        
        # Get response from chatbot service
        result = chatbot_service.get_response(
            message=message,
            context=context,
            conversation_history=history
        )
        
        if result['success']:
            return jsonify({
                "success": True,
                "response": result['response'],
                "context": result.get('context')
            }), 200
        else:
            return jsonify({
                "success": False,
                "response": result['response'],
                "error": result.get('error')
            }), 500
            
    except Exception as e:
        logger.error(f"Chatbot endpoint error: {e}")
        return jsonify({
            "success": False,
            "error": "An error occurred processing your request"
        }), 500


@chatbot_bp.route('/suggestions', methods=['GET'])
def get_suggestions():
    """
    Get quick question suggestions based on context.
    
    Query params:
    - class: Class level
    - subject: Subject name
    - chapter: Chapter name (optional)
    """
    user_id = _get_user_id()
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401
    
    try:
        context = {
            "class": request.args.get('class'),
            "subject": request.args.get('subject'),
            "chapter": request.args.get('chapter')
        }
        
        # Remove None values
        context = {k: v for k, v in context.items() if v is not None}
        
        suggestions = chatbot_service.get_quick_suggestions(context if context else None)
        
        return jsonify({
            "success": True,
            "suggestions": suggestions
        }), 200
        
    except Exception as e:
        logger.error(f"Suggestions endpoint error: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to get suggestions"
        }), 500
