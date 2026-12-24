import type { MasteryUserState } from './learning';

export type WingId =
  | 'sde'
  | 'ai'
  | 'customer'
  | 'mlops'
  | 'architecture'
  | 'consulting';

export type WingKind = 'core-pillar' | 'overlapping-specialization';

export type SkillStatus =
  | 'Not Started'
  | 'Learning'
  | 'Practicing'
  | 'Implemented'
  | 'Production Ready'
  | 'Mastered';

export type ProficiencyScore = 0 | 1 | 2 | 3 | 4 | 5;

export type PriorityLevel =
  | 'Must Learn'
  | 'Should Learn'
  | 'Advanced Spec'
  | 'Optional/Emerging';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type ProjectCategory =
  | 'SDE'
  | 'AI Solutionist'
  | 'MLOps'
  | 'Solutions Architecture'
  | 'Consulting';

export type ProjectStatus =
  | 'Not Started'
  | 'Planning'
  | 'Development'
  | 'Testing'
  | 'Deployment'
  | 'Production Ready'
  | 'Completed';

export type CertificationStatus =
  | 'Interested'
  | 'Preparing'
  | 'Scheduled'
  | 'Passed'
  | 'Failed'
  | 'Expired';

export type CredentialType =
  | 'Professional Certification'
  | 'Vendor Certification'
  | 'Vendor Foundational'
  | 'University Credential'
  | 'Professional Specialization'
  | 'Course-Completion Certificate';

export type InterviewStatus =
  | 'Not Practiced'
  | 'Practicing'
  | 'Confident'
  | 'Mastered';

export interface WingDefinition {
  id: WingId;
  code: string;
  name: string;
  shortName: string;
  subtitle: string;
  kind: WingKind;
  overlapsWith?: WingId[];
  objective: string;
  architecturalIdentity: string;
  accentHex: string;
  accentSoft: string;
  rooms: string[];
  targetSkillCount: number;
}

export interface SkillDefinition {
  id: string;
  name: string;
  subskill?: string;
  wingId: WingId;
  domainCode: string;
  domain: string;
  category: string;
  detailedExplanation: string;
  whyItMatters: string;
  learningObjectives: string[];
  prerequisites: string[];
  relatedSkillIds?: string[];
  tags?: string[];
  beginnerCompetency: string;
  intermediateCompetency: string;
  advancedCompetency: string;
  productionCompetency: string;
  recommendedOrder: number;
  officialDocumentation: { label: string; url: string };
  learningResources: { label: string; url: string; type: string }[];
  practicalExercises: string[];
  realWorldApplication: string;
  associatedProject: string;
  relevantCertification: string;
  interviewRelevance: 'High' | 'Very High' | 'Medium' | 'Low';
  estimatedHours: number;
  difficulty: DifficultyLevel;
  priority: PriorityLevel;
  // Customer-facing specific fields from Tab 04
  clientSimulation?: string;
  realWorldCaseStudy?: string;
  assessmentCriteria?: string;
}

export interface SkillProgress {
  skillId: string;
  status: SkillStatus;
  proficiency: ProficiencyScore;
  completionDate?: string;
  evidenceLinks: string[];
  githubUrl?: string;
  notes: string;
  updatedAt: string;
}

export interface ProjectDefinition {
  id: string;
  number: number;
  name: string;
  category: ProjectCategory;
  wingId: WingId;
  difficulty: DifficultyLevel;
  description: string;
  businessProblem: string;
  realWorldUseCase: string;
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  technicalArchitecture: string;
  technologyStack: string[];
  requiredSkills: string[];
  implementationStages: string[];
  databaseDesign: string;
  apiDesign: string;
  securityRequirements: string[];
  testingStrategy: string;
  deploymentArchitecture: string;
  monitoringStrategy: string;
  performanceRequirements: string;
  scalabilityRequirements: string;
  costConsiderations: string;
  documentationRequirements: string[];
  githubRequirements: string[];
  deliverables: string[];
  acceptanceCriteria: string[];
  resumeDescription: string;
  interviewDiscussionPoints: string[];
  isAiProject: boolean;
}

export interface ProjectProgress {
  projectId: string;
  status: ProjectStatus;
  completedStages: number[];
  productionChecklist: Record<string, boolean>;
  githubUrl: string;
  liveUrl: string;
  notes: string;
  completedDate?: string;
  updatedAt: string;
}

