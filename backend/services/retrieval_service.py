from typing import Dict, Any
from backend.services.qdrant_service import QdrantService
from backend.services.groq_service import GroqService

class RetrievalService:
    def __init__(self, qdrant_service: QdrantService, groq_service: GroqService):
        self.qdrant_service = qdrant_service
        self.groq_service = groq_service

    def search_and_synthesize(self, query: str) -> Dict[str, Any]:
        """
        Flow:
        1. Embed user query & search Qdrant for top relevant historical meeting context.
        2. Format retrieved sources.
        3. Invoke Groq Llama with CRISPE prompt to generate grounded answer.
        4. Return grounded answer + sources + retrieval count.
        """
        retrieved_chunks = self.qdrant_service.search_similar_chunks(query, limit=10)
        
        responsibility_keywords = [
            "responsibility",
            "responsible",
            "owner",
            "assigned",
            "action item",
            "deadline",
            "unresolved work",
            "who is responsible",
            "who owns"
        ]
        if any(kw in query.lower() for kw in responsibility_keywords):
            action_item_chunks = self.qdrant_service.search_similar_chunks(query, limit=10, content_type_filter="action_item")
            
            seen_keys = set()
            merged_chunks = []
            for chunk in action_item_chunks + retrieved_chunks:
                key = (chunk.get("meeting_id"), chunk.get("chunk_text"))
                if key not in seen_keys:
                    seen_keys.add(key)
                    merged_chunks.append(chunk)
            retrieved_chunks = merged_chunks

        answer = self.groq_service.generate_grounded_answer(
            query=query,
            retrieved_chunks=retrieved_chunks
        )

        formatted_sources = [
            {
                "meeting_id": chunk.get("meeting_id"),
                "meeting_title": chunk.get("meeting_title"),
                "snippet": chunk.get("chunk_text"),
                "content_type": chunk.get("content_type"),
                "similarity_score": chunk.get("score")
            }
            for chunk in retrieved_chunks
        ]

        return {
            "query": query,
            "grounded_answer": answer,
            "retrieval_count": len(retrieved_chunks),
            "sources": formatted_sources
        }
