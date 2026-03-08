# backend/services/chatbot_service.py
import os
import logging
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)

# Try to import google.generativeai
try:
    import google.generativeai as genai
    HAS_GENAI = True
except ImportError:
    HAS_GENAI = False

class ChatbotService:
    def __init__(self):
        self.api_key = os.getenv("AI_API_KEY") or os.getenv("GEMINI_API_KEY")
        self.model = None
        if HAS_GENAI and self.api_key:
            try:
                genai.configure(api_key=self.api_key)
                self.model = genai.GenerativeModel('gemini-pro')
            except Exception as e:
                logger.error(f"Failed to initialize Gemini: {e}")
    
    def get_response(
        self, 
        message: str, 
        context: Optional[Dict] = None,
        conversation_history: Optional[List[Dict]] = None
    ) -> Dict:
        """
        Get chatbot response for student query.
        
        Args:
            message: Student's question
            context: Optional context (class, subject, chapter)
            conversation_history: Previous messages for context
        
        Returns:
            Dict with response and metadata
        """
        if not self.model:
            return {
                "success": False,
                "response": "Sorry, the AI assistant is currently unavailable. Please try again later.",
                "error": "Model not initialized"
            }
        
        try:
            # Build context-aware prompt
            system_prompt = self._build_system_prompt(context)
            full_prompt = self._build_full_prompt(system_prompt, message, conversation_history)
            
            # Get response from Gemini
            response = self.model.generate_content(full_prompt)
            
            return {
                "success": True,
                "response": response.text,
                "context": context
            }
            
        except Exception as e:
            logger.error(f"Chatbot error: {e}")
            return {
                "success": False,
                "response": "I encountered an error processing your question. Please try rephrasing it.",
                "error": str(e)
            }
    
    def _build_system_prompt(self, context: Optional[Dict]) -> str:
        """Build system prompt based on context."""
        base_prompt = """You are an NCERT study assistant helping students learn.

Guidelines:
- Provide clear, simple explanations suitable for students
- Focus on NCERT curriculum content
- Use examples and analogies when helpful
- Encourage learning and curiosity
- Keep responses concise (2-3 paragraphs max)
- If you don't know something, admit it honestly
"""
        
        if context:
            class_level = context.get("class")
            subject = context.get("subject")
            chapter = context.get("chapter")
            
            if class_level and subject:
                base_prompt += f"\nCurrent Context: Class {class_level} {subject}"
                if chapter:
                    base_prompt += f", Chapter: {chapter}"
                base_prompt += "\nTailor your responses to this level and subject."
        
        return base_prompt
    
    def _build_full_prompt(
        self, 
        system_prompt: str, 
        message: str, 
        history: Optional[List[Dict]]
    ) -> str:
        """Build complete prompt with history."""
        prompt_parts = [system_prompt, "\n---\n"]
        
        # Add conversation history if available
        if history:
            prompt_parts.append("Previous conversation:\n")
            for msg in history[-5:]:  # Last 5 messages for context
                role = msg.get("role", "user")
                content = msg.get("content", "")
                prompt_parts.append(f"{role.capitalize()}: {content}\n")
            prompt_parts.append("\n")
        
        # Add current message
        prompt_parts.append(f"Student: {message}\n")
        prompt_parts.append("Assistant:")
        
        return "".join(prompt_parts)
    
    def get_quick_suggestions(self, context: Optional[Dict] = None) -> List[str]:
        """Get quick question suggestions based on context."""
        if not context:
            return [
                "Explain this concept in simple terms",
                "What are the key points to remember?",
                "Can you give me an example?",
                "How is this used in real life?"
            ]
        
        subject = context.get("subject", "").lower()
        
        # Subject-specific suggestions
        if "math" in subject:
            return [
                "Explain this formula step by step",
                "Show me how to solve this type of problem",
                "What are common mistakes to avoid?",
                "Give me practice questions"
            ]
        elif "science" in subject:
            return [
                "Explain this concept with an example",
                "What is the real-world application?",
                "How does this process work?",
                "What experiments demonstrate this?"
            ]
        elif "social" in subject or "history" in subject:
            return [
                "Summarize the main events",
                "Why is this historically important?",
                "What were the causes and effects?",
                "How does this relate to today?"
            ]
        else:
            return [
                "Explain this topic clearly",
                "What should I focus on?",
                "Can you summarize the key points?",
                "How can I remember this better?"
            ]
