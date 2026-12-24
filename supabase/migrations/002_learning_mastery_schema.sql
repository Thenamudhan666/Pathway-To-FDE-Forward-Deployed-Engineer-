-- FDE ASCENSION Learning, Coding Practice, Assignments & Revision Schema (Additive Migration)
-- Covers persisted user entities for all 14 Mastery Engine tables with strict Row-Level Security.

CREATE TABLE IF NOT EXISTS public.user_resource_progress (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('video', 'doc', 'course', 'concept')),
  resource_id TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  minutes_spent INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, module_id, resource_type, resource_id)
);

CREATE TABLE IF NOT EXISTS public.user_problem_attempts (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  attempt_number INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('attempted', 'passed', 'failed')),
  time_taken_minutes INTEGER NOT NULL DEFAULT 0,
  user_complexity_answer TEXT,
  personal_notes TEXT NOT NULL DEFAULT '',
  code_or_link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_lab_submissions (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assignment_id TEXT NOT NULL,
  module_id TEXT NOT NULL,
  github_url TEXT,
  deployed_url TEXT,
  document_url TEXT,
  screenshot_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT NOT NULL DEFAULT '',
  rubric_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_score_pct NUMERIC,
  status TEXT NOT NULL CHECK (status IN ('draft', 'submitted', 'needs_revision', 'passed')),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, assignment_id)
);

CREATE TABLE IF NOT EXISTS public.user_assessment_results (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  assessment_type TEXT NOT NULL CHECK (assessment_type IN ('concept_quiz', 'code_gate', 'architecture_review', 'client_simulation', 'mock_exam')),
  score_pct NUMERIC NOT NULL,
  passed BOOLEAN NOT NULL,
  weak_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  feedback_notes TEXT NOT NULL DEFAULT '',
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_revision_schedules (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  interval_step INTEGER NOT NULL DEFAULT 0 CHECK (interval_step BETWEEN 0 AND 4),
  interval_days INTEGER NOT NULL DEFAULT 1,
  next_due_at TIMESTAMPTZ NOT NULL,
  last_reviewed_at TIMESTAMPTZ,
  consecutive_passes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('scheduled', 'due', 'overdue', 'mastered')),
  UNIQUE (user_id, module_id)
);

CREATE TABLE IF NOT EXISTS public.user_weekly_tasks (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week_number INTEGER NOT NULL CHECK (week_number BETWEEN 1 AND 52),
  module_id TEXT NOT NULL,
  task_type TEXT NOT NULL CHECK (task_type IN ('watch', 'read', 'practice', 'lab', 'project', 'assessment', 'revision')),
  title TEXT NOT NULL,
  target_entity_id TEXT NOT NULL,
  expected_hours NUMERIC NOT NULL DEFAULT 1,
  actual_hours NUMERIC NOT NULL DEFAULT 0,
  is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  rolled_over_from_week INTEGER
);

CREATE TABLE IF NOT EXISTS public.user_weak_skills (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  trigger_reason TEXT NOT NULL CHECK (trigger_reason IN ('repeated_failures', 'slow_solving', 'low_assessment', 'missing_production_evidence', 'failed_revision')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
  recommended_action TEXT NOT NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.user_module_notes (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, module_id)
);

ALTER TABLE public.user_resource_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_problem_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_lab_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_revision_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_weekly_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_weak_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_module_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Own resource progress" ON public.user_resource_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own problem attempts" ON public.user_problem_attempts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own lab submissions" ON public.user_lab_submissions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own assessment results" ON public.user_assessment_results FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own revision schedules" ON public.user_revision_schedules FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own weekly tasks" ON public.user_weekly_tasks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own weak skills" ON public.user_weak_skills FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own module notes" ON public.user_module_notes FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
