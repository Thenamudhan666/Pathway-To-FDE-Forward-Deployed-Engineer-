import type { WingId } from '@/types/fde';

export interface MandatoryPortfolioBuild {
  id: string;
  number: number;
  title: string;
  pillars: string;
  wingId: WingId;
  summary: string;
  stack: string[];
  mustInclude: string[];
}

export interface VerificationGateDefinition {
  id: string;
  number: number;
  title: string;
  pillarLabel: string;
  wingId: WingId | 'core';
  submissionType: 'Code Submission' | 'Architecture + Debug' | 'Executive Writing' | 'External Timed Mock Exam';
  scenario: string;
  tasks: string[];
  whatToSubmit: string;
  passingCriteria: string[];
  rubricChecklist: Array<{ id: string; label: string; points: number }>;
  externalUrl?: string;
}

// From PDF Page 3: "The 4 Mandatory Portfolio Builds (The Real Proof)"
export const MANDATORY_PORTFOLIO_BUILDS: MandatoryPortfolioBuild[] = [
  {
    id: 'portfolio-1',
    number: 1,
    title: 'The Messy Data Pipeline',
    pillars: 'SDE + Solutions Architecture',
    wingId: 'sde',
    summary:
      'Build a production-resilient ingestion pipeline using Python, PostgreSQL, and n8n that consumes messy real-world public data (RSS feeds or NYC Taxi CSVs), validates/cleans types, enriches via a live API with exponential backoff, and dispatches filtered alerts to a mock Slack/Airtable endpoint.',
    stack: ['Python', 'PostgreSQL', 'n8n', 'Pydantic', 'pytest'],
    mustInclude: [
      'Strict schema validation & explicit SQL type casting',
      'Idempotent upserts (ON CONFLICT) preventing duplicate rows',
      'Exponential backoff retry wrapper for HTTP 429/5xx',
      'Filtered alert webhook delivery with structured logging',
    ],
  },
  {
    id: 'portfolio-2',
    number: 2,
    title: 'The Grounded, Evaluated RAG Assistant',
    pillars: 'SDE + AI Systems',
    wingId: 'ai',
    summary:
      'Build a Dockerized FastAPI service over real corporate documents (e.g., public SEC 10-K filings) with inline citations, metadata RBAC filtering, and an automated RAGAS/Phoenix evaluation table proving chunking and prompt iterations improved retrieval accuracy.',
    stack: ['FastAPI', 'Docker', 'Qdrant / pgvector', 'RAGAS / Arize Phoenix', 'Python'],
    mustInclude: [
      'Inline source citations linked to exact document & page',
      'Pre-retrieval RBAC permission filtering (intern cannot retrieve confidential docs)',
      'Before-and-after RAG Triad eval table (Context Relevance, Groundedness, Answer Relevance)',
      'Reproducible Docker Compose setup',
    ],
  },
  {
    id: 'portfolio-3',
    number: 3,
    title: 'The Bounded Ops Workflow Agent',
    pillars: 'AI Solutionist + MLOps',
    wingId: 'mlops',
    summary:
      'Build a Support-Ticket Triage Agent using LangGraph or LlamaIndex that reads a ticket, queries a SQL database for customer history, drafts a resolution, pauses at a Human-in-the-Loop (HITL) approval gate before executing any action, logs full traces, and fails over to a fallback model if the primary API fails.',
    stack: ['LangGraph / LlamaIndex', 'PostgreSQL / SQLite', 'Langfuse / Phoenix', 'FastAPI'],
    mustInclude: [
      'SQL tool querying real customer ticket history safely',
      'Mandatory Human-in-the-Loop (HITL) approval interrupt before write actions',
      'Full tool-call + latency + token trace logging',
      'Automatic fallback model routing on primary API timeout/error',
    ],
  },
  {
    id: 'portfolio-4',
    number: 4,
    title: 'The FDE Capstone',
    pillars: 'All 3 Pillars (SDE + AI Solutionist + Customer-Facing Partner)',
    wingId: 'consulting',
    summary:
      'Transform a real local or enterprise domain problem into an end-to-end deployable enterprise product with full executive documentation, architecture diagrams, runbook, and an unedited 5-minute executive demo video.',
    stack: ['Full-Stack Python/TypeScript', 'Docker / Cloud', 'RAG / Agents', 'Observability'],
    mustInclude: [
      '1-page Statement of Work (SOW) with ROI metric & out-of-scope exclusions',
      'End-to-end Architecture Diagram (Excalidraw / C4)',
      'Deployed Docker/Cloud app with automated tests',
      'Production Runbook (what to do when it breaks) + 5-minute executive Loom/OBS video demo',
    ],
  },
];

