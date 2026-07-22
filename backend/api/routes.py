import uuid
from datetime import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.observability.tracer import ExecutionTracer
from backend.services.lyzr_service import LyzrService
from backend.services.qdrant_service import QdrantService
from backend.services.groq_service import GroqService
from backend.services.retrieval_service import RetrievalService

router = APIRouter()

# Singletons for services
lyzr_service = LyzrService()
qdrant_service = QdrantService()
groq_service = GroqService()
retrieval_service = RetrievalService(qdrant_service, groq_service)

# In-memory storage for processed meeting metadata summaries
PROCESSED_MEETINGS_STORE: List[Dict[str, Any]] = []

class ProcessMeetingRequest(BaseModel):
    title: str = Field(..., example="Project Nova Launch Meeting - July 15")
    transcript: str = Field(..., example="Arjun: We have decided to postpone...")

class MemorySearchRequest(BaseModel):
    query: str = Field(..., example="Why was Project Nova postponed?")

@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "SynapseHQ — AI Chief of Staff & Meeting Command Center",
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }

@router.post("/api/meetings/process")
def process_meeting(req: ProcessMeetingRequest):
    if not req.title.strip() or not req.transcript.strip():
        raise HTTPException(status_code=400, detail="Meeting title and transcript are required.")

    meeting_id = f"mtg_{uuid.uuid4().hex[:10]}"
    tracer = ExecutionTracer()
    
    tracer.log_step(
        component="Chief of Staff",
        message=f"Processing new meeting request: '{req.title}'",
        status="started"
    )

    # 1. Analyze with Lyzr Chief of Staff (with Groq CRISPE fallback)
    groq_fallback_fn = lambda prompt: groq_service.generate_completion(prompt)
    intelligence = lyzr_service.process_meeting_transcript(
        title=req.title,
        transcript=req.transcript,
        tracer=tracer,
        groq_fallback_fn=groq_fallback_fn
    )

    # 2. Vectorize and store in Qdrant Vector Memory
    qdrant_service.index_meeting(
        meeting_id=meeting_id,
        title=req.title,
        intelligence=intelligence,
        raw_transcript=req.transcript,
        tracer=tracer
    )

    tracer.log_step(
        component="Chief of Staff",
        message="Meeting processing pipeline completed successfully.",
        status="completed"
    )

    trace_data = tracer.get_summary()

    meeting_record = {
        "meeting_id": meeting_id,
        "title": req.title,
        "created_at": datetime.utcnow().isoformat() + "Z",
        "executive_summary": intelligence.get("executive_summary", ""),
        "decisions": intelligence.get("decisions", []),
        "action_items": intelligence.get("action_items", []),
        "risks": intelligence.get("risks", []),
        "orchestration_provider": intelligence.get("orchestration_provider", "Lyzr Deployed Agent"),
        "lyzr_used": intelligence.get("lyzr_used", False),
        "trace": trace_data
    }

    # Store record
    PROCESSED_MEETINGS_STORE.insert(0, meeting_record)

    return meeting_record

@router.post("/api/memory/search")
def search_memory(req: MemorySearchRequest):
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Search query cannot be empty.")

    res = retrieval_service.search_and_synthesize(req.query)
    return res

@router.get("/api/meetings")
def list_meetings():
    return {
        "total_meetings": len(PROCESSED_MEETINGS_STORE),
        "meetings": PROCESSED_MEETINGS_STORE
    }

@router.delete("/api/meetings/{meeting_id}")
def delete_meeting(meeting_id: str):
    global PROCESSED_MEETINGS_STORE
    
    qdrant_service.delete_meeting_vectors(meeting_id)
    PROCESSED_MEETINGS_STORE = [m for m in PROCESSED_MEETINGS_STORE if m["meeting_id"] != meeting_id]

    return {
        "status": "success",
        "message": f"Meeting '{meeting_id}' and all associated vector memory removed."
    }
