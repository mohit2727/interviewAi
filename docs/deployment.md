# Deployment & Infrastructure Blueprint — Interview AI

**Document Version:** 1.0.0  
**Status:** Approved Architecture Blueprint (Phase 1)  

---

## 1. Containerized Infrastructure Topology

The system is deployed via **Docker** and orchestrated via **Docker Compose**, enabling a reproducible development environment and a straightforward path to production container orchestration without premature Kubernetes complexity.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DOCKER COMPOSE NETWORK                            │
│                                                                             │
│   ┌─────────────────────┐             ┌─────────────────────┐               │
│   │  Candidate Web App  │ (Port 3000) │    Admin Web App    │ (Port 3001)   │
│   └──────────┬──────────┘             └──────────┬──────────┘               │
│              │                                   │                          │
│              └─────────────────┬─────────────────┘                          │
│                                │                                            │
│                                ▼                                            │
│                     ┌─────────────────────┐                                 │
│                     │     API Gateway     │ (Port 4000)                     │
│                     └──────────┬──────────┘                                 │
│                                │                                            │
│       ┌────────────────┬───────┴────────┬────────────────┐                  │
│       ▼                ▼                ▼                ▼                  │
│ ┌───────────┐    ┌───────────┐    ┌───────────┐    ┌───────────┐            │
│ │ Identity  │    │ Interview │    │ AI+Voice  │    │ Learning  │            │
│ │ (Pt 4001) │    │ (Pt 4002) │    │ (Pt 4003) │    │ (Pt 4004) │            │
│ └─────┬─────┘    └─────┬─────┘    └─────┬─────┘    └─────┬─────┘            │
│       │                │                │                │                  │
│       ▼                ▼                ▼                ▼                  │
│ ┌──────────────────────────────────────────────────────────────┐            │
│ │                       PostgreSQL (Port 5432)                 │            │
│ │ (Databases: identity_db, interview_db, ai_voice_db, learning_db)          │
│ └──────────────────────────────────────────────────────────────┘            │
│                                         │                                   │
│                                         ▼                                   │
│                         ┌──────────────────────────────┐                    │
│                         │       Redis (Port 6379)      │                    │
│                         └──────────────────────────────┘                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Port Mapping & Service Registry

| Service / Container | Internal Port | Host Port (Dev) | Description |
| :--- | :--- | :--- | :--- |
| **API Gateway** | 4000 | `4000` | Ingress Proxy, JWT Verification, WebSocket Routing |
| **Candidate Web App** | 3000 | `3000` | Next.js Candidate Portal |
| **Admin Web App** | 3001 | `3001` | Next.js Admin Management Portal |
| **Identity Service** | 4001 | `4001` (Internal) | Auth, Profiles, RBAC |
| **Interview Service** | 4002 | `4002` (Internal) | Lifecycle, Questions, Scorecards |
| **AI + Voice Service** | 4003 | `4003` (Internal) | Real-time Voice STT/TTS & LLM Agent |
| **Learning Service** | 4004 | `4004` (Internal) | Courses, Lessons, Quizzes, Recommendations |
| **PostgreSQL** | 5432 | `5432` | Isolated relational databases per service |
| **Redis** | 6379 | `6379` | In-memory session buffers & rate limiter |

---

## 3. Environment Configuration Strategy

Environment variables are organized into clean `.env` templates:

### Root `.env.example`:
```bash
# Environment Mode
NODE_ENV=development
APP_DOMAIN=localhost

# PostgreSQL Shared Instance
POSTGRES_USER=interviewai_admin
POSTGRES_PASSWORD=super_secret_local_dev_pw
POSTGRES_HOST=postgres
POSTGRES_PORT=5432

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=

# Security & JWT
JWT_ACCESS_SECRET=local_access_secret_key_32_bytes_min
JWT_REFRESH_SECRET=local_refresh_secret_key_32_bytes_min
INTERNAL_SERVICE_KEY=local_internal_inter_service_api_key

# AI & Speech External Providers
DEEPGRAM_API_KEY=your_deepgram_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
OPENAI_API_KEY=your_openai_api_key
CARTESIA_API_KEY=your_cartesia_api_key
```

---

## 4. Health Checks & Observability

Each service implements a standard `/health` endpoint:
- **`GET /health/live`**: Returns `200 OK` if the process is running.
- **`GET /health/ready`**: Verifies database connectivity and Redis connection.

```json
{
  "status": "healthy",
  "service": "ai-voice-service",
  "version": "1.0.0",
  "uptime": 3600,
  "checks": {
    "database": "connected",
    "redis": "connected",
    "stt_provider": "ready",
    "tts_provider": "ready"
  }
}
```
