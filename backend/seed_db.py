# backend/seed_db.py
import os
import json
import re
import hashlib
from urllib.parse import quote_plus
from database import engine, SessionLocal
from models import Base, NCERTContent, MCQBank
from sqlalchemy.orm import Session
from sqlalchemy import select, or_
from typing import List, Dict
from ncert_book_codes import get_book_code

# Create tables if they don't exist
def create_tables():
    Base.metadata.create_all(bind=engine)


def _normalize_text(x):
    if x is None:
        return ""
    if isinstance(x, (list, tuple)):
        return " | ".join([str(i).strip() for i in x if i])
    return str(x).strip()


def _get_possible_file_paths():
    # check multiple likely locations (relative to backend folder)
    here = os.path.dirname(__file__)
    candidates = [
        os.path.join(here, "ncert_full_data.json"),
        os.path.join(here, "..", "ncert_full_data.json"),
        os.path.join(here, "..", "sql", "ncert_full_data.json"),
        os.path.join(here, "..", "..", "ncert_full_data.json"),
        os.path.join(os.getcwd(), "ncert_full_data.json"),
    ]
    # unique
    seen = []
    for c in candidates:
        p = os.path.abspath(c)
        if p not in seen:
            seen.append(p)
    return seen


def find_json_file():
    for p in _get_possible_file_paths():
        if os.path.exists(p):
            return p
    return None


def extract_chapters_with_books(subj: dict) -> List[tuple]:
    """
    Returns a list of (chapter_name, book_name) tuples.
    """
    chapters = []
    books = subj.get("books", [])
    
    # Helper to find best matching book for a section
    def find_book_for_section(section_name):
        sec_lower = section_name.lower()
        if not books:
            return section_name # Fallback to section name if no books listed
            
        # Common mappings
        keywords = {
            "history": ["history", "pasts", "india and the contemporary world", "themes in indian history"],
            "geography": ["geography", "earth", "contemporary india", "resources", "environment"],
            "civics": ["civics", "political", "democratic", "constitution"],
            "economics": ["economics", "development"],
            "english": ["english", "beehive", "honeysuckle", "honeycomb", "honeydew", "first flight", "flamingo", "kaleidoscope", "marigold"],
            "hindi": ["hindi", "vasant", "durva", "kshitij", "sparsh", "aroh", "antral", "rimjhim"],
            "math": ["math", "ganit", "magic"],
            "science": ["science", "vigyan"],
            "sanskrit": ["sanskrit", "ruchira", "shemushi"],
            "supplementary": ["pact with the sun", "alien hand", "it so happened", "footprints without feet", "vistas", "raindrops"]
        }
        
        # Try to match section name to keywords
        target_keywords = []
        for k, v in keywords.items():
            if k in sec_lower:
                target_keywords = v
                break
        
        if not target_keywords:
            target_keywords = [sec_lower]

        # Search in books list
        for b in books:
            b_lower = b.lower()
            for kw in target_keywords:
                if kw in b_lower:
                    return b
        
        # If no match, return first book or section name
        return books[0] if books else section_name

    # 1. Handle "sections" explicitly (dict of lists)
    if "sections" in subj and isinstance(subj["sections"], dict):
        for section_name, content in subj["sections"].items():
            book_for_section = find_book_for_section(section_name)
            if isinstance(content, list):
                for it in content:
                    chapters.append((_normalize_text(it), book_for_section))
            elif isinstance(content, str):
                chapters.append((_normalize_text(content), book_for_section))
        return chapters

    # 2. Handle flat lists (topics_en, topics_hi, etc.)
    keys_lists = [
        "topics_en",
        "topics_hi",
        "topics_local",
        "topics",
        "chapters",
        "content",
        "topics_note",
        "sub_categories",
        "topics_en_list",
    ]
    
    default_book = books[0] if books else None
    
    for k in keys_lists:
        v = subj.get(k)
        if isinstance(v, list):
            for it in v:
                if isinstance(it, dict) and "topics" in it:
                    # e.g., sub_categories -> {name, topics}
                    sub_book = find_book_for_section(it.get("name", ""))
                    for ch in it.get("topics", []):
                        chapters.append((_normalize_text(ch), sub_book))
                else:
                    chapters.append((_normalize_text(it), default_book))
        elif isinstance(v, dict):
            # fallback if sections was missed but found here
            for subk, subv in v.items():
                sub_book = find_book_for_section(subk)
                if isinstance(subv, list):
                    for it in subv:
                        chapters.append((_normalize_text(it), sub_book))
                elif isinstance(subv, str):
                    chapters.append((_normalize_text(subv), sub_book))

    # fallback to description-like fields
    if not chapters:
        for k in ["description", "overview", "details", "topic_note"]:
            v = subj.get(k)
            if isinstance(v, list):
                for it in v:
                    chapters.append((_normalize_text(it), default_book))
            elif isinstance(v, str):
                chapters.append((_normalize_text(v), default_book))

    # final dedupe while preserving order
    out = []
    seen = set()
    for ch, bk in chapters:
        chs = ch.strip()
        if chs and chs not in seen:
            out.append((chs, bk))
            seen.add(chs)
    return out


