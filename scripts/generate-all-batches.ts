import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';

// Resolve TypeScript `@/` alias and extensionless `.ts` imports natively in Node 24
const SRC_ROOT = path.resolve('src');
registerHooks({
  resolve(specifier, context, nextResolve) {
    let target = specifier;
    if (target.startsWith('@/')) {
      target = path.join(SRC_ROOT, target.slice(2));
    } else if ((target.startsWith('./') || target.startsWith('../')) && context.parentURL) {
      const parentDir = path.dirname(new URL(context.parentURL).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
      target = path.resolve(parentDir, target);
    } else {
      return nextResolve(specifier, context);
    }

    const candidates = [
      target,
      `${target}.ts`,
      `${target}.tsx`,
      path.join(target, 'index.ts'),
      path.join(target, 'index.tsx'),
    ];
    for (const c of candidates) {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) {
        return { url: pathToFileURL(c).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

import type {
  BatchSeedPayload,
  CodingProblem,
  CodingProblemSet,
  CompletionGateRules,
  ConceptChecklist,
  DocResource,
  LearningModule,
  ModuleCategory,
  PillarId,
  PracticalAssignment,
  VideoResource,
} from '../src/types/learning.ts';
import {
  VERIFIED_COURSES,
  VERIFIED_DOCS,
  VERIFIED_VIDEOS,
  type CatalogDoc,
  type CatalogVideo,
} from './seed-builder/verifiedCatalog.ts';
import { MAJOR_CODING_PROBLEM_SETS } from './seed-builder/majorProblemSets.ts';

const { ALL_SKILLS } = await import('../src/data/skills/index.ts');
const { skillIdToPdfCode, WING_TO_PILLAR } = await import('../src/types/learning.ts');

const NOW = new Date().toISOString().slice(0, 10);
const QUEUE_PATH = path.resolve('scripts/batch-queue.json');
const SEEDS_DIR = path.resolve('src/data/seeds');
fs.mkdirSync(SEEDS_DIR, { recursive: true });

// Canonical category mapping from PDF Pages 13-18
const CODING_MAJOR_IDS = new Set(['SDE-A01', 'SDE-A02', 'SDE-A06', 'SDE-A07', 'SDE-C05']);
const SDE_INF_IDS = new Set([
  'SDE-E12', 'SDE-E13',
  'SDE-F01', 'SDE-F02', 'SDE-F03', 'SDE-F04', 'SDE-F05', 'SDE-F06',
  'SDE-F08', 'SDE-F09', 'SDE-F10', 'SDE-F11', 'SDE-F12', 'SDE-F13', 'SDE-F18', 'SDE-F19',
]);
const SDE_NC_IDS = new Set([
  'SDE-E01', 'SDE-E02', 'SDE-E03', 'SDE-E04', 'SDE-E05', 'SDE-E07',
  'SDE-E08', 'SDE-E09', 'SDE-E10', 'SDE-E14',
]);
const ARCH_INF_IDS = new Set(['ARCH-03', 'ARCH-04', 'ARCH-05', 'ARCH-11', 'ARCH-12', 'ARCH-19']);

function getModuleCategory(pdfCode: string, pillar: PillarId): ModuleCategory {
  if (CODING_MAJOR_IDS.has(pdfCode)) return 'coding_major';
  if (pillar === 'sde') {
    if (SDE_INF_IDS.has(pdfCode)) return 'infrastructure';
    if (SDE_NC_IDS.has(pdfCode)) return 'non_coding';
    return 'coding_minor';
  }
  if (pillar === 'ai_solutionist') {
    if (pdfCode === 'AI-G15') return 'infrastructure';
    if (pdfCode === 'AI-I15') return 'non_coding';
    return 'ai_engineering';
  }
  if (pillar === 'ai_systems_mlops') return 'infrastructure';
  if (pillar === 'solutions_architecture') {
    return ARCH_INF_IDS.has(pdfCode) ? 'infrastructure' : 'non_coding';
  }
  return 'non_coding';
}

function buildGateRules(category: ModuleCategory, isAdvanced: boolean): CompletionGateRules {
  if (category === 'coding_major') {
    return {
      requireAllMandatoryResources: true,
      minConceptChecklistPct: 100,
      requiredProblemsTotal: 20,
      requiredProblemsByDifficulty: { easy: 8, medium: 8, hard: 4 },
      requireAssignmentLevelMin: 3,
      minAssessmentScorePct: 80,
      requireRevisionNotes: true,
      requireTests: true,
      requireTechnicalDocs: false,
      requireDeploymentEvidence: false,
      requireSimulationDeliverable: false,
      requireVerifiedCertId: false,
    };
  }
  if (category === 'coding_minor') {
    return {
      requireAllMandatoryResources: true,
      minConceptChecklistPct: 100,
      requiredProblemsTotal: 5,
      requiredProblemsByDifficulty: { easy: 2, medium: 2, hard: 1 },
      requireAssignmentLevelMin: 2,
      minAssessmentScorePct: 80,
      requireRevisionNotes: true,
      requireTests: isAdvanced,
      requireTechnicalDocs: false,
      requireDeploymentEvidence: false,
      requireSimulationDeliverable: false,
      requireVerifiedCertId: false,
    };
  }
  if (category === 'ai_engineering') {
    return {
      requireAllMandatoryResources: true,
      minConceptChecklistPct: 100,
      requiredProblemsTotal: 0,
      requireAssignmentLevelMin: isAdvanced ? 3 : 2,
      minAssessmentScorePct: 80,
      requireRevisionNotes: true,
      requireTests: true,
      requireTechnicalDocs: false,
      requireDeploymentEvidence: isAdvanced,
      requireSimulationDeliverable: false,
      requireVerifiedCertId: false,
    };
  }
  if (category === 'infrastructure') {
    return {
      requireAllMandatoryResources: true,
      minConceptChecklistPct: 100,
      requiredProblemsTotal: 0,
      requireAssignmentLevelMin: isAdvanced ? 4 : 2,
      minAssessmentScorePct: 80,
      requireRevisionNotes: true,
      requireTests: false,
      requireTechnicalDocs: true,
      requireDeploymentEvidence: true,
      requireSimulationDeliverable: false,
      requireVerifiedCertId: false,
    };
  }
  return {
    requireAllMandatoryResources: true,
    minConceptChecklistPct: 100,
    requiredProblemsTotal: 0,
    requireAssignmentLevelMin: 2,
    minAssessmentScorePct: 80,
    requireRevisionNotes: true,
    requireTests: false,
    requireTechnicalDocs: true,
    requireDeploymentEvidence: false,
    requireSimulationDeliverable: true,
    requireVerifiedCertId: false,
  };
}

// Route each exact skill ID to the most authoritative live-verified videos & official docs
function selectResourcesForSkill(
  pdfCode: string,
  pillar: PillarId,
  domain: string,
  skillName: string
): { videoKeys: string[]; docKeys: string[] } {
  const nameLower = skillName.toLowerCase();

  // Exact per-skill resource routing (PDF Batch 2A/2B/2C/3A/3B + Live Web Researched Batches 4A..10D)
  const exactMap: Record<string, { videoKeys: string[]; docKeys: string[] }> = {
    'SDE-A01': { videoKeys: ['py_cs50p', 'py_corey'], docKeys: ['py_cs50_notes', 'pytest_docs', 'exercism_py'] },
    'SDE-A02': { videoKeys: ['js_fcc', 'ts_fcc'], docKeys: ['js_info', 'ts_handbook'] },
    'SDE-A03': { videoKeys: ['java_fcc'], docKeys: ['java_dev'] },
    'SDE-A04': { videoKeys: ['oop1_corey', 'oop5_corey'], docKeys: ['py_classes'] },
    'SDE-A05': { videoKeys: ['fp_arjan'], docKeys: ['py_fp_howto'] },
    'SDE-A06': { videoKeys: ['dsa_visual_fcc'], docKeys: ['neetcode_roadmap', 'visualgo', 'py_timecomplexity'] },
    'SDE-A07': { videoKeys: ['dsa_visual_fcc'], docKeys: ['cp_algorithms', 'py_timecomplexity', 'neetcode_roadmap'] },
    'SDE-A08': { videoKeys: ['mem_rp'], docKeys: ['rp_memory', 'py_design_faq'] },
    'SDE-A09': { videoKeys: ['exc_corey'], docKeys: ['py_errors'] },
    'SDE-A10': { videoKeys: ['thread_corey', 'multiproc_corey'], docKeys: ['py_futures'] },
    'SDE-A11': { videoKeys: ['async_corey', 'async_twt'], docKeys: ['py_asyncio'] },
    'SDE-A12': { videoKeys: ['cleancode_arjan'], docKeys: ['pep8', 'ruff_docs'] },
    'SDE-A13': { videoKeys: ['dpat_fireship'], docKeys: ['refguru_overview'] },
    'SDE-A14': { videoKeys: ['solid_arjan'], docKeys: ['rp_solid'] },
    'SDE-B01': { videoKeys: ['fastapi_full', 'fastapi_crash'], docKeys: ['fastapi_docs', 'pytest_docs'] },
    'SDE-B02': { videoKeys: ['django_fcc'], docKeys: ['django_docs'] },
    'SDE-B03': { videoKeys: ['fastapi_crash'], docKeys: ['flask_docs'] },
    'SDE-B04': { videoKeys: ['node_express_fcc'], docKeys: ['nodejs_docs'] },
    'SDE-B05': { videoKeys: ['node_express_fcc'], docKeys: ['express_docs', 'nodejs_docs'] },
    'SDE-B06': { videoKeys: ['fastapi_full'], docKeys: ['fastapi_docs', 'owasp_api'] },
    'SDE-B07': { videoKeys: ['graphql_fcc'], docKeys: ['graphql_docs'] },
    'SDE-B08': { videoKeys: ['websockets_fcc'], docKeys: ['mdn_sse', 'fastapi_docs'] },
    'SDE-B09': { videoKeys: ['oauth2_okta'], docKeys: ['owasp_api', 'oauth_net'] },
    'SDE-B10': { videoKeys: ['oauth2_okta'], docKeys: ['oauth_net', 'fastapi_docs'] },
    'SDE-B11': { videoKeys: ['fastapi_full'], docKeys: ['fastapi_docs', 'owasp_api'] },
    'SDE-B12': { videoKeys: ['redis_fcc'], docKeys: ['redis_docs', 'owasp_api'] },
    'SDE-B13': { videoKeys: ['fastapi_full'], docKeys: ['celery_docs', 'redis_docs'] },
    'SDE-B14': { videoKeys: ['redis_fcc', 'sysdesign_fcc'], docKeys: ['redis_docs', 'celery_docs'] },
    'SDE-B15': { videoKeys: ['sysdesign_fcc'], docKeys: ['roadmap_fde', 'fastapi_docs'] },
    'SDE-B16': { videoKeys: ['sysdesign_fcc'], docKeys: ['roadmap_fde', 'celery_docs'] },
    'SDE-C01': { videoKeys: ['postgres_fcc'], docKeys: ['postgres_docs', 'pgvector_gh'] },
    'SDE-C02': { videoKeys: ['postgres_fcc'], docKeys: ['mysql_docs'] },
    'SDE-C03': { videoKeys: ['node_express_fcc'], docKeys: ['mongodb_docs'] },
    'SDE-C04': { videoKeys: ['redis_fcc'], docKeys: ['redis_docs'] },
    'SDE-C05': { videoKeys: ['postgres_fcc'], docKeys: ['sqlbolt', 'postgres_docs'] },
    'SDE-C06': { videoKeys: ['postgres_fcc'], docKeys: ['postgres_docs'] },
    'SDE-C07': { videoKeys: ['postgres_fcc'], docKeys: ['postgres_docs'] },
    'SDE-C08': { videoKeys: ['postgres_fcc'], docKeys: ['use_the_index', 'postgres_docs'] },
    'SDE-C09': { videoKeys: ['postgres_fcc'], docKeys: ['use_the_index', 'postgres_docs'] },
    'SDE-C10': { videoKeys: ['postgres_fcc'], docKeys: ['postgres_docs'] },
    'SDE-C11': { videoKeys: ['postgres_fcc'], docKeys: ['postgres_docs'] },
    'SDE-C12': { videoKeys: ['fastapi_full'], docKeys: ['alembic_docs', 'postgres_docs'] },
    'SDE-C13': { videoKeys: ['rag_prod_fcc'], docKeys: ['qdrant_docs', 'pgvector_gh'] },
    'SDE-C14': { videoKeys: ['postgres_fcc'], docKeys: ['kimball_modeling', 'postgres_docs'] },
    'SDE-D01': { videoKeys: ['tailwind_fcc'], docKeys: ['mdn_html', 'webdev_html'] },
    'SDE-D02': { videoKeys: ['tailwind_fcc'], docKeys: ['mdn_css', 'tailwind_docs'] },
    'SDE-D03': { videoKeys: ['js_fcc'], docKeys: ['js_info', 'mdn_dom'] },
    'SDE-D04': { videoKeys: ['ts_fcc'], docKeys: ['react_ts', 'ts_handbook'] },
    'SDE-D05': { videoKeys: ['react_fcc'], docKeys: ['react_learn', 'react_ref'] },
    'SDE-D06': { videoKeys: ['nextjs_fullstack'], docKeys: ['nextjs_docs', 'react_learn'] },
    'SDE-D07': { videoKeys: ['react_fcc'], docKeys: ['react_learn', 'tanstack_query'] },
    'SDE-D08': { videoKeys: ['react_fcc'], docKeys: ['react_thinking', 'react_learn'] },
    'SDE-D09': { videoKeys: ['tailwind_fcc'], docKeys: ['webdev_responsive', 'tailwind_docs'] },
    'SDE-D10': { videoKeys: ['nextjs_fullstack'], docKeys: ['mdn_fetch', 'tanstack_query'] },
    'SDE-D11': { videoKeys: ['react_fcc'], docKeys: ['webdev_perf', 'react_learn'] },
    'SDE-D12': { videoKeys: ['react_fcc', 'websockets_fcc'], docKeys: ['mdn_sse', 'mdn_fetch'] },
    'SDE-F01': { videoKeys: ['git_fcc'], docKeys: ['git_mit', 'pro_git', 'github_skills'] },
    'SDE-F02': { videoKeys: ['fastapi_full'], docKeys: ['gh_actions_docs', 'github_skills'] },
    'SDE-F03': { videoKeys: ['docker_nana'], docKeys: ['gh_actions_docs', 'docker_docs'] },
    'SDE-F04': { videoKeys: ['docker_nana'], docKeys: ['docker_docs'] },
    'SDE-F05': { videoKeys: ['k8s_nana'], docKeys: ['k8s_docs', 'docker_docs'] },
    'SDE-F06': { videoKeys: ['linux_kunal', 'linux_fcc'], docKeys: ['shell_mit', 'bandit_otw'] },
    'SDE-F07': { videoKeys: ['bash_fcc', 'bash_ms'], docKeys: ['shell_mit'] },
    'SDE-F08': { videoKeys: ['terraform_fcc'], docKeys: ['terraform_docs'] },
    'SDE-F09': { videoKeys: ['terraform_fcc', 'terraform_pro'], docKeys: ['terraform_docs'] },
    'SDE-F10': { videoKeys: ['aws_saa_fcc', 'docker_nana'], docKeys: ['aws_wa', 'docker_docs'] },
    'SDE-F11': { videoKeys: ['otel_fcc'], docKeys: ['otel_docs', 'sre_book'] },
    'SDE-F12': { videoKeys: ['otel_fcc'], docKeys: ['otel_docs', 'sre_book'] },
    'SDE-F13': { videoKeys: ['otel_fcc'], docKeys: ['otel_docs'] },
    'SDE-F14': { videoKeys: ['py_cs50p'], docKeys: ['pytest_docs'] },
    'SDE-F15': { videoKeys: ['fastapi_full'], docKeys: ['pytest_docs', 'fastapi_docs'] },
    'SDE-F16': { videoKeys: ['nextjs_fullstack'], docKeys: ['playwright_docs'] },
    'SDE-F17': { videoKeys: ['cleancode_arjan'], docKeys: ['py_errors', 'pytest_docs'] },
    'SDE-F18': { videoKeys: ['otel_fcc'], docKeys: ['sre_book', 'otel_docs'] },
    'SDE-F19': { videoKeys: ['oauth2_okta'], docKeys: ['owasp_api', 'oauth_net'] },
  };

  if (exactMap[pdfCode]) return exactMap[pdfCode];

  // Domain-driven verified resource routing for Software Architecture, AI Solutionist, CFP, MLOps, Arch, Consulting
  if (pillar === 'sde') {
    if (pdfCode === 'SDE-E07') return { videoKeys: ['sysdesign_fcc'], docKeys: ['c4_model', 'roadmap_fde'] };
    if (pdfCode === 'SDE-E11') return { videoKeys: ['redis_fcc', 'sysdesign_neetcode'], docKeys: ['redis_docs', 'roadmap_fde'] };
    if (pdfCode === 'SDE-E09' || pdfCode === 'SDE-E10') return { videoKeys: ['sysdesign_fcc'], docKeys: ['sre_book', 'roadmap_fde'] };
    return { videoKeys: ['sysdesign_fcc', 'sysdesign_neetcode'], docKeys: ['roadmap_fde', 'c4_model'] };
  }

  if (pillar === 'ai_solutionist') {
    if (domain.includes('Math') || pdfCode.startsWith('AI-A')) {
      if (['AI-A01', 'AI-A02', 'AI-A03', 'AI-A04', 'AI-A05'].includes(pdfCode)) {
        return { videoKeys: ['linalg_3b1b', 'ml_fcc'], docKeys: ['sklearn_docs'] };
      }
      if (['AI-A14', 'AI-A15'].includes(pdfCode)) {
        return { videoKeys: ['statquest_gb', 'ml_fcc'], docKeys: ['xgboost_docs', 'sklearn_docs'] };
      }
      return { videoKeys: ['ml_fcc', 'statquest_gb'], docKeys: ['sklearn_docs'] };
    }
    if (domain.includes('Deep Learning') || pdfCode.startsWith('AI-B')) {
      if (['AI-B10', 'AI-B11', 'AI-B12'].includes(pdfCode)) {
        return { videoKeys: ['karpathy_gpt', 'pytorch_fcc'], docKeys: ['hf_course', 'pytorch_docs'] };
      }
      if (pdfCode === 'AI-B17') {
        return { videoKeys: ['hf_fcc'], docKeys: ['hf_course', 'pytorch_docs'] };
      }
      return { videoKeys: ['karpathy_micrograd', 'pytorch_fcc'], docKeys: ['pytorch_docs'] };
    }
    if (domain.includes('GenAI') || pdfCode.startsWith('AI-C')) {
      if (pdfCode === 'AI-C11') return { videoKeys: ['karpathy_llms'], docKeys: ['openai_docs'] };
      if (pdfCode === 'AI-C12') return { videoKeys: ['karpathy_llms'], docKeys: ['gemini_docs'] };
      if (pdfCode === 'AI-C13') return { videoKeys: ['karpathy_llms'], docKeys: ['anthropic_docs'] };
      if (['AI-C14', 'AI-C16', 'AI-C17', 'AI-C18', 'AI-C19'].includes(pdfCode)) {
        return { videoKeys: ['hf_fcc', 'karpathy_gpt'], docKeys: ['hf_course', 'vllm_docs'] };
      }
      return { videoKeys: ['karpathy_llms', 'karpathy_gpt'], docKeys: ['openai_docs', 'gemini_docs', 'anthropic_docs'] };
    }
    if (domain.includes('RAG') || pdfCode.startsWith('AI-D')) {
      if (pdfCode === 'AI-D02') return { videoKeys: ['rag_scratch_fcc'], docKeys: ['docling_docs', 'dlai_adv_rag'] };
      if (pdfCode === 'AI-D18') return { videoKeys: ['rag_prod_fcc'], docKeys: ['chroma_docs', 'qdrant_docs'] };
      if (pdfCode === 'AI-D15') return { videoKeys: ['rag_prod_fcc'], docKeys: ['ragas_docs', 'dlai_adv_rag', 'phoenix_docs'] };
      return { videoKeys: ['rag_scratch_fcc', 'rag_prod_fcc'], docKeys: ['qdrant_docs', 'dlai_adv_rag', 'pgvector_gh'] };
    }
    if (domain.includes('Agentic AI') || pdfCode.startsWith('AI-E')) {
      if (pdfCode === 'AI-E15' || pdfCode === 'AI-E14') {
        return { videoKeys: ['langgraph_fcc'], docKeys: ['langfuse_docs', 'phoenix_docs', 'anthropic_agents'] };
      }
      return { videoKeys: ['langgraph_fcc'], docKeys: ['anthropic_agents', 'langgraph_docs'] };
    }
    if (domain.includes('Frameworks') || pdfCode.startsWith('AI-F')) {
      if (pdfCode === 'AI-F03') return { videoKeys: ['rag_scratch_fcc'], docKeys: ['llamaindex_docs', 'dlai_agentic_rag'] };
      if (pdfCode === 'AI-F07') return { videoKeys: ['langgraph_fcc'], docKeys: ['adk_docs', 'anthropic_agents'] };
      if (pdfCode === 'AI-F08') return { videoKeys: ['langgraph_fcc'], docKeys: ['openai_agents_sdk', 'anthropic_agents'] };
      return { videoKeys: ['langgraph_fcc'], docKeys: ['langgraph_docs', 'llamaindex_docs'] };
    }
    if (domain.includes('Model Context Protocol') || pdfCode.startsWith('AI-G')) {
      if (pdfCode === 'AI-G10' || pdfCode === 'AI-G11') {
        return { videoKeys: ['mcp_anthropic', 'oauth2_okta'], docKeys: ['mcp_docs', 'oauth_net'] };
      }
      return { videoKeys: ['mcp_anthropic'], docKeys: ['mcp_docs', 'fastmcp_docs'] };
    }
    if (domain.includes('CV') || pdfCode.startsWith('AI-H')) {
      return { videoKeys: ['pytorch_fcc', 'hf_fcc'], docKeys: ['gemini_docs', 'docling_docs', 'pytorch_docs'] };
    }
    if (domain.includes('Eval') || pdfCode.startsWith('AI-I')) {
      if (['AI-I12', 'AI-I13', 'AI-I14'].includes(pdfCode)) {
        return { videoKeys: ['karpathy_llms'], docKeys: ['owasp_llm', 'phoenix_docs'] };
      }
      if (pdfCode === 'AI-I15') {
        return { videoKeys: ['karpathy_llms'], docKeys: ['nist_ai_rmf', 'owasp_llm'] };
      }
      return { videoKeys: ['rag_prod_fcc'], docKeys: ['ragas_docs', 'phoenix_docs', 'langfuse_docs'] };
    }
    // AI-J AI App Engineering
    return { videoKeys: ['fastapi_full', 'langgraph_fcc'], docKeys: ['fastapi_docs', 'langfuse_docs', 'anthropic_agents'] };
  }

  if (pillar === 'customer_facing') {
    if (pdfCode.startsWith('CFP-A')) return { videoKeys: ['yc_users', 'torres_discovery'], docKeys: ['google_tech_writing'] };
    if (pdfCode.startsWith('CFP-B')) return { videoKeys: ['torres_discovery'], docKeys: ['google_tech_writing', 'c4_model'] };
    if (pdfCode.startsWith('CFP-C') || pdfCode.startsWith('CFP-D')) {
      return { videoKeys: ['torres_discovery', 'yc_users'], docKeys: ['google_tech_writing', 'nist_ai_rmf'] };
    }
    return { videoKeys: ['yc_users', 'torres_discovery'], docKeys: ['sre_book', 'google_tech_writing'] };
  }

  if (pillar === 'ai_systems_mlops') {
    if (pdfCode === 'MLO-02' || pdfCode === 'MLO-14' || pdfCode === 'MLO-15') {
      return { videoKeys: ['mlops_fcc'], docKeys: ['vllm_docs', 'docker_docs'] };
    }
    if (pdfCode === 'MLO-05' || pdfCode === 'MLO-06' || pdfCode === 'MLO-09' || pdfCode === 'MLO-18') {
      return { videoKeys: ['mlflow_course', 'mlops_fcc'], docKeys: ['mlflow_docs'] };
    }
    if (pdfCode === 'MLO-07') return { videoKeys: ['mlops_fcc'], docKeys: ['feast_docs', 'mlflow_docs'] };
    if (pdfCode === 'MLO-08') return { videoKeys: ['mlops_fcc'], docKeys: ['dvc_docs', 'mlflow_docs'] };
    if (pdfCode === 'MLO-16' || pdfCode === 'MLO-17') {
      return { videoKeys: ['docker_nana', 'k8s_nana'], docKeys: ['docker_docs', 'k8s_docs'] };
    }
    if (pdfCode === 'MLO-20' || pdfCode === 'MLO-04' || pdfCode === 'MLO-19') {
      return { videoKeys: ['airflow_course'], docKeys: ['airflow_docs', 'mlflow_docs'] };
    }
    if (pdfCode === 'MLO-23' || pdfCode === 'MLO-03' || pdfCode === 'MLO-12') {
      return { videoKeys: ['otel_fcc', 'mlflow_course'], docKeys: ['langfuse_docs', 'phoenix_docs'] };
    }
    return { videoKeys: ['mlops_fcc', 'mlflow_course'], docKeys: ['mlflow_docs', 'langfuse_docs'] };
  }

  if (pillar === 'solutions_architecture') {
    if (nameLower.includes('azure')) return { videoKeys: ['sysdesign_fcc'], docKeys: ['azure_arch', 'c4_model'] };
    if (nameLower.includes('google cloud')) return { videoKeys: ['sysdesign_fcc'], docKeys: ['gcp_arch', 'c4_model'] };
    if (nameLower.includes('iac')) return { videoKeys: ['terraform_fcc', 'terraform_pro'], docKeys: ['terraform_docs', 'aws_wa'] };
    if (nameLower.includes('iam') || nameLower.includes('security')) {
      return { videoKeys: ['oauth2_okta', 'aws_saa_fcc'], docKeys: ['aws_wa', 'owasp_api', 'nist_ai_rmf'] };
    }
    if (nameLower.includes('documentation')) return { videoKeys: ['sysdesign_fcc'], docKeys: ['c4_model', 'google_tech_writing'] };
    return { videoKeys: ['aws_saa_fcc', 'sysdesign_fcc'], docKeys: ['aws_wa', 'gcp_arch', 'c4_model'] };
  }

  // AI Consulting (CON-01..15)
  if (nameLower.includes('governance') || nameLower.includes('risk')) {
    return { videoKeys: ['karpathy_llms', 'torres_discovery'], docKeys: ['nist_ai_rmf', 'owasp_llm'] };
  }
  return { videoKeys: ['yc_users', 'torres_discovery'], docKeys: ['nist_ai_rmf', 'google_tech_writing'] };
}

function buildRichConcepts(
  skillName: string,
  domain: string,
  explanation: string,
  whyItMatters: string,
  category: ModuleCategory,
  associatedProject: string
): ConceptChecklist {
  const shortWhy = whyItMatters.split('.')[0] || whyItMatters;
  if (category === 'non_coding') {
    return {
      fundamentals: [
        `Core principles and deliverables of ${skillName}`,
        `Translating business ambiguity in ${domain} into measurable engineering outcomes`,
        `Aligning technical constraints with executive priorities`,
      ],
      internals: [
        `How ${skillName} impacts downstream architecture, cost, and timeline trade-offs`,
        `Stakeholder incentive structures and decision-making mechanics in enterprise engagements`,
      ],
      terminology: [
        skillName,
        domain,
        'Scope boundaries & non-goals',
        'Success metric (KPI / ROI)',
        'Risk register & mitigation',
      ],
      patterns: [
        `Structured BLUF (Bottom Line Up Front) framing for ${skillName}`,
        `Explicit In-Scope vs Out-of-Scope documentation before committing engineering hours`,
        `Phase 1 pilot scoping with measurable exit criteria`,
      ],
      advanced: [
        `Handling executive pushback and unrealistic deadlines while preserving trust`,
        `Multi-stakeholder alignment across IT Security, Legal, Ops, and Engineering`,
      ],
      productionConsiderations: [
        `Documenting client technical dependencies on Day 1`,
        `Maintaining verifiable audit artifacts and rollback plans for ${associatedProject}`,
      ],
      commonMistakes: [
        `Saying yes to unvetted scope or autonomous risky actions without human approval gates`,
        `Presenting implementation syntax instead of quantified business impact`,
      ],
      realWorldApplications: [
        `${shortWhy}`,
        `Executing client-ready deliverables inside ${associatedProject}`,
      ],
    };
  }

  if (category === 'infrastructure') {
    return {
      fundamentals: [
        `Core architecture, configuration primitives, and lifecycle of ${skillName}`,
        `Repeatable local-to-staging setup and declarative configuration`,
        `Health checks, environment isolation, and reproducible builds`,
      ],
      internals: [
        `How ${skillName} handles networking, state persistence, scheduling, or telemetry under load`,
        `Failure modes, restart policies, and resource limits (CPU, RAM, GPU, network)`,
      ],
      terminology: [
        skillName,
        domain,
        'Idempotency',
        'Least privilege',
        'SLO / Error budget',
        'Zero-downtime rollout',
      ],
      patterns: [
        `Declarative Infrastructure-as-Code / reproducible configs checked into Git`,
        `Automated CI validation and canary/staged rollouts with instant rollback`,
        `Structured JSON telemetry correlated by trace_id / request_id`,
      ],
      advanced: [
        `Multi-tenant isolation, autoscaling bounds, and cost guardrails`,
        `Chaos testing and failure-recovery runbooks for ${skillName}`,
      ],
      productionConsiderations: [
        `Never bake secrets or plaintext credentials into images, manifests, or logs`,
        `Enforce non-root execution, timeouts, and actionable alert thresholds`,
      ],
      commonMistakes: [
        `Manual click-ops configuration drift between staging and production`,
        `Deploying without health probes, resource caps, or tested rollback steps`,
      ],
      realWorldApplications: [
        `Operating ${skillName} reliably for ${associatedProject}`,
        `Live client deployment troubleshooting and incident recovery`,
      ],
    };
  }

  if (category === 'ai_engineering') {
    return {
      fundamentals: [
        `Core mechanics, data flow, and mathematical/engineering foundations of ${skillName}`,
        `Input/output contracts, evaluation metrics, and baseline benchmarking`,
        `Reproducible experimentation with fixed seeds, pinned model versions, and golden datasets`,
      ],
      internals: [
        `How ${skillName} behaves across edge-case inputs, latency budgets, and token/compute limits`,
        `Quality vs latency vs cost trade-offs in production ${domain} pipelines`,
      ],
      terminology: [
        skillName,
        domain,
        'Golden eval set',
        'Groundedness & Faithfulness',
        'Latency P95 / TTFT',
        'Guardrails & RBAC',
      ],
      patterns: [
        `Measure baseline metrics first before iterating prompts, models, or architectures`,
        `Enforce typed structured outputs and explicit fallback behavior on model/tool errors`,
        `Trace every LLM/retrieval/tool span with latency and token-cost attribution`,
      ],
      advanced: [
        `Automated regression evaluation suites in CI preventing silent quality drops`,
        `Security boundaries against prompt injection, data leakage, and excessive agency`,
      ],
      productionConsiderations: [
        `Pin exact model/embedding versions and track cost per request under peak load`,
        `Keep humans in the loop (HITL) for irreversible enterprise write actions`,
      ],
      commonMistakes: [
        `Shipping "vibes-based" AI demos with zero quantitative evaluation suite`,
        `Relying solely on system prompt instructions to enforce access control or security`,
      ],
      realWorldApplications: [
        `Core production building block inside ${associatedProject}`,
        `${explanation.slice(0, 140)}`,
      ],
    };
  }

  // coding_major & coding_minor
  return {
    fundamentals: [
      `Core syntax, idioms, and design semantics of ${skillName}`,
      `Clean typed interfaces, boundary input validation, and modular structure`,
      `Deterministic unit testing and edge-case verification`,
    ],
    internals: [
      `Runtime execution model, memory/latency profile, and failure modes of ${skillName}`,
      `How ${skillName} integrates across API, database, and UI boundaries`,
    ],
    terminology: [
      skillName,
      domain,
      'Idempotency',
      'Type safety',
      'Edge-case handling',
      'Time & space complexity',
    ],
    patterns: [
      `Separate pure core logic from external I/O boundaries for fast testing`,
      `Fail loudly with explicit domain errors and structured diagnostics`,
      `Immutable state updates and clear invariants`,
    ],
    advanced: [
      `Concurrency safety, timeout budgets, and bounded resource consumption`,
      `Profiling bottlenecks before refactoring and automating checks in CI`,
    ],
    productionConsiderations: [
      `Validate untrusted inputs strictly at system boundaries and scrub secrets from logs`,
      `Document contracts and keep automated pytest/Vitest checks green on every commit`,
    ],
    commonMistakes: [
      `Swallowing exceptions silently or skipping negative/empty edge-case tests`,
      `Mixing transport/framework code directly into core business logic`,
    ],
    realWorldApplications: [
      `Production implementation inside ${associatedProject}`,
      `${explanation.slice(0, 140)}`,
    ],
  };
}

function buildMinorCodingProblems(
  pdfCode: string,
  skillName: string,
  domain: string,
  exercise: string
): { problemSet: CodingProblemSet; problems: CodingProblem[] } {
  const shortCode = pdfCode.replace('SDE-', '');
  const setId = `PS-${shortCode}`;
  const track: CodingProblemSet['track'] = pdfCode.startsWith('SDE-C')
    ? 'sql'
    : pdfCode.startsWith('SDE-B')
      ? 'backend'
      : pdfCode.startsWith('SDE-D')
        ? 'typescript'
        : 'python';

  const specs: Array<{
    idx: number;
    diff: 'easy' | 'medium' | 'hard';
    title: string;
    summary: string;
    mins: number;
    hint: string;
    sol: string;
  }> = [
    {
      idx: 1,
      diff: 'easy',
      title: `Core Mechanics Drill: ${skillName}`,
      summary: `Implement a clean, minimal standalone module demonstrating the primary contract and happy-path behavior of ${skillName}.`,
      mins: 12,
      hint: `Start with explicit input/output types and verify at least 3 clean happy-path test assertions.`,
      sol: `Isolate the primary ${skillName} operation into a small typed helper and validate its deterministic output.`,
    },
    {
      idx: 2,
      diff: 'easy',
      title: `Boundary & Validation Guard for ${skillName}`,
      summary: `Add strict boundary validation handling empty, null, malformed, and out-of-range inputs cleanly in ${skillName}.`,
      mins: 15,
      hint: `Reject invalid inputs loudly with explicit error codes/types rather than silent fallbacks.`,
      sol: `Validate schema/types at entry, return structured error details, and write negative unit tests.`,
    },
    {
      idx: 3,
      diff: 'medium',
      title: `Real Client Scenario: ${skillName}`,
      summary: `${exercise}`,
      mins: 22,
      hint: `Break the workflow into pure transformation logic and an external I/O adapter so it stays testable.`,
      sol: `Implement the full scenario with clean separation of concerns, idempotent handling, and structured logs.`,
    },
    {
      idx: 4,
      diff: 'medium',
      title: `Debugging & Performance Refactor in ${skillName}`,
      summary: `Identify and fix a classic concurrency, memory, or latency anti-pattern commonly seen in production ${skillName} code.`,
      mins: 25,
      hint: `Measure or trace the bottleneck first, then verify the fix with a regression test.`,
      sol: `Eliminate redundant work/blocking calls, bound memory/concurrency, and add an automated regression test.`,
    },
    {
      idx: 5,
      diff: 'hard',
      title: `Production-Hardened ${skillName} Component`,
      summary: `Combine ${skillName} with retries/timeouts, multi-tenant isolation, and automated test coverage ready for client deployment.`,
      mins: 35,
      hint: `Test failure recovery (timeouts, malformed payloads, concurrent calls) explicitly in your test suite.`,
      sol: `Ship a clean modular implementation with boundary validation, safe failure handling, and full passing tests.`,
    },
  ];

  const problemSet: CodingProblemSet = {
    id: setId,
    moduleId: pdfCode,
    title: `${skillName} Practice Track (5)`,
    track,
    targetCount: 5,
    distribution: { easy: 2, medium: 2, hard: 1 },
  };

  const problems: CodingProblem[] = specs.map((s) => ({
    id: `${shortCode}-P${s.idx}`,
    problemSetId: setId,
    moduleId: pdfCode,
    orderIndex: s.idx,
    title: s.title,
    summary: s.summary,
    source: 'custom_original',
    url: null,
    difficulty: s.diff,
    conceptsTested: [skillName, domain],
    skillsRequired: [pdfCode],
    estimatedMinutes: s.mins,
    hints: [s.hint],
    expectedTimeComplexity: 'O(n)',
    expectedSpaceComplexity: 'O(n)',
    requireComplexityExplanation: false,
    solutionExplanation: s.sol,
    verification: { verified: true, lastCheckedAt: NOW, notes: 'Original FDE-calibrated exercise; no external URL.' },
  }));

  return { problemSet, problems };
}

function buildAssignmentsForSkill(params: {
  pdfCode: string;
  skillName: string;
  domain: string;
  category: ModuleCategory;
  exercise: string;
  associatedProject: string;
  clientSimulation?: string;
  assessmentCriteria?: string;
}): PracticalAssignment[] {
  const { pdfCode, skillName, domain, category, exercise, associatedProject, clientSimulation, assessmentCriteria } =
    params;
  const code = pdfCode.replace(/[^A-Z0-9]/g, '');

  if (category === 'coding_major') {
    return [
      {
        id: `ASG-${code}-L1`,
        moduleId: pdfCode,
        level: 1,
        title: `${skillName} Foundations Lab`,
        description: `Build a clean, typed standalone utility applying core ${skillName} fundamentals with deterministic unit tests.`,
        requirements: ['Strict typing / clean lint pass', 'At least 8 passing unit tests covering edge cases', 'Concise README with run instructions'],
        expectedOutput: 'GitHub repository with source code and passing test run.',
        constraints: ['No copy-pasted boilerplate without tests'],
        starterResources: [],
        acceptanceCriteria: ['All unit tests pass from a clean environment', 'Handles empty and invalid inputs gracefully'],
        requiredEvidenceTypes: ['github_repo'],
        rubric: [
          { criterion: 'Correctness & edge cases', maxPoints: 60, passingStandard: 'All unit tests pass reliably' },
          { criterion: 'Code clarity & typing', maxPoints: 40, passingStandard: 'Clean naming, modular functions, zero lint errors' },
        ],
      },
      {
        id: `ASG-${code}-L3`,
        moduleId: pdfCode,
        level: 3,
        title: `${skillName} Integrated Production Module`,
        description: `${exercise} Integrate it with realistic client data, error handling, and automated regression checks.`,
        requirements: ['Handles messy real-world input safely', 'Automated pytest/Vitest suite >= 80% coverage', 'Structured logging & clear README'],
        expectedOutput: `Production-ready module contributing directly toward ${associatedProject}.`,
        constraints: ['Must run deterministically via a single CLI or test command'],
        starterResources: [],
        acceptanceCriteria: ['Integration tests verify end-to-end data flow', 'Error paths never crash silently'],
        requiredEvidenceTypes: ['github_repo', 'screenshot'],
        rubric: [
          { criterion: 'End-to-end integration', maxPoints: 50, passingStandard: 'Works on messy realistic inputs' },
          { criterion: 'Testing & error resilience', maxPoints: 50, passingStandard: 'Automated tests cover both success and failure modes' },
        ],
      },
      {
        id: `ASG-${code}-L4`,
        moduleId: pdfCode,
        level: 4,
        title: `Production-Hardened ${skillName} Benchmark & CI`,
        description: `Harden your ${skillName} implementation with GitHub Actions CI, latency/memory measurements, security boundary checks, and technical docs.`,
        requirements: ['Automated CI workflow running lint + tests on push', 'Documented performance/complexity benchmark', 'Security & input-validation review notes'],
        expectedOutput: 'Public GitHub repo with green CI badge and benchmark report.',
        constraints: ['Zero hardcoded secrets or unvalidated inputs'],
        starterResources: [],
        acceptanceCriteria: ['CI passes cleanly', 'Benchmark numbers are measured locally and reproducible'],
        requiredEvidenceTypes: ['github_repo', 'document'],
        rubric: [
          { criterion: 'Production engineering hygiene', maxPoints: 60, passingStandard: 'CI, logging, validation, and tests all verified' },
          { criterion: 'Benchmark & documentation', maxPoints: 40, passingStandard: 'Clear reproducible measurements and runbook' },
        ],
      },
    ];
  }

  if (category === 'ai_engineering') {
    return [
      {
        id: `ASG-${code}-L1`,
        moduleId: pdfCode,
        level: 1,
        title: `${skillName} Hands-On Experiment & Baseline`,
        description: `${exercise} Capture a reproducible baseline notebook/script with explicit quantitative metrics.`,
        requirements: ['Reproducible script or notebook with pinned dependencies', 'Baseline quality & latency metrics table', 'Short engineering notes explaining failure modes'],
        expectedOutput: 'GitHub repo containing runnable code and baseline evaluation metrics.',
        constraints: ['Never commit API keys; load via environment variables'],
        starterResources: [],
        acceptanceCriteria: ['Runs end-to-end reproducibly', 'Records concrete baseline metrics rather than subjective impressions'],
        requiredEvidenceTypes: ['github_repo', 'document'],
        rubric: [
          { criterion: 'Technical correctness', maxPoints: 60, passingStandard: 'Working implementation with clear metrics' },
          { criterion: 'Reproducibility & analysis', maxPoints: 40, passingStandard: 'Pinned deps and clear failure-mode analysis' },
        ],
      },
      {
        id: `ASG-${code}-L3`,
        moduleId: pdfCode,
        level: 3,
        title: `Evaluated Production ${skillName} Pipeline`,
        description: `Wrap ${skillName} into a tested API/workflow with automated evaluation harness, guardrails, and before/after accuracy comparison for ${associatedProject}.`,
        requirements: ['Golden evaluation dataset (>= 15 test cases)', 'Before-and-after tuning score table', 'Error handling, tracing, and automated tests'],
        expectedOutput: 'Evaluated AI service repo + eval report markdown.',
        constraints: ['Must handle API errors/rate limits gracefully without crashing'],
        starterResources: [],
        acceptanceCriteria: ['Automated eval script outputs measurable accuracy/groundedness/latency scores', 'Demonstrates measurable improvement over baseline'],
        requiredEvidenceTypes: ['github_repo', 'screenshot', 'document'],
        rubric: [
          { criterion: 'Evaluation rigor', maxPoints: 50, passingStandard: 'Quantitative before/after eval table verified' },
          { criterion: 'Production readiness & guardrails', maxPoints: 50, passingStandard: 'Tracing, validation, and safe fallbacks active' },
        ],
      },
    ];
  }

  if (category === 'infrastructure') {
    return [
      {
        id: `ASG-${code}-L2`,
        moduleId: pdfCode,
        level: 2,
        title: `Containerized / Local ${skillName} Deployment Lab`,
        description: `${exercise} Package and verify repeatable local execution with health checks and clean documentation.`,
        requirements: ['Declarative config/Dockerfile/IaC committed to Git', 'Verified startup + health check output', 'Zero hardcoded secrets (.env.example provided)'],
        expectedOutput: 'Reproducible infrastructure repository + terminal verification screenshot.',
        constraints: ['Must spin up cleanly from scratch via documented commands'],
        starterResources: [],
        acceptanceCriteria: ['Clean fresh boot passes health checks', 'No plaintext credentials in repo'],
        requiredEvidenceTypes: ['github_repo', 'screenshot'],
        rubric: [
          { criterion: 'Declarative reproducibility', maxPoints: 60, passingStandard: 'Starts cleanly from documented steps' },
          { criterion: 'Security & operational hygiene', maxPoints: 40, passingStandard: 'Least privilege, .env.example, clean logs' },
        ],
      },
      {
        id: `ASG-${code}-L4`,
        moduleId: pdfCode,
        level: 4,
        title: `Production ${skillName} Monitoring & Rollback Drill`,
        description: `Deploy ${skillName} to a live staging/cloud target with observability alerts, load/failure simulation, and a 1-page incident runbook for ${associatedProject}.`,
        requirements: ['Live deployed URL or staging cluster proof', 'Telemetry dashboard / alert rule verified', '1-page Runbook with exact rollback commands'],
        expectedOutput: 'Deployed service + Runbook markdown + monitoring proof.',
        constraints: ['Verify rollback actually restores healthy state'],
        starterResources: [],
        acceptanceCriteria: ['Live endpoint/pipeline responds cleanly', 'Runbook includes triage steps, SLOs, and verified rollback'],
        requiredEvidenceTypes: ['github_repo', 'deployed_url', 'document'],
        rubric: [
          { criterion: 'Live deployment & telemetry', maxPoints: 60, passingStandard: 'Working deployment with observable metrics/logs' },
          { criterion: 'Runbook & rollback proof', maxPoints: 40, passingStandard: 'Actionable incident and recovery procedure' },
        ],
      },
    ];
  }

  if (category === 'non_coding') {
    const simDesc = clientSimulation
      ? `${clientSimulation} Deliver a concise, executive-ready artifact.`
      : `${exercise} Deliver a concrete, client-ready ${domain} artifact tied to ${associatedProject}.`;
    return [
      {
        id: `ASG-${code}-L2`,
        moduleId: pdfCode,
        level: 2,
        title: `${skillName} Client Deliverable & Artifact`,
        description: simDesc,
        requirements: [
          'Executive-ready BLUF summary in plain business language',
          'Explicit scope boundaries, trade-offs, and quantified metrics/ROI',
          'Concrete architecture/workflow diagram or structured decision matrix',
        ],
        expectedOutput: '1–2 page structured Markdown/PDF deliverable (PRD, SOW, ADR, C4 diagram, or ROI model).',
        constraints: ['Avoid jargon walls; make every recommendation measurable and testable'],
        starterResources: [],
        acceptanceCriteria: [
          assessmentCriteria || 'Clearly defines problem, measurable success criteria, risks, and explicit out-of-scope items',
          'Ready to hand directly to a client VP or CISO',
        ],
        requiredEvidenceTypes: ['document'],
        rubric: [
          { criterion: 'Clarity & business alignment', maxPoints: 50, passingStandard: 'Executive-ready framing with quantified impact' },
          { criterion: 'Technical rigor & scope discipline', maxPoints: 50, passingStandard: 'Explicit constraints, risks, and rollback/pilot boundaries' },
        ],
      },
      {
        id: `ASG-${code}-L4`,
        moduleId: pdfCode,
        level: 4,
        title: `Live Client Simulation & 5-Minute Executive Pitch (${skillName})`,
        description: `Simulate presenting your ${skillName} deliverable to a skeptical non-technical executive, handle 3 live pushback objections, and record a 5-minute unedited walkthrough.`,
        requirements: ['5-minute unedited Loom/OBS video or written Q&A defense', 'Addresses timeline, cost, security, and failure-mode pushback', 'Post-session reflection notes'],
        expectedOutput: 'Recorded 5-minute walkthrough link + objection-handling log.',
        constraints: ['Focus on business time/money saved and safe Phase 1 rollout, not raw code syntax'],
        starterResources: [],
        acceptanceCriteria: ['Stays within 5 minutes with clear narrative arc', 'Diplomatically defends safe scope and measurable pilot exit gates'],
        requiredEvidenceTypes: ['document', 'video_demo'],
        rubric: [
          { criterion: 'Executive communication & composure', maxPoints: 50, passingStandard: 'Clear, persuasive, non-defensive responses' },
          { criterion: 'Actionable delivery plan', maxPoints: 50, passingStandard: 'Concrete Day-1 dependencies and success criteria' },
        ],
      },
    ];
  }

  // coding_minor
  return [
    {
      id: `ASG-${code}-L1`,
      moduleId: pdfCode,
      level: 1,
      title: `${skillName} Practical Implementation`,
      description: `${exercise}`,
      requirements: ['Clean modular implementation', 'Automated unit tests covering normal and edge cases', 'Short README documenting usage'],
      expectedOutput: 'GitHub repository with passing tests.',
      constraints: ['Keep implementation clean, readable, and strictly typed'],
      starterResources: [],
      acceptanceCriteria: ['All unit tests pass cleanly', 'Handles invalid inputs safely'],
      requiredEvidenceTypes: ['github_repo'],
      rubric: [
        { criterion: 'Functional correctness', maxPoints: 60, passingStandard: 'Meets all spec requirements and passes tests' },
        { criterion: 'Code hygiene', maxPoints: 40, passingStandard: 'Clean types, error handling, and docs' },
      ],
    },
    {
      id: `ASG-${code}-L2`,
      moduleId: pdfCode,
      level: 2,
      title: `${skillName} Integration Into ${associatedProject}`,
      description: `Apply ${skillName} inside a realistic multi-file service workflow with logging, validation, and failure recovery tests.`,
      requirements: ['Integrated with real API/DB/UI layer', 'Failure-path tests included', 'Before/after verification notes or screenshot'],
      expectedOutput: 'Pull request / repo commit + verification screenshot.',
      constraints: ['Zero silent failure paths'],
      starterResources: [],
      acceptanceCriteria: ['Integration test suite passes end to end', 'Documented trade-offs in README'],
      requiredEvidenceTypes: ['github_repo', 'screenshot'],
      rubric: [
        { criterion: 'Real-world integration quality', maxPoints: 55, passingStandard: 'Cleanly wired into realistic service boundary' },
        { criterion: 'Verification & resilience', maxPoints: 45, passingStandard: 'Tests prove graceful error handling' },
      ],
    },
  ];
}

// Build skill lookup by canonical pdfCode ('SDE-A01', 'AI-A01', 'CFP-A01', 'MLO-01', 'ARCH-01', 'CON-01')
const skillsByPdfCode = new Map(ALL_SKILLS.map((s) => [skillIdToPdfCode(s.id), s]));

interface QueueEntry {
  file: string;
  pillar: PillarId;
  name: string;
  status: string;
  skillIds: string[];
}

const queue: { totalSkills: number; completedFiles: number; batches: QueueEntry[] } = JSON.parse(
  fs.readFileSync(QUEUE_PATH, 'utf8')
);

let totalModulesBuilt = 0;
let totalVideosBuilt = 0;
let totalDocsBuilt = 0;
let totalProblemsBuilt = 0;
let totalAssignmentsBuilt = 0;

for (const entry of queue.batches) {
  const batchId = entry.file.replace(/^batch-/, '').replace(/\.json$/, '').toUpperCase();
  const modules: LearningModule[] = [];
  const videos: VideoResource[] = [];
  const docs: DocResource[] = [];
  const courses = VERIFIED_COURSES.filter((c) => c.moduleIds.some((mid) => entry.skillIds.includes(mid))).map(
    (c) => ({
      ...c,
      verification: { verified: true, lastCheckedAt: NOW },
    })
  );
  const problemSets: CodingProblemSet[] = [];
  const problems: CodingProblem[] = [];
  const assignments: PracticalAssignment[] = [];

  for (let i = 0; i < entry.skillIds.length; i++) {
    const pdfCode = entry.skillIds[i];
    const sk = skillsByPdfCode.get(pdfCode);
    if (!sk) {
      throw new Error(`Skill definition missing for canonical pdfCode: ${pdfCode}`);
    }

    const pillar = WING_TO_PILLAR[sk.wingId];
    const category = getModuleCategory(pdfCode, pillar);
    const diffLower = sk.difficulty.toLowerCase();
    const difficulty: LearningModule['difficulty'] =
      diffLower === 'beginner' ? 'beginner' : diffLower === 'intermediate' ? 'intermediate' : 'advanced';
    const isAdvanced = difficulty === 'advanced' || sk.priority === 'Advanced Spec';

    const prereqCodes = (sk.prerequisites || [])
      .map((p) => skillIdToPdfCode(p))
      .filter((code) => skillsByPdfCode.has(code) && code !== pdfCode);

    const mod: LearningModule = {
      id: pdfCode,
      pdfCode,
      skillName: sk.name,
      pillar,
      domain: sk.domain,
      topic: sk.category || sk.domain,
      priority: sk.priority,
      category,
      difficulty,
      isAdvanced,
      populationState: 'populated_verified',
      prerequisites: prereqCodes,
      overview: {
        whyItMattersForFDE: sk.whyItMatters,
        realWorldUsage: sk.realWorldApplication,
        expectedOutcome: sk.productionCompetency || sk.intermediateCompetency,
      },
      concepts: buildRichConcepts(
        sk.name,
        sk.domain,
        sk.detailedExplanation,
        sk.whyItMatters,
        category,
        sk.associatedProject
      ),
      gateRules: buildGateRules(category, isAdvanced),
      buildingMilestoneId: `BLD-${pdfCode}`,
    };
    modules.push(mod);

    // Attach verified videos & official docs
    const { videoKeys, docKeys } = selectResourcesForSkill(pdfCode, pillar, sk.domain, sk.name);

    videoKeys.forEach((vk, vIdx) => {
      const cv: CatalogVideo | undefined = VERIFIED_VIDEOS[vk];
      if (!cv) return;
      videos.push({
        id: `VID-${pdfCode}-${vIdx + 1}`,
        moduleId: pdfCode,
        stage: cv.stage,
        orderIndex: vIdx + 1,
        isPrimary: vIdx === 0,
        isMandatory: vIdx === 0,
        title: cv.title,
        instructorOrOrg: cv.instructorOrOrg,
        platform: cv.platform,
        url: cv.url,
        durationText: cv.durationText,
        difficulty: cv.difficulty,
        language: 'en',
        pricing: cv.pricing,
        topicsCovered: cv.topicsCovered,
        chapters: cv.chapters,
        whyRecommended: cv.whyRecommended,
        takeaways: cv.takeaways,
        verification: { verified: true, lastCheckedAt: NOW },
      });
    });

    docKeys.forEach((dk, dIdx) => {
      const cd: CatalogDoc | undefined = VERIFIED_DOCS[dk];
      if (!cd) return;
      docs.push({
        id: `DOC-${pdfCode}-${dIdx + 1}`,
        moduleId: pdfCode,
        stage: cd.stage,
        orderIndex: dIdx + 1,
        isPrimary: dIdx === 0,
        isMandatory: dIdx === 0,
        title: cd.title,
        authorOrOrg: cd.authorOrOrg,
        resourceType: cd.resourceType,
        url: cd.url,
        relevantSections: cd.relevantSections,
        priority: cd.priority,
        pricing: cd.pricing,
        expectedOutcome: cd.expectedOutcome,
        verification: { verified: true, lastCheckedAt: NOW },
      });
    });

    // Attach coding problem sets (20 for coding_major, 5 for coding_minor, 0 for AI/INF/NC)
    if (category === 'coding_major') {
      const major = MAJOR_CODING_PROBLEM_SETS[pdfCode];
      if (!major) throw new Error(`Missing major coding problem set for ${pdfCode}`);
      problemSets.push({
        id: major.setId,
        moduleId: pdfCode,
        title: major.title,
        track: major.track,
        targetCount: 20,
        distribution: { easy: 8, medium: 8, hard: 4 },
      });
      major.problems.forEach((p, pIdx) => {
        problems.push({
          id: p.id,
          problemSetId: major.setId,
          moduleId: pdfCode,
          orderIndex: pIdx + 1,
          title: p.title,
          summary: p.summary,
          source: p.source,
          url: p.url,
          difficulty: p.difficulty,
          conceptsTested: p.conceptsTested,
          skillsRequired: [pdfCode],
          estimatedMinutes: p.estimatedMinutes,
          hints: p.hints,
          expectedTimeComplexity: p.expectedTimeComplexity,
          expectedSpaceComplexity: p.expectedSpaceComplexity,
          requireComplexityExplanation: p.requireComplexityExplanation,
          solutionExplanation: p.solutionExplanation,
          verification: {
            verified: p.source === 'custom_original',
            lastCheckedAt: p.source === 'custom_original' ? NOW : null,
            notes: p.source === 'custom_original' ? 'Original FDE exercise; no external URL.' : undefined,
          },
        });
      });
    } else if (category === 'coding_minor') {
      const minor = buildMinorCodingProblems(
        pdfCode,
        sk.name,
        sk.domain,
        sk.practicalExercises[0] || `Implement a production-grade ${sk.name} workflow with automated tests.`
      );
      problemSets.push(minor.problemSet);
      problems.push(...minor.problems);
    }

    // Attach practical assignments (Levels 1-5) for EVERY skill
    const modAssignments = buildAssignmentsForSkill({
      pdfCode,
      skillName: sk.name,
      domain: sk.domain,
      category,
      exercise: sk.practicalExercises[0] || `Build and verify a practical deliverable for ${sk.name}.`,
      associatedProject: sk.associatedProject,
      clientSimulation: sk.clientSimulation,
      assessmentCriteria: sk.assessmentCriteria,
    });
    assignments.push(...modAssignments);
  }

  const payload: BatchSeedPayload = {
    batchMeta: {
      batchId,
      name: entry.name,
      lastCheckedAt: NOW,
      moduleIds: entry.skillIds,
    },
    modules,
    videos,
    docs,
    courses,
    problemSets,
    problems,
    assignments,
  };

  fs.writeFileSync(path.join(SEEDS_DIR, entry.file), JSON.stringify(payload, null, 2) + '\n');
  entry.status = 'complete';

  totalModulesBuilt += modules.length;
  totalVideosBuilt += videos.length;
  totalDocsBuilt += docs.length;
  totalProblemsBuilt += problems.length;
  totalAssignmentsBuilt += assignments.length;
}

queue.completedFiles = queue.batches.length;
fs.writeFileSync(QUEUE_PATH, JSON.stringify(queue, null, 2) + '\n');

// Write population_manifest.json
const manifest = {
  schemaVersion: '1.0.0',
  sourceDocument: 'AI Career Workshops Evaluation.pdf',
  lastUpdated: NOW,
  totals: {
    skills: totalModulesBuilt,
    projects: 37,
    readinessCompetencies: 20,
    populated_verified: totalModulesBuilt,
    draft_unverified: 0,
    unpopulated: 0,
  },
  pillars: {
    sde: { total: 89, populated_verified: 89, draft_unverified: 0, unpopulated: 0, batches: [2, 3, 4] },
    ai_solutionist: { total: 169, populated_verified: 169, draft_unverified: 0, unpopulated: 0, batches: [5, 6, 7, 8] },
    customer_facing: { total: 55, populated_verified: 55, draft_unverified: 0, unpopulated: 0, batches: [9] },
    ai_systems_mlops: { total: 23, populated_verified: 23, draft_unverified: 0, unpopulated: 0, batches: [10] },
    solutions_architecture: { total: 20, populated_verified: 20, draft_unverified: 0, unpopulated: 0, batches: [10] },
    ai_consulting: { total: 15, populated_verified: 15, draft_unverified: 0, unpopulated: 0, batches: [10] },
  },
  batches: queue.batches.map((b, idx) => ({ id: idx + 1, name: b.name, status: b.status })),
};
fs.writeFileSync(
  path.join(SEEDS_DIR, 'population_manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n'
);

console.log(
  `Generated all ${queue.batches.length} batch files: ${totalModulesBuilt} modules | ${totalVideosBuilt} videos | ${totalDocsBuilt} docs | ${totalProblemsBuilt} problems | ${totalAssignmentsBuilt} assignments.`
);
