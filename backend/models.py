from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()

# ==========================================
# User Model - WITH PASSWORD HASHING
# ==========================================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=False, unique=True, index=True)
    password_hash = Column(String(255), nullable=False)  # ✅ Changed from 'password' to 'password_hash'
    grade = Column(Integer, nullable=True)
    role = Column(String(20), default='student')
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    progress = relationship("UserProgress", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<User {self.email}>"


# ==========================================
# NCERT Content: Videos & Notes
# ==========================================
class NCERTContent(Base):
    __tablename__ = "ncert_content"

    id = Column(Integer, primary_key=True, autoincrement=True)
    class_level = Column("class", Integer, nullable=False, index=True)
    subject = Column(String(100), nullable=False, index=True)
    chapter = Column(Text, nullable=False)
    video_link = Column(Text, nullable=True)
    notes_link = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<NCERTContent Class {self.class_level} - {self.subject}>"


# ==========================================
# MCQ Bank: Questions Database
# ==========================================
class MCQBank(Base):
    __tablename__ = "mcq_bank"

    id = Column(Integer, primary_key=True, autoincrement=True)
    class_level = Column("class", Integer, nullable=False, index=True)
    subject = Column(String(100), nullable=False, index=True)
    chapter = Column(Text, nullable=False)
    question = Column(Text, nullable=False)
    option_a = Column(Text, nullable=False)
    option_b = Column(Text, nullable=False)
    option_c = Column(Text, nullable=False)
    option_d = Column(Text, nullable=False)
    correct_answer = Column(String(1), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<MCQBank Q{self.id}>"


# ==========================================
# Admin File Upload Tracking
# ==========================================
class AdminUpload(Base):
    __tablename__ = "admin_uploads"

    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    grade = Column(Integer, nullable=True)
    type = Column(String(20), nullable=False)  # 'pdf', 'mp4', 'mkv', 'webm'
    file_url = Column(Text, nullable=False)
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<AdminUpload {self.title}>"


# ==========================================
# User Progress Tracking (NEW)
# ==========================================
class UserProgress(Base):
    __tablename__ = "user_progress"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    chapter_id = Column(Integer, nullable=False)
    subject = Column(String(100), nullable=False)
    class_level = Column("class", Integer, nullable=False)
    completion_percentage = Column(Integer, default=0)
    last_accessed = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="progress")

    def __repr__(self):
        return f"<UserProgress User{self.user_id} - {self.completion_percentage}%>"


# ==========================================
# User Activity Tracking
# ==========================================
class UserActivity(Base):
    __tablename__ = "user_activity"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    event_type = Column(String(50), nullable=False)
    class_level = Column("class", Integer, nullable=True)
    subject = Column(String(100), nullable=True)
    chapter = Column(Text, nullable=True)
    quiz_id = Column(Integer, nullable=True)
    duration_seconds = Column(Integer, default=0)
    correct = Column(Boolean, nullable=True)
    details = Column(Text, nullable=True)
    archived = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<UserActivity {self.event_type} user={self.user_id}>"