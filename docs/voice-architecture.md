# Voice Architecture & Provider Evaluation — Interview AI

**Document Version:** 1.0.0  
**Status:** Approved Architecture Blueprint (Phase 1)  

---

## 1. Real-Time Duplex Voice Architecture

Voice is the primary human interface of Interview AI. The system is designed to simulate a realistic, low-latency, full-duplex conversational session between the candidate and the AI interviewer.

### End-to-End Voice Pipeline

```
Candidate Microphone
        │ (16kHz / 24kHz Linear PCM / Opus Audio Chunks)
        ▼
[Candidate Client Web Audio Worklet] ─── Local VAD Signal ───┐
        │                                                     │
        │ WebSocket / WebRTC Audio Stream                     │
        ▼                                                     │
[API Gateway (WSS Proxy)]                                     │
        │                                                     │
        ▼                                                     │
[AI + Voice Service (Audio Worker)]                           │
        │                                                     │
        ├── 1. Streaming STT Engine (Deepgram Nova-2)         │
        │      ├── Interim Transcript Events ─────────► [Live UI Transcript]
        │      └── Final Utterance Boundary Detected          │
        │                                                     │
        ├── 2. Adaptive Turn State Machine (Redis)            │
        │      └── State: USER_SPEAKING -> THINKING           │
        │                                                     │
        ├── 3. LLM Streaming Engine (Fast Generation)         │
        │      ├── Text Stream Generated                      │
        │      └── Sentence Boundary Tokenizer ("?", ".", "!") │
        │                                                     │
        ├── 4. Streaming TTS Engine (Cartesia Sonic / ElevenLabs)
        │      └── Synthesizes Audio Chunks on Sentence Boundaries
        │                                                     │
        ▼ (Streaming Binary Audio Buffer)                     │
[Candidate Client Audio Playback Queue]                       │
        │                                                     │
        │ Candidate Speaks (Interruption / Barge-in) ◄────────┘
        ▼
[Immediate Cancellation: Stop Playback, Flush Audio Queue, Interrupt TTS Stream]
```

---

## 2. Voice & Speech Provider Evaluation

To ensure sub-second round-trip latency, high transcription precision for Indian and global English accents, and robust barge-in capabilities, we evaluate three primary architectural patterns:

| Criteria | Pattern A: Native All-in-One (e.g. OpenAI Realtime API) | Pattern B: Modular Best-in-Breed Pipeline (Deepgram STT + Fast LLM + Cartesia/ElevenLabs TTS) | Pattern C: Self-Hosted / WebRTC Media Server (LiveKit + Custom Models) |
| :--- | :--- | :--- | :--- |
| **Round-Trip Latency** | ~600ms – 900ms | **~500ms – 800ms** (Sentence-pipelined) | ~700ms – 1100ms |
| **Accent Handling (Indian English, Tech Jargon)** | Moderate | **Exceptional** (Deepgram Nova-2 with custom technical keyword boosting) | Depends on Whisper model size (High compute cost) |
| **Barge-in / Interruption Handling** | Built-in server VAD | **Full control** via client AudioWorklet + server VAD interrupt packets | Full control via LiveKit data channels |
| **Granular Evaluation & Turn Extraction** | Hard to tap intermediate turns for real-time validation | **Native & Clean** (Each turn text is cleanly isolated, evaluated, and indexed) | Flexible but high operational overhead |
| **Cost & Scalability** | Very High (~$0.06 - $0.24 / min) | **Cost-Effective** (~$0.015 - $0.035 / min total) | Lowest API cost, High GPU infrastructure maintenance |
| **Vendor Lock-In** | High lock-in | **Zero lock-in** (Provider-agnostic interface abstractions) | Low lock-in |

### Architectural Decision: Pattern B (Modular Pipeline with Clean Abstraction Layer)
We adopt a **modular provider architecture** wrapped behind clean TypeScript interfaces:
- **Speech-to-Text (STT):** Deepgram Nova-2 (WebSocket streaming, tech vocabulary keywords, punctuate, interim results).
- **LLM Reasoning & Turn Generation:** Anthropic Claude 3.5 Sonnet / OpenAI GPT-4o-mini / Gemini 1.5 Flash (streaming tokens).
- **Text-to-Speech (TTS):** Cartesia Sonic / ElevenLabs Turbo v2 (ultra-low latency voice streaming under 120ms first-byte TTS).

This guarantees superior accent comprehension, custom interview vocabulary tuning (e.g., Kubernetes, Redux, PostgreSQL, LeetCode algorithms), and sub-800ms end-to-end response time.

---

## 3. Protocol Selection: WebSocket vs. WebRTC

| Aspect | WebSocket (Binary Stream) | WebRTC (MediaStream / DataChannel) |
| :--- | :--- | :--- |
| **Setup Complexity** | Low & Predictable across all corporate firewalls & proxies | High (Requires STUN/TURN servers, ICE candidates, SDP negotiation) |
| **Audio Latency** | 30ms – 60ms network transit over TCP/TLS | 15ms – 30ms network transit over UDP |
| **Infrastructure Overhead** | Standard Node.js / ws proxy through API Gateway | Specialized WebRTC Media Gateway (SFU / LiveKit) |
| **Suitability for Phase 1–3 MVP** | **Recommended** (Simpler, bulletproof reliability, low overhead) | Excellent candidate for Phase 16 production scaling |

**Decision for MVP:** Use **Secure WebSockets (`wss://`)** streaming 16kHz 16-bit Linear PCM / Opus audio. The audio latency difference (~20ms) is negligible compared to the total LLM generation pipeline, while WebSocket vastly simplifies deployment, authentication, and firewall traversal in MNC corporate/college networks.

---

## 4. Barge-In & Interruption Handling Protocol

A realistic interview requires that the candidate can interrupt the AI at any time.

```
State: AI_SPEAKING
Candidate starts speaking -> Local Audio Worklet detects RMS threshold > -35dB
        │
        ├── 1. Client cancels local audio player queue immediately (Silence in Candidate's ears)
        ├── 2. Client sends WebSocket frame: `{"type": "INTERRUPT", "timestamp": 123456}`
        ▼
[AI + Voice Service]
        ├── 3. Aborts downstream TTS stream immediately
        ├── 4. Aborts ongoing LLM completion token stream
        ├── 5. Updates Redis state: `session:state:{interviewId} = USER_SPEAKING`
        ├── 6. Records the partial AI speech utterance to conversation history
        └── 7. Buffers candidate's incoming audio for STT transcription
```

---

## 5. Live Editorial Transcript Synchronization

1. **Interim Transcripts:** Sent over the WebSocket connection as lightweight ephemeral events (`type: "TRANSCRIPT_INTERIM", text: "React recon..."`). The candidate UI updates the active working line dynamically without writing to PostgreSQL.
2. **Finalized Utterance:** Sent upon turn completion (`type: "TRANSCRIPT_FINAL", speaker: "user", text: "React reconciliation is the algorithm..."`). Persisted to `ai_voice_db.messages` and rendered into the permanent editorial conversation feed.
3. **AI Transcript Streaming:** As LLM tokens arrive, they are streamed in real time to the client UI (`type: "AI_TOKEN", token: "Can"`), creating an instant, distraction-free visual readout synced with the spoken voice.