def class_number_from_label(lbl: str):
    # Try to pull a number from "Class 1" etc.
    if not lbl:
        return None
    m = re.search(r"(\d+)", str(lbl))
    return int(m.group(1)) if m else None


SUBJECT_CATEGORIES = {
    "mathematics": "math",
    "maths": "math",
    "science": "science",
    "biology": "science",
    "chemistry": "science",
    "physics": "science",
    "environmental studies (evs)": "science",
    "environmental studies": "science",
    "social science": "social",
    "history": "social",
    "geography": "social",
    "civics": "social",
    "economics": "social",
    "english": "language",
    "hindi": "language",
    "kannada": "language",
    "tamil": "language",
    "telugu": "language",
}

DISTRACTORS: Dict[str, List[str]] = {
    "math": [
        "Creative writing techniques",
        "Historical timelines",
        "Human body systems",
        "World geography facts",
    ],
    "science": [
        "Poetic rhythm and rhyme",
        "Ancient civilization events",
        "Advanced calculus theorems",
        "Business and economics principles",
    ],
    "social": [
        "Chemical reactions and bonding",
        "Grammar rules and sentence construction",
        "Quadratic equations",
        "Plant and animal cell structures",
    ],
    "language": [
        "Newton's laws of motion",
        "Area and perimeter formulas",
        "Plate tectonics",
        "Digestive system organs",
    ],
    "default": [
        "Computer programming concepts",
        "Financial accounting basics",
        "Sports training drills",
        "Painting and sketching techniques",
    ],
}

SUBJECT_PLAYLISTS = {
    "math": "https://www.youtube.com/playlist?list=PLLy_2iUCG87CNV09Y8Q7ngg6NHF0F-n4l",
    "science": "https://www.youtube.com/playlist?list=PLLy_2iUCG87BQrYm0L5N_DPU8c_EAOrCI",
    "social": "https://www.youtube.com/playlist?list=PLJyab0k9pGbSX8e1koXLTJdylI2eqF7qR",
    "language": "https://www.youtube.com/playlist?list=PLsPUh22kYmNDQ3U9nkg8Zk2HEeQ7NTkW8",
}

OUTDATED_PREFIXES = (
    "Which subject contains the chapter",
    "Which of these is the official source",
    "True or False:",
    "The chapter",
    "Where would you begin",
)


def build_video_link(class_no: int, subject: str, chapter: str) -> str:
    """
    Generates a robust YouTube search query link for the chapter.
    This avoids broken playlist links by searching for the specific content.
    """
    # Create a specific search query
    query = f"NCERT Class {class_no} {subject} {chapter} full chapter explanation"
    return f"https://www.youtube.com/results?search_query={quote_plus(query)}"


