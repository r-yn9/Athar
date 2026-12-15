import React, { useEffect, useState } from 'react';
import { APIProvider, APILoadingStatus, useApiLoadingStatus } from '@vis.gl/react-google-maps';
import {
  Award,
  BarChart3,
  Briefcase,
  CalendarPlus,
  Compass,
  FilePlus2,
  Home,
  Tag,
  User,
  X,
} from 'lucide-react';
import { AppShell, NavItem } from './AppShell';
import { BusinessProfileModal } from './BusinessProfileModal';
import { CheckoutView } from './CheckoutView';
import { ClaimedOffersSheet } from './ClaimedOffersSheet';
import { PackageProfileModal } from './PackageProfileModal';
import { ProductProfileModal } from './ProductProfileModal';
import { RoleSelectionScreen } from './RoleSelectionScreen';
import { SplashScreen } from './SplashScreen';
import { StampCollectionModal } from './StampCollectionModal';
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
import { PlanIntentMode, VisitorPlans } from './VisitorPlans';
import { t } from './translations';
import { DhafraProvider, formatOfferBadge, useDhafra } from './DhafraContext';
import { Business, Product, RedeemedOffer, TripPackage } from './dhafra';

function greeting(lang: string) {
  const h = new Date().getHours();
  if (lang === 'ar') return h < 12 ? 'صباح الخير' : h < 18 ? 'مساء الخير' : 'مساء النور';
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

type VisitorTab = 'home' | 'discover' | 'plans' | 'offers' | 'pass' | 'profile';

type ModalEntry =
  | { id: string; kind: 'business'; businessId: string; mode: 'half' | 'full' }
  | { id: string; kind: 'package'; pkg: TripPackage }
  | { id: string; kind: 'product'; product: Product }
  | { id: string; kind: 'checkout' }
  | { id: string; kind: 'places_checkout' }
  | { id: string; kind: 'claimed_offers' }
  | { id: string; kind: 'stamps' };

type NewModalEntry =
  | { kind: 'business'; businessId: string; mode: 'half' | 'full' }
  | { kind: 'package'; pkg: TripPackage }
  | { kind: 'product'; product: Product }
  | { kind: 'checkout' }
  | { kind: 'places_checkout' }
  | { kind: 'claimed_offers' }
  | { kind: 'stamps' };

const MODAL_Z_CLASSES = ['z-[60]', 'z-[65]', 'z-[70]', 'z-[75]', 'z-[80]', 'z-[85]'] as const;

function DhafraWorkspace({ quotaExceeded }: { quotaExceeded: boolean }) {
  const {
    state,
    activeOffer,
    applyClaimedOffer,
    recordDirectionsClick,
    customQueuedBusinessIds,
    queueBusinessForCustomTrip,
    toggleCustomQueuedBusiness,
    commitCustomTripToItinerary,
    bookPremadePackage,
  } = useDhafra();
  const copy = t(state.language);

  const [visitorTab, setVisitorTab] = useState<VisitorTab>('home');
  const [localTab, setLocalTab] = useState<'home' | 'opportunities' | 'profile'>('home');
  const [businessTab, setBusinessTab] = useState<'home' | 'apply' | 'insights' | 'profile'>('home');
  const [plansLoading, setPlansLoading] = useState(false);
  const [focusedBusiness, setFocusedBusiness] = useState<Business | null>(null);
  const [appliedBannerVisible, setAppliedBannerVisible] = useState(false);
  const [guideToast, setGuideToast] = useState<string | null>(null);
  const [pendingOfferReturn, setPendingOfferReturn] = useState<'businesses' | 'marketplace' | null>(null);

  const [planIntent, setPlanIntent] = useState<{ mode: PlanIntentMode; ts: number }>({
    mode: 'hub',
    ts: 0,
  });
  const [discoverIntent, setDiscoverIntent] = useState<{
    subTab: 'businesses' | 'marketplace';
    placesCategory?: string;
    customPlannerMode: boolean;
    ts: number;
  }>({
    subTab: 'businesses',
    placesCategory: 'All',
    customPlannerMode: false,
    ts: 0,
  });

  const [modalStack, setModalStack] = useState<ModalEntry[]>([]);
  const [globalOrderMsg, setGlobalOrderMsg] = useState<string | null>(null);

  const pushModal = (entry: NewModalEntry) => {
    const uid = `${entry.kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setModalStack((prev) => [...prev, { ...entry, id: uid }]);
  };

  const popModal = () => {
    setModalStack((prev) => {
      const next = prev.slice(0, -1);
      if (next.length === 0) {
        setPendingOfferReturn(null);
      }
      return next;
    });
  };

  const clearModals = () => {
    setModalStack([]);
    setPendingOfferReturn(null);
  };

  useEffect(() => {
    if (!state.activeRole) {
      setVisitorTab('home');
      setLocalTab('home');
      setBusinessTab('home');
      setPlansLoading(false);
      setPlanIntent({ mode: 'hub', ts: 0 });
      setDiscoverIntent({
        subTab: 'businesses',
        placesCategory: 'All',
        customPlannerMode: false,
        ts: 0,
      });
      setModalStack([]);
      setAppliedBannerVisible(false);
    }
  }, [state.activeRole]);

  useEffect(() => {
    if (!activeOffer) setAppliedBannerVisible(false);
  }, [activeOffer]);

  const openBusiness = (biz: Business, mode: 'half' | 'full') => {
    pushModal({ kind: 'business', businessId: biz.id, mode });
  };

  const handleConfirmDiscoverPlaces = () => {
    clearModals();
    setPlanIntent({ mode: 'custom_from_places', ts: Date.now() });
    setVisitorTab('plans');
  };

  const handleChoosePreplannedTrips = () => {
    setDiscoverIntent({
      subTab: 'businesses',
      placesCategory: 'Preplanned Trips',
      customPlannerMode: false,
      ts: Date.now(),
    });
    setVisitorTab('discover');
  };

  const handleOpenCustomTripDiscover = () => {
    setPlansLoading(false);
    setDiscoverIntent({
      subTab: 'businesses',
      placesCategory: 'All',
      customPlannerMode: true,
      ts: Date.now(),
    });
    setVisitorTab('discover');
  };

  const handleDoneCustomTrip = () => {
    const res = commitCustomTripToItinerary();
    if (!res.ok) return;
    setDiscoverIntent({
      subTab: 'businesses',
      placesCategory: 'All',
      customPlannerMode: false,
      ts: Date.now(),
    });
    setPlanIntent({ mode: 'bundle_loading', ts: Date.now() });
    setVisitorTab('plans');
  };

  const handleUseClaimedOffer = (voucher: RedeemedOffer) => {
    applyClaimedOffer(voucher.id);
    setAppliedBannerVisible(true);
    setPendingOfferReturn(voucher.offerType === 'product' ? 'marketplace' : 'businesses');

    setModalStack((prev) => {
      const base =
        prev[prev.length - 1]?.kind === 'claimed_offers' ? prev.slice(0, -1) : prev;

      if (voucher.offerType === 'product') {
        const targetProduct =
          (voucher.targetProductId
            ? state.products.find((p) => p.id === voucher.targetProductId)
            : undefined) ??
          state.products.find((p) => p.businessId === voucher.businessId && p.available);

        if (targetProduct) {
          const top = base[base.length - 1];
          if (top?.kind === 'product' && top.product.id === targetProduct.id) {
            return base;
          }
          return [
            ...base,
            { id: `product-${Date.now()}`, kind: 'product', product: targetProduct },
          ];
        }
      }

      if (voucher.targetPackageId) {
        const targetPkg = state.packages.find((p) => p.id === voucher.targetPackageId);
        if (targetPkg) {
          const top = base[base.length - 1];
          if (top?.kind === 'package' && top.pkg.id === targetPkg.id) {
            return base;
          }
          return [...base, { id: `package-${Date.now()}`, kind: 'package', pkg: targetPkg }];
        }
      }

      const targetBiz = state.businesses.find((b) => b.id === voucher.businessId);
      if (targetBiz) {
        const top = base[base.length - 1];
        if (top?.kind === 'business' && top.businessId === targetBiz.id) {
          return base;
        }
        return [
          ...base,
          {
            id: `business-${Date.now()}`,
            kind: 'business',
            businessId: targetBiz.id,
            mode: 'full',
          },
        ];
      }

      return base;
    });
  };

  if (!state.activeRole) {
    return <RoleSelectionScreen />;
  }

  // Visitor bottom nav: [Home, Discover, Plan, Pass]
  const visitorBottomNav: NavItem[] = [
    { id: 'home', label: copy.navHome, icon: <Home className="w-5 h-5" /> },
    { id: 'discover', label: copy.navDiscover, icon: <Compass className="w-5 h-5" /> },
    { id: 'plans', label: copy.navPlan, icon: <CalendarPlus className="w-5 h-5" /> },
    { id: 'pass', label: copy.navPass, icon: <Award className="w-5 h-5" /> },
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

  const isCustomDiscoverHeader = visitorTab === 'discover' && discoverIntent.customPlannerMode;

  const visitorTitleMap: Record<VisitorTab, string> = {
    home: copy.brand,
    discover: copy.navDiscover,
    plans: copy.navPlan,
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
  const topModal = modalStack[modalStack.length - 1];
  const isProfileModalOnTop =
    topModal?.kind === 'business' ||
    topModal?.kind === 'product' ||
    topModal?.kind === 'package';

  return (
    <>
      {state.activeRole === 'visitor' && (
        <AppShell
          role="visitor"
          activeTab={visitorTab}
          onTabChange={(id) => {
            setPlansLoading(false);
            clearModals();
            if (id === 'plans') {
              setPlanIntent({ mode: 'hub', ts: Date.now() });
            }
            if (id === 'discover') {
              setDiscoverIntent({
                subTab: 'businesses',
                placesCategory: 'All',
                customPlannerMode: false,
                ts: Date.now(),
              });
            }
            setVisitorTab(id as VisitorTab);
          }}
          navItems={visitorBottomNav}
          pageTitle={visitorTitleMap[visitorTab]}
          onBack={
            visitorTab === 'offers'
              ? () => setVisitorTab('discover')
              : visitorTab === 'profile'
              ? () => setVisitorTab('home')
              : undefined
          }
          pageSubtitle={visitorTab === 'home' ? greeting(state.language) : undefined}
          hideChrome={hideVisitorChrome}
        >
          {visitorTab === 'home' && (
            <VisitorHome
              onGoToPlans={() => {
                setPlanIntent({ mode: 'hub', ts: Date.now() });
                setVisitorTab('plans');
              }}
              onOpenBusiness={openBusiness}
              onOpenPlacesCheckout={() => pushModal({ kind: 'places_checkout' })}
              quotaExceeded={quotaExceeded}
              focusedBusiness={focusedBusiness}
              onClearFocusedBusiness={() => setFocusedBusiness(null)}
            />
          )}
          {visitorTab === 'discover' && (
            <VisitorDiscover
              onOpenBusiness={openBusiness}
              onOpenPackage={(pkg) => pushModal({ kind: 'package', pkg })}
              onOpenProduct={(product) => pushModal({ kind: 'product', product })}
              onOpenCheckout={() => pushModal({ kind: 'checkout' })}
              onOpenPlacesCheckout={() => pushModal({ kind: 'places_checkout' })}
              onOpenClaimedOffers={() => pushModal({ kind: 'claimed_offers' })}
              onDoneCustomTrip={handleDoneCustomTrip}
              onEditCustomQuestions={() => {
                setDiscoverIntent((prev) => ({
                  ...prev,
                  customPlannerMode: false,
                  ts: Date.now(),
                }));
                setPlanIntent({ mode: 'custom', ts: Date.now() });
                setVisitorTab('plans');
              }}
              discoverIntent={discoverIntent}
              externalNotice={globalOrderMsg}
              onClearExternalNotice={() => setGlobalOrderMsg(null)}
            />
          )}
          {visitorTab === 'plans' && (
            <VisitorPlans
              onOpenBusiness={openBusiness}
              onTripConfirmed={() => {
                setPlansLoading(false);
                setPlanIntent({ mode: 'hub', ts: Date.now() });
                setFocusedBusiness(null);
                setVisitorTab('home');
              }}
              onChoosePreplannedTrips={handleChoosePreplannedTrips}
              onOpenCustomTripDiscover={handleOpenCustomTripDiscover}
              onLoadingChange={setPlansLoading}
              planIntent={planIntent}
            />
          )}
          {visitorTab === 'offers' && (
            <VisitorOffers onOpenPass={() => setVisitorTab('pass')} />
          )}
          {visitorTab === 'pass' && (
            <VisitorPass
              onBack={() => setVisitorTab('home')}
              onOpenOffers={() => setVisitorTab('offers')}
              onOpenClaimedOffers={() => pushModal({ kind: 'claimed_offers' })}
              onOpenAllStamps={() => pushModal({ kind: 'stamps' })}
              onOpenPlanGuide={() => {
                setPlanIntent({ mode: 'hub', ts: Date.now() });
                setVisitorTab('plans');
              }}
              onShowGuideToast={(msg) => setGuideToast(msg)}
              onOpenDiscover={() => setVisitorTab('discover')}
              onOpenProfile={() => setVisitorTab('profile')}
              onTabChange={(tab) => setVisitorTab(tab as VisitorTab)}
            />
          )}
          {visitorTab === 'profile' && (
            <MyProfileView
              role="visitor"
              onOpenBusiness={openBusiness}
              onOpenPlans={() => {
                setPlanIntent({ mode: 'hub', ts: Date.now() });
                setVisitorTab('plans');
              }}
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

      {/* Top-Center Floating Applied Offer Banner (shown ONLY on business, product, or package profiles, compact so header icons remain uncovered) */}
      {state.activeRole === 'visitor' && activeOffer && appliedBannerVisible && isProfileModalOnTop && (
        <div className="fixed top-[calc(0.65rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[95] w-auto max-w-[13.5rem] pointer-events-none">
          <div className="pointer-events-auto glass-strong px-2.5 py-1.5 rounded-full border border-brand/40 shadow-xl flex items-center justify-between gap-2 bg-primary text-on-primary">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-5 h-5 rounded-full bg-gold text-[#241806] grid place-items-center shrink-0">
                <Tag className="w-3 h-3" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-[10px] font-extrabold truncate">
                  {formatOfferBadge(activeOffer)} Applied
                </p>
                <p className="text-[9px] text-white/85 truncate">{activeOffer.offerName}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                applyClaimedOffer(null);
                setAppliedBannerVisible(false);
              }}
              aria-label="Remove applied offer"
              className="w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 grid place-items-center shrink-0 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Dismissible Bottom Guide Toast (triggered from Pass How-To guide rows) */}
      {state.activeRole === 'visitor' && guideToast && (
        <div className="mobile-fixed-bottom bottom-[calc(var(--h-nav)+0.75rem+env(safe-area-inset-bottom))] z-[95] px-3 pointer-events-none">
          <div className="max-w-[var(--mobile-w)] mx-auto pointer-events-auto">
            <div className="relative glass-strong bg-primary text-on-primary border border-gold/40 px-4 py-3 pe-10 rounded-2xl shadow-2xl">
              <button
                type="button"
                onClick={() => setGuideToast(null)}
                aria-label="Dismiss tip"
                className="absolute top-2 end-2 w-6 h-6 rounded-full bg-white/15 hover:bg-white/25 grid place-items-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <p className="text-xs font-bold leading-snug">{guideToast}</p>
            </div>
          </div>
        </div>
      )}

      {/* True Stackable Modal Layering (Back closes ONLY the topmost popup) */}
      {modalStack.map((entry, idx) => {
        const zIndexClass = MODAL_Z_CLASSES[Math.min(idx, MODAL_Z_CLASSES.length - 1)];

        if (entry.kind === 'business') {
          const biz = state.businesses.find((b) => b.id === entry.businessId);
          if (!biz) return null;
          return (
            <BusinessProfileModal
              key={entry.id}
              zIndexClass={zIndexClass}
              business={biz}
              mode={entry.mode}
              onPromoteToFull={() =>
                setModalStack((prev) =>
                  prev.map((m) =>
                    m.id === entry.id && m.kind === 'business'
                      ? { ...m, mode: 'full' }
                      : m
                  )
                )
              }
              onClose={popModal}
              isInTripQueue={customQueuedBusinessIds.includes(biz.id)}
              onAddToCustomTrip={(targetBiz) => {
                if (pendingOfferReturn === 'businesses') {
                  queueBusinessForCustomTrip(targetBiz.id);
                  clearModals();
                  setDiscoverIntent({
                    subTab: 'businesses',
                    placesCategory: 'All',
                    customPlannerMode: false,
                    ts: Date.now(),
                  });
                  setVisitorTab('discover');
                } else {
                  toggleCustomQueuedBusiness(targetBiz.id);
                  popModal();
                }
              }}
              onOpenProduct={(prod) => pushModal({ kind: 'product', product: prod })}
              onOpenClaimedOffers={() => pushModal({ kind: 'claimed_offers' })}
              onDirections={(targetBiz) => {
                recordDirectionsClick(targetBiz.id);
                setFocusedBusiness(targetBiz);
                clearModals();
                if (state.activeRole === 'visitor') {
                  setVisitorTab('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            />
          );
        }

        if (entry.kind === 'package') {
          return (
            <PackageProfileModal
              key={entry.id}
              zIndexClass={zIndexClass}
              pkg={entry.pkg}
              onClose={popModal}
              onOpenBusiness={(biz) => openBusiness(biz, 'full')}
              onOpenClaimedOffers={() => pushModal({ kind: 'claimed_offers' })}
              onDirectBook={(pkg, date, adults, children) => {
                bookPremadePackage(pkg, date, adults, children);
                clearModals();
                setPlanIntent({ mode: 'bundle_loading', ts: Date.now() });
                setVisitorTab('plans');
              }}
            />
          );
        }

        if (entry.kind === 'product') {
          return (
            <ProductProfileModal
              key={entry.id}
              zIndexClass={zIndexClass}
              product={entry.product}
              onClose={popModal}
              onOpenBusiness={(biz) => openBusiness(biz, 'full')}
              onOpenClaimedOffers={() => pushModal({ kind: 'claimed_offers' })}
              onOrderComplete={(msg) => setGlobalOrderMsg(msg)}
              onAddedToCart={
                pendingOfferReturn === 'marketplace'
                  ? () => {
                      clearModals();
                      setDiscoverIntent({
                        subTab: 'marketplace',
                        placesCategory: 'All',
                        customPlannerMode: false,
                        ts: Date.now(),
                      });
                      setVisitorTab('discover');
                    }
                  : undefined
              }
            />
          );
        }

        if (entry.kind === 'checkout') {
          return (
            <CheckoutView
              key={entry.id}
              mode="marketplace"
              zIndexClass={zIndexClass}
              onClose={popModal}
              onOrderConfirmed={(msg) => setGlobalOrderMsg(msg)}
              onOpenProduct={(prod) => pushModal({ kind: 'product', product: prod })}
              onOpenClaimedOffers={() => pushModal({ kind: 'claimed_offers' })}
            />
          );
        }

        if (entry.kind === 'places_checkout') {
          return (
            <CheckoutView
              key={entry.id}
              mode="places"
              zIndexClass={zIndexClass}
              onClose={popModal}
              onOrderConfirmed={(msg) => setGlobalOrderMsg(msg)}
              onConfirmPlacesPlan={handleConfirmDiscoverPlaces}
              onOpenBusiness={(biz) => openBusiness(biz, 'full')}
              onOpenClaimedOffers={() => pushModal({ kind: 'claimed_offers' })}
            />
          );
        }

        if (entry.kind === 'claimed_offers') {
          return (
            <ClaimedOffersSheet
              key={entry.id}
              zIndexClass={zIndexClass}
              onClose={popModal}
              onUseOffer={handleUseClaimedOffer}
            />
          );
        }

        if (entry.kind === 'stamps') {
          return (
            <StampCollectionModal
              key={entry.id}
              zIndexClass={zIndexClass}
              onClose={popModal}
            />
          );
        }

        return null;
      })}
    </>
  );
}

function MapsStatusWorkspace({ quotaExceeded }: { quotaExceeded: boolean }) {
  const apiStatus = useApiLoadingStatus();
  const failed =
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE;
  return <DhafraWorkspace quotaExceeded={quotaExceeded || failed} />;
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
      libraries={['core', 'maps', 'marker', 'routes']}
    >
      <MapsStatusWorkspace quotaExceeded={quotaExceeded} />
    </APIProvider>
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  return (
    <div className="mobile-app-shell text-ink">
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
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
    </div>
  );
}