export interface CertificationDefinition {
  id: string;
  name: string;
  issuer: string;
  credentialType: CredentialType;
  wingId: WingId;
  pillarLabel: string;
  examCode: string;
  officialUrl: string;
  skillsValidated: string[];
  examFormat: string;
  duration: string;
  fee: string;
  currency: string;
  prerequisites: string;
  recommendedPrepTime: string;
  prepResources: { label: string; url: string }[];
  practiceExamResources: string[];
  handsOnLabRequirements: string;
  difficulty: DifficultyLevel;
  industryRelevance: 'Critical' | 'High' | 'Medium';
  renewalRequirements: string;
  validity: string;
  active: boolean;
  retirementNotice?: string;
  replacementCode?: string;
  lastVerified: string;
}

export interface CertificationProgress {
  certId: string;
  status: CertificationStatus;
  scheduledDate?: string;
  passedDate?: string;
  credentialUrl?: string;
  confirmedPassed: boolean;
  notes: string;
  updatedAt: string;
}

export interface PracticalLabDefinition {
  id: string;
  title: string;
  wingId: WingId;
  domain: string;
  description: string;
  requiredSkills: string[];
  expectedImplementation: string;
  estimatedMinutes: number;
  difficulty: DifficultyLevel;
  acceptanceChecklist: string[];
}

export interface LabProgress {
  labId: string;
  completed: boolean;
  checkedItems: number[];
  evidenceUrl: string;
  timeSpentMinutes: number;
  notes: string;
  completedAt?: string;
  updatedAt: string;
}

export interface InterviewQuestionDefinition {
  id: string;
  category:
    | 'DSA'
    | 'Python'
    | 'Backend'
    | 'System Design'
    | 'LLD'
    | 'HLD'
    | 'LLMs'
    | 'RAG'
    | 'Agentic AI'
    | 'MCP'
    | 'MLOps'
    | 'Cloud Architecture'
    | 'Customer-Facing'
    | 'Behavioral';
  wingId: WingId;
  difficulty: DifficultyLevel;
  question: string;
  keySignals: string[];
  modelAnswerOutline: string;
  followUpPrompt: string;
  timeLimitMinutes: number;
}

export interface InterviewProgress {
  questionId: string;
  status: InterviewStatus;
  practiceCount: number;
  lastPracticedAt?: string;
  notes: string;
  updatedAt: string;
}

export interface WeeklyPlanDefinition {
  week: number;
  monthLabel: string;
  phase: string;
  primaryWing: WingId;
  topics: string[];
  practicalLabs: string[];
  projectMilestones: string[];
  deliverableGate: string;
  estimatedHours: number;
}

export interface WeeklyPlanProgress {
  week: number;
  completed: boolean;
  actualHours: number;
  notes: string;
  completedAt?: string;
  updatedAt: string;
}

export interface ReadinessCompetencyDefinition {
  id: string;
  number: number;
  name: string;
  wingId: WingId;
  assessmentMethod: string;
  requiredEvidence: string;
  minGate: 3 | 4;
  beginnerExpectations: string;
  intermediateExpectations: string;
  advancedExpectations: string;
  productionReadyExpectations: string;
  linkedSkillDomains: string[];
}

export interface ReadinessAssessment {
  competencyId: string;
  score: ProficiencyScore;
  evidenceSummary: string;
  evidenceLinks: string[];
  verifiedBySelfAudit: boolean;
  updatedAt: string;
}

export interface ToolReference {
  id: string;
  name: string;
  category: string;
  wingId: WingId;
  maturity: 'Established' | 'Emerging' | 'Deprecated';
  purpose: string;
  note: string;
  officialUrl: string;
}

export interface LearningResourceReference {
  id: string;
  name: string;
  provider: string;
  relatedTopic: string;
  wingId: WingId;
  tier: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  resourceType:
    | 'Official Documentation'
    | 'Certification Prep'
    | 'University Course'
    | 'Professional Platform'
    | 'Technical Book'
    | 'Engineering Tutorial'
    | 'GitHub / Lab';
  difficulty: DifficultyLevel;
  cost: string;
  officialUrl: string;
  whatToLearn: string;
}

export interface AgentFrameworkComparison {
  name: string;
  architecture: string;
  keyStrengths: string;
  limitations: string;
  bestUseCase: string;
  mcpA2aSupport: string;
  verdict: string;
  priority: PriorityLevel;
}

export interface LearningSession {
  id: string;
  date: string;
  wingId: WingId;
  durationMinutes: number;
  topic: string;
  skillId?: string;
  reflection: string;
}

export interface ConstructionEvent {
  id: string;
  timestamp: string;
  type: 'stage' | 'component' | 'milestone' | 'project' | 'certification';
  title: string;
  description: string;
  stage?: number;
  wingId?: WingId | 'core';
}

