# backend/services/quiz_service.py
import os
import json
import logging
import random
from typing import List, Dict, Optional
from models import MCQBank
from database import get_session

logger = logging.getLogger(__name__)

# Try to import google.generativeai, handle if not present
try:
    import google.generativeai as genai
    HAS_GENAI = True
except ImportError:
    HAS_GENAI = False

class QuizService:
    def __init__(self):
        self.api_key = os.getenv("AI_API_KEY") or os.getenv("GEMINI_API_KEY")
        self.model = None
        if HAS_GENAI and self.api_key:
            try:
                genai.configure(api_key=self.api_key)
                self.model = genai.GenerativeModel('gemini-pro')
            except Exception as e:
                logger.error(f"Failed to initialize Gemini: {e}")

    def generate_questions(self, class_level: int, subject: str, chapter: str, count: int = 5) -> List[Dict]:
        """
        Generates quiz questions for a given chapter.
        Tries AI first, then falls back to templates.
        """
        questions = []
        
        # 1. Try AI Generation
        if self.model:
            try:
                questions = self._generate_with_ai(class_level, subject, chapter, count)
                if questions:
                    return questions
            except Exception as e:
                logger.error(f"AI generation failed: {e}")
        
        # 2. Fallback to Template Generation
        logger.info("Using fallback template generation")
        return self._generate_with_templates(class_level, subject, chapter, count)

    def _generate_with_ai(self, class_level: int, subject: str, chapter: str, count: int) -> List[Dict]:
        prompt = f"""
        Generate {count} multiple-choice questions (MCQs) for NCERT Class {class_level} {subject} chapter "{chapter}".
        The questions should be conceptual and related to the content of the chapter.
        Return the response strictly as a JSON array of objects with keys:
        "question", "option_a", "option_b", "option_c", "option_d", "correct_answer" (A/B/C/D).
        Do not include markdown formatting like ```json.
        """
        
        response = self.model.generate_content(prompt)
        text = response.text.strip()
        
        # Clean up markdown if present
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
            
        data = json.loads(text)
        if isinstance(data, list):
            return data
        return []

    def _generate_with_templates(self, class_level: int, subject: str, chapter: str, count: int) -> List[Dict]:
        # Import here to avoid circular imports if any, or just reuse logic from seed_db
        # For simplicity, we'll implement a simplified version of the logic from seed_db here
        # or we could refactor seed_db to expose the generator. 
        # Let's reimplement a clean version here.
        
        questions = []
        for i in range(count):
            q = self._create_template_question(class_level, subject, chapter, i)
            questions.append(q)
        return questions

    def _create_template_question(self, class_level: int, subject: str, chapter: str, variant: int) -> Dict:
        # Basic templates to ensure we always have something
        templates = [
            {
                "q": f"What is the main theme of {chapter}?",
                "a": "Understanding core concepts",
                "d": ["Memorizing facts", "Solving puzzles", "Writing stories"]
            },
            {
                "q": f"In the context of {subject}, what does {chapter} teach?",
                "a": "Fundamental principles",
                "d": ["Advanced calculus", "Ancient history", "Rocket science"]
            },
            {
                "q": f"Which of the following is related to {chapter}?",
                "a": f"Key topics of {subject}",
                "d": ["Unrelated topic 1", "Unrelated topic 2", "Unrelated topic 3"]
            }
        ]
        
        t = templates[variant % len(templates)]
        options = [t["a"]] + t["d"]
        random.shuffle(options)
        
        correct_opt = "A"
        if options[1] == t["a"]: correct_opt = "B"
        elif options[2] == t["a"]: correct_opt = "C"
        elif options[3] == t["a"]: correct_opt = "D"
        
        return {
            "question": t["q"],
            "option_a": options[0],
            "option_b": options[1],
            "option_c": options[2],
            "option_d": options[3],
            "correct_answer": correct_opt
        }

    def save_questions_to_db(self, questions: List[Dict], class_level: int, subject: str, chapter: str):
        session = get_session()
        try:
            for q in questions:
                mcq = MCQBank(
                    class_level=class_level,
                    subject=subject,
                    chapter=chapter,
                    question=q["question"],
                    option_a=q["option_a"],
                    option_b=q["option_b"],
                    option_c=q["option_c"],
                    option_d=q["option_d"],
                    correct_answer=q["correct_answer"]
                )
                session.add(mcq)
            session.commit()
            return True
        except Exception as e:
            session.rollback()
            logger.error(f"Failed to save questions: {e}")
            return False
        finally:
            session.close()
