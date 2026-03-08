from flask import Blueprint, request, jsonify, current_app
from werkzeug.security import generate_password_hash, check_password_hash
from database import get_session
from models import User
import jwt
import datetime
import logging

logger = logging.getLogger(__name__)
bp = Blueprint("auth", __name__)

# ==========================================
# REGISTER ENDPOINT
# ==========================================
@bp.route("/register", methods=["POST"])
def register():
    """Register new user with password hashing"""
    try:
        data = request.get_json() or {}
        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")
        grade = data.get("grade")

        # ✅ Validation
        if not name or not email or not password:
            return jsonify({"error": "name, email, and password are required"}), 400

        if len(password) < 6:
            return jsonify({"error": "password must be at least 6 characters"}), 400

        if "@" not in email:
            return jsonify({"error": "invalid email format"}), 400

        session = get_session()
        try:
            # Check if email already exists
            if session.query(User).filter(User.email == email).first():
                return jsonify({"error": "email already registered"}), 409

            # ✅ Hash password before storing
            user = User(
                name=name,
                email=email,
                password_hash=generate_password_hash(password),  # ✅ SECURE
                grade=grade,
                role='student'
            )
            session.add(user)
            session.commit()

            # ✅ Generate JWT token
            token = jwt.encode(
                {
                    "user_id": user.id,
                    "email": user.email,
                    "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24),
                },
                current_app.config.get("SECRET_KEY", "dev-key"),
                algorithm="HS256",
            )

            logger.info(f"✅ User registered: {email}")
            return jsonify({
                "message": "Registration successful",
                "user": {
                    "id": user.id,
                    "name": user.name,
                    "email": user.email,
                    "grade": user.grade
                },
                "token": token,
            }), 201

        except Exception as e:
            session.rollback()
            logger.error(f"Registration error: {e}")
            return jsonify({"error": "Registration failed"}), 500
        finally:
            session.close()

    except Exception as e:
        logger.error(f"Unexpected error in register: {e}")
        return jsonify({"error": "Server error"}), 500


# ==========================================
# LOGIN ENDPOINT
# ==========================================
@bp.route("/login", methods=["POST"])
def login():
    """Login user with email and password"""
    try:
        data = request.get_json() or {}
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({"error": "email and password required"}), 400

        session = get_session()
        try:
            user = session.query(User).filter(User.email == email).first()

            # ✅ Check password hash
            if not user or not check_password_hash(user.password_hash, password):
                logger.warning(f"Failed login attempt for {email}")
                return jsonify({"error": "Invalid email or password"}), 401

            if not user.is_active:
                return jsonify({"error": "Account is inactive"}), 403

            # ✅ Generate JWT token
            token = jwt.encode(
                {
                    "user_id": user.id,
                    "email": user.email,
                    "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24),
                },
                current_app.config.get("SECRET_KEY", "dev-key"),
                algorithm="HS256",
            )

            logger.info(f"✅ User logged in: {email}")
            return jsonify({
                "message": "Login successful",
                "user": {
                    "id": user.id,
                    "name": user.name,
                    "email": user.email,
                    "grade": user.grade,
                    "role": user.role
                },
                "token": token,
            }), 200

        finally:
            session.close()

    except Exception as e:
        logger.error(f"Login error: {e}")
        return jsonify({"error": "Server error"}), 500


# ==========================================
# GET CURRENT USER ENDPOINT (requires token)
# ==========================================
@bp.route("/me", methods=["GET"])
def get_current_user():
    """Get current user info from JWT token"""
    try:
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Unauthorized"}), 401

        token = auth_header.split(" ")[1]
        
        try:
            payload = jwt.decode(
                token,
                current_app.config.get("SECRET_KEY", "dev-key"),
                algorithms=["HS256"]
            )
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401

        session = get_session()
        try:
            user = session.query(User).get(payload["user_id"])
            if not user:
                return jsonify({"error": "User not found"}), 404

            return jsonify({
                "user": {
                    "id": user.id,
                    "name": user.name,
                    "email": user.email,
                    "grade": user.grade,
                    "role": user.role
                }
            }), 200

        finally:
            session.close()

    except Exception as e:
        logger.error(f"Get user error: {e}")
        return jsonify({"error": "Server error"}), 500