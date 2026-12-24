# FDE ASCENSION — Platform Summary & Complete Study Guide

> **From Foundation to Production.**  
> Your personal interactive 3D Forward Deployed Engineer (FDE) career development platform — built directly from your **AI Career Workshops Evaluation.pdf** curriculum framework.

- **Live App (Local Dev):** `http://localhost:5174/` *(or `http://localhost:5173/` when free)*
- **Local SQLite API:** `http://127.0.0.1:3001`
- **GitHub Repository:** https://github.com/Thenamudhan666/Pathway-To-FDE-Forward-Deployed-Engineer- (`main`, commit `2a52507`)
- **Last Verified Date for Certifications & Stack:** `2026-12-24`

---

## Part 1: What Was Built (Platform & Engineering Summary)

### 1.1 The Central 3D Construction Experience (Stages 0 → 7)
Instead of a plain checklist LMS, your career progress physically constructs an interactive futuristic engineering headquarters powered by **Three.js**, **React Three Fiber**, and **Drei**:

- **Starts strictly at Stage 0 — Empty Construction Site** with **zero fake or preloaded progress** (*"Every great engineer starts with a foundation."*), surveyed plot markings, concrete perimeter curb, animated tower crane, construction equipment, and the `FDE ASCENSION` monument sign.
- **24 trackable architectural components** mapped to **weighted skill mastery, prerequisites, practical labs, production projects, verified pro certifications, and evidence-gated readiness checks** inside `src/engine/constructionEngine.ts`.
- **6 independently evolving 3D Competency Wings** arranged around the **Central Atrium** (which displays illuminated monoliths for confirmed professional certifications) and topped by the **Stage 7 FDE Command Spire**.
- **Interactive 3D Controls:** Orbit/zoom, camera viewpoints (`Aerial`, `Ground Walk`, `Central Atrium`, or click any wing), lighting presets (`Daylight`, `Dawn`, `Twilight`), floor filters (`ALL`, `FND`, `L1`–`L3`), **Interior X-Ray Cutaway**, and an optional **read-only Blueprint Vision preview slider** in Explore Building so you can preview future stages without altering your actual progress.
- **Native WebGL Labels:** All hover/selection wing identifiers use Three.js `<Billboard>` / `<Text>` components for zero DOM-portal unmount errors.

| Stage | Architectural Stage Name | Core Construction Components |
| :--- | :--- | :--- |
| **0** | Empty Construction Site | Surveyed plot, boundary curb, tower crane, `FDE ASCENSION` monument |
| **1** | Foundation Construction | Excavation & footings, reinforced concrete slab, steel rebar core |
| **2** | Concrete Structural Frame | SDE concrete columns/beams, AI wing structural columns, floor slabs & stairs |
| **3** | Walls, Floors & Architecture | SDE precast walls/partitions, AI wing lab shell, Customer pavilion shell |
| **4** | Technical Infrastructure | Electrical/network/cloud grid, MLOps GPU server room, RAG knowledge lab, Agentic & MCP lab |
| **5** | Exterior Finishing | Solutions Architecture sky studio, AI Consulting pavilion, curtain-wall glass cladding, landscaping & lighting |
| **6** | Interior Finishing & Furnishing | SDE workstations, AI research holo-tables, executive demo theatre, architecture holo studio, consulting boardroom, atrium cert gallery |
| **7** | Complete FDE Headquarters | Crowned FDE Command Spire *(strictly requires all 20 evidence-backed readiness gates, production projects & flagship deliveries — never courses alone)* |

### 1.2 Full-Stack Architecture & Persistence
- **Frontend:** React 19, TypeScript (strict), Tailwind CSS v4, Zustand, Lucide React, Framer Motion (available in dependencies).
- **3D Visualization:** Three.js (`r176`), `@react-three/fiber` (`9.x`), `@react-three/drei` (`10.x`).
- **Real Persistent Backend (`server/index.mjs`):** Built-in Node.js `node:sqlite` relational database (`data/fde-ascension.db`) with WAL mode, foreign keys, parameterized queries across all user progress tables, salted `scrypt` password hashing, and SHA-256-hashed bearer session tokens.
- **Replaceable Repository Layer (`src/services/storageAdapter.ts`):** Automatically connects to the SQLite API server when running, with a reliable multi-user **Local Browser Vault** offline fallback and full **JSON Backup Export / Restore** in Settings.
- **Production PostgreSQL / Supabase Schema:** Complete 18-entity migration with Row-Level Security (RLS) policies ready in `supabase/migrations/001_fde_ascension_schema.sql`.
- **Evidence Guardrails:**
  - Skills cannot be marked `Production Ready` or `Mastered` without practical evidence (GitHub link, evidence URL, or detailed notes of at least 20 characters).
  - Certifications only illuminate Atrium monoliths after explicit **Confirm Official Pass** verification.
  - Stage 7 (`FDE Career Ready`) refuses to unlock from completed courses alone — it requires verified production projects, labs, and **20/20** evidence-backed readiness gates.

### 1.3 All 18 Navigation Sections

| # | Section | Route | Purpose |
| :--- | :--- | :--- | :--- |
| 1 | **Home — Building Construction** | `#/` | Full-bleed 3D construction site, current stage monument, next upgrade requirements, lighting & wing dock |
| 2 | **Career Dashboard** | `#/dashboard` | Dynamically computed KPIs, 6 wing progress cards, next locked upgrades, readiness blockers & 11 career milestones |
| 3 | **Explore Building** | `#/explore` | Interactive 3D campus explorer with floor filters, X-Ray cutaway, room inspector, 24-component map & read-only Blueprint Vision slider |
| 4 | **FDE Master Roadmap** | `#/roadmap` | Interactive 3-pillar Venn diagram, role comparison matrix (vs SDE/MLE/AIE/SA/TC), 6-stage delivery lifecycle, 5 dependency tracks, 12-framework agent matrix, **64 tools** & **64 ranked resources** |
| 5 | **Software Engineering** | `#/wing/sde` | Wing 1 — **89** trackable SDE skills (Domains A–F) |
| 6 | **AI Solutionist** | `#/wing/ai` | Wing 2 — **169** trackable AI, ML, DL, LLM, RAG, Agentic & MCP skills (Domains A–J) |
| 7 | **Customer-Facing Partner** | `#/wing/customer` | Wing 3 — **55** trackable skills with role-play simulations, case studies & assessment gates (Domains A–F) |
| 8 | **AI Systems & MLOps** | `#/wing/mlops` | Wing 4 (SDE × AI overlap) — **23** production ML/LLM infra skills |
| 9 | **Solutions Architecture** | `#/wing/architecture` | Wing 5 (SDE × Customer overlap) — **20** enterprise & cloud architecture skills |
| 10 | **AI Consulting** | `#/wing/consulting` | Wing 6 (AI × Customer overlap) — **15** AI readiness, ROI & governance skills |
| 11 | **Projects** | `#/projects` | **37** production-grade projects with 26-field blueprints, stage checklists, 10-point AI prod checklist & repo/demo links |
| 12 | **Certifications** | `#/certifications` | **24** active pro/vendor certs (verified `2026-12-24`), **6** retired/retiring warnings, credential tiers & Atrium monolith gallery |
| 13 | **Practical Labs** | `#/labs` | **42** timed hands-on labs with built-in stopwatch, pass checklists & evidence URL tracking |
| 14 | **Interview Preparation** | `#/interviews` | **56** interview questions across 14 categories, interviewer rubrics, follow-up probes & timed 5-question **Mock Interview Mode** |
| 15 | **52-Week Plan** | `#/plan` | Adaptive 12-month execution roadmap with weekly study-hours slider recalculating projected completion dates |
| 16 | **Career Readiness** | `#/readiness` | **20**-competency evidence-based readiness rubric and self-audit gate engine |
| 17 | **Learning History** | `#/history` | Focused study session logger (no punitive streaks) & chronological Construction Evolution Timeline |
| 18 | **Settings** | `#/settings` | Account Sign In / Sync, active DB status, 3D graphics/lighting defaults, JSON Backup Export/Restore & Stage 0 reset |

### 1.4 Verification & Repository Status
- **Typecheck (`npm run typecheck`):** Passed with zero errors.
- **Automated Tests (`npm test`):** `7/7` tests passed in `src/__tests__/fdeAscension.test.ts` validating exact PDF counts (`89+169+55+23+20+15 = 371` unique skills, `37` projects, `24+6` certs, `42` labs, `56` interviews, `20` readiness gates, `52` weeks, `64` tools, `64` resources), Stage 0 empty baseline, Stage 1 foundation unlock, Stage 7 refusal for courses-only completion, and Stage 7 full evidence unlock.
- **Production Build (`npm run build`):** Built cleanly to `dist/`.
- **SQLite API Persistence E2E:** Verified `register → save skill → logout (revoked token returns 401) → login → persisted skill reloaded`.
- **Live Browser QA (`http://localhost:5174/`):** Verified Stage 0 scene, Room Inspector, Stage 7 Blueprint Vision preview, skill persistence across full page reload, 52-week dynamic date recalculation, all 18 sections, clean reset to Stage 0, and **zero console errors**.
- **GitHub:** Initialized on `main`, cleaned `.gitignore` (excluding `node_modules/`, `dist/`, `data/*.db*`, `*.tsbuildinfo`, `.env*`), added `README.md`, committed (`2a52507`), and pushed to `origin/main`.

### 1.5 Quick Start Commands
```powershell
# Start both the SQLite API (port 3001) and Vite frontend
npm run dev

# Verification commands
npm run typecheck
npm test
npm run build
```
> **Tip:** Click **Sign In / Sync** in the top bar (or in **Settings**) to create an account bound to your local SQLite database, and periodically use **Export Full JSON Backup** in **Settings** for portable backups.

