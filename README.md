# SynapseHQ — AI Chief of Staff & Meeting Command Center

> **Hackathon-Ready Full-Stack MVP**
> Autonomous meeting intelligence, persistent vector organizational memory, grounded cross-meeting RAG, and live agent execution observability.

---

## 🚀 Overview & Problem Statement

### The Problem
Organizations lose critical context across hundreds of meeting transcripts. Decisions are forgotten, action items drop through the cracks, and team members repeatedly ask questions that were already resolved in previous meetings.

### The Solution
**SynapseHQ** operates as an automated **AI Chief of Staff**. It ingests meeting transcripts, extracts executive summaries, key decisions, action items, and risks, indexes these structures into **Qdrant Vector Memory**, and enables interactive cross-meeting intelligence retrieval powered by **Groq Llama-3** and **Lyzr Agent Orchestration**.

---

## 🏛️ System Architecture

```
[ Frontend: React + Vite ] 
          │ (REST API via VITE_API_URL)
          ▼
┌──────────────────────────────────────────────────────────┐
│                   Python FastAPI Backend                 │
│                                                          │
│  ┌───────────────────────┐    ┌───────────────────────┐  │
│  │   Lyzr Agent API      │    │  CRISPE Prompt Engine │  │
│  │ (Chief of Staff Agent)│    │  (Structured Prompts) │  │
│  └───────────┬───────────┘    └───────────┬───────────┘  │
│              │                            │              │
│              ▼                            ▼              │
│  ┌────────────────────────────────────────────────────┐  │
│  │         Lightweight Observability Tracer          │  │
│  │         (Trace ID, Latency, Step Audit)           │  │
│  └────────────────────────┬───────────────────────────┘  │
│                           │                              │
│       ┌───────────────────┴───────────────────┐          │
│       ▼                                       ▼          │
│ ┌───────────────────────────┐   ┌──────────────────────┐ │
│ │   Qdrant Vector Memory    │   │      Groq Llama      │ │
│ │  (Collection: synapse_mtgs)│   │  (Grounded RAG Engine)│ │
│ └───────────────────────────┘   └──────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

---

## ⚡ Key Implemented MVP Features

1. **Lyzr Chief of Staff Agent Orchestration**: Direct backend execution against Lyzr Deployed Agent API (`https://agent-prod.studio.lyzr.ai/v3/inference/chat/`).
2. **Qdrant Vector Organizational Memory**: Automatic creation and maintenance of the `synapse_meetings` Qdrant collection with FastEmbed 384-dimensional embeddings.
3. **Groq Grounded Cross-Meeting RAG**: Context-grounded synthesis using Groq Llama models across historical meeting chunks.
4. **CRISPE Prompt Engineering Framework**: Structured prompt architecture enforcing zero speculation and strict schema alignment.
5. **Lightweight Agent Observability**: Request-level step tracing (`trace_id`, execution duration, component breakdown, status logs).
6. **Dark Enterprise SaaS UI**: Command Center dashboard, pipeline progress visualization, action items matrix, and expandable Qdrant source vector cards.

---

## 🤖 Mandatory Hackathon Technologies

### 1. Lyzr Orchestration
- **Backend Service**: `backend/services/lyzr_service.py`
- Environment Variables: `LYZR_API_KEY`, `LYZR_AGENT_ID`
- Calls Lyzr Agent API for meeting intelligence extraction. Includes robust fallback orchestration via CRISPE prompts if credentials are unconfigured or pending.

### 2. Qdrant Vector Memory
- **Backend Service**: `backend/services/qdrant_service.py`
- Environment Variables: `QDRANT_URL`, `QDRANT_API_KEY`
- Automatically creates `synapse_meetings` collection upon boot.
- FastEmbed vectorization chunks transcripts into summaries, decisions, action items, and risks, storing rich payload metadata (`meeting_id`, `meeting_title`, `chunk_text`, `content_type`, `created_at`).

### 3. Groq Llama Integration
- **Backend Service**: `backend/services/groq_service.py`
- Environment Variables: `GROQ_API_KEY`, `GROQ_MODEL` (default: `llama-3.3-70b-versatile`)
- Performs grounded cross-meeting RAG synthesis using context chunks retrieved from Qdrant.