export interface UserSettings {
  weeklyStudyHours: number;
  planStartDate: string;
  graphicsQuality: 'high' | 'balanced' | 'performance';
  lightingPreset: 'daylight' | 'dawn' | 'twilight';
  showBlueprintHints: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface UserCareerState {
  skills: Record<string, SkillProgress>;
  projects: Record<string, ProjectProgress>;
  certifications: Record<string, CertificationProgress>;
  labs: Record<string, LabProgress>;
  interviews: Record<string, InterviewProgress>;
  weeklyPlan: Record<number, WeeklyPlanProgress>;
  readiness: Record<string, ReadinessAssessment>;
  sessions: LearningSession[];
  constructionEvents: ConstructionEvent[];
  settings: UserSettings;
  mastery: MasteryUserState;
}

export type BuildingComponentId =
  | 'site_prep'
  | 'excavation_footings'
  | 'foundation_slab'
  | 'rebar_core'
  | 'sde_structural_frame'
  | 'ai_structural_frame'
  | 'core_floors_stairs'
  | 'sde_walls_enclosure'
  | 'ai_walls_enclosure'
  | 'customer_pavilion_shell'
  | 'electrical_network_grid'
  | 'mlops_server_room'
  | 'rag_knowledge_lab'
  | 'agentic_mcp_lab'
  | 'architecture_studio_shell'
  | 'consulting_suite_shell'
  | 'exterior_glass_cladding'
  | 'campus_landscaping_lighting'
  | 'sde_workstations'
  | 'ai_research_equipment'
  | 'customer_demo_theatre'
  | 'architecture_holo_studio'
  | 'consulting_boardroom'
  | 'atrium_cert_gallery'
  | 'fde_command_spire';

export interface RequirementEvaluation {
  label: string;
  satisfied: boolean;
  current: number;
  target: number;
  unit: string;
  detail: string;
}

export interface BuildingComponentEvaluation {
  id: BuildingComponentId;
  name: string;
  stage: number;
  wingId: WingId | 'core';
  roomName: string;
  description: string;
  unlocked: boolean;
  progress: number; // 0..1
  prerequisitesMet: boolean;
  prerequisiteIds: BuildingComponentId[];
  requirements: RequirementEvaluation[];
}

export interface ConstructionStageInfo {
  stage: number; // 0..7
  code: string;
  name: string;
  tagline: string;
  description: string;
  requiredComponentIds: BuildingComponentId[];
}

export interface CareerMilestoneEvaluation {
  id: string;
  title: string;
  description: string;
  wingId: WingId | 'core';
  unlocked: boolean;
  progress: number;
  criteria: string;
}

export interface WingMetrics {
  wingId: WingId;
  totalSkills: number;
  notStarted: number;
  inProgress: number;
  implemented: number;
  productionReady: number;
  mastered: number;
  completedCount: number; // Production Ready + Mastered
  weightedProgress: number; // 0..100
  avgProficiency: number; // 0..5
  totalEstimatedHours: number;
  remainingHours: number;
  projectsCompleted: number;
  totalProjects: number;
  labsCompleted: number;
  totalLabs: number;
  certsPassed: number;
  wingStage: number; // 0..7 local construction state for 3D wing rendering
}

export interface ConstructionEvaluation {
  currentStage: number; // 0..7
  stageInfo: ConstructionStageInfo;
  nextStageInfo: ConstructionStageInfo | null;
  overallBuildingPercent: number; // 0..100
  overallCurriculumPercent: number; // 0..100
  components: Record<BuildingComponentId, BuildingComponentEvaluation>;
  componentList: BuildingComponentEvaluation[];
  unlockedComponentsCount: number;
  totalComponentsCount: number;
  nextLockedComponents: BuildingComponentEvaluation[];
  wingMetrics: Record<WingId, WingMetrics>;
  milestones: CareerMilestoneEvaluation[];
  readinessPassedCount: number;
  readinessTotalCount: number;
  isFdeCareerReady: boolean;
  readinessBlockers: string[];
  totals: {
    totalSkills: number;
    completedSkills: number;
    inProgressSkills: number;
    remainingSkills: number;
    productionReadySkills: number;
    masteredSkills: number;
    projectsCompleted: number;
    totalProjects: number;
    certsPassed: number;
    activeCertsTotal: number;
    labsCompleted: number;
    totalLabs: number;
    interviewsMastered: number;
    totalInterviews: number;
    loggedHours: number;
    estimatedRemainingHours: number;
  };
}
