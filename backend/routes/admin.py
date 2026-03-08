from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
import os
from database import get_session
from models import AdminUpload
import logging

logger = logging.getLogger(__name__)
bp = Blueprint("admin", __name__)

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "..", "uploads")
ALLOWED_EXTENSIONS = {"pdf", "mp4", "mkv", "webm"}

# ✅ Ensure upload folder exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


def allowed_file(filename):
    """Check if file extension is allowed"""
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@bp.route("/upload", methods=["POST"])
def upload():
    """Upload file with metadata"""
    try:
        title = request.form.get("title", "Untitled").strip()
        grade = request.form.get("grade", type=int)
        res_type = request.form.get("type", "pdf").lower()

        # ✅ Validate type
        if res_type not in ALLOWED_EXTENSIONS:
            return jsonify({"error": f"Invalid type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"}), 400

        # ✅ Check if file exists
        if "file" not in request.files:
            return jsonify({"error": "No file provided"}), 400

        file = request.files["file"]
        if not file or file.filename == "":
            return jsonify({"error": "No file selected"}), 400

        # ✅ Validate file extension
        if not allowed_file(file.filename):
            return jsonify({"error": "Invalid file type"}), 400

        session = get_session()
        try:
            # ✅ Secure filename
            filename = secure_filename(file.filename)
            # Add timestamp to avoid collisions
            import time
            filename = f"{int(time.time())}_{filename}"
            
            save_path = os.path.join(UPLOAD_FOLDER, filename)
            file.save(save_path)
            file_url = f"/uploads/{filename}"

            # ✅ Store metadata in database
            upload = AdminUpload(
                title=title,
                grade=grade,
                type=res_type,
                file_url=file_url,
                uploaded_by=None  # Can set from JWT token if needed
            )
            session.add(upload)
            session.commit()

            logger.info(f"✅ File uploaded: {filename}")
            return jsonify({
                "success": True,
                "message": "File uploaded successfully",
                "upload": {
                    "id": upload.id,
                    "title": upload.title,
                    "file_url": upload.file_url,
                    "type": upload.type,
                    "grade": upload.grade
                }
            }), 201

        except Exception as e:
            session.rollback()
            logger.error(f"Upload error: {e}")
            return jsonify({"error": "Upload failed"}), 500
        finally:
            session.close()

    except Exception as e:
        logger.error(f"Unexpected error in upload: {e}")
        return jsonify({"error": "Server error"}), 500


@bp.route("/uploads/<int:upload_id>", methods=["GET"])
def get_upload(upload_id):
    """Get upload details"""
    session = get_session()
    try:
        upload = session.query(AdminUpload).get(upload_id)
        if not upload:
            return jsonify({"error": "Upload not found"}), 404

        return jsonify({
            "upload": {
                "id": upload.id,
                "title": upload.title,
                "file_url": upload.file_url,
                "type": upload.type,
                "grade": upload.grade,
                "created_at": upload.created_at.isoformat()
            }
        }), 200
    finally:
        session.close()