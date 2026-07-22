import os
import json
import uuid
import requests
from typing import Dict, Any
from backend.prompts.crispe_prompts import MEETING_INTELLIGENCE_CRISPE_PROMPT
from backend.observability.tracer import ExecutionTracer

LYZR_INFERENCE_URL = "https://agent-prod.studio.lyzr.ai/v3/inference/chat/"

class LyzrService:
    def process_meeting_transcript(
        self, 
        title: str, 
        transcript: str, 
        tracer: ExecutionTracer,
        groq_fallback_fn=None
    ) -> Dict[str, Any]:
        """
        Invokes Lyzr Chief of Staff Agent API to analyze the meeting transcript.
        If Lyzr credentials are empty or request fails, uses fallback intelligence generation.
        """
        # Read credentials dynamically from environment at call time
        api_key = os.getenv("LYZR_API_KEY", "").strip()
        agent_id = os.getenv("LYZR_AGENT_ID", "").strip()

        tracer.log_step(
            component="Chief of Staff Agent",
            message="Initializing Chief of Staff intelligence engine...",
            status="started"
        )

        formatted_prompt = MEETING_INTELLIGENCE_CRISPE_PROMPT.format(
            title=title,
            metadata="Standard Execution Context",
            transcript=transcript
        )

        lyzr_invoked_successfully = False
        raw_response_text = ""
        provider_name = "Lyzr Deployed Agent"

        if api_key and agent_id:
            try:
                tracer.log_step(
                    component="Lyzr Orchestration",
                    message=f"Invoking Lyzr Deployed Agent API (ID: {agent_id[:8]}...)",
                    status="started"
                )

                payload = {
                    "user_id": "synapse_hq_executive",
                    "agent_id": agent_id,
                    "session_id": f"session_{uuid.uuid4().hex[:8]}",
                    "message": formatted_prompt
                }
                headers = {
                    "Content-Type": "application/json",
                    "x-api-key": api_key
                }

                resp = requests.post(LYZR_INFERENCE_URL, json=payload, headers=headers, timeout=45)
                
                if resp.status_code == 200:
                    resp_json = resp.json()
                    raw_response_text = resp_json.get("response") or resp_json.get("message") or str(resp_json)
                    lyzr_invoked_successfully = True
                    provider_name = "Lyzr Deployed Agent"
                    tracer.log_step(
                        component="Lyzr Orchestration",
                        message="Lyzr Chief of Staff Agent response received successfully.",
                        status="completed",
                        details={"agent_id": agent_id[:8], "status_code": 200}
                    )
                else:
                    provider_name = f"Groq CRISPE Fallback (Lyzr API returned HTTP {resp.status_code})"
                    tracer.log_step(
                        component="Lyzr Orchestration",
                        message=f"Lyzr API returned HTTP {resp.status_code}. Engaging Groq CRISPE Fallback Engine.",
                        status="warning",
                        details={"status_code": resp.status_code}
                    )
            except Exception as e:
                provider_name = f"Groq CRISPE Fallback (Lyzr Connection Exception: {type(e).__name__})"
                tracer.log_step(
                    component="Lyzr Orchestration",
                    message=f"Lyzr API connection failed: {str(e)}. Engaging Groq CRISPE Fallback Engine.",
                    status="warning"
                )
        else:
            provider_name = "Groq CRISPE Fallback (Lyzr Credentials Not Configured in .env)"
            tracer.log_step(
                component="Lyzr Orchestration",
                message="Lyzr credentials (LYZR_API_KEY/LYZR_AGENT_ID) missing in .env. Engaging Groq CRISPE Fallback Engine.",
                status="warning"
            )

        if not lyzr_invoked_successfully:
            if groq_fallback_fn:
                tracer.log_step(
                    component="Lyzr Fallback Engine",
                    message="Executing Chief of Staff CRISPE intelligence via Groq Llama provider.",
                    status="info"
                )
                raw_response_text = groq_fallback_fn(formatted_prompt)
            else:
                raw_response_text = ""

        # Parse output JSON into structured payload
        structured_data = self._parse_structured_json(raw_response_text, title, transcript)
        structured_data["orchestration_provider"] = provider_name
        structured_data["lyzr_used"] = lyzr_invoked_successfully
        
        tracer.log_step(
            component="Meeting Intelligence",
            message=f"Extracted {len(structured_data.get('decisions', []))} decisions, {len(structured_data.get('action_items', []))} action items, {len(structured_data.get('risks', []))} risks. Provider: [{provider_name}]",
            status="completed"
        )

        return structured_data

    def _extract_owner(self, line: str) -> str:
        parts = line.split(":", 1)
        speaker = parts[0].strip() if len(parts) > 1 else ""
        content = parts[1].strip() if len(parts) > 1 else line.strip()

        # Delegated task: "Arjun: Rahul should finish..." -> owner: Rahul
        if "should" in content.lower():
            words = content.split()
            for idx, w in enumerate(words):
                if w.lower() == "should" and idx > 0:
                    cand = words[idx - 1].strip(",. ")
                    if cand and cand[0].isupper() and cand.lower() not in ["i", "we", "he", "she", "they", "you", "that", "this", "it"]:
                        return cand

        # First-person commitment: "Meera: I will complete..." -> owner: Meera
        if speaker and any(w in content.lower() for w in ["i will", "i'll", "i am", "i'm"]):
            return speaker

        return "Not specified"

    def _extract_deadline(self, line: str) -> str:
        lower_line = line.lower()
        if "by " in lower_line:
            idx = lower_line.find("by ")
            deadline_str = line[idx + 3:].strip(". ")
            return deadline_str if deadline_str else "Not specified"
        return "Not specified"

    def _parse_structured_json(self, response_text: str, title: str, transcript: str) -> Dict[str, Any]:
        """Parses JSON from response text or provides clean fallback extraction."""
        if response_text:
            cleaned = response_text.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()

            try:
                parsed = json.loads(cleaned)
                if isinstance(parsed, dict) and "executive_summary" in parsed:
                    return parsed
            except Exception:
                pass

        return {
            "executive_summary": f"Meeting '{title}' processed. Key points extracted from transcript.",
            "decisions": [
                line.replace("Decision:", "").strip() 
                for line in transcript.split("\n") 
                if "decided" in line.lower() or "agree" in line.lower()
            ] or ["No explicit formal decision recorded."],
            "action_items": [
                {
                    "task": line.strip(),
                    "owner": self._extract_owner(line),
                    "deadline": self._extract_deadline(line),
                    "priority": "Medium"
                }
                for line in transcript.split("\n")
                if "will" in line.lower() or "should" in line.lower() or "todo" in line.lower()
            ],
            "risks": [
                line.strip()
                for line in transcript.split("\n")
                if "risk" in line.lower() or "delay" in line.lower() or "issue" in line.lower()
            ]
        }
