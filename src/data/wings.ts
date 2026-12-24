import type { AgentFrameworkComparison, WingDefinition, WingId } from '@/types/fde';

export const WINGS: WingDefinition[] = [
  {
    id: 'sde',
    code: 'WING-01',
    name: 'Software Development Engineering',
    shortName: 'SDE',
    subtitle: 'Core Engineering & Infrastructure',
    kind: 'core-pillar',
    objective:
      'Develop the ability to engineer reliable, scalable, secure, maintainable, production-grade software across Python, TypeScript, backends, databases, modern AI UIs, architecture, and cloud deployment.',
    architecturalIdentity:
      'Precision steel-and-glass engineering studios featuring multi-monitor developer bays, automated testing labs, database vaults, and continuous deployment pipelines.',
    accentHex: '#3B82F6',
    accentSoft: 'rgba(59, 130, 246, 0.16)',
    rooms: [
      'Foundation & Algorithms Bay',
      'Backend & API Engineering Studio',
      'Database & Data Vault',
      'AI Frontend & Streaming Lab',
      'Production Engineering & QA Suite',
    ],
    targetSkillCount: 89,
  },
  {
    id: 'ai',
    code: 'WING-02',
    name: 'AI Solutionist',
    shortName: 'AI Solutionist',
    subtitle: 'AI/ML Applications, RAG, Agentic AI & MCP',
    kind: 'core-pillar',
    objective:
      'Design, build, evaluate, deploy, and optimize intelligent AI-powered systems — spanning ML/DL foundations, LLMs, production RAG, stateful Agentic AI, Model Context Protocol (MCP), multimodal pipelines, and rigorous AI evaluation.',
    architecturalIdentity:
      'Futuristic neural research atrium with cantilevered frosted-glass laboratories, volumetric retrieval archives, autonomous agent sandboxes, and MCP integration bridges.',
    accentHex: '#8B5CF6',
    accentSoft: 'rgba(139, 92, 246, 0.16)',
    rooms: [
      'ML & Deep Learning Foundations Lab',
      'LLM & Inference Research Bay',
      'RAG Knowledge Archive Laboratory',
      'Autonomous Agentic & MCP Integration Lab',
      'AI Evaluation & Red-Teaming Chamber',
    ],
    targetSkillCount: 169,
  },
  {
    id: 'customer',
    code: 'WING-03',
    name: 'Customer-Facing Partner',
    shortName: 'Customer Partner',
    subtitle: 'Client Advisory, Discovery, Delivery & Scoping',
    kind: 'core-pillar',
    objective:
      'Embed directly inside client environments to diagnose ambiguous business problems, translate executive priorities into scoped technical plans, run live demos under pressure, drive pilot-to-GA rollouts, and feed edge cases back to core R&D.',
    architecturalIdentity:
      'Warm sandstone-and-glass executive briefing pavilion with client demonstration theatre, stakeholder workshop studios, and war-room delivery suites.',
    accentHex: '#D99B52',
    accentSoft: 'rgba(217, 155, 82, 0.16)',
    rooms: [
      'Customer Discovery & Process Mapping Studio',
      'Executive Demonstration Theatre',
      'Solution Scoping & PoC War Room',
      'Client Delivery & Incident Command Desk',
    ],
    targetSkillCount: 55,
  },
  {
    id: 'mlops',
    code: 'WING-04',
    name: 'AI Systems & MLOps',
    shortName: 'AI Systems & MLOps',
    subtitle: 'Overlapping Specialization A (SDE × AI Solutionist)',
    kind: 'overlapping-specialization',
    overlapsWith: ['sde', 'ai'],
    objective:
      'Operate production ML and LLM systems reliably at scale — covering model serving (vLLM/Triton/ONNX), experiment tracking, registries, feature stores, drift detection, GPU Kubernetes clusters, CI/CD/CT, and full trace observability.',
    architecturalIdentity:
      'Cryo-cooled GPU data centre & telemetry nexus housing high-density inference racks, liquid cooling conduits, live latency displays, and automated rollback controls.',
    accentHex: '#06B6D4',
    accentSoft: 'rgba(6, 182, 212, 0.16)',
    rooms: [
      'GPU Inference & Serving Vault',
      'ML Pipelines & Registry Control Room',
      'Drift & Production Observability Wall',
    ],
    targetSkillCount: 23,
  },
  {
    id: 'architecture',
    code: 'WING-05',
    name: 'Solutions Architecture',
    shortName: 'Solutions Architecture',
    subtitle: 'Overlapping Specialization B (SDE × Customer Partner)',
    kind: 'overlapping-specialization',
    overlapsWith: ['sde', 'customer'],
    objective:
      'Architect resilient, secure, multi-cloud and BYOC enterprise systems across AWS, Azure, and GCP — mastering VPC networking, IAM, high availability, disaster recovery, modular IaC, and CISO-ready C4/ADR documentation.',
    architecturalIdentity:
      'Elevated sky-level architectural drafting studio with translucent blueprint tables, multi-cloud topology monoliths, and security boundary simulators.',
    accentHex: '#6366F1',
    accentSoft: 'rgba(99, 102, 241, 0.16)',
    rooms: [
      'Cloud Well-Architected Drafting Studio',
      'Zero-Trust Security & BYOC Chamber',
      'HA / DR Resilience & Capacity Lab',
    ],
    targetSkillCount: 20,
  },
  {
    id: 'consulting',
    code: 'WING-06',
    name: 'AI Consulting',
    shortName: 'AI Consulting',
    subtitle: 'Overlapping Specialization C (AI Solutionist × Customer Partner)',
    kind: 'overlapping-specialization',
    overlapsWith: ['ai', 'customer'],
    objective:
      'Guide enterprise leadership through AI readiness diagnostics, opportunity mapping, total cost analysis, defensible ROI modeling, governance (NIST/ISO 42001/EU AI Act/DPDP), product strategy, and ADKAR organizational adoption.',
    architecturalIdentity:
      'Panoramic executive summit suite with glass boardrooms, interactive ROI modeling displays, governance compliance galleries, and transformation strategy tables.',
    accentHex: '#10B981',
    accentSoft: 'rgba(16, 185, 129, 0.16)',
    rooms: [
      'AI Readiness & Opportunity Boardroom',
      'FinOps & ROI Modeling Chamber',
      'AI Governance & Risk Advisory Suite',
    ],
    targetSkillCount: 15,
  },
];