def build_notes_link(class_no: int, subject: str, chapter: str, book_name: str = None, chapter_index: int = None) -> str:
    """
    Generates a direct PDF link to the NCERT textbook.
    Falls back to a specific Google search if the book code is unknown.
    """
    # Try to get the specific book code
    book_code = get_book_code(class_no, subject, book_name)
    
    if book_code and chapter_index:
        # NCERT PDF format: https://ncert.nic.in/textbook/pdf/{book_code}{chapter_num}.pdf
        # Pad chapter index to 2 digits (e.g., 1 -> 01)
        chap_num = f"{chapter_index:02d}" 
        return f"https://ncert.nic.in/textbook/pdf/{book_code}{chap_num}.pdf"
        
    # Fallback: Targeted Google Search for the PDF
    query = f"filetype:pdf NCERT Class {class_no} {subject} {chapter} textbook"
    return f"https://www.google.com/search?q={quote_plus(query)}"


def _subject_category(subject: str) -> str:
    key = subject.lower()
    return SUBJECT_CATEGORIES.get(key, "default")


def _infer_focus(subject: str, chapter: str) -> str:
    text = f"{subject} {chapter}".lower()
    if any(word in text for word in ["number", "place value", "digit", "fraction", "decimal"]):
        return "number sense and place value"
    if any(word in text for word in ["geometry", "triangle", "angle", "shape", "circle", "line"]):
        return "geometry and spatial reasoning"
    if any(word in text for word in ["algebra", "equation", "expression", "variable"]):
        return "algebraic thinking"
    if any(word in text for word in ["plant", "animal", "ecosystem", "environment", "habitat", "life"]):
        return "life science concepts"
    if any(word in text for word in ["matter", "force", "energy", "motion", "electric", "light"]):
        return "physical science principles"
    if any(word in text for word in ["history", "king", "empire", "freedom", "constitution"]):
        return "Indian history and civics"
    if any(word in text for word in ["earth", "climate", "weather", "river", "map", "globe"]):
        return "geography and earth science"
    if any(word in text for word in ["poem", "story", "grammar", "reading", "comprehension"]):
        return "reading comprehension and language"
    return {
        "math": "problem solving and reasoning",
        "science": "scientific inquiry",
        "social": "civics and world awareness",
        "language": "communication skills",
        "default": "core concepts",
    }[_subject_category(subject)]


def _pick_distractors(category: str, seed_key: str) -> List[str]:
    bucket = DISTRACTORS.get(category, DISTRACTORS["default"])
    digest = hashlib.sha1(seed_key.encode()).hexdigest()
    start = int(digest[:4], 16)
    picks = []
    for idx in range(3):
        picks.append(bucket[(start + idx) % len(bucket)])
    return picks


def _build_mcq_variant(class_no: int, subject: str, chapter: str, variant: int) -> Dict[str, str]:
    category = _subject_category(subject)
    focus = _infer_focus(subject, chapter)
    distractors = _pick_distractors(category, f"{class_no}-{subject}-{chapter}-{variant}")

    # Improved templates without class mentions
    templates = [
        {
            "question": f"What is the main concept covered in '{chapter}'?",
            "correct": focus,
            "distractors": distractors,
        },
        {
            "question": f"What does '{chapter}' primarily teach about?",
            "correct": f"Understanding {focus}",
            "distractors": [
                f"Learning about {distractors[0].lower()}",
                f"Studying {distractors[1].lower()}",
                f"Exploring {distractors[2].lower()}",
            ],
        },
        {
            "question": f"Which topic is most relevant to '{chapter}'?",
            "correct": focus.capitalize(),
            "distractors": distractors,
        },
        {
            "question": f"What skill does '{chapter}' help develop?",
            "correct": f"Developing {focus}",
            "distractors": [
                f"Mastering {distractors[0].lower()}",
                f"Improving {distractors[1].lower()}",
                f"Practicing {distractors[2].lower()}",
            ],
        },
        {
            "question": f"In {subject}, what is the focus of '{chapter}'?",
            "correct": focus,
            "distractors": distractors,
        },
    ]

    template = templates[variant % len(templates)]
    
    # Create list of all options
    all_options = [template["correct"]] + template["distractors"]
    
    # Shuffle options using random with a seed for consistency per variant
    import random
    rng = random.Random(f"{class_no}-{subject}-{chapter}-{variant}")
    rng.shuffle(all_options)
    
    # Find which position the correct answer is in
    correct_index = all_options.index(template["correct"])
    correct_letter = ["A", "B", "C", "D"][correct_index]
    
    # Map to A, B, C, D
    labels = ["A", "B", "C", "D"]
    option_map = dict(zip(labels, all_options))
    
    return {
        "question": template["question"],
        "options": option_map,
        "answer": correct_letter,
    }


