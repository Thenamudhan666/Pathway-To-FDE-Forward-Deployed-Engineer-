# FDE ASCENSION
### From Foundation to Production

An interactive 3D Forward Deployed Engineer (FDE) career development platform that transforms a comprehensive engineering, AI, MLOps, architecture, and client-delivery framework into a progressively constructed headquarters.

> **"Every great engineer starts with a foundation."**

---

## Core Concept: Build Your Career Like a Building

Progress starts at **Stage 0 — Empty Construction Site** with zero artificial progress preloaded. As you master skills, complete practical labs, ship production projects, earn verified certifications, and pass evidence-based readiness audits, your campus evolves across **8 architectural stages**:

| Stage | Name | Unlocked By |
| --- | --- | --- |
| **0** | Empty Construction Site | Default starting state |
| **1** | Foundation Construction | Python, CS/SQL/Git/Linux foundations, ML math, first lab |
| **2** | Concrete Structural Frame | Core SDE, Backend/DB, ML foundations, 3+ labs |
| **3** | Walls, Floors & Architecture | Full-stack SDE, Deep Learning/LLMs, Customer Discovery, first SDE project |
| **4** | Technical Infrastructure | Docker/K8s/Terraform/Cloud, MLOps server vault, RAG & Agentic/MCP labs |
| **5** | Exterior Finishing | Solutions Architecture studio, AI Consulting pavilion, eval/security, 5+ projects |
| **6** | Interior Finishing & Furnishing | Wing workstations, research equipment, demo theatre, verified pro cert monolith |
| **7** | Complete FDE Headquarters | All 20 evidence-gated readiness competencies, flagship AI SaaS & client simulation |

### Six Interconnected Competency Wings

1. **Software Development Engineering (SDE)** — 89 skills (Domains A–F)
2. **AI Solutionist** — 169 skills (Domains A–J: ML, DL, LLMs, RAG, Agentic AI, Frameworks, MCP, Multimodal, Eval/Security, AI Apps)
3. **Customer-Facing Partner** — 55 skills (Domains A–F with role-play simulations, case studies, and assessment gates)
4. **AI Systems & MLOps** — 23 skills (Overlapping Specialization A: SDE × AI)
5. **Solutions Architecture** — 20 skills (Overlapping Specialization B: SDE × Customer)
6. **AI Consulting** — 15 skills (Overlapping Specialization C: AI × Customer)

---

## Curriculum & Platform Scope

- **371** unique trackable skills with 6 learning statuses, 0–5 proficiency scores, prerequisites, cross-wing links, evidence verification, notes, and official documentation
- **37** production-grade projects across SDE (9), AI Solutionist (12), MLOps (6), Solutions Architecture (5), and Consulting (5) with implementation stages and a 10-point AI production checklist
- **30** certifications verified as of **2026-12-24** (24 active pro/vendor certifications + 6 recently retired/retiring exams flagged Do Not Book) with Atrium achievement monoliths
- **42** timed practical labs with built-in stopwatch and pass checklists
- **56** interview questions across 14 categories with rubrics and a timed 5-question **Mock Interview Mode**
- **20** evidence-based Career Readiness competencies with strict minimum gates (courses alone never unlock Stage 7)
- **52-week** adaptive execution plan with editable weekly study hours recalculating projected completion dates
- **64** tools & technologies with maturity status (`Established` / `Emerging` / `Deprecated`)
- **64** ranked authoritative learning resources across 7 tiers
- **12** agentic AI frameworks side-by-side comparison matrix
- **Interactive 3D Explorer** with Daylight/Dawn/Twilight lighting, floor filters, X-Ray interior cutaway, clickable wings/rooms, and a read-only Blueprint Vision preview slider

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Zustand, Lucide React
- **3D Visualization:** Three.js, React Three Fiber, Drei
- **Persistence:** Node.js `node:sqlite` REST API (`server/index.mjs`) with `scrypt` password hashing and hashed bearer session tokens, automatic multi-user local browser vault fallback, and full JSON backup export/restore
- **PostgreSQL / Supabase Schema:** Complete 18-entity RLS migration provided in `supabase/migrations/001_fde_ascension_schema.sql`

---

## Quick Start

### Prerequisites
- Node.js 22+ (required for built-in `node:sqlite`)
- npm 10+

### Install & Run

```bash
npm install
npm run dev
```

This starts:
- **SQLite API server:** `http://127.0.0.1:3001`
- **Vite dev server:** `http://localhost:5173` (or the next free port if 5173 is in use)

### Scripts

```bash
npm run typecheck   # TypeScript strict type checking
npm test            # Vitest unit tests (curriculum integrity & construction engine)
npm run build       # Production build to dist/
npm run dev:web     # Frontend only (uses local vault fallback if API is offline)
npm run dev:api     # SQLite backend server only
```

---

## Project Structure

```text
├── server/
│   └── index.mjs                          # Node.js SQLite API server + auth
├── supabase/migrations/
│   └── 001_fde_ascension_schema.sql       # PostgreSQL / Supabase RLS schema
└── src/
    ├── components/
    │   ├── building/                      # 3D campus, wings, spire & camera controller
    │   ├── common/                        # Skill drawer, room inspector, auth modal
    │   └── layout/                        # App shell & 18-section navigation
    ├── data/                              # Complete PDF-derived curriculum databases
    │   ├── skills/                        # 371 skills across 6 wings
    │   ├── wings.ts                       # Wings, Venn matrix, lifecycle, 12 frameworks
    │   ├── projects.ts                    # 37 production projects
    │   ├── certifications.ts              # 24 active + 6 retired certifications
    │   ├── labsAndInterviews.ts           # 42 labs & 56 interview questions
    │   └── readinessAndPlan.ts            # 20 competencies, 52-week plan, 64 tools/resources
    ├── engine/constructionEngine.ts       # Weighted 8-stage progress & readiness evaluator
    ├── pages/                             # All application views
    ├── services/storageAdapter.ts         # Replaceable DataRepository (SQLite / local vault)
    ├── store/useCareerStore.ts            # Zustand state & upgrade detection
    └── __tests__/fdeAscension.test.ts     # Automated verification suite
```

---

*FDE ASCENSION — Learn. Build. Deploy. Evolve.*
