import React, { useEffect, useMemo, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  Award,
  BarChart3,
  Briefcase,
  Compass,
  FilePlus2,
  Home,
  User,
} from 'lucide-react';
import { AppShell, NavItem } from './AppShell';
import { BusinessProfileModal } from './BusinessProfileModal';
import { RoleSelectionScreen } from './RoleSelectionScreen';
import { BusinessApply } from './BusinessApply';
import { BusinessHome } from './BusinessHome';
import { BusinessInsights } from './BusinessInsights';
import { LocalHome } from './LocalHome';
import { LocalOpportunities } from './LocalOpportunities';
import { MyProfileView } from './MyProfileView';
import { VisitorDiscover } from './VisitorDiscover';
import { VisitorHome } from './VisitorHome';
import { VisitorOffers } from './VisitorOffers';
import { VisitorPass } from './VisitorPass';
import { VisitorPlans } from './VisitorPlans';
import { t } from './translations';
import { DhafraProvider, useDhafra } from './DhafraContext';
import { Business } from './dhafra';

function greeting(lang: string) {
  const h = new Date().getHours();
  if (lang === 'ar') return h < 12 ? 'صباح الخير' : h < 18 ? 'مساء الخير' : 'مساء النور';
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

type VisitorTab = 'home' | 'discover' | 'plans' | 'offers' | 'pass' | 'profile';

function DhafraWorkspace({ quotaExceeded }: { quotaExceeded: boolean }) {
  const { state } = useDhafra();
  const copy = t(state.language);

  const [visitorTab, setVisitorTab] = useState<VisitorTab>('home');
  const [localTab, setLocalTab] = useState<'home' | 'opportunities' | 'profile'>('home');
  const [businessTab, setBusinessTab] = useState<'home' | 'apply' | 'insights' | 'profile'>('home');
  const [discoverSearchTrigger, setDiscoverSearchTrigger] = useState(0);
  const [plansLoading, setPlansLoading] = useState(false);

  const [modalState, setModalState] = useState<{
    businessId: string;
    mode: 'half' | 'full';
  } | null>(null);

  const modalBusiness = useMemo(() => {
    if (!modalState) return null;
    return state.businesses.find((b) => b.id === modalState.businessId) ?? null;
  }, [modalState, state.businesses]);

  const openBusiness = (biz: Business, mode: 'half' | 'full') => {
    setModalState({ businessId: biz.id, mode });
  };

  if (!state.activeRole) {
    return <RoleSelectionScreen />;
  }

  // Mobile 4-tab bottom nav matching Screenshots 01, 02, 06, 07, 11
  const visitorBottomNav: NavItem[] = [
    { id: 'home', label: copy.navHome, icon: <Home className="w-5 h-5" /> },
    { id: 'discover', label: copy.navDiscover, icon: <Compass className="w-5 h-5" /> },
    { id: 'pass', label: copy.navPass, icon: <Award className="w-5 h-5" /> },
    { id: 'profile', label: copy.navProfile, icon: <User className="w-5 h-5" /> },
  ];

  const localNav: NavItem[] = [
    { id: 'home', label: copy.navHome, icon: <Home className="w-5 h-5" /> },
    { id: 'opportunities', label: copy.navOpportunities, icon: <Briefcase className="w-5 h-5" /> },
    { id: 'profile', label: copy.navProfile, icon: <User className="w-5 h-5" /> },
  ];

  const businessNav: NavItem[] = [
    { id: 'home', label: copy.navHome, icon: <Home className="w-5 h-5" /> },
    { id: 'apply', label: copy.navApply, icon: <FilePlus2 className="w-5 h-5" /> },
    { id: 'insights', label: copy.navInsights, icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'profile', label: copy.navProfile, icon: <User className="w-5 h-5" /> },
  ];

  const visitorTitleMap: Record<VisitorTab, string> = {
    home: copy.brand,
    discover: copy.navDiscover,
    plans: 'Plan Your Trip',
    offers: copy.navOffers,
    pass: copy.navPass,
    profile: copy.myProfile,
  };

  const localTitleMap: Record<typeof localTab, string> = {
    home: copy.brand,
    opportunities: copy.navOpportunities,
    profile: copy.myProfile,
  };

  const businessTitleMap: Record<typeof businessTab, string> = {
    home: copy.businessDashboard,
    apply: copy.applyService,
    insights: copy.navInsights,
    profile: copy.myProfile,
  };

  const hideVisitorChrome = visitorTab === 'plans' && plansLoading;

  const hideBusinessChrome = businessTab === 'apply';

  return (
    <>
      {state.activeRole === 'visitor' && (
        <AppShell
          role="visitor"
          activeTab={visitorTab}
          onTabChange={(id) => {
            setPlansLoading(false);
            setVisitorTab(id as VisitorTab);
          }}
          navItems={visitorBottomNav}
          pageTitle={visitorTitleMap[visitorTab]}
          onBack={visitorTab === 'plans' ? () => setVisitorTab('home') : visitorTab === 'offers' ? () => setVisitorTab('discover') : undefined}
          pageSubtitle={visitorTab === 'home' ? greeting(state.language) : undefined}
          onSearchAction={
            visitorTab === 'discover'
              ? () => setDiscoverSearchTrigger((c) => c + 1)
              : undefined
          }
          hideChrome={hideVisitorChrome}
        >
          {visitorTab === 'home' && (
            <VisitorHome
              onGoToPlans={() => setVisitorTab('plans')}
              onOpenBusiness={openBusiness}
              quotaExceeded={quotaExceeded}
            />
          )}
          {visitorTab === 'discover' && (
            <VisitorDiscover
              onOpenBusiness={openBusiness}
              onOpenOffers={() => setVisitorTab('offers')}
              externalSearchTrigger={discoverSearchTrigger}
            />
          )}
          {visitorTab === 'plans' && (
            <VisitorPlans
              onOpenBusiness={openBusiness}
              onTripConfirmed={() => {
                setPlansLoading(false);
                setVisitorTab('home');
              }}
              onLoadingChange={setPlansLoading}
            />
          )}
          {visitorTab === 'offers' && (
            <VisitorOffers
              onOpenPass={() => setVisitorTab('pass')}
            />
          )}
          {visitorTab === 'pass' && (
            <VisitorPass
              onBack={() => setVisitorTab('home')}
              onOpenOffers={() => setVisitorTab('offers')}
              onOpenDiscover={() => setVisitorTab('discover')}
              onOpenProfile={() => setVisitorTab('profile')}
              onTabChange={(tab) => setVisitorTab(tab as VisitorTab)}
            />
          )}
          {visitorTab === 'profile' && (
            <MyProfileView
              role="visitor"
              onOpenBusiness={openBusiness}
              onOpenPlans={() => setVisitorTab('plans')}
              onOpenHome={() => setVisitorTab('home')}
            />
          )}
        </AppShell>
      )}

      {state.activeRole === 'local' && (
        <AppShell
          role="local"
          activeTab={localTab}
          onTabChange={(id) => setLocalTab(id as typeof localTab)}
          navItems={localNav}
          pageTitle={localTitleMap[localTab]}
          pageSubtitle={localTab === 'home' ? greeting(state.language) : undefined}
        >
          {localTab === 'home' && (
            <LocalHome
              onExploreOpportunities={() => setLocalTab('opportunities')}
              quotaExceeded={quotaExceeded}
            />
          )}
          {localTab === 'opportunities' && <LocalOpportunities />}
          {localTab === 'profile' && (
            <MyProfileView role="local" onOpenHome={() => setLocalTab('home')} />
          )}
        </AppShell>
      )}

      {state.activeRole === 'business' && (
        <AppShell
          role="business"
          activeTab={businessTab}
          onTabChange={(id) => setBusinessTab(id as typeof businessTab)}
          navItems={businessNav}
          pageTitle={businessTitleMap[businessTab]}
          pageSubtitle={businessTab === 'home' ? greeting(state.language) : undefined}
          hideChrome={hideBusinessChrome}
        >
          {businessTab === 'home' && (
            <BusinessHome
              onGoToApply={() => setBusinessTab('apply')}
              onGoToInsights={() => setBusinessTab('insights')}
              quotaExceeded={quotaExceeded}
            />
          )}
          {businessTab === 'apply' && (
            <BusinessApply
              onCloseToDashboard={() => setBusinessTab('home')}
              onTabChange={(id) => setBusinessTab(id as typeof businessTab)}
            />
          )}
          {businessTab === 'insights' && <BusinessInsights />}
          {businessTab === 'profile' && (
            <MyProfileView
              role="business"
              onOpenDiscoveryForm={() => setBusinessTab('apply')}
              onOpenHome={() => setBusinessTab('home')}
            />
          )}
        </AppShell>
      )}

      {modalBusiness && modalState && (
        <BusinessProfileModal
          business={modalBusiness}
          mode={modalState.mode}
          onPromoteToFull={() =>
            setModalState({ businessId: modalBusiness.id, mode: 'full' })
          }
          onClose={() => setModalState(null)}
          onDirections={() => {
            setModalState(null);
            if (state.activeRole === 'visitor') {
              setVisitorTab('home');
            }
          }}
        />
      )}
    </>
  );
}

function MapsShell({ quotaExceeded }: { quotaExceeded: boolean }) {
  const { state } = useDhafra();
  const rawKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const hasGoogleMapsKey = Boolean(
    rawKey && rawKey !== 'undefined' && rawKey.trim().length > 8
  );

  if (!hasGoogleMapsKey || quotaExceeded) {
    return <DhafraWorkspace quotaExceeded={quotaExceeded} />;
  }

  return (
    <APIProvider
      apiKey={rawKey}
      language={state.language}
      region="AE"
      libraries={['marker', 'routes']}
    >
      <DhafraWorkspace quotaExceeded={quotaExceeded} />
    </APIProvider>
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  return (
    <div className="min-h-screen text-ink">
      {quotaExceeded && (
        <div className="glass-strong text-muted px-4 py-2.5 text-xs text-center sticky top-0 z-[80] !rounded-none">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-brand"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <DhafraProvider>
        <MapsShell quotaExceeded={quotaExceeded} />
      </DhafraProvider>
    </div>
  );
}