---

## Part 2: Everything You Need to Study from FDE ASCENSION

A Forward Deployed Engineer splits time roughly **50–60% hands-on production engineering** and **40–50% architecture, scoping, and embedded client delivery**. Follow the dependency sequence below rather than jumping randomly between tools.

```mermaid
flowchart LR
    S0["Stage 0: Site Init"] --> S1["Stage 1: Foundation (Python, TS, SQL, Git, Linux, Math)"]
    S1 --> S2["Stage 2: Core Frame (DSA, OOP, FastAPI, Postgres, ML)"]
    S2 --> S3["Stage 3: Walls & Labs (React/AI UI, DL, LLMs, Discovery)"]
    S3 --> S4["Stage 4: Tech Infra (Docker, K8s, Cloud, RAG, Agents, MCP, MLOps)"]
    S4 --> S5["Stage 5: Finishing (Solutions Arch, AI Consulting, Evals, Security)"]
    S5 --> S6["Stage 6: Operational (Prod Projects, Pro Certs, Demo Theatre)"]
    S6 --> S7["Stage 7: FDE Ready (20/20 Evidence Gates + Flagship Deliveries)"]
```

### 2.1 The 371 Skills Across Six Competency Wings

#### Wing 1 — Software Development Engineering (SDE · 89 Skills)
*Objective: Engineer reliable, scalable, secure, maintainable, production-grade software.*

| Domain | Count | Must Learn Core Skills | Should Learn / Advanced / Optional |
| :--- | :---: | :--- | :--- |
| **A. Programming Foundations** | 14 | Python (beginner to adv, typing/uv/ruff/mypy), JavaScript & TypeScript, OOP, DSA (150+ target), Problem Solving, Exception Handling, Concurrency & Parallelism, Asyncio, Clean Code | Java, Functional Programming, Memory Management, Design Patterns, SOLID Principles |
| **B. Backend Engineering** | 16 | FastAPI, REST API Development, WebSockets & SSE, AuthN/AuthZ, JWT & OAuth 2.0 / OIDC (PKCE), Rate Limiting (Redis Lua), Background Jobs, Message Queues | Django, Node.js, Express.js, API Versioning, Microservices, Event-Driven Architecture *(Flask, GraphQL: Optional)* |
| **C. Databases & Data Engineering** | 14 | PostgreSQL (incl. pgvector & RLS), Redis, SQL & Advanced SQL, Database Design, Indexing, Query Optimization (`EXPLAIN ANALYZE`), Transactions, ACID & Isolation, Migrations (Alembic), Vector DB Foundations | MongoDB, Normalization, OLTP/OLAP Data Modeling *(MySQL: Optional delta)* |
| **D. Frontend Engineering** | 12 | Browser JS/DOM & Streams, TypeScript (Frontend), React, API Integration, Modern AI UI (streaming, citations, HITL controls) | HTML5, CSS3/Tailwind, Next.js, State Mgmt (TanStack/Zustand), Component Architecture, Responsive Design *(Frontend Perf: Optional)* |
| **E. Software Architecture** | 14 | Modular Monolith, System Design, LLD, HLD (C4 & ADRs), Scalability, Fault Tolerance, Caching, Design Trade-Offs | Microservices, Distributed Systems, DDD, Reliability & SLOs, Load Balancing, API & AI Gateway (LiteLLM) |
| **F. Production Engineering** | 19 | Git & GitHub, GitHub Actions, CI/CD, Docker (multi-stage non-root), Kubernetes, Linux, IaC, Terraform (1.12+), Cloud Deployment, Structured Logging, Monitoring (Prometheus/Grafana), Unit & Integration Testing, Debugging, AppSec (OWASP/Trivy/gitleaks) | Shell Scripting, OpenTelemetry (OTel), E2E Testing (Playwright), Performance Engineering (k6) |

#### Wing 2 — AI Solutionist (169 Skills)
*Objective: Design, build, evaluate, deploy, and optimize intelligent AI, RAG, Agentic & MCP systems.*

