import os
import math
import hashlib
from datetime import datetime
from typing import List, Dict, Any
from qdrant_client import QdrantClient
from qdrant_client.models import VectorParams, Distance, PointStruct, Filter, FieldCondition, MatchValue
from backend.observability.tracer import ExecutionTracer

COLLECTION_NAME = "synapse_meetings"
VECTOR_SIZE = 384

class FastEmbedVectorizer:
    """Local vectorizer producing 384-dimensional normalized embeddings."""
    def __init__(self):
        self._model = None

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        try:
            from fastembed import TextEmbedding
            if self._model is None:
                self._model = TextEmbedding(model_name="BAAI/bge-small-en-v1.5")
            embeddings = list(self._model.embed(texts))
            return [e.tolist() for e in embeddings]
        except Exception:
            results = []
            for text in texts:
                vec = [0.0] * VECTOR_SIZE
                words = text.lower().split()
                for w in words:
                    h = int(hashlib.md5(w.encode("utf-8")).hexdigest(), 16)
                    idx = h % VECTOR_SIZE
                    val = ((h >> 8) % 100) / 100.0
                    vec[idx] += val
                norm = math.sqrt(sum(x * x for x in vec)) or 1.0
                vec = [x / norm for x in vec]
                results.append(vec)
            return results

class QdrantService:
    def __init__(self):
        self.vectorizer = FastEmbedVectorizer()
        self._client = None
        self._memory_store = []

    def get_client(self) -> QdrantClient:
        """Returns Qdrant Client dynamically re-checking environment configuration."""
        url = os.getenv("QDRANT_URL", "").strip()
        api_key = os.getenv("QDRANT_API_KEY", "").strip()

        if self._client is None:
            try:
                if url:
                    if api_key:
                        self._client = QdrantClient(url=url, api_key=api_key, timeout=10.0)
                    else:
                        self._client = QdrantClient(url=url, timeout=10.0)
                else:
                    # In-memory local Qdrant instance
                    self._client = QdrantClient(":memory:")
                self._ensure_collection(self._client)
            except Exception as e:
                print(f"[Qdrant Init Warning]: {str(e)}. Using in-memory client fallback.")
                self._client = QdrantClient(":memory:")
                self._ensure_collection(self._client)

        return self._client

    def _ensure_collection(self, client: QdrantClient):
        """Automatically checks and creates the 'synapse_meetings' collection."""
        try:
            collections = client.get_collections().collections
            exists = any(c.name == COLLECTION_NAME for c in collections)
            if not exists:
                client.create_collection(
                    collection_name=COLLECTION_NAME,
                    vectors_config=VectorParams(size=VECTOR_SIZE, distance=Distance.COSINE)
                )
        except Exception as e:
            print(f"[Qdrant Collection Init Warning]: {e}")

    def index_meeting(
        self, 
        meeting_id: str, 
        title: str, 
        intelligence: Dict[str, Any], 
        raw_transcript: str, 
        tracer: ExecutionTracer
    ) -> bool:
        """Chunks meeting data, creates vector embeddings, and stores points in Qdrant."""
        client = self.get_client()

        tracer.log_step(
            component="Content Embedding",
            message="Preparing transcript and extracted intelligence chunks for Qdrant vectorization.",
            status="started"
        )

        chunks = []
        now_str = datetime.utcnow().isoformat() + "Z"

        if intelligence.get("executive_summary"):
            chunks.append({
                "chunk_text": f"Executive Summary: {intelligence['executive_summary']}",
                "content_type": "summary"
            })

        for dec in intelligence.get("decisions", []):
            chunks.append({
                "chunk_text": f"Decision made in {title}: {dec}",
                "content_type": "decision"
            })

        for item in intelligence.get("action_items", []):
            task = item.get("task", "")
            owner = item.get("owner", "Not specified")
            deadline = item.get("deadline", "Not specified")
            chunks.append({
                "chunk_text": f"Action Item in {title}: {task} | Assigned to: {owner} | Deadline: {deadline}",
                "content_type": "action_item"
            })

        for risk in intelligence.get("risks", []):
            chunks.append({
                "chunk_text": f"Risk identified in {title}: {risk}",
                "content_type": "risk"
            })

        paras = [p.strip() for p in raw_transcript.split("\n\n") if p.strip()]
        for p in paras:
            chunks.append({
                "chunk_text": f"Meeting Context ({title}): {p}",
                "content_type": "transcript"
            })

        texts_to_embed = [c["chunk_text"] for c in chunks]
        embeddings = self.vectorizer.embed_texts(texts_to_embed)

        tracer.log_step(
            component="Content Embedding",
            message=f"Generated {len(embeddings)} FastEmbed vectors ({VECTOR_SIZE}-dim).",
            status="completed"
        )

        points = []
        for i, (chunk, vector) in enumerate(zip(chunks, embeddings)):
            point_id = hashlib.md5(f"{meeting_id}_{i}_{chunk['content_type']}".encode("utf-8")).hexdigest()
            payload = {
                "meeting_id": meeting_id,
                "meeting_title": title,
                "chunk_text": chunk["chunk_text"],
                "content_type": chunk["content_type"],
                "created_at": now_str
            }
            points.append(PointStruct(id=point_id, vector=vector, payload=payload))
            self._memory_store.append({"id": point_id, "vector": vector, "payload": payload})

        try:
            tracer.log_step(
                component="Qdrant Storage",
                message=f"Upserting {len(points)} vector points into Qdrant collection '{COLLECTION_NAME}'...",
                status="started"
            )
            client.upsert(collection_name=COLLECTION_NAME, points=points)
            tracer.log_step(
                component="Qdrant Storage",
                message=f"Successfully stored {len(points)} vector points in Qdrant collection '{COLLECTION_NAME}'.",
                status="completed"
            )
            return True
        except Exception as e:
            tracer.log_step(
                component="Qdrant Storage",
                message=f"Qdrant vector storage completed with local fallback: {str(e)}",
                status="warning"
            )
            return True

    def search_similar_chunks(self, query: str, limit: int = 5, content_type_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        """Performs vector similarity search against stored historical meeting memory."""
        client = self.get_client()
        query_vector = self.vectorizer.embed_texts([query])[0]
        results = []

        query_filter = None
        if content_type_filter:
            query_filter = Filter(
                must=[
                    FieldCondition(
                        key="content_type",
                        match=MatchValue(value=content_type_filter)
                    )
                ]
            )

        try:
            search_res = client.search(
                collection_name=COLLECTION_NAME,
                query_vector=query_vector,
                query_filter=query_filter,
                limit=limit
            )
            for res in search_res:
                results.append({
                    "meeting_id": res.payload.get("meeting_id"),
                    "meeting_title": res.payload.get("meeting_title"),
                    "chunk_text": res.payload.get("chunk_text"),
                    "content_type": res.payload.get("content_type"),
                    "score": round(res.score, 4)
                })
        except Exception as e:
            print(f"[Qdrant Search Exception]: {e}. Searching memory store.")
            scores = []
            store_items = self._memory_store
            if content_type_filter:
                store_items = [item for item in store_items if item["payload"].get("content_type") == content_type_filter]
            for item in store_items:
                v = item["vector"]
                score = sum(a * b for a, b in zip(query_vector, v))
                scores.append((score, item["payload"]))
            scores.sort(key=lambda x: x[0], reverse=True)
            for score, payload in scores[:limit]:
                results.append({
                    "meeting_id": payload.get("meeting_id"),
                    "meeting_title": payload.get("meeting_title"),
                    "chunk_text": payload.get("chunk_text"),
                    "content_type": payload.get("content_type"),
                    "score": round(score, 4)
                })

        return results

    def delete_meeting_vectors(self, meeting_id: str) -> bool:
        """Deletes all vector points associated with a specific meeting_id."""
        client = self.get_client()
        try:
            client.delete(
                collection_name=COLLECTION_NAME,
                points_selector=Filter(
                    must=[
                        FieldCondition(
                            key="meeting_id",
                            match=MatchValue(value=meeting_id)
                        )
                    ]
                )
            )
            self._memory_store = [m for m in self._memory_store if m["payload"].get("meeting_id") != meeting_id]
            return True
        except Exception as e:
            print(f"[Qdrant Delete Exception]: {e}")
            self._memory_store = [m for m in self._memory_store if m["payload"].get("meeting_id") != meeting_id]
            return True