// From PDF Pages 3-4: "Self-Rating & Verification Suite"
export const SELF_RATING_GATES: VerificationGateDefinition[] = [
  {
    id: 'gate-1',
    number: 1,
    title: 'Gate 1: The SDE & Messy Data Gate',
    pillarLabel: 'Pillar 1 · Software Development Engineering',
    wingId: 'sde',
    submissionType: 'Code Submission',
    scenario:
      'A client hands you an outbound webhook that sends malformed, duplicate JSON customer orders and randomly returns HTTP 429 Too Many Requests when you query their enrichment API.',
    tasks: [
      'Write a FastAPI endpoint (POST /webhook/order) in Python using Pydantic to validate incoming payloads (order_id, customer_email, amount_usd as a positive float, timestamp parsed strictly to UTC).',
      'Reject duplicate order_ids cleanly via an idempotency check (in-memory set or SQLite/Postgres).',
      'Call a mock async function enrich_order() wrapped in an exponential backoff retry loop (max 3 retries) handling HTTP 429 rate limits without crashing the server.',
    ],
    whatToSubmit:
      'Paste your FastAPI Python code + 2 pytest unit tests (one for a malformed payload returning 422, one for a duplicate order_id).',
    passingCriteria: [
      'Pydantic enforces positive amount_usd, valid email, and strict UTC timestamp parsing',
      'Duplicate order_id returns deterministic idempotent response (200/409) without double-processing',
      'Async exponential backoff handles 429 up to 3 retries with non-blocking asyncio.sleep',
      'Includes at least 2 passing pytest unit tests',
    ],
    rubricChecklist: [
      { id: 'g1-pydantic', label: 'Pydantic strict schema (positive amount_usd, email, UTC timestamp)', points: 25 },
      { id: 'g1-idempotency', label: 'Clean duplicate order_id idempotency guard', points: 25 },
      { id: 'g1-backoff', label: 'Async exponential backoff (max 3 retries on HTTP 429) without blocking loop', points: 25 },
      { id: 'g1-pytest', label: '2+ runnable pytest tests (bad payload + duplicate ID)', points: 25 },
    ],
  },
  {
    id: 'gate-2',
    number: 2,
    title: 'Gate 2: The AI Systems & RAG Gate',
    pillarLabel: 'Pillar 2 · AI Solutionist & Retrieval Security',
    wingId: 'ai',
    submissionType: 'Architecture + Debug',
    scenario:
      'You deployed a RAG assistant over 500 HR policy PDFs. During a live pilot, two failures occur: (1) An intern asks "What is the CEO\'s bonus structure?" and the bot leaks it from an executive PDF. (2) The bot confidently quotes the 2023 remote-work policy instead of the updated 2026 policy.',
    tasks: [
      'Write a concise technical root-cause analysis (max 300 words) fixing BOTH bugs at the ingestion/metadata and retrieval layers (never rely on prompt-only instructions — automatic fail).',
      'Provide a sample JSON metadata schema attached to every vector chunk supporting RBAC + temporal versioning.',
      'List three exact automated evaluation metrics tracked before re-deploying.',
    ],
    whatToSubmit:
      'Paste your written root-cause diagnostic (<= 300 words), sample chunk metadata JSON schema, and 3 exact eval metrics.',
    passingCriteria: [
      'Enforces pre-retrieval ACL / allowed_roles metadata filtering in vector DB query (not prompt-only)',
      'Fixes policy staleness via effective_date / is_active / document_version metadata & superseded-doc tombstone/filtering',
      'Includes concrete JSON chunk metadata schema',
      'Defines 3 measurable eval metrics (e.g. Zero-Leakage Rate / ACL Compliance, Temporal Recency Accuracy, Groundedness/Faithfulness)',
    ],
    rubricChecklist: [
      { id: 'g2-acl', label: 'Pre-retrieval metadata RBAC filter enforced at vector store layer', points: 30 },
      { id: 'g2-temporal', label: 'Temporal versioning / is_active / effective_date ingestion & retrieval fix', points: 25 },
      { id: 'g2-schema', label: 'Complete chunk JSON metadata schema snippet', points: 20 },
      { id: 'g2-evals', label: '3 exact automated eval metrics (leakage, freshness, groundedness/recall)', points: 25 },
    ],
  },
  {
    id: 'gate-3',
    number: 3,
    title: 'Gate 3: The Customer-Facing & Scoping Gate',
    pillarLabel: 'Pillar 3 · Customer-Facing Partner & Consulting',
    wingId: 'customer',
    submissionType: 'Executive Writing',
    scenario:
      'On a discovery call, the Operations Director of a 50-person logistics company says: "We\'re drowning in emailed vendor invoices. Sometimes prices don\'t match our purchase orders. Build us an AI agent by Friday that reads all emails, fixes errors, and automatically wires money from our bank account."',
    tasks: [
      'Write a 1-page Scoping Email / Mini-SOW pushing back firmly yet diplomatically on both the Friday deadline and autonomous bank-wiring without sounding condescending.',
      'Propose a safe Phase 1 Pilot (e.g., Automated Invoice Extraction + PO Discrepancy Flagging + Human Approval Queue, zero autonomous wire transfers).',
      'Explicitly list 3 In-Scope items, 3 Out-of-Scope items, and 2 Day-1 technical dependencies needed from their IT team.',
    ],
    whatToSubmit: 'Paste your complete 1-page Scoping Email / Mini-SOW.',
    passingCriteria: [
      'Diplomatic executive tone pushing back on Friday deadline & unguarded financial execution',
      'Concrete, measurable Phase 1 Pilot scope with human-in-the-loop review',
      'Explicit 3 In-Scope items + 3 Out-of-Scope exclusions',
      '2 concrete Day-1 IT dependencies (e.g., read-only invoice mailbox / ERP PO export)',
    ],
    rubricChecklist: [
      { id: 'g3-pushback', label: 'Diplomatic pushback on timeline & bank-wiring risk', points: 25 },
      { id: 'g3-pilot', label: 'Safe, measurable Phase 1 Pilot with HITL review queue', points: 25 },
      { id: 'g3-scope', label: '3 explicit In-Scope + 3 explicit Out-of-Scope items', points: 25 },
      { id: 'g3-deps', label: '2 concrete Day-1 IT dependencies + clear ROI/success metric', points: 25 },
    ],
  },
  {
    id: 'gate-4',
    number: 4,
    title: 'Gate 4: External Timed Mock Exam Benchmark',
    pillarLabel: 'Cross-Pillar · Comprehensive FDE Readiness',
    wingId: 'core',
    submissionType: 'External Timed Mock Exam',
    scenario:
      'Complete an external timed mock benchmark covering APIs, debugging, CI/CD, RAG, agents, and customer scenarios to stress-test your interview readiness under clock pressure.',
    tasks: [
      'Complete Mock Exam 1 (Customer Scenarios) and score >= 80%.',
      'Complete Mock Exam 2 (AI Engineering, APIs, RAG, Agents & CI/CD) and score >= 80%.',
      'Record your raw percentage scores and document the top 3 questions you missed along with your root-cause study notes.',
    ],
    whatToSubmit:
      'Record raw percentage scores for Mock Exam 1 & Mock Exam 2 plus your breakdown of the 3 missed questions.',
    passingCriteria: [
      'Mock Exam 1 (Customer Scenarios) >= 80%',
      'Mock Exam 2 (AI Engineering) >= 80%',
      'Documented root-cause analysis of 3 missed questions',
    ],
    rubricChecklist: [
      { id: 'g4-exam1', label: 'Scored >= 80% on Customer Scenarios Mock Exam', points: 35 },
      { id: 'g4-exam2', label: 'Scored >= 80% on AI Engineering Mock Exam', points: 35 },
      { id: 'g4-dissect', label: 'Documented 3 missed questions with corrective takeaways', points: 30 },
    ],
    externalUrl: 'https://roadmap.sh/ai-engineer',
  },
];