| Domain | Count | Must Learn Core Skills | Should Learn / Advanced / Optional |
| :--- | :---: | :--- | :--- |
| **A. Math & ML Foundations** | 20 | Linear Algebra, Calculus, Probability, Statistics, Supervised Learning, Classification, Regression, Gradient Boosting, XGBoost/LightGBM (+ SHAP), Feature Engineering, Model Evaluation, Cross-Validation, Over/Underfitting | Optimization, Unsupervised Learning, Clustering, Decision Trees, Random Forest, Hyperparameter Tuning *(RL/DPO: Optional)* |
| **B. Deep Learning** | 17 | MLPs, Backprop/Autograd, Activations, Losses, DL Optimizers, Transformers, Attention Mechanisms, Embeddings, Transfer Learning, PyTorch, Hugging Face Ecosystem | CNNs, Fine-Tuning (general) *(RNN/LSTM/GRU, TensorFlow: Optional/legacy)* |
| **C. GenAI & LLM Engineering** | 21 | LLM Fundamentals, Tokenization, Context Windows & Context Eng, Prompt Eng, System Prompts, Structured Outputs, Function & Tool Calling, Model APIs (OpenAI, Gemini `google-genai`, Anthropic), Open-Weight LLMs, Model Routing, Model Eval, Hallucination Reduction | KV Cache Math, Quantization, SFT/DPO, LoRA/QLoRA *(Inference Opt: Adv Spec)* |
| **D. RAG & Vector DBs** | 23 | RAG Arch, Doc Ingestion (Docling), Chunking, Embedding Ops, Vector/Semantic Search, Hybrid (BM25+RRF), Metadata & ACL Pre-Filtering, Reranking, Query Rewriting, Context Assembly, RAG Eval, Prod RAG Pipelines, Qdrant (+ pgvector) | Agentic RAG, Multimodal RAG, FAISS, Chroma, Pinecone, Elasticsearch/OpenSearch *(Graph RAG: Adv Spec; Weaviate, Milvus: Optional)* |
| **E. Agentic AI Engineering** | 29 | Agent Fundamentals, Arch, ReAct, Planning, Tool Calling, Sandboxing (`--network=none`), Memory Overview, Short-Term, State/Context Mgmt, Autonomous Workflows, HITL (`interrupt()`), Agent Eval (`pass^k`), Observability (Langfuse), Error Recovery, Guardrails, Task Decomposition, Multi-Agent Systems, Supervisor, Orchestration, Stateful/Checkpointing | Long-Term Memory, Multi-Step Reasoning, Reflection, A2A Comm, Collaborative/Swarm, Interruptible *(Hierarchical, Real-Time Voice: Adv Spec)* |
| **F. Agentic Frameworks** | 9 | **Raw SDK + Loop**, **LangGraph** (primary), **Google ADK**, **OpenAI Agents SDK**, LangChain Core (adapters only) | LlamaIndex, CrewAI, PydanticAI / Vercel AI SDK *(AutoGen, Semantic Kernel, AWS Strands: Optional)* |
| **G. Model Context Protocol (MCP)** | 15 | Fundamentals, Arch, Client, Server (FastMCP), Resources, Tools, Transports (`stdio` + Streamable HTTP), Auth (OAuth 2.1/PKCE), Security, Integrations, Custom Server Dev, External System Integration | Host, Prompts, Production MCP Deployments |
| **H. CV & Multimodal AI** | 10 | OCR & Document Understanding, Vision-Language Models (VLMs) | Image Classification, Object Detection, STT/ASR, Multimodal Agents *(Segmentation, TTS, Audio, Video: Optional)* |
| **I. AI Eval & Reliability** | 15 | LLM Eval, RAG Eval, Agent Eval, Benchmarking, Accuracy, Precision/Recall/IR, Faithfulness, Groundedness, Latency (TTFT/ITL), Token Consumption, Cost Opt (FinOps), Prompt Injection Defense, Data Leakage Prevention, AI Security (OWASP LLM Top 10) | Responsible AI (NIST / EU AI Act / DPDP) |
| **J. AI App Engineering** | 10 | E2E AI App Dev, Prod Chatbots, Enterprise Assistants, Document Intelligence, AI Automation, AI Workflows, AI-Powered SaaS, AI APIs, AI Product Integration | Enterprise Knowledge Systems |

> **Agentic Frameworks Note (Tab 03B in `#/roadmap`):** Avoid deprecated `LLMChain` and `AgentExecutor`. Master **Raw SDK + Loop**, **LangGraph**, **Google ADK**, and **OpenAI Agents SDK** first, then pick adapters (`LlamaIndex`, `PydanticAI`, `Vercel AI SDK`) to fit each client's stack.

#### Wing 3 — Customer-Facing Partner (55 Skills + Role-Play Simulations)
*Objective: Diagnose ambiguous business problems, scope realistic pilots, run live demos under pressure, and own post-launch outcomes.*