def generate_mcqs_for_chapter(class_no: int, subject: str, chapter: str, per_chapter=3):
    mcqs = []
    for idx in range(per_chapter):
        variant = _build_mcq_variant(class_no, subject, chapter, idx)
        mcqs.append({
            "question": variant["question"],
            "option_a": variant["options"]["A"],
            "option_b": variant["options"]["B"],
            "option_c": variant["options"]["C"],
            "option_d": variant["options"]["D"],
            "correct_answer": variant["answer"]
        })
    return mcqs


def enrich_content_links():
    session = SessionLocal()
    updated = 0
    try:
        rows = session.query(NCERTContent).filter(
            or_(
                NCERTContent.video_link.is_(None),
                NCERTContent.video_link == "",
                NCERTContent.notes_link.is_(None),
                NCERTContent.notes_link == "",
            )
        ).all()
        
        # We need to track chapter index per book to generate correct PDF links
        # This is tricky because we are iterating over random rows.
        # Ideally, we should re-seed or do a smarter update.
        # For enrichment, we might have to rely on the fallback or try to infer index.
        # Let's try to infer index by checking other chapters of the same class/subject.
        
        for row in rows:
            if not row.video_link:
                row.video_link = build_video_link(row.class_level, row.subject, row.chapter)
            if not row.notes_link:
                # Estimate index: count how many chapters exist for this subject/class with ID < row.id
                # This assumes insertion order matches chapter order, which is generally true for seeding.
                prev_count = session.query(NCERTContent).filter(
                    NCERTContent.class_level == row.class_level,
                    NCERTContent.subject == row.subject,
                    NCERTContent.id < row.id
                ).count()
                chapter_idx = prev_count + 1
                
                row.notes_link = build_notes_link(row.class_level, row.subject, row.chapter, book_name=None, chapter_index=chapter_idx)
            updated += 1
        session.commit()
        if updated:
            print(f"enrich_content_links: updated {updated} chapters with resource links.")
        return updated
    except Exception as exc:
        session.rollback()
        print("enrich_content_links ERROR:", exc)
        raise
    finally:
        session.close()


def refresh_mcq_templates():
    session = SessionLocal()
    updated = 0
    try:
        rows = session.query(MCQBank).all()
        for row in rows:
            if not row.question:
                continue
            if row.question.startswith(OUTDATED_PREFIXES):
                variant = _build_mcq_variant(row.class_level, row.subject, row.chapter, row.id)
            else:
                continue
            row.question = variant["question"]
            row.option_a = variant["options"]["A"]
            row.option_b = variant["options"]["B"]
            row.option_c = variant["options"]["C"]
            row.option_d = variant["options"]["D"]
            row.correct_answer = variant["answer"]
            updated += 1
        if updated:
            session.commit()
            print(f"refresh_mcq_templates: refreshed {updated} MCQs")
        return updated
    except Exception as exc:
        session.rollback()
        print("refresh_mcq_templates ERROR:", exc)
        raise
    finally:
        session.close()