export const WINGS_BY_ID: Record<WingId, WingDefinition> = Object.fromEntries(
  WINGS.map((w) => [w.id, w])
) as Record<WingId, WingDefinition>;

// Tab 08: Role Comparison Matrix (exact from PDF pages 6-7)
export interface RoleComparisonRow {
  dimension: string;
  fde: string;
  sde: string;
  mlEngineer: string;
  aiEngineer: string;
  solutionsArchitect: string;
  techConsultant: string;
}

export const ROLE_COMPARISON_MATRIX: RoleComparisonRow[] = [
  {
    dimension: 'Primary Output',
    fde: 'Live client system + measurable ROI',
    sde: 'Core product code',
    mlEngineer: 'Trained/served ML models',
    aiEngineer: 'LLM/RAG/agent apps',
    solutionsArchitect: 'Cloud/system blueprints',
    techConsultant: 'Strategy, decks, advice',
  },
  {
    dimension: 'Hands-On Coding',
    fde: 'Very High (50–60%)',
    sde: 'Very High (75%+)',
    mlEngineer: 'High (65%)',
    aiEngineer: 'Very High (70%)',
    solutionsArchitect: 'Low–Medium (10–30%)',
    techConsultant: 'Low (0–20%)',
  },
  {
    dimension: 'Client Embeddedness',
    fde: 'Very High (daily)',
    sde: 'Low',
    mlEngineer: 'Low',
    aiEngineer: 'Low–Medium',
    solutionsArchitect: 'High (pre-sales/review)',
    techConsultant: 'Very High',
  },
  {
    dimension: 'Ambiguity Tolerance',
    fde: 'Extreme',
    sde: 'Medium',
    mlEngineer: 'Medium',
    aiEngineer: 'Medium–High',
    solutionsArchitect: 'High',
    techConsultant: 'High',
  },
  {
    dimension: 'Production Ownership',
    fde: 'End-to-end (PoC → GA → handoff)',
    sde: 'Service-level',
    mlEngineer: 'Model/pipeline',
    aiEngineer: 'App-level',
    solutionsArchitect: 'Advisory (pre-build)',
    techConsultant: 'Rarely owns prod',
  },
  {
    dimension: 'AI / Agentic Depth',
    fde: 'Broad + practical prod',
    sde: 'Low',
    mlEngineer: 'Deep modeling/ops',
    aiEngineer: 'Deep applied AI',
    solutionsArchitect: 'Reference-level',
    techConsultant: 'Conceptual/ROI',
  },
];