| Domain | Count | Topics to Master | Key Simulation & Pass Gate |
| :--- | :---: | :--- | :--- |
| **A. Customer Discovery** | 9 | Business Requirements, Stakeholder Interviews, Requirement Gathering, Problem ID, RCA, Process Mapping, Workflow Analysis, Technical Discovery, PRD Docs | VP says *"Put GPT on our website"* → uncover KPI in 15 min without tech jargon. Gate: 1-page PRD + baseline + Non-Goals + MoSCoW. |
| **B. Technical Communication** | 8 | Explaining Tech Concepts, Tech/Arch Presentations, Docs, BLUF Writing, Client Demos, Exec Comm, Meeting Mgmt | 5-min demo where Wi-Fi drops at min 3 → recover in `<15s`. Gate: action-title slides + `<150-word` BLUF recap w/ owner + date. |
| **C. Solution Scoping** | 9 | Feasibility (5-axis), Scoping, PERT Estimation, Cost/TCO, RACI, Timelines, RAID Log, Trade-Offs, PoC Dev | Cut a 12-week wishlist into a 4-week Pilot keeping core ROI. Gate: explicit PoC exit criteria, PERT range & SME hours. |
| **D. Consulting & Business** | 9 | Business Analysis, MECE, ROI Calculation, CBA, Process Optimization (ESSA), AI Opportunity ID, Digital Transformation, Enterprise Integration, Impact Measurement | CFO challenges *"saving 10 min/day doesn't cut payroll"*. Gate: hard vs soft savings across Conservative / Base / Upside. |
| **E. Client Delivery** | 10 | Rapid Prototyping, Pilot Deployment, Onboarding, PRR Planning, Prod Rollout, UAT, Live Troubleshooting, Incident Mgmt, Feedback Loops, Post-Deployment Handoff | Primary LLM drops at peak traffic → 5-min update & fallback. Gate: blameless postmortem + 2 preventive actions + rollback drill. |
| **F. Professional Skills** | 10 | Critical Thinking, Problem Solving, Extreme Ownership, Adaptability, Decision Making (1-way vs 2-way), Ambiguity, Conflict Resolution, Cross-Functional Collab, Time Mgmt, Leadership | AE promised a 6-week feature in 2 weeks → align without throwing AE under the bus. Gate: quantified STAR stories. |

#### Wing 4 — AI Systems & MLOps (23 Skills · SDE × AI Overlap)
ML Model Deployment · Model Serving (`vLLM` / `SGLang` / `Triton` / `BentoML` / `ONNX`) · Model Monitoring · ML Pipelines · Experiment Tracking · Model Registry *(use **aliases**, not deprecated MLflow Stages)* · Feature Stores (`Feast` / point-in-time ASOF) · Data Versioning (`DVC` / `Iceberg`) · Model & Prompt Versioning · CI/CD/CT for ML · Continuous Training · Drift Detection (`PSI` / `KS` / embedding centroid) · Model Rollbacks (`<2m` revert) · GPU Infra (`L4` / `A100` / `H100` / `Modal`) · Distributed Inference (TP / KV-routing) · K8s for ML/GPU (`KEDA` / `startupProbe`) · Docker for ML/GPU · MLflow · Kubeflow Pipelines (`KFP v2`) · Airflow (`Prefect` / `Dagster`) · W&B & Weave · Cloud AI Services (`Bedrock` / `Vertex` / `Foundry`) · Production Model & LLM Observability (`Langfuse` / `Phoenix`).

#### Wing 5 — Solutions Architecture (20 Skills · SDE × Customer Overlap)
Enterprise Architecture · Cloud Well-Architected (+ GenAI Lens) · AWS (core 15) · Microsoft Azure · Google Cloud Platform · Distributed Systems (Arch) · API Architecture · Event-Driven Systems (`CDC` / `CloudEvents`) · Microservices Governance · Enterprise Integrations (`BYOC` / `PrivateLink`) · IAM (`OIDC` / `SSO` / `SCIM`) · Network Architecture (`VPC` / `CIDR` / `NAT` / `WAF`) · Data Architecture (`Lakehouse` / `Medallion`) · Enterprise AI Reference Architecture · Security Architecture (`KMS` / `CMEK` / `SOC2` / `GDPR` / `DPDP`) · High Availability (`Multi-AZ`) · Disaster Recovery (`RTO` / `RPO` / `PITR`) · Scalability & Capacity Planning · Modular IaC (`Checkov` / `Infracost`) · Architecture Documentation (`C4` / `arc42` / `ADRs`).

#### Wing 6 — AI Consulting (15 Skills · AI × Customer Overlap)
AI Readiness Assessments · Business Problem ID (AI Lens) · AI Opportunity Mapping · AI Feasibility Studies · AI Solution Design · AI Adoption Strategies · AI Transformation (Operating Model) · AI Cost Analysis (all hidden costs) · ROI Measurement (ramp & rework) · AI Governance (`NIST` / `ISO 42001` / `EU AI Act` / `DPDP`) · Enterprise AI Integration · Client Advisory · AI Product Strategy (moats & pricing) · Change Management (`ADKAR`) · AI Risk Assessment.

---

### 2.2 The 37 Production-Grade Portfolio Projects

Every major AI project in the platform enforces the **10-point Production Verification Checklist**: AuthN/AuthZ · Structured JSON Logging · Langfuse/OTel Monitoring · Retries & Fallback · Automated CI Evals · OWASP Security & Secret Scan · Scalability Load Check · Token/Compute Cost Metering · Docker + CI/CD HTTPS Deploy · `README` + `RUNBOOK` + `ADRs`.

