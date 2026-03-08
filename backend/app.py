from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from database import engine, get_session, close_db_session
from models import Base
from routes import auth, classes, subjects, chapters, resources, mcq, admin, progress, chatbot
from seed_db import seed_database, enrich_content_links, refresh_mcq_templates
from schema_utils import ensure_schema
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_app(run_seed=True):
    app = Flask(__name__)
    app.config.from_object(Config)

    # ✅ CORS Configuration (restricted)
    CORS(
        app,
        resources={r"/api/*": {
            "origins": Config.CORS_ORIGINS,
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }}
    )

    # ✅ Create database tables if they don't exist
    try:
        Base.metadata.create_all(bind=engine)
        ensure_schema()
        logger.info("✅ Database tables created/verified")
    except Exception as e:
        logger.error(f"❌ Error creating tables: {e}")

    # ✅ Register blueprints with proper prefix
    app.register_blueprint(auth.bp, url_prefix='/api/auth')
    app.register_blueprint(classes.bp, url_prefix='/api')
    app.register_blueprint(subjects.bp, url_prefix='/api')
    app.register_blueprint(chapters.bp, url_prefix='/api')
    app.register_blueprint(resources.bp, url_prefix='/api')
    app.register_blueprint(mcq.bp, url_prefix='/api')
    app.register_blueprint(admin.bp, url_prefix='/api/admin')
    app.register_blueprint(progress.bp, url_prefix='/api/activity')
    app.register_blueprint(chatbot.chatbot_bp, url_prefix='/api/chatbot')

    # ✅ Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health():
        return jsonify({'status': 'ok', 'message': 'Backend is running'})

    # ✅ Error handlers
    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({'error': 'Bad request'}), 400

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Endpoint not found'}), 404

    @app.errorhandler(500)
    def internal_error(error):
        logger.error(f"Internal error: {error}")
        return jsonify({'error': 'Internal server error'}), 500

    # ✅ Database cleanup on app shutdown
    @app.teardown_appcontext
    def shutdown_session(exception=None):
        close_db_session()

    # ✅ Optional: Seed database on startup
    if run_seed:
        try:
            result = seed_database(mcqs_per_chapter=3)
            logger.info(f"Database seeding result: {result}")
        except Exception as e:
            logger.warning(f"Database seeding skipped: {e}")

    try:
        enriched = enrich_content_links()
        refreshed = refresh_mcq_templates()
        if enriched:
            logger.info(f"Enriched {enriched} chapter resources")
        if refreshed:
            logger.info(f"Refreshed {refreshed} MCQs with contextual prompts")
    except Exception as e:
        logger.warning(f"Resource enrichment skipped: {e}")

    logger.info("✅ Flask app created successfully")
    return app


if __name__ == '__main__':
    app = create_app(run_seed=True)
    logger.info(f"🚀 Starting server on http://0.0.0.0:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)