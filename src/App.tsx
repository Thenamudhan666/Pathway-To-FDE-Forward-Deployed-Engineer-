import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { SkillDetailDrawer } from '@/components/common/SkillDetailDrawer';
import { AuthModal } from '@/components/common/AuthModal';
import { HomeConstructionPage } from '@/pages/HomeConstructionPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ExploreBuildingPage } from '@/pages/ExploreBuildingPage';
import { MasterRoadmapPage } from '@/pages/MasterRoadmapPage';
import { WingCurriculumPage } from '@/pages/WingCurriculumPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { CertificationsPage } from '@/pages/CertificationsPage';
import { LabsPage } from '@/pages/LabsPage';
import { InterviewsPage } from '@/pages/InterviewsPage';
import { ExecutionPlanPage } from '@/pages/ExecutionPlanPage';
import { CareerReadinessPage } from '@/pages/CareerReadinessPage';
import { LearningHistoryPage } from '@/pages/LearningHistoryPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { LearnCatalogPage } from '@/pages/LearnCatalogPage';
import { SkillMasteryStudioPage } from '@/pages/SkillMasteryStudioPage';
import { WatchReadLibraryPage } from '@/pages/WatchReadLibraryPage';
import { TrainingGroundPage } from '@/pages/TrainingGroundPage';
import { AssignmentsHubPage } from '@/pages/AssignmentsHubPage';
import { RevisionCentrePage } from '@/pages/RevisionCentrePage';
import { AssessmentsPage } from '@/pages/AssessmentsPage';
import { SKILLS_BY_ID } from '@/data/skills';
import { useCareerStore } from '@/store/useCareerStore';
import type { WingId } from '@/types/fde';

function getInitialRoute(): string {
  const hash = window.location.hash.replace(/^#/, '');
  return hash || '/';
}

export function App() {
  const { init, initialized, loading } = useCareerStore();
  const [route, setRoute] = useState<string>(getInitialRoute);
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash.replace(/^#/, '') || '/';
      setRoute(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (path: string) => {
    setActiveSkillId(null);
    window.location.hash = path;
    setRoute(path);
  };

  const renderPage = () => {
    if (route === '/' || route === '') {
      return <HomeConstructionPage onNavigate={navigate} onOpenSkill={setActiveSkillId} />;
    }
    if (route === '/dashboard') return <DashboardPage onNavigate={navigate} />;
    if (route === '/explore') {
      return <ExploreBuildingPage onNavigate={navigate} onOpenSkill={setActiveSkillId} />;
    }
    if (route === '/roadmap') return <MasterRoadmapPage onNavigate={navigate} />;
    if (route === '/learn') return <LearnCatalogPage onNavigate={navigate} />;
    if (route.startsWith('/learn/')) {
      const moduleId = decodeURIComponent(route.slice('/learn/'.length));
      return <SkillMasteryStudioPage moduleId={moduleId} onNavigate={navigate} />;
    }
    if (route === '/watch-read') return <WatchReadLibraryPage onNavigate={navigate} />;
    if (route === '/practice') return <TrainingGroundPage onNavigate={navigate} />;
    if (route === '/assignments') return <AssignmentsHubPage onNavigate={navigate} />;
    if (route === '/revision') return <RevisionCentrePage onNavigate={navigate} />;
    if (route === '/assessments') return <AssessmentsPage onNavigate={navigate} />;
    if (route.startsWith('/wing/')) {
      const wingId = route.slice('/wing/'.length) as WingId;
      const validWings: WingId[] = ['sde', 'ai', 'customer', 'mlops', 'architecture', 'consulting'];
      const safeWing = validWings.includes(wingId) ? wingId : 'sde';
      return (
        <WingCurriculumPage
          wingId={safeWing}
          onOpenSkill={setActiveSkillId}
          onNavigate={navigate}
        />
      );
    }
    if (route === '/projects') return <ProjectsPage />;
    if (route === '/certifications') return <CertificationsPage />;
    if (route === '/labs') return <LabsPage />;
    if (route === '/interviews') return <InterviewsPage />;
    if (route === '/plan' || route === '/weekly-roadmap') return <ExecutionPlanPage />;
    if (route === '/readiness') return <CareerReadinessPage />;
    if (route === '/history') return <LearningHistoryPage />;
    if (route === '/settings') return <SettingsPage onOpenAuth={() => setAuthOpen(true)} />;

    return <HomeConstructionPage onNavigate={navigate} onOpenSkill={setActiveSkillId} />;
  };

  if (!initialized && loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#0b0d11] text-slate-300">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        <div className="mt-4 font-display text-sm font-semibold tracking-widest text-white">
          INITIALIZING FDE ASCENSION
        </div>
        <div className="mt-1 font-mono text-[11px] text-slate-500">
          Loading persistent engineering telemetry & 3D construction site...
        </div>
      </div>
    );
  }

  return (
    <AppShell
      currentPath={route}
      onNavigate={navigate}
      onOpenAuth={() => setAuthOpen(true)}
    >
      {renderPage()}

      <SkillDetailDrawer
        skill={activeSkillId ? SKILLS_BY_ID[activeSkillId] || null : null}
        onClose={() => setActiveSkillId(null)}
        onSelectSkill={(id) => setActiveSkillId(id)}
        onOpenMasteryStudio={(modId) => navigate(`/learn/${modId}`)}
      />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </AppShell>
  );
}

export default App;