- **SDE Projects (9):** Multi-Tenant Production SaaS App · Scalable REST API Platform · Distributed Job Processing System · Real-Time Collaboration App · Microservices E-Commerce Platform · Enterprise Authentication System · Event-Driven Backend (CDC/Search Sync) · Cloud-Native Application · Production Monitoring Platform.
- **AI Solutionist Projects (12):** **Production-Grade RAG System** · Enterprise Knowledge Assistant · Multi-Agent Research System · **Autonomous Business Workflow Agent** · **MCP-Powered AI Assistant** · Multi-Agent Customer Support Platform · AI Document Processing Pipeline · Real-Time Voice AI Agent · Multimodal AI Application · Agentic Data Analysis System · AI-Powered Decision Support System · **Production-Grade AI SaaS Platform (Flagship)**.
- **MLOps Projects (6):** Automated ML Deployment Pipeline · Model Monitoring Platform · Drift Detection System · Model Serving Infrastructure · Scalable Inference Platform (`vLLM` + K8s/KEDA) · End-to-End MLOps Pipeline.
- **Solutions Architecture Projects (5):** Enterprise Cloud Architecture · Highly Available Distributed System · **Secure Enterprise AI Architecture** · Multi-Tenant SaaS Architecture · Hybrid Cloud / BYOC AI Platform.
- **Consulting Projects (5):** Enterprise AI Readiness Assessment · AI Transformation Proposal · Client Problem-to-Solution Case Study · AI ROI Analysis & Financial Model · **End-to-End Client Deployment Simulation (Flagship)**.

---

### 2.3 Certifications to Target — & Exams to Avoid (Verified `2026-12-24`)

*Official base US exam fees exclude local taxes (e.g., 18% GST in India). Always verify regional checkout pricing on the issuing portal.*

**Highest-Priority Active Certifications for FDEs (24 active in app):**
- **Cloud & Architecture:** AWS Solutions Architect – Associate (`SAA-C03`, \$150 USD) · AWS Solutions Architect – Pro (`SAP-C02`, \$300 USD) · Google Cloud Professional Cloud Architect (`PCA`, \$200 USD) · HashiCorp Terraform Associate (`TA-004`, \$70.50 USD) · Cisco CCNA (`200-301`, \$300 USD).
- **SDE & Linux/K8s:** AWS Developer – Associate (`DVA-C02`, \$150 USD) · Azure AI Cloud Developer Assoc. (`AI-200`) · Certified Kubernetes Administrator (`CKA`, \$445 USD, live CLI lab) · Red Hat RHCSA (`EX200`, ~\$500 USD / live lab).
- **AI, Agentic & RAG:** Google Cloud Professional Agentic Architect (`PAA`, \$200 USD, exam + 2 mandatory live labs) · Azure AI Apps & Agents Developer Assoc. (`AI-103`) · Databricks GenAI Engineer Assoc. (`GenAI-A`, \$200 USD) · NVIDIA `NCA-GENL` (\$125 USD) / `NCP-GENL` (\$200 USD) / `NCP-AAI` (\$200 USD).
- **MLOps & Consulting:** AWS ML Engineer – Associate (`MLA-C01`, \$150 USD) · MLOps Engineer Assoc. (`AI-300`) · Google Cloud Professional ML Engineer (`PMLE`, \$200 USD) · Databricks ML Associate (`MLA`, \$200 USD) · NVIDIA `NCA-AIIO` (\$125 USD) / `NCP-AII` (\$400 USD) · AWS AI Practitioner (`AIF-C01`, \$100 USD) · Azure AI Fundamentals (`AI-901`, \$99 USD) · Google Cloud Generative AI Leader (`GAIL`, \$99 USD).

> **DO NOT BOOK — Recently Retired / Retiring Exams:**
> | Retired Exam | Status | Book This Instead |
> | :--- | :--- | :--- |
> | `AI-102` | Retired June 30, 2026 | **`AI-103`** (Azure AI Apps & Agents Developer Assoc.) |
> | `AI-900` | Retired June 30, 2026 | **`AI-901`** (Azure AI Fundamentals) |
> | `DP-100` | Retired June 1, 2026 | **`AI-300`** (MLOps Engineer Assoc.) |
> | `AZ-204` | Retired July 31, 2026 | **`AI-200`** (Azure AI Cloud Developer Assoc.) |
> | `AZ-400` | Retiring Feb 1, 2027 | Verify replacement path before booking |
> | `TA-003` | Replaced Jan 2026 | **`TA-004`** (Terraform 1.12) |

**Credential Rule:** Never equate course-completion badges (Udemy, YouTube, short courses) with proctored professional certifications. Use short courses to ship real projects — list the **shipped project** as proof of skill.

---

