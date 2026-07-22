import time
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional

class ExecutionTracer:
    def __init__(self, trace_id: Optional[str] = None):
        self.trace_id = trace_id or f"trace_{uuid.uuid4().hex[:10]}"
        self.start_time = time.time()
        self.steps: List[Dict[str, Any]] = []

    def log_step(
        self, 
        component: str, 
        message: str, 
        status: str = "completed", 
        details: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        now = time.time()
        latency_ms = round((now - self.start_time) * 1000, 2)
        step_data = {
            "step_id": len(self.steps) + 1,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "component": component,
            "message": message,
            "status": status,
            "latency_ms": latency_ms
        }
        if details:
            # Filter sensitive keys if any
            safe_details = {k: v for k, v in details.items() if "key" not in k.lower() and "secret" not in k.lower()}
            step_data["details"] = safe_details
            
        self.steps.append(step_data)
        return step_data

    def get_trace(self) -> List[Dict[str, Any]]:
        return self.steps

    def get_summary(self) -> Dict[str, Any]:
        total_latency = round((time.time() - self.start_time) * 1000, 2)
        return {
            "trace_id": self.trace_id,
            "total_steps": len(self.steps),
            "total_latency_ms": total_latency,
            "steps": self.steps
        }