// Tab 08: End-to-End 6-Stage FDE Delivery Lifecycle (exact from PDF page 7)
export interface FdeLifecycleStage {
  stage: number;
  name: string;
  summary: string;
  artifacts: string[];
  primaryWings: WingId[];
}

export const FDE_DELIVERY_LIFECYCLE: FdeLifecycleStage[] = [
  {
    stage: 1,
    name: 'Discover',
    summary:
      'Shadow operators, audit real data, capture KPI baseline, and run a 20-item technical & InfoSec discovery.',
    artifacts: ['Operator Shadow Notes', 'KPI Baseline Sheet', '20-Item Technical/InfoSec Discovery'],
    primaryWings: ['customer', 'consulting'],
  },
  {
    stage: 2,
    name: 'Scope & Validate',
    summary:
      'Run 5-axis feasibility check, build a 3–10 day timeboxed PoC on real samples with exit criteria, and deliver 2-page PRD + RAID log + ROI model.',
    artifacts: ['5-Axis Feasibility Scorecard', 'Timeboxed PoC', '2-Page PRD + RAID Log', 'Conservative/Base/Upside ROI Model'],
    primaryWings: ['customer', 'consulting', 'ai'],
  },
  {
    stage: 3,
    name: 'Architect & Align',
    summary:
      'Produce C4 diagrams, data-flow & trust-boundary maps, ADRs, model/cost sizing, and secure InfoSec & ARB sign-off.',
    artifacts: ['C4 Architecture Diagrams', 'DFD & Trust Boundary Map', 'ADRs', 'Model/Token Cost Sizing', 'InfoSec/ARB Approval'],
    primaryWings: ['architecture', 'sde', 'ai'],
  },
  {
    stage: 4,
    name: 'Build & Evaluate',
    summary:
      'Ship typed backend, streaming AI UI, RAG/agent/MCP integrations, automated golden evals (retrieval, trajectory, faithfulness, security), and distributed tracing.',
    artifacts: ['Typed FastAPI + Next.js Repo', 'RAG / Agent / MCP Services', 'Golden Eval Suite', 'Langfuse + OTel Traces'],
    primaryWings: ['sde', 'ai', 'mlops'],
  },
  {
    stage: 5,
    name: 'Deploy & Pilot',
    summary:
      'Launch in shadow mode → 5–20 champion user pilot → daily trace triage → UAT sign-off → 25-item PRR checklist → phased GA rollout.',
    artifacts: ['Shadow Mode Telemetry', 'Pilot Triage Log', 'UAT Sign-Off', '25-Item PRR Checklist', 'Phased GA Rollout'],
    primaryWings: ['mlops', 'architecture', 'customer'],
  },
  {
    stage: 6,
    name: 'Own & Handoff',
    summary:
      'Run hypercare with SLO/cost alerts, operate feedback-to-eval flywheel, present QBR ROI readout, hand off runbooks/IaC, and deliver R&D product feedback brief.',
    artifacts: ['SLO/FinOps Dashboards', 'Feedback-to-Eval Flywheel', 'QBR ROI Deck', 'Runbooks & IaC Handoff', 'Core R&D Feedback Brief'],
    primaryWings: ['customer', 'mlops', 'consulting'],
  },
];

// Tab 01: Master Learning Sequence & Dependency Chains (exact from PDF page 7)
export interface LearningTrackChain {
  id: string;
  name: string;
  wingId: WingId;
  steps: string[];
}