### 2.4 Practical Labs (42) & Interview Prep (56 + Mock Mode)
- **42 Timed Practical Labs (`#/labs`):**
  - SDE (10): Typed async CLI, Postgres RLS drill, Redis Lua limiter, OAuth 2.0/PKCE + JWKS, `EXPLAIN ANALYZE` surgery, `SKIP LOCKED` queue, React streaming UI, Docker/Trivy hardening, OTel/Jaeger triage, 30-min incident postmortem.
  - AI Solutionist (15): Leak-free XGBoost+SHAP, micrograd+nanoGPT, 3-model Pareto benchmark, Docling PDF tables, Hybrid BM25+RRF+rerank, pre-filtered ACL audit, Raw-Python ReAct loop, LangGraph+PostgresSaver+HITL, Google ADK + `adk eval`, remote Streamable HTTP FastMCP + OAuth 2.1, `--network=none` sandbox, `pass^3` simulated-user harness, OWASP/Presidio red-team drill, hybrid digital/VLM invoice math, self-hosted Langfuse flywheel.
  - Customer-Facing (6), MLOps (4), Solutions Architecture (4), AI Consulting (3).
- **56 Interview Questions (`#/interviews`):** 4 questions in each of **14 categories** (`DSA`, `Python`, `Backend`, `System Design`, `LLD`, `HLD`, `LLMs`, `RAG`, `Agentic AI`, `MCP`, `MLOps`, `Cloud Architecture`, `Customer-Facing`, `Behavioral`), plus a timed 5-question **Mock Interview Mode**.

---

### 2.5 Adaptive 52-Week / 12-Month Execution Plan Summary
*(Default: **20 hrs/week ≈ 2.5–3 hrs/day** — adjust the slider in `#/plan` to auto-recalculate dates)*

| Months | Weeks | Phase | Primary Focus | Key Gate / Deliverable |
| :--- | :--- | :--- | :--- | :--- |
| **M1–M2** | W1–W8 | 1. SDE Core | Python (adv), Git, Linux, SQL/Postgres, DSA (first 75), FastAPI, REST, pytest | Live Dockerized REST API + 85% pytest + 75 DSA |
| **M3** | W9–W13 | 2. Backend + UI | Auth/OAuth2/PKCE, Postgres RLS, Redis, Queues, TS/React/Next.js streaming UI | Enterprise Auth System + streaming AI UI, zero tenant leaks |
| **M4** | W14–W17 | 3. Cloud & Prod | Multi-stage Docker, GitHub Actions OIDC, AWS/GCP, Terraform, OTel/Jaeger, K8s | Cloud-Native App + Monitoring Platform over HTTPS + alerts |
| **M5** | W18–W21 | 4. ML & DL Core | Math for ML, sklearn, XGBoost/SHAP, PyTorch, Transformers, MLflow `@champion` | Leak-free pipeline + nanoGPT/micrograd + MLflow registry |
| **M6** | W22–W26 | 5. LLMs & RAG | 3-model bench, prompt caching, Docling, hybrid BM25+Qdrant+rerank+ACLs, evals | Deployed hybrid+rerank+ACL RAG w/ CI eval suite |
| **M7** | W27–W30 | 6. Agentic AI & Frameworks | Raw ReAct loop, LangGraph+PostgresSaver+HITL, Google ADK, OpenAI Agents SDK, `pass^3` | Stateful agent w/ HITL + `pass^3` >= 85% |
| **M8** | W31–W34 | 7. MCP & AI Security | Remote Streamable HTTP FastMCP + OAuth 2.1, multimodal/VLM, OWASP LLM, Presidio | OAuth MCP server + 0/20 red-team bypasses |
| **M9** | W35–W38 | 8. AI Systems & MLOps | ONNX/BentoML, vLLM + quantization + K8s/KEDA, drift (PSI/KS/embedding), CT | CI eval gate + drift webhooks + `<2m` rollback drill |
| **M10** | W39–W42 | 9. Solutions Architecture | Multi-AZ IaC, BYOC/PrivateLink, HA/DR (PITR), C4/DFD/ADRs, cloud cert sprint | CISO-ready C4 + 5 ADRs + 12 HLD/LLD docs |
| **M11** | W43–W46 | 10. Customer & Consulting | Discovery, 2-page PRD, BLUF, live demos, PERT/RAID, CFO ROI model, governance | Readiness radar + 6-slide deck + CFO-defensible ROI model |
| **M12** | W47–W52 | 11. Capstone & FDE Readiness | Flagship AI SaaS, Client Deployment Simulation (PRR/SEV1/QBR), 150 DSA, mocks | **20/20 Readiness Gates passed → Stage 7 HQ operational** |

---

### 2.6 The 20 Evidence-Based Career Readiness Gates

*Courses and exams alone NEVER unlock `READY`. Every gate requires demonstrable evidence scored `0–5` meeting its Minimum Gate.*

