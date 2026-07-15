# Nexus

A local-first AI chat application that wraps [Ollama](https://ollama.com), giving you a polished, Claude-like chat interface running entirely on your own hardware. Zero cloud dependency, zero API cost, zero internet requirement.

Nexus is the first project in a larger personal architecture initiative ([ProjectArchive](#)), and also serves as the proving ground for the Ollama/FastAPI integration patterns that later projects in that series build on.

---

## Why Nexus

Ollama makes it possible to run powerful open-weight LLMs locally, but out of the box it's terminal-only — no persistent memory, no polished UI, and not accessible to anyone who isn't comfortable in a shell. Nexus solves that: a real chat interface, backed by your own GPU, with a distinct visual identity instead of a generic AI-tool template.

---

## Current status: v0

v0 is a complete, working full-stack local AI chat app:

- Real-time chat against locally-running Qwen3 models via Ollama
- Manual model switching between a fast default model and a stronger reasoning model, with clean unload/reload handling so only one model is ever resident in memory at a time
- Optional "thinking mode" toggle, exposing Qwen3's dual-mode (thinking / non-thinking) reasoning
- In-session conversation history — full context carried across a chat session
- A custom-designed interface: no generic chat-bubble UI, a dark instrument-panel aesthetic with a hardware-inspired model/status readout

Planned next: persistent cross-session memory and retrieval-augmented context via an Obsidian vault (v1–v2), further model tooling (v3), voice input/output (v4), and switchable personas (v5).

---

## Architecture

| Layer | Technology | Role |
|---|---|---|
| AI Runtime | [Ollama](https://ollama.com) | Runs Qwen3 models locally on-device |
| Backend | FastAPI (Python) | REST API, request orchestration, Ollama integration |
| Frontend | React (Vite) | Chat interface, state management, model controls |

**Model tiers:**
- **Fast — Qwen3-8B**: default, always-on, fits fully in an 8GB VRAM budget
- **Mid — Qwen3-14B**: manual upgrade for harder queries, invoked via the in-app model switcher

**Message flow:** browser (React) → FastAPI backend → Ollama local REST API → model inference → response returned back up the chain.

---

## Project structure

```
Nexus/
├── backend/          FastAPI application (chat endpoint, model switching, CORS)
├── frontend/          React + Vite chat interface
└── ollama-models/     Local model weights (gitignored — not tracked in version control)
```

---

## Running it locally

**Prerequisites:** [Ollama](https://ollama.com) installed, with `qwen3:8b` and `qwen3:14b` pulled.

**Backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate       # Windows
pip install -r requirements.txt
uvicorn main:app --reload
```
Runs at `http://127.0.0.1:8000` — interactive API docs available at `/docs`.

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:5173`.

---

## Design notes

The interface deliberately avoids the generic "AI chat template" look — no default bubble-chat styling, no default orange/purple AI-tool gradients. Assistant responses render as plain, readable text (no bubble); user messages are marked with a structural border accent rather than a filled pill. The model selector and thinking-mode toggle are styled as a small instrument/status panel rather than standard form controls, reflecting the "local hardware, not cloud service" identity of the project.

---

## A note on how this was built

The backend (FastAPI, all endpoint logic, Ollama integration, model-switching logic) was written by hand as a deliberate learning exercise.

The frontend was built with AI assistance (Cursor) for implementation, under close direction — every design decision (color system, typography, layout philosophy, component behavior, UX flows like model switching and thinking-mode indication) was specified and iterated on manually rather than generated wholesale. The AI tooling handled the mechanical work of translating those specifications into React/CSS; the architecture, design language, and product decisions are original.

---

## Roadmap

- [x] **v0** — Core chat app: FastAPI ↔ Ollama integration, custom UI, model switching, conversation history
- [ ] **v1** — Persistent memory via an Obsidian vault
- [ ] **v2** — Retrieval-augmented context: semantic search over the vault
- [ ] **v3** — Expanded multi-model tooling
- [ ] **v4** — Voice input/output
- [ ] **v5** — Switchable personas