export const MASTER_LEARNING_TRACKS: LearningTrackChain[] = [
  {
    id: 'track-sde',
    name: 'SDE Track',
    wingId: 'sde',
    steps: [
      'Python & Git/Linux',
      'Clean Code, OOP & TypeScript',
      'DSA & Problem Solving',
      'SQL & PostgreSQL',
      'FastAPI, REST & Auth/OAuth',
      'Redis, Queues & EDA',
      'React/Next.js AI UI',
      'System Design (LLD/HLD)',
      'Testing (Unit/Integration/E2E)',
      'Docker',
      'CI/CD',
      'Cloud Deployment',
      'Terraform',
      'Kubernetes',
      'Observability & AppSec',
    ],
  },
  {
    id: 'track-ai',
    name: 'AI & Agentic Track',
    wingId: 'ai',
    steps: [
      'Python',
      'Math (LinAlg, Calc, Prob, Stats)',
      'Classical ML & XGBoost',
      'Deep Learning & PyTorch',
      'Transformers & Attention',
      'LLM Fundamentals & Tokenization',
      'Prompting, Context Engineering & Structured Outputs',
      'Model APIs (OpenAI/Gemini/Anthropic)',
      'Embeddings',
      'RAG (Parsing, Chunking, Hybrid, ACLs, Rerank)',
      'Function/Tool Calling',
      'Raw-Python Agent Loop',
      'Stateful Agents, Memory & HITL',
      'LangGraph / Google ADK / OpenAI Agents SDK',
      'MCP (Client/Server/Streamable HTTP/OAuth 2.1/Security)',
      'Multi-Agent Systems & A2A',
      'Evals & AI Security',
      'Production AI Apps',
    ],
  },
  {
    id: 'track-mlops',
    name: 'MLOps Track',
    wingId: 'mlops',
    steps: [
      'Docker + Git + ML',
      'Experiment Tracking (MLflow/W&B)',
      'Model/Prompt Versioning & Registry',
      'ML Pipelines (Airflow/KFP)',
      'Model Serving (ONNX/BentoML/vLLM)',
      'Monitoring & Drift (Evidently/Langfuse)',
      'CI/CD/CT for ML',
      'Cloud AI (Bedrock/Vertex/Foundry)',
      'GPU Infra & K8s for ML',
    ],
  },
  {
    id: 'track-arch',
    name: 'Architecture Track',
    wingId: 'architecture',
    steps: [
      'Networking & IAM',
      'Cloud Well-Architected',
      'Deep AWS or GCP (+ Azure map)',
      'API & Event Architecture',
      'Security/Compliance & BYOC',
      'HA/DR & Capacity Planning',
      'Modular IaC & C4/ADR Docs',
    ],
  },
  {
    id: 'track-customer',
    name: 'Customer-Facing & Consulting Track',
    wingId: 'customer',
    steps: [
      'Discovery & Interviews',
      'Process Mapping & Workflow Analysis',
      'Technical Writing (BLUF) & Concept Translation',
      'Scoping, Estimation & RAID',
      'AI Cost & ROI Modeling',
      'Rapid Prototyping & Live Demos',
      'Pilot/UAT/PRR/Rollout',
      'Incident Management & Feedback Flywheel',
      'Readiness, Governance & Advisory',
    ],
  },
];

