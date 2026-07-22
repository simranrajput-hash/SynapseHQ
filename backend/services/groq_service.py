import os
import requests
from typing import List, Dict, Any
from backend.prompts.crispe_prompts import ORGANIZATIONAL_MEMORY_RAG_CRISPE_PROMPT

DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile"

class GroqService:
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY", "").strip()
        self.model = os.getenv("GROQ_MODEL", DEFAULT_GROQ_MODEL).strip() or DEFAULT_GROQ_MODEL

    def generate_completion(self, prompt: str, system_prompt: str = "You are a helpful AI executive assistant.") -> str:
        """Sends a completion request to Groq API using HTTP or Groq SDK."""
        if not self.api_key:
            return "GROQ_API_KEY is not configured in backend environment."

        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.2,
            "max_tokens": 1500
        }

        try:
            response = requests.post(url, headers=headers, json=payload, timeout=30)
            if response.status_code == 200:
                res_json = response.json()
                return res_json["choices"][0]["message"]["content"]
            else:
                return f"[Groq Error {response.status_code}]: {response.text}"
        except Exception as e:
            return f"[Groq Exception]: {str(e)}"

    def generate_grounded_answer(self, query: str, retrieved_chunks: List[Dict[str, Any]]) -> str:
        """Generates grounded answer using retrieved historical context chunks from Qdrant."""
        if not retrieved_chunks:
            return "No relevant historical meeting memory found in Qdrant vector database matching your question."

        formatted_context = ""
        for i, chunk in enumerate(retrieved_chunks, 1):
            formatted_context += f"--- Chunk {i} (Meeting: {chunk.get('meeting_title')}) ---\n"
            formatted_context += f"Content: {chunk.get('chunk_text')}\n"
            if chunk.get('content_type'):
                formatted_context += f"Type: {chunk.get('content_type')}\n"
            formatted_context += "\n"

        prompt = ORGANIZATIONAL_MEMORY_RAG_CRISPE_PROMPT.format(
            query=query,
            context=formatted_context
        )

        return self.generate_completion(
            prompt=prompt,
            system_prompt="You are SynapseHQ Grounded RAG Assistant. Answer truthfully and accurately based strictly on retrieved meeting contexts."
        )