| # | Competency | Assessment Method | Required Evidence | Min Gate |
| :-: | :--- | :--- | :--- | :-: |
| 1 | Programming (Python/TS) | Timed coding + code review | Clean typed repo (ruff/mypy) + 150 DSA solved | **4** |
| 2 | Software Engineering | Repo audit + LLD | Modular repo, design patterns, SOLID, unit tests | **4** |
| 3 | Backend Engineering | Live build + load test | FastAPI + Postgres + Redis + Auth/OAuth + queues | **4** |
| 4 | Frontend Integration | Live demo + E2E test | React/Next.js streaming AI UI w/ citations & HITL | **3** |
| 5 | System Design | 45-min whiteboard + doc | 12 HLD/LLD docs (C4, math, failure modes, ADRs) | **4** |
| 6 | AI & ML Foundations | Ablation + eval audit | Leak-free pipeline, GBDT/SHAP, PyTorch basics | **3** |
| 7 | LLM Engineering | Eval + cost comparison | Structured outputs, routing, caching, 3-model bench | **4** |
| 8 | RAG Engineering | Recall/faithfulness audit | Deployed hybrid+rerank+ACL RAG w/ eval suite | **4** |
| 9 | Agentic AI | Trajectory + crash test | Stateful LangGraph/ADK agent w/ HITL & `pass^k` | **4** |
| 10 | MCP | Build + security review | Custom remote Streamable HTTP MCP w/ OAuth 2.1 | **4** |
| 11 | MLOps | Rollback + CI/CD drill | MLflow/Langfuse, CI eval gate, drift check, `<2m` revert | **3** |
| 12 | Cloud | Live deploy + teardown | Multi-tier AWS or GCP stack provisioned via IaC | **4** |
| 13 | Deployment | Fresh clone + prod URL | Multi-stage Docker, K8s/ECS/Cloud Run, CI/CD, TLS | **4** |
| 14 | Security | Threat model + scan | Zero secrets, Trivy/gitleaks, OWASP LLM threat model | **3** |
| 15 | Debugging | Timed incident triage | Reproducer + trace diagnosis + blameless postmortem | **4** |
| 16 | Customer Discovery | 15-min mock interview | 2-page PRD, As-Is/To-Be swimlane, tech discovery doc | **4** |
| 17 | Technical Communication | Recorded 5-min demo/deck | 2 Loom demos + BLUF emails + README/RUNBOOK | **4** |
| 18 | Solution Architecture | Architecture review Q&A | CISO-ready Secure AI C4 + 5 ADRs + cost sheet | **3** |
| 19 | Consulting & ROI | Case + spreadsheet audit | Editable ROI/payback model + readiness report | **3** |
| 20 | Production Ownership | End-to-end PRR audit | Completed 25-item PRR, SLOs, alerts, handoff pack | **4** |

---

### 2.7 What to Do First (Unlocking Stage 1 — Foundation Construction)

To watch your empty plot excavate and pour its first concrete foundation slab and rebar cage right away:

1. **Create your account** via **Sign In / Sync** so progress persists in SQLite across restarts.
2. **Excavation & Footings (`excavation_footings`):**
   - Advance **Python (Beginner to Advanced)** (`sde-a-01`) to **Practicing** (Proficiency ≥ 2).
   - Start at least **4** SDE Programming Foundation skills (`Domain A`) at **Learning+**.
3. **Reinforced Concrete Foundation Slab (`foundation_slab`):**
   - Advance **6** SDE Programming Foundation skills (`Domain A`) to **Practicing+** (Proficiency ≥ 2).
   - Start at least **3** of: **SQL & Advanced SQL**, **PostgreSQL**, **Git & GitHub**, **Linux**.
4. **Steel Rebar Core (`rebar_core`):**
   - Start at least **2** ML Math skills (`Linear Algebra`, `Calculus`, `Probability`, `Statistics`).
   - Complete your **first Practical Lab** (`Typed Python CLI & Async Fan-Out Aggregator` in `#/labs`).

### 2.8 Deprecated Tools to Avoid (Tracked in `#/roadmap` → Tools)
- Use **`google-genai`** (NOT deprecated `google-generativeai`).
- Use **LangGraph / Raw SDK / Google ADK / OpenAI Agents SDK** (NOT legacy `LLMChain` / `AgentExecutor`).
- Use **MLflow Model Aliases (`@champion`)** (NOT deprecated MLflow Stages).
- Use **MCP Streamable HTTP** (NOT legacy dual-endpoint HTTP+SSE transport).
- Prioritize **Tier 1 Official Docs** (Python, FastAPI, PostgreSQL, React, Next.js, Docker, Kubernetes, Terraform, PyTorch, Hugging Face, Anthropic, Gemini, OpenAI, LangGraph, Google ADK, MCP, Qdrant, Docling, MLflow, vLLM, Langfuse, OWASP/NIST) over scattered tutorial videos.

---

*FDE ASCENSION — Learn. Build. Deploy. Evolve.*