// Tab 03B: Agentic AI Frameworks Comparison Matrix (exact 12 frameworks from PDF page 9)
export const AGENT_FRAMEWORKS_MATRIX: AgentFrameworkComparison[] = [
  {
    name: 'Raw SDK + Loop',
    architecture: 'Direct SDK calls in explicit loop/state machine',
    keyStrengths: '100% transparent, zero bloat, easiest debug',
    limitations: 'Must add persistence/HITL/tracing yourself',
    bestUseCase: 'Simple workflows, baselines, tight APIs',
    mcpA2aSupport: 'Via MCP SDK',
    verdict: 'Must Learn (Baseline)',
    priority: 'Must Learn',
  },
  {
    name: 'LangGraph',
    architecture: 'Directed cyclic state graph + typed reducers',
    keyStrengths: 'Fine-grained control, Postgres checkpoints, interrupt() HITL, time-travel',
    limitations: 'Steeper learning curve; verbose for tiny apps',
    bestUseCase: 'Complex stateful enterprise workflows & MAS',
    mcpA2aSupport: 'Native MCP',
    verdict: 'Must Learn (Primary)',
    priority: 'Must Learn',
  },
  {
    name: 'Google ADK',
    architecture: 'Modular hierarchical agents (LLM/Seq/Par/Loop)',
    keyStrengths: 'Built-in adk web & adk eval, model-agnostic, GCP/Vertex fit',
    limitations: 'Younger ecosystem than LangGraph',
    bestUseCase: 'GCP enterprise builds, multi-agent A2A',
    mcpA2aSupport: 'Native MCP + A2A',
    verdict: 'Must Learn (GCP/A2A)',
    priority: 'Must Learn',
  },
  {
    name: 'OpenAI Agents SDK',
    architecture: 'Minimalist runner with handoffs & guardrails',
    keyStrengths: 'Tiny API surface, parallel guardrails, built-in tracing',
    limitations: 'Less suited for complex cyclic/multi-day graphs',
    bestUseCase: 'Fast single agents & support handoff swarms',
    mcpA2aSupport: 'Native MCP',
    verdict: 'Must Learn (Fast/Clean)',
    priority: 'Must Learn',
  },
  {
    name: 'LangChain (Core)',
    architecture: 'Composable LCEL Runnable + provider wrappers',
    keyStrengths: 'Huge integration catalog, ubiquitous in enterprises',
    limitations: 'Avoid deprecated LLMChain/AgentExecutor',
    bestUseCase: 'Model/loader adapter layer alongside LangGraph',
    mcpA2aSupport: 'Adapter',
    verdict: 'Should Learn',
    priority: 'Should Learn',
  },
  {
    name: 'LlamaIndex',
    architecture: 'Data-centric indexing + async event Workflows',
    keyStrengths: 'Best-in-class RAG/ingestion primitives & LlamaHub',
    limitations: 'High-level indices can obscure chunking details',
    bestUseCase: 'Document-heavy enterprise RAG',
    mcpA2aSupport: 'Native MCP',
    verdict: 'Should Learn',
    priority: 'Should Learn',
  },
  {
    name: 'CrewAI',
    architecture: 'Role-based Crews + deterministic Flows',
    keyStrengths: 'Intuitive for non-tech demos; fast YAML setup',
    limitations: 'Hidden persona prompts inflate tokens; looser state',
    bestUseCase: 'Rapid client demos, research/content',
    mcpA2aSupport: 'Native MCP',
    verdict: 'Should Learn (Proto)',
    priority: 'Should Learn',
  },
  {
    name: 'PydanticAI',
    architecture: 'FastAPI-style type-safe agent + DI',
    keyStrengths: 'Superb static typing, easy TestModel testing, OTel',
    limitations: 'Smaller enterprise community; newer graph API',
    bestUseCase: 'Type-safe Python microservices',
    mcpA2aSupport: 'Native MCP',
    verdict: 'Should Learn',
    priority: 'Should Learn',
  },
  {
    name: 'Vercel AI SDK',
    architecture: 'TS toolkit (streamText, useChat, tools)',
    keyStrengths: 'Best DX for Next.js/React streaming & gen UI',
    limitations: 'JS/TS only; not for heavy Python ML',
    bestUseCase: 'Frontend/BFF AI layer',
    mcpA2aSupport: 'Native MCP',
    verdict: 'Should Learn (TS UI)',
    priority: 'Should Learn',
  },
  {
    name: 'AutoGen / MS',
    architecture: 'Async actor autogen-core + AgentChat',
    keyStrengths: 'Strong code-exec/Docker loops, MS backing',
    limitations: 'v0.2→v0.4 churn; converging with Semantic Kernel',
    bestUseCase: 'Code/data loops, Azure shops',
    mcpA2aSupport: 'Native MCP',
    verdict: 'Optional (Azure)',
    priority: 'Optional/Emerging',
  },
  {
    name: 'Semantic Kernel',
    architecture: 'Enterprise DI middleware (C#/.NET, Python, Java)',
    keyStrengths: 'First-class .NET/Java, invocation filters, Azure Foundry',
    limitations: 'Heavier ceremony; converging with AutoGen',
    bestUseCase: 'Embedding AI inside .NET/Java enterprises',
    mcpA2aSupport: 'Native MCP',
    verdict: 'Optional (.NET)',
    priority: 'Optional/Emerging',
  },
  {
    name: 'AWS Strands',
    architecture: 'Lightweight model-driven SDK',
    keyStrengths: 'Clean API, native Bedrock/AgentCore, OTel',
    limitations: 'Newer ecosystem (2025), smaller community',
    bestUseCase: 'AWS/Bedrock-native agents',
    mcpA2aSupport: 'Native MCP + A2A',
    verdict: 'Optional (AWS)',
    priority: 'Optional/Emerging',
  },
];