---

## ✍️ CRISPE Prompt Engineering

Located in `backend/prompts/crispe_prompts.py`:

- **C — Capacity**: Specialized AI Chief-of-Staff executive role.
- **R — Requirements**: Strict extraction constraints (no hallucinated owners, deadlines, or risks; default to `"Not specified"`).
- **I — Insight**: Provided meeting transcript and context chunks.
- **S — Style**: Crisp, professional executive tone.
- **P — Personality**: Objective, factual, non-speculative.
- **E — Expected Output**: Enforced JSON schema output.

---

## 📊 Lightweight Observability

Implemented in `backend/observability/tracer.py`:
- Generates a unique `trace_id` for every request.
- Logs step-by-step pipeline milestones:
  - `Chief of Staff initialized`
  - `Lyzr Agent invoked`
  - `Meeting intelligence received`
  - `Content prepared for FastEmbed embedding`
  - `Qdrant vectors stored`
  - `Processing completed`
- Latency and step statuses are displayed directly in the UI's expandable **AI Agent Execution Trace** drawer.

---

## 💻 Local Setup Instructions (Windows)

### Prerequisites
- Python 3.9+
- Node.js 18+

### Step 1: Environment Configuration
Copy `.env.example` to `.env` in the project root:
```cmd
copy .env.example .env
```

Fill in your API credentials:
```ini
QDRANT_URL=https://your-qdrant-cluster.cloud.qdrant.io
QDRANT_API_KEY=your_qdrant_api_key
GROQ_API_KEY=gsk_your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
LYZR_API_KEY=lyzr_your_api_key
LYZR_AGENT_ID=your_lyzr_agent_id
FRONTEND_ORIGIN=http://localhost:5173
```

### Step 2: Backend Run Commands (Windows PowerShell / CMD)
```cmd
cd c:\SynapseHQ
python -m venv venv
venv\Scripts\activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

### Step 3: Frontend Run Commands (Windows PowerShell / CMD)
In a new terminal window:
```cmd
cd c:\SynapseHQ\frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🧪 Demo Walkthrough

1. Go to **Process Meeting** tab.
2. Click **Load Sample 1** (`Project Nova Launch Meeting - July 15`).
3. Click **Process with AI Chief of Staff**.
4. Observe the live pipeline steps, Executive Summary, Decisions, Action Items table, Risks, and expandable Execution Trace.
5. Click **Load Sample 2** (`Project Nova Follow-up - July 20`) and click **Process with AI Chief of Staff**.
6. Switch to **Organizational Memory** tab.
7. Click the suggested prompt:
   > *"Why was Project Nova postponed, what is the current risk, and who is responsible for unresolved work?"*
8. Inspect the **Grounded Executive Answer** and expand the **Retrieved Qdrant Sources** to verify vector retrieval across both meetings!

---

## 🌐 Deployment Instructions

### Backend (Render / Railway)
- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
- Environment Variables: Set `QDRANT_URL`, `QDRANT_API_KEY`, `GROQ_API_KEY`, `LYZR_API_KEY`, `LYZR_AGENT_ID`, `FRONTEND_ORIGIN`.

### Frontend (Vercel / Netlify)
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variables: Set `VITE_API_URL` to your deployed backend URL.

---

## 🔮 Roadmap: Implemented MVP vs Future Architecture

| Feature Component | Implemented Hackathon MVP | Future Enterprise Architecture |
|---|---|---|
| **Orchestration** | Lyzr Chief of Staff Agent API + CRISPE | Multi-agent swarm (Lyzr + AutoGen) |
| **Vector DB** | Qdrant Cloud / Local Memory (FastEmbed) | Distributed Qdrant Cluster with Hybrid BM25 |
| **LLM Provider** | Groq Llama-3.3 70B | Dynamic Router (Groq, Anthropic, Azure OpenAI) |
| **Audio Processing**| Text Transcript Input & .txt Loader | Real-time Whisper audio transcription |
| **Integrations** | In-Memory Cross-Meeting Store | Slack, Zoom API, Jira, Notion Webhooks |
| **Database** | In-Memory Index + Qdrant Payloads | PostgreSQL with Row-Level Security & Redis |