def seed_database(mcqs_per_chapter=5):
    json_path = find_json_file()
    if not json_path:
        print("seed_db: ncert_full_data.json not found; skipping seeding.")
        return {"status": "skipped", "reason": "json_not_found"}

    print("seed_db: using JSON file:", json_path)
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    create_tables()
    session: Session = SessionLocal()

    try:
        # check if data already present
        cnt_c = session.execute(select(NCERTContent).limit(1)).first()
        cnt_m = session.execute(select(MCQBank).limit(1)).first()
        if cnt_c or cnt_m:
            print("seed_db: ncert_content or mcq_bank already contains data — skipping seeding.")
            return {"status": "skipped", "reason": "tables_not_empty"}

        total_content = 0
        total_mcqs = 0

        syllabus = data.get("syllabus_data", [])
        for class_entry in syllabus:
            class_lbl = class_entry.get("class_level") or class_entry.get("class") or ""
            class_no = class_number_from_label(class_lbl)
            if class_no is None:
                continue

            subjects = class_entry.get("subjects", [])
            for subj in subjects:
                subj_name = subj.get("subject") or subj.get("subject_name") or subj.get("name") or "General"
                subj_name = _normalize_text(subj_name)
                
                # Get book name if available (used as default)
                books = subj.get("books", [])
                
                # Extract chapters with their specific book names
                chapters_with_books = extract_chapters_with_books(subj)
                
                if not chapters_with_books:
                    # create a fallback chapter entry
                    chapters_with_books = [(f"Overview of {subj_name}", books[0] if books else None)]

                # If there are per-subject video/notes links, try to use them
                subj_video = subj.get("video_link") or subj.get("video") or ""
                subj_notes = subj.get("notes_link") or subj.get("notes") or ""

                # prepare bulk lists
                content_objs = []
                mcq_objs = []
                
                # Track chapter index per book to generate correct PDF links
                book_chapter_indices = {}

                for ch, book_name in chapters_with_books:
                    chapter_text = _normalize_text(ch)
                    
                    # Calculate chapter index (1-based) per book
                    if book_name not in book_chapter_indices:
                        book_chapter_indices[book_name] = 0
                    book_chapter_indices[book_name] += 1
                    chapter_index = book_chapter_indices[book_name]
                    
                    # insert NCERTContent
                    content = NCERTContent(
                        class_level=class_no,
                        subject=subj_name,
                        chapter=chapter_text,
                        video_link=subj_video or build_video_link(class_no, subj_name, chapter_text),
                        notes_link=subj_notes or build_notes_link(class_no, subj_name, chapter_text, book_name, chapter_index)
                    )
                    content_objs.append(content)
                    total_content += 1

                    # generate template MCQs
                    mcqs = generate_mcqs_for_chapter(class_no, subj_name, chapter_text, per_chapter=mcqs_per_chapter)
                    for mq in mcqs:
                        mcq = MCQBank(
                            class_level=class_no,
                            subject=subj_name,
                            chapter=chapter_text,
                            question=mq["question"],
                            option_a=mq["option_a"],
                            option_b=mq["option_b"],
                            option_c=mq["option_c"],
                            option_d=mq["option_d"],
                            correct_answer=mq["correct_answer"]
                        )
                        mcq_objs.append(mcq)
                        total_mcqs += 1

                # bulk save per subject for memory efficiency
                if content_objs:
                    session.bulk_save_objects(content_objs)
                if mcq_objs:
                    session.bulk_save_objects(mcq_objs)
                session.commit()

        print(f"seed_db: inserted content rows: {total_content}, mcq rows: {total_mcqs}")
        return {"status": "ok", "inserted_content": total_content, "inserted_mcqs": total_mcqs}
    except Exception as e:
        session.rollback()
        print("seed_db ERROR:", e)
        raise
    finally:
        session.close()
