import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  Lock,
  Plus,
  Save,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  AL_DHAFRA_TOWNS,
  IMG_BUSINESS_HERO,
  IMG_DATES_HONEY,
  IMG_HERITAGE_FORT,
  IMG_HERITAGE_MAJLIS,
  IMG_LIWA_OASIS,
  IMG_MOREEB_SAFARI,
  IMG_PROD_BOOK,
  IMG_PROD_BZAR,
  IMG_PROD_CALLIGRAPHY,
  IMG_PROD_DALLAH,
  IMG_PROD_DHOW,
  IMG_PROD_FINJAN,
  IMG_PROD_FLASK,
  IMG_PROD_KEYFOB,
  IMG_PROD_KHOOS,
  IMG_PROD_LANTERN,
  IMG_PROD_OLIVE,
  IMG_PROD_PEARLBOX,
  IMG_PROD_QAHWA,
  IMG_PROD_SAFFRON,
  IMG_PROD_SEASALT,
  IMG_PROD_SOLAR,
  IMG_PROD_TALLI,
  IMG_PROD_TOTE,
  IMG_PROD_TUNIC,
  IMG_SADU_CRAFT,
  IMG_SIR_BANI_YAS,
  OFFER_CATEGORIES,
  OPPORTUNITY_CATEGORIES,
} from './seed';
import { useDhafra } from './DhafraContext';
import {
  ApplicationStatus,
  BusinessCategory,
  OfferCategory,
  OpportunityCategory,
  ServiceId,
  ServiceStatus,
} from './dhafra';

interface BusinessApplyProps {
  onCloseToDashboard?: () => void;
  onTabChange?: (tabId: 'home' | 'apply' | 'insights' | 'profile') => void;
}

const SERVICE_CARDS: Array<{
  id: ServiceId;
  title: string;
  shortSubtitle: string;
  description: string;
  iconBg: string;
  iconGlyph: 'bag' | 'runner' | 'luggage' | 'tag' | 'store' | 'sun' | 'briefcase';
}> = [
  {
    id: 'product_marketplace',
    title: 'Product Marketplace',
    shortSubtitle: 'Sell your products online',
    description: 'List local products with AED pricing, stock & delivery options.',
    iconBg: '#1F7A4D',
    iconGlyph: 'bag',
  },
  {
    id: 'experiences_activities',
    title: 'Experiences & Activities',
    shortSubtitle: 'Share your experiences',
    description: 'Publish tours, workshops & multi-duration options.',
    iconBg: '#3E65F4',
    iconGlyph: 'runner',
  },
  {
    id: 'trip_packages',
    title: 'Trip Packages',
    shortSubtitle: 'Offer bundled trips',
    description: 'Create multi-stop Premade Plans partnering with Al Dhafra hosts.',
    iconBg: '#F4AE42',
    iconGlyph: 'luggage',
  },
  {
    id: 'rewards_offers',
    title: 'Rewards & Offers',
    shortSubtitle: 'Create special offers',
    description: 'Sponsor My Pass point offers with custom voucher redemptions.',
    iconBg: '#F26B31',
    iconGlyph: 'tag',
  },
  {
    id: 'business_discovery',
    title: 'Business Discovery',
    shortSubtitle: 'Manage profile & hours',
    description: 'Core business profile, story, location, hours & verification.',
    iconBg: '#24483D',
    iconGlyph: 'store',
  },
  {
    id: 'seasonal_campaigns',
    title: 'Seasonal Campaigns',
    shortSubtitle: 'Join winter highlights',
    description: 'Feature time-bound promotions in Seasonal Highlights.',
    iconBg: '#C6934B',
    iconGlyph: 'sun',
  },
  {
    id: 'local_opportunities',
    title: 'Local Opportunities',
    shortSubtitle: 'Post jobs & review staff',
    description: 'Post local jobs/training & review resident applications.',
    iconBg: '#183B32',
    iconGlyph: 'briefcase',
  },
];

function ServiceIconTile({
  glyph,
  bg,
}: {
  glyph: (typeof SERVICE_CARDS)[number]['iconGlyph'];
  bg: string;
}) {
  return (
    <div
      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
      style={{ backgroundColor: bg }}
    >
      {glyph === 'bag' && (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="white" strokeWidth="2">
          <path d="M6 8h12l-1 12H7L6 8Z" strokeLinejoin="round" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
          <path d="M9.5 14v-2a2.5 2.5 0 0 1 5 0v2" strokeLinecap="round" />
        </svg>
      )}
      {glyph === 'runner' && (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="white" strokeWidth="2.1">
          <circle cx="14" cy="5.5" r="2" fill="white" stroke="none" />
          <path d="M6 12l4-2 3 2 4-2M11 12l-2 6M13.5 13l3.5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {glyph === 'luggage' && (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="white" strokeWidth="2">
          <rect x="6" y="7" width="12" height="13" rx="2.5" />
          <path d="M9.5 7V5a2.5 2.5 0 0 1 5 0v2" />
          <circle cx="9.5" cy="14" r="1.5" fill="white" stroke="none" />
        </svg>
      )}
      {glyph === 'tag' && (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="white" strokeWidth="2">
          <path d="M5 7h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" />
          <path d="M9.5 11.5L12 14l2.5-2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {glyph === 'store' && (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="white" strokeWidth="2">
          <path d="M4 9l1.5-4h13L20 9v2a2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0V9Z" />
          <path d="M6 12.5V19h12v-6.5" />
        </svg>
      )}
      {glyph === 'sun' && (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="white" strokeWidth="2">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2" strokeLinecap="round" />
        </svg>
      )}
      {glyph === 'briefcase' && (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="white" strokeWidth="2">
          <rect x="4" y="8" width="16" height="11" rx="2" />
          <path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        </svg>
      )}
    </div>
  );
}

const BANNER_PRESETS = [
  { label: 'Liwa Oasis Dunes', url: IMG_LIWA_OASIS },
  { label: 'Moreeb Safari & Stars', url: IMG_MOREEB_SAFARI },
  { label: 'Emirati Courtyard Majlis', url: IMG_HERITAGE_MAJLIS },
  { label: 'Sir Bani Yas Coast', url: IMG_SIR_BANI_YAS },
  { label: 'Dates & Sidr Honey', url: IMG_DATES_HONEY },
  { label: 'Al Sadu Crafts', url: IMG_SADU_CRAFT },
];

const PRODUCT_IMAGE_PRESETS = [
  { label: 'Dates & Honey Gift Box', url: IMG_DATES_HONEY },
  { label: 'Brass Arabic Dallah', url: IMG_PROD_DALLAH },
  { label: 'Finjan Coffee Cups', url: IMG_PROD_FINJAN },
  { label: 'Roasted Qahwa Bag', url: IMG_PROD_QAHWA },
  { label: 'Emirati Bzar Spice Jar', url: IMG_PROD_BZAR },
  { label: 'Liwa Saffron Tin', url: IMG_PROD_SAFFRON },
  { label: 'Sea Salt Flakes Trio', url: IMG_PROD_SEASALT },
  { label: 'Cold-Pressed Olive Oil', url: IMG_PROD_OLIVE },
  { label: 'Woven Khoos Basket', url: IMG_PROD_KHOOS },
  { label: 'Talli Embroidered Pouch', url: IMG_PROD_TALLI },
  { label: 'Mother-of-Pearl Box', url: IMG_PROD_PEARLBOX },
  { label: 'Wooden Dhow Model', url: IMG_PROD_DHOW },
  { label: 'Arabic Calligraphy Kit', url: IMG_PROD_CALLIGRAPHY },
  { label: 'Architecture Hardcover Book', url: IMG_PROD_BOOK },
  { label: 'Desert Solar Charger', url: IMG_PROD_SOLAR },
  { label: 'Insulated Camp Flask', url: IMG_PROD_FLASK },
  { label: 'Vintage Camp Lantern', url: IMG_PROD_LANTERN },
  { label: 'Embroidered Linen Tunic', url: IMG_PROD_TUNIC },
  { label: 'Desert Canvas Tote', url: IMG_PROD_TOTE },
  { label: 'Camel Leather Keyfob', url: IMG_PROD_KEYFOB },
];

export function BusinessApply({
  onCloseToDashboard,
  onTabChange,
}: BusinessApplyProps) {
  const {
    state,
    saveDraft,
    registerBusinessProfile,
    completeBusinessApproval,
    upsertProduct,
    toggleArchiveProduct,
    upsertExperience,
    upsertTripPackage,
    upsertOffer,
    upsertCampaign,
    upsertOpportunity,
    updateApplicationStatus,
  } = useDhafra();

  const activeBizId = state.ownerAccount.activeBusinessId;
  const activeBiz = state.businesses.find((b) => b.id === activeBizId);
  const serviceStatuses = state.businessServiceStatuses[activeBizId] ?? {
    business_discovery: activeBiz?.approvalStatus === 'Active' ? 'Active' : 'Not applied',
    product_marketplace: 'Not applied',
    experiences_activities: 'Not applied',
    trip_packages: 'Not applied',
    rewards_offers: 'Not applied',
    seasonal_campaigns: 'Not applied',
    local_opportunities: 'Not applied',
  };

  const isDiscoveryApproved =
    activeBiz?.approvalStatus === 'Active' ||
    serviceStatuses.business_discovery === 'Active';

  const [selectedCardId, setSelectedCardId] = useState<ServiceId>(
    isDiscoveryApproved ? 'product_marketplace' : 'business_discovery'
  );
  const [showAllServices, setShowAllServices] = useState(false);

  useEffect(() => {
    if (!isDiscoveryApproved) {
      setSelectedCardId('business_discovery');
    }
  }, [activeBizId, isDiscoveryApproved]);
  const [openService, setOpenService] = useState<ServiceId | null>(null);
  const [saveState, setSaveState] = useState<'Saved' | 'Saving...'>('Saved');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewConfirm, setPreviewConfirm] = useState<{
    title: string;
    summary: string[];
    onConfirm: () => void;
  } | null>(null);
  const [publishToast, setPublishToast] = useState<string | null>(null);

  const [approvalSim, setApprovalSim] = useState<{
    bizId: string;
    pct: number;
    done: boolean;
  } | null>(null);

  const bizDrafts = state.drafts[activeBizId] ?? {};

  const [bizForm, setBizForm] = useState(() => {
    const d = bizDrafts.business_discovery as Record<string, string> | undefined;
    return {
      name: d?.name ?? activeBiz?.name ?? '',
      category: (d?.category as BusinessCategory) ?? activeBiz?.category ?? 'Tours & Guides',
      area: d?.area ?? activeBiz?.area ?? AL_DHAFRA_TOWNS[0].name,
      address: d?.address ?? activeBiz?.address ?? '',
      shortDescription: d?.shortDescription ?? activeBiz?.shortDescription ?? '',
      fullDescription: d?.fullDescription ?? activeBiz?.fullDescription ?? '',
      story: d?.story ?? activeBiz?.story ?? '',
      operatingHours: d?.operatingHours ?? activeBiz?.operatingHours ?? '08:00 – 20:00 Daily',
      phone: d?.phone ?? activeBiz?.phone ?? '',
      email: d?.email ?? activeBiz?.email ?? state.ownerAccount.email,
      website: d?.website ?? activeBiz?.website ?? '',
      bannerUrl: d?.bannerUrl ?? activeBiz?.bannerUrl ?? IMG_LIWA_OASIS,
      logoInitials: d?.logoInitials ?? activeBiz?.logoInitials ?? '',
      logoColor: d?.logoColor ?? activeBiz?.logoColor ?? '#24483D',
      bookingRequired: activeBiz?.bookingRequired ?? false,
    };
  });

  useEffect(() => {
    const d = state.drafts[activeBizId]?.business_discovery as Record<string, string> | undefined;
    setBizForm({
      name: d?.name ?? activeBiz?.name ?? '',
      category: (d?.category as BusinessCategory) ?? activeBiz?.category ?? 'Tours & Guides',
      area: d?.area ?? activeBiz?.area ?? AL_DHAFRA_TOWNS[0].name,
      address: d?.address ?? activeBiz?.address ?? '',
      shortDescription: d?.shortDescription ?? activeBiz?.shortDescription ?? '',
      fullDescription: d?.fullDescription ?? activeBiz?.fullDescription ?? '',
      story: d?.story ?? activeBiz?.story ?? '',
      operatingHours: d?.operatingHours ?? activeBiz?.operatingHours ?? '08:00 – 20:00 Daily',
      phone: d?.phone ?? activeBiz?.phone ?? '',
      email: d?.email ?? activeBiz?.email ?? state.ownerAccount.email,
      website: d?.website ?? activeBiz?.website ?? '',
      bannerUrl: d?.bannerUrl ?? activeBiz?.bannerUrl ?? IMG_LIWA_OASIS,
      logoInitials: d?.logoInitials ?? activeBiz?.logoInitials ?? '',
      logoColor: d?.logoColor ?? activeBiz?.logoColor ?? '#24483D',
      bookingRequired: activeBiz?.bookingRequired ?? false,
    });
  }, [activeBizId]);

  const [prodForm, setProdForm] = useState(() => {
    const d = bizDrafts.product_marketplace as Record<string, string> | undefined;
    return {
      name: d?.name ?? '',
      category: d?.category ?? 'Farms & Local Produce',
      description: d?.description ?? '',
      priceAed: d?.priceAed ?? '',
      stock: d?.stock ?? '10',
      imageUrl: d?.imageUrl ?? IMG_DATES_HONEY,
      deliveryOption: d?.deliveryOption ?? 'Al Dhafra Courier',
    };
  });

  const [expForm, setExpForm] = useState(() => {
    const d = bizDrafts.experiences_activities as Record<string, string> | undefined;
    return {
      name: d?.name ?? '',
      category: (d?.category as BusinessCategory) ?? 'Tours & Guides',
      description: d?.description ?? '',
      location: d?.location ?? activeBiz?.area ?? 'Madinat Zayed',
      priceAed: d?.priceAed ?? '120',
      durationMinutes: d?.durationMinutes ?? '60',
      availableDates: d?.availableDates ?? 'Daily',
      openingTimes: d?.openingTimes ?? '08:00 – 19:00',
      bookingRequired: true,
    };
  });

  const [pkgForm, setPkgForm] = useState(() => {
    const d = bizDrafts.trip_packages as Record<string, string> | undefined;
    return {
      name: d?.name ?? '',
      description: d?.description ?? '',
      coverImage: d?.coverImage ?? IMG_MOREEB_SAFARI,
      durationDays: d?.durationDays ?? '1',
      partnerIds: [] as string[],
      transport: d?.transport ?? '4x4 Included',
      pickupLocation: d?.pickupLocation ?? 'Madinat Zayed Central Square',
      returnLocation: d?.returnLocation ?? 'Madinat Zayed Central Square',
      meals: d?.meals ?? 'Traditional Emirati Lunch',
      adultPriceAed: d?.adultPriceAed ?? '320',
      childPriceAed: d?.childPriceAed ?? '180',
      childAgeRange: d?.childAgeRange ?? 'Ages 4–12',
      availableDate: d?.availableDate ?? '2026-12-26',
    };
  });

  const [offerForm, setOfferForm] = useState(() => {
    const d = bizDrafts.rewards_offers as Record<string, string> | undefined;
    return {
      name: d?.name ?? '',
      description: d?.description ?? '',
      category: (d?.category as OfferCategory) ?? 'Experiences',
      pointsCost: d?.pointsCost ?? '50',
      expiryDate: d?.expiryDate ?? '2027-04-30',
      quantityRemaining: d?.quantityRemaining ?? '20',
      instructions: d?.instructions ?? 'Present generated demonstration code at reception.',
    };
  });

  const [campForm, setCampForm] = useState(() => {
    const d = bizDrafts.seasonal_campaigns as Record<string, string> | undefined;
    return {
      name: d?.name ?? '',
      description: d?.description ?? '',
      season: d?.season ?? 'Winter 2026–2027',
      bannerUrl: d?.bannerUrl ?? IMG_MOREEB_SAFARI,
      startDate: d?.startDate ?? '2026-12-01',
      endDate: d?.endDate ?? '2027-03-31',
      promoDetails: d?.promoDetails ?? 'Featured seasonal activity across Al Dhafra.',
    };
  });

  const [oppForm, setOppForm] = useState(() => {
    const d = bizDrafts.local_opportunities as Record<string, string> | undefined;
    return {
      roleTitle: d?.roleTitle ?? '',
      category: (d?.category as OpportunityCategory) ?? 'Events & Tourism',
      description: d?.description ?? '',
      skillsRequired: d?.skillsRequired ?? 'Communication, Teamwork',
      responsibilities: d?.responsibilities ?? 'Welcome guests and coordinate activities',
      minimumAge: d?.minimumAge ?? '18',
      paymentAmountAed: d?.paymentAmountAed ?? '200',
      paymentBasis: d?.paymentBasis ?? 'Per shift',
      workingDays: d?.workingDays ?? 'Friday, Saturday',
      dailyHours: d?.dailyHours ?? '5',
      shiftStart: d?.shiftStart ?? '14:00',
      shiftEnd: d?.shiftEnd ?? '19:00',
      duration: d?.duration ?? 'Seasonal (6 weeks)',
      location: d?.location ?? activeBiz?.area ?? 'Madinat Zayed',
      positions: d?.positions ?? '2',
      deadline: d?.deadline ?? '2027-01-31',
    };
  });

  const triggerDraftSave = (serviceId: ServiceId, payload: Record<string, unknown>) => {
    setSaveState('Saving...');
    saveDraft(activeBizId, serviceId, payload);
    setTimeout(() => setSaveState('Saved'), 250);
  };

  const startSixSecondApproval = (bizId: string) => {
    setApprovalSim({ bizId, pct: 0, done: false });
    const start = Date.now();
    const totalMs = 6000;
    const iv = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      if (pct >= 100) {
        clearInterval(iv);
        completeBusinessApproval(bizId);
        setApprovalSim({ bizId, pct: 100, done: true });
      } else {
        setApprovalSim({ bizId, pct, done: false });
      }
    }, 80);
  };

  const closeSheet = () => {
    if (onCloseToDashboard) {
      onCloseToDashboard();
    } else if (onTabChange) {
      onTabChange('home');
    }
  };

  // Approval Simulation View
  if (approvalSim) {
    return (
      <div className="min-h-[calc(100svh-var(--h-bar)-var(--h-nav)-3.5rem)] flex items-center justify-center">
        <div className="max-w-[25.5rem] w-full glass-strong p-5 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-primary text-white mx-auto flex items-center justify-center shadow-sm">
            {approvalSim.done ? (
              <CheckCircle2 className="w-7 h-7" />
            ) : (
              <Sparkles className="w-6 h-6" />
            )}
          </div>
          {!approvalSim.done ? (
            <>
              <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">Business profile submitted.</h2>
              <p className="text-sm text-muted leading-relaxed">
                Your business information is being reviewed to ensure that it is complete and ready to appear on Dhafra Connect.
              </p>
              <div className="w-full h-3 bg-tint rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-100 rounded-full"
                  style={{ width: `${approvalSim.pct}%` }}
                />
              </div>
              <p className="text-xs font-mono-num font-semibold text-brand">
                Verifying demonstration details... {approvalSim.pct}%
              </p>
            </>
          ) : (
            <>
              <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">Demo approval complete</h2>
              <p className="text-sm font-semibold text-ink">
                Your business profile is now ready!
              </p>
              <p className="text-xs text-muted leading-relaxed">
                You can start publishing your services. This is a UI simulation only. No real verification has taken place.
              </p>
              <button
                type="button"
                onClick={() => {
                  setApprovalSim(null);
                  setOpenService(null);
                }}
                className="btn btn-primary btn-block"
              >
                Return to Services Sheet
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // SPECIFIC SERVICE FORM VIEW
  if (openService) {
    const activeServiceCard = SERVICE_CARDS.find((s) => s.id === openService)!;
    const bizProducts = state.products.filter((p) => p.businessId === activeBizId);
    const bizExperiences = state.experiences.filter((e) => e.businessId === activeBizId);
    const bizPackages = state.packages.filter((p) => p.organiserBusinessId === activeBizId);
    const bizOffers = state.offers.filter((o) => o.businessId === activeBizId);
    const bizCampaigns = state.campaigns.filter((c) => c.businessId === activeBizId);
    const bizOpps = state.opportunities.filter((o) => o.businessId === activeBizId);
    const bizApplications = state.applications.filter((a) => a.businessId === activeBizId);

    return (
      <div className="space-y-3 pb-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setOpenService(null);
              setValidationError(null);
            }}
            className="flex items-center gap-2 text-xs font-bold text-ink h-10 cursor-pointer"
          >
            <span className="icon-btn !w-8 !h-8">
              <ArrowLeft className="w-4 h-4 shrink-0" />
            </span>
            <span>Back to Apply</span>
          </button>
          <span className="text-[11px] font-bold text-brand flex items-center gap-1 shrink-0">
            <Save className="w-3.5 h-3.5" />
            <span>Draft: {saveState}</span>
          </span>
        </div>

        <div className="space-y-3">
          {publishToast && (
            <div className="p-3 cream-subcard text-xs font-semibold text-brand flex items-center justify-between gap-2">
              <span>{publishToast}</span>
              <button type="button" onClick={() => setPublishToast(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="glass p-3.5 space-y-4">
            <div>
              <h1 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">{activeServiceCard.title}</h1>
              <p className="text-xs text-muted mt-0.5">{activeServiceCard.description}</p>
            </div>

            {validationError && (
              <div className="p-3 rounded-xl bg-danger-tint text-danger text-xs font-semibold">
                {validationError}
              </div>
            )}

            {/* 1. BUSINESS DISCOVERY FORM */}
            {openService === 'business_discovery' && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Business Name *</span>
                    <input
                      type="text"
                      value={bizForm.name}
                      onChange={(e) => {
                        const next = { ...bizForm, name: e.target.value };
                        setBizForm(next);
                        triggerDraftSave('business_discovery', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Main Category *</span>
                    <select
                      value={bizForm.category}
                      onChange={(e) => {
                        const next = { ...bizForm, category: e.target.value as BusinessCategory };
                        setBizForm(next);
                        triggerDraftSave('business_discovery', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    >
                      {[
                        'Tours & Guides',
                        'Food & Dining',
                        'Farms & Local Produce',
                        'Arts & Crafts',
                        'Shopping & Retail',
                        'Heritage & Culture',
                        'Nature & Outdoors',
                        'Accommodation',
                        'Transport',
                        'Wellness & Leisure',
                      ].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Area / Town (Al Dhafra Only) *</span>
                    <select
                      value={bizForm.area}
                      onChange={(e) => {
                        const next = { ...bizForm, area: e.target.value };
                        setBizForm(next);
                        triggerDraftSave('business_discovery', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    >
                      {AL_DHAFRA_TOWNS.map((tItem) => (
                        <option key={tItem.name} value={tItem.name}>
                          {tItem.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Business Address *</span>
                    <input
                      type="text"
                      value={bizForm.address}
                      onChange={(e) => {
                        const next = { ...bizForm, address: e.target.value };
                        setBizForm(next);
                        triggerDraftSave('business_discovery', next);
                      }}
                      placeholder="Street, plot, or landmark"
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Operating Hours *</span>
                    <input
                      type="text"
                      value={bizForm.operatingHours}
                      onChange={(e) => {
                        const next = { ...bizForm, operatingHours: e.target.value };
                        setBizForm(next);
                        triggerDraftSave('business_discovery', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Contact Phone *</span>
                    <input
                      type="text"
                      value={bizForm.phone}
                      onChange={(e) => {
                        const next = { ...bizForm, phone: e.target.value };
                        setBizForm(next);
                        triggerDraftSave('business_discovery', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
                    <span className="font-semibold text-ink">Short Description *</span>
                    <input
                      type="text"
                      value={bizForm.shortDescription}
                      onChange={(e) => {
                        const next = { ...bizForm, shortDescription: e.target.value };
                        setBizForm(next);
                        triggerDraftSave('business_discovery', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
                    <span className="font-semibold text-ink">Full Description *</span>
                    <textarea
                      rows={3}
                      value={bizForm.fullDescription}
                      onChange={(e) => {
                        const next = { ...bizForm, fullDescription: e.target.value };
                        setBizForm(next);
                        triggerDraftSave('business_discovery', next);
                      }}
                      className="w-full min-w-0 px-3 py-2.5 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Banner Image</span>
                    <select
                      value={bizForm.bannerUrl}
                      onChange={(e) => {
                        const next = { ...bizForm, bannerUrl: e.target.value };
                        setBizForm(next);
                        triggerDraftSave('business_discovery', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    >
                      {BANNER_PRESETS.map((b) => (
                        <option key={b.label} value={b.url}>
                          {b.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-2.5 px-3 h-11 cream-subcard sm:self-end cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bizForm.bookingRequired}
                      onChange={(e) => setBizForm({ ...bizForm, bookingRequired: e.target.checked })}
                      className="accent-brand"
                    />
                    <span className="font-semibold text-ink truncate">
                      Require booking prompt in Visitor Plans
                    </span>
                  </label>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => triggerDraftSave('business_discovery', bizForm)}
                    className="btn btn-tonal"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !bizForm.name.trim() ||
                        !bizForm.address.trim() ||
                        !bizForm.shortDescription.trim() ||
                        !bizForm.fullDescription.trim()
                      ) {
                        setValidationError(
                          'Please fill all required fields: Business Name, Address, Short & Full Description.'
                        );
                        return;
                      }
                      setValidationError(null);
                      const townCoords =
                        AL_DHAFRA_TOWNS.find((tItem) => tItem.name === bizForm.area)?.coords ?? {
                          lat: 23.6512,
                          lng: 53.7024,
                        };
                      setPreviewConfirm({
                        title: 'Confirm Business Profile Submission',
                        summary: [
                          `Name: ${bizForm.name}`,
                          `Category: ${bizForm.category} · ${bizForm.area}`,
                          `Hours: ${bizForm.operatingHours}`,
                        ],
                        onConfirm: () => {
                          const savedId = registerBusinessProfile(
                            {
                              name: bizForm.name,
                              category: bizForm.category,
                              categories: [bizForm.category],
                              area: bizForm.area,
                              address: bizForm.address,
                              coords: activeBiz?.coords ?? townCoords,
                              shortDescription: bizForm.shortDescription,
                              fullDescription: bizForm.fullDescription,
                              story: bizForm.story,
                              bannerUrl: bizForm.bannerUrl,
                              logoColor: bizForm.logoColor,
                              logoInitials: (bizForm.logoInitials || bizForm.name.slice(0, 2)).toUpperCase(),
                              gallery: [bizForm.bannerUrl],
                              operatingHours: bizForm.operatingHours,
                              openHour: 8,
                              closeHour: 21,
                              phone: bizForm.phone,
                              email: bizForm.email,
                              website: bizForm.website,
                              tags: [bizForm.category, bizForm.area],
                              priceTier: 'Mid-range',
                              bookingRequired: bizForm.bookingRequired,
                            },
                            activeBiz?.id
                          );
                          setPreviewConfirm(null);
                          if (!isDiscoveryApproved) {
                            startSixSecondApproval(savedId);
                          } else {
                            setPublishToast('Business profile updated.');
                            setOpenService(null);
                          }
                        },
                      });
                    }}
                    className="btn btn-primary"
                  >
                    {isDiscoveryApproved ? 'Save & Update Profile' : 'Preview & Submit for Approval'}
                  </button>
                </div>
              </div>
            )}

            {/* 2. PRODUCT MARKETPLACE FORM */}
            {openService === 'product_marketplace' && (
              <div className="space-y-5 text-xs">
                {bizProducts.length > 0 && (
                  <div className="space-y-2">
                    <h2 className="text-[length:var(--fs-body)] font-bold">
                      Existing Products ({bizProducts.length})
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
                      {bizProducts.map((p) => (
                        <div
                          key={p.id}
                          className="p-3 cream-subcard flex items-center justify-between gap-2.5 min-w-0"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-ink truncate">{p.name}</p>
                            <p className="text-muted font-mono-num truncate">
                              AED {p.priceAed} · {p.stock} in stock ·{' '}
                              {p.available ? 'Active' : 'Archived'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleArchiveProduct(p.id)}
                            className="px-3 h-9 rounded-full bg-white text-ink border border-line font-semibold shrink-0 cursor-pointer"
                          >
                            {p.available ? 'Archive' : 'Restore'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="cream-subcard p-4 space-y-3">
                  <h3 className="text-[length:var(--fs-body)] font-bold flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-brand" />
                    Add New Marketplace Product
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Product Name *</span>
                      <input
                        type="text"
                        value={prodForm.name}
                        onChange={(e) => {
                          const next = { ...prodForm, name: e.target.value };
                          setProdForm(next);
                          triggerDraftSave('product_marketplace', next);
                        }}
                        placeholder="e.g., Fresh Liwa Sidr Honey Jar"
                        className="w-full min-w-0 px-3 h-11 glass-input"
                      />
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Category *</span>
                      <select
                        value={prodForm.category}
                        onChange={(e) => {
                          const next = { ...prodForm, category: e.target.value };
                          setProdForm(next);
                          triggerDraftSave('product_marketplace', next);
                        }}
                        className="w-full min-w-0 px-3 h-11 glass-input"
                      >
                        <option value="Farms & Local Produce">Farms & Local Produce</option>
                        <option value="Arts & Crafts">Arts & Crafts</option>
                        <option value="Food & Dining">Food & Dining</option>
                        <option value="Shopping & Retail">Shopping & Retail</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Price (AED) *</span>
                      <input
                        type="number"
                        min={1}
                        value={prodForm.priceAed}
                        onChange={(e) => {
                          const next = { ...prodForm, priceAed: e.target.value };
                          setProdForm(next);
                          triggerDraftSave('product_marketplace', next);
                        }}
                        className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                      />
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Available Quantity *</span>
                      <input
                        type="number"
                        min={1}
                        value={prodForm.stock}
                        onChange={(e) => {
                          const next = { ...prodForm, stock: e.target.value };
                          setProdForm(next);
                          triggerDraftSave('product_marketplace', next);
                        }}
                        className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                      />
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Product Image</span>
                      <select
                        value={prodForm.imageUrl}
                        onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                        className="w-full min-w-0 px-3 h-11 glass-input"
                      >
                        {PRODUCT_IMAGE_PRESETS.map((b) => (
                          <option key={b.label} value={b.url}>
                            {b.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Delivery Option</span>
                      <input
                        type="text"
                        value={prodForm.deliveryOption}
                        onChange={(e) => setProdForm({ ...prodForm, deliveryOption: e.target.value })}
                        className="w-full min-w-0 px-3 h-11 glass-input"
                      />
                    </label>
                    <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
                      <span className="font-semibold text-ink">Description *</span>
                      <textarea
                        rows={2}
                        value={prodForm.description}
                        onChange={(e) => {
                          const next = { ...prodForm, description: e.target.value };
                          setProdForm(next);
                          triggerDraftSave('product_marketplace', next);
                        }}
                        className="w-full min-w-0 px-3 py-2.5 glass-input"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !prodForm.name.trim() ||
                        !prodForm.description.trim() ||
                        Number(prodForm.priceAed) <= 0 ||
                        Number(prodForm.stock) <= 0
                      ) {
                        setValidationError(
                          'Product Name, Description, Price (>0), and Quantity (>0) are required.'
                        );
                        return;
                      }
                      setValidationError(null);
                      setPreviewConfirm({
                        title: 'Publish Product to Marketplace',
                        summary: [
                          `Product: ${prodForm.name}`,
                          `Price: AED ${prodForm.priceAed} · Stock: ${prodForm.stock}`,
                          `Visible immediately in Discover → Marketplace`,
                        ],
                        onConfirm: () => {
                          upsertProduct({
                            businessId: activeBizId,
                            name: prodForm.name,
                            category: prodForm.category,
                            description: prodForm.description,
                            priceAed: Number(prodForm.priceAed),
                            imageUrl: prodForm.imageUrl,
                            stock: Number(prodForm.stock),
                            deliveryOptions: [prodForm.deliveryOption],
                            available: true,
                          });
                          setProdForm({ ...prodForm, name: '', description: '', priceAed: '' });
                          setPreviewConfirm(null);
                          setPublishToast('Product published to Discover → Marketplace.');
                        },
                      });
                    }}
                    className="btn btn-primary"
                  >
                    Preview & Publish Product
                  </button>
                </div>
              </div>
            )}

            {/* 3. EXPERIENCES & ACTIVITIES */}
            {openService === 'experiences_activities' && (
              <div className="space-y-4 text-xs">
                {bizExperiences.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-ink">Published Experiences ({bizExperiences.length})</p>
                    {bizExperiences.map((e) => (
                      <div
                        key={e.id}
                        className="p-3 cream-subcard flex justify-between items-center gap-2 min-w-0"
                      >
                        <span className="font-semibold text-ink truncate">{e.name}</span>
                        <span className="font-mono-num text-brand shrink-0">
                          {e.durationMinutes} min · AED {e.priceAed}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="cream-subcard p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Experience Name *</span>
                    <input
                      type="text"
                      value={expForm.name}
                      onChange={(e) => {
                        const next = { ...expForm, name: e.target.value };
                        setExpForm(next);
                        triggerDraftSave('experiences_activities', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Location *</span>
                    <input
                      type="text"
                      value={expForm.location}
                      onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Price (AED) *</span>
                    <input
                      type="number"
                      value={expForm.priceAed}
                      onChange={(e) => setExpForm({ ...expForm, priceAed: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Duration (Minutes) *</span>
                    <input
                      type="number"
                      value={expForm.durationMinutes}
                      onChange={(e) => setExpForm({ ...expForm, durationMinutes: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                    />
                  </label>
                  <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
                    <span className="font-semibold text-ink">Description *</span>
                    <textarea
                      rows={2}
                      value={expForm.description}
                      onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                      className="w-full min-w-0 px-3 py-2.5 glass-input"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!expForm.name.trim() || !expForm.description.trim()) {
                      setValidationError('Experience Name and Description are required.');
                      return;
                    }
                    setValidationError(null);
                    setPreviewConfirm({
                      title: 'Publish Experience',
                      summary: [
                        `${expForm.name} (${expForm.durationMinutes} min · AED ${expForm.priceAed})`,
                      ],
                      onConfirm: () => {
                        upsertExperience({
                          businessId: activeBizId,
                          name: expForm.name,
                          category: expForm.category,
                          description: expForm.description,
                          location: expForm.location,
                          priceAed: Number(expForm.priceAed),
                          durationMinutes: Number(expForm.durationMinutes),
                          availableDates: expForm.availableDates,
                          openingTimes: expForm.openingTimes,
                          bookingRequired: expForm.bookingRequired,
                          options: [
                            {
                              id: `opt-${Date.now()}`,
                              name: 'Standard Session',
                              durationMinutes: Number(expForm.durationMinutes),
                              priceAed: Number(expForm.priceAed),
                            },
                          ],
                          status: 'Active',
                        });
                        setExpForm({ ...expForm, name: '', description: '' });
                        setPreviewConfirm(null);
                        setPublishToast('Experience published to Discover & Trip Planner.');
                      },
                    });
                  }}
                  className="btn btn-primary"
                >
                  Preview & Publish Experience
                </button>
              </div>
            )}

            {/* 4. TRIP PACKAGES */}
            {openService === 'trip_packages' && (
              <div className="space-y-4 text-xs">
                {bizPackages.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-ink">Active Packages ({bizPackages.length})</p>
                    {bizPackages.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 cream-subcard flex justify-between items-center gap-2 min-w-0"
                      >
                        <span className="font-semibold text-ink truncate">{p.name}</span>
                        <span className="font-mono-num text-muted shrink-0">
                          Adult AED {p.adultPriceAed} / Child AED {p.childPriceAed}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="cream-subcard p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Package Name *</span>
                    <input
                      type="text"
                      value={pkgForm.name}
                      onChange={(e) => {
                        const next = { ...pkgForm, name: e.target.value };
                        setPkgForm(next);
                        triggerDraftSave('trip_packages', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Duration (Days) *</span>
                    <input
                      type="number"
                      min={1}
                      value={pkgForm.durationDays}
                      onChange={(e) => setPkgForm({ ...pkgForm, durationDays: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Adult Price (AED) *</span>
                    <input
                      type="number"
                      value={pkgForm.adultPriceAed}
                      onChange={(e) => setPkgForm({ ...pkgForm, adultPriceAed: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Child Price (AED) *</span>
                    <input
                      type="number"
                      value={pkgForm.childPriceAed}
                      onChange={(e) => setPkgForm({ ...pkgForm, childPriceAed: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                    />
                  </label>
                  <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
                    <span className="font-semibold text-ink">Description *</span>
                    <textarea
                      rows={2}
                      value={pkgForm.description}
                      onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })}
                      className="w-full min-w-0 px-3 py-2.5 glass-input"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!pkgForm.name.trim() || !pkgForm.description.trim()) {
                      setValidationError('Package Name and Description are required.');
                      return;
                    }
                    setValidationError(null);
                    setPreviewConfirm({
                      title: 'Publish Premade Trip Package',
                      summary: [
                        `${pkgForm.name} (${pkgForm.durationDays} Days)`,
                        `Adult AED ${pkgForm.adultPriceAed} · Child AED ${pkgForm.childPriceAed}`,
                      ],
                      onConfirm: () => {
                        upsertTripPackage({
                          organiserBusinessId: activeBizId,
                          name: pkgForm.name,
                          description: pkgForm.description,
                          coverImage: pkgForm.coverImage,
                          durationDays: Number(pkgForm.durationDays),
                          participatingBusinessIds: [activeBizId],
                          schedule: [
                            {
                              day: 1,
                              time: '09:30',
                              businessId: activeBizId,
                              activity: pkgForm.name,
                              durationMinutes: 120,
                            },
                          ],
                          transport: pkgForm.transport,
                          pickupLocation: pkgForm.pickupLocation,
                          returnLocation: pkgForm.returnLocation,
                          meals: pkgForm.meals,
                          activities: [pkgForm.name],
                          adultPriceAed: Number(pkgForm.adultPriceAed),
                          childPriceAed: Number(pkgForm.childPriceAed),
                          childAgeRange: pkgForm.childAgeRange,
                          availableDates: [pkgForm.availableDate],
                          capacity: 12,
                          status: 'Active',
                        });
                        setPkgForm({ ...pkgForm, name: '', description: '' });
                        setPreviewConfirm(null);
                        setPublishToast('Package published to Visitor Plans → Premade Plans.');
                      },
                    });
                  }}
                  className="btn btn-primary"
                >
                  Preview & Publish Package
                </button>
              </div>
            )}

            {/* 5. REWARDS & OFFERS */}
            {openService === 'rewards_offers' && (
              <div className="space-y-4 text-xs">
                {bizOffers.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-ink">Active Offers ({bizOffers.length})</p>
                    {bizOffers.map((o) => (
                      <div
                        key={o.id}
                        className="p-3 cream-subcard flex justify-between items-center gap-2 min-w-0"
                      >
                        <span className="font-semibold text-ink truncate">{o.name}</span>
                        <span className="font-mono-num text-muted shrink-0">
                          {o.pointsCost} PTS · {o.quantityRemaining} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="cream-subcard p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Offer Name *</span>
                    <input
                      type="text"
                      value={offerForm.name}
                      onChange={(e) => {
                        const next = { ...offerForm, name: e.target.value };
                        setOfferForm(next);
                        triggerDraftSave('rewards_offers', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Reward Category *</span>
                    <select
                      value={offerForm.category}
                      onChange={(e) =>
                        setOfferForm({ ...offerForm, category: e.target.value as OfferCategory })
                      }
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    >
                      {OFFER_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Points Cost *</span>
                    <input
                      type="number"
                      min={10}
                      value={offerForm.pointsCost}
                      onChange={(e) => setOfferForm({ ...offerForm, pointsCost: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Quantity Available *</span>
                    <input
                      type="number"
                      min={1}
                      value={offerForm.quantityRemaining}
                      onChange={(e) =>
                        setOfferForm({ ...offerForm, quantityRemaining: e.target.value })
                      }
                      className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                    />
                  </label>
                  <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
                    <span className="font-semibold text-ink">Description *</span>
                    <textarea
                      rows={2}
                      value={offerForm.description}
                      onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
                      className="w-full min-w-0 px-3 py-2.5 glass-input"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!offerForm.name.trim() || !offerForm.description.trim()) {
                      setValidationError('Offer Name and Description are required.');
                      return;
                    }
                    setValidationError(null);
                    setPreviewConfirm({
                      title: 'Publish Offer to Visitor Offers',
                      summary: [
                        `${offerForm.name} (${offerForm.pointsCost} PTS · ${offerForm.category})`,
                      ],
                      onConfirm: () => {
                        upsertOffer({
                          businessId: activeBizId,
                          name: offerForm.name,
                          description: offerForm.description,
                          category: offerForm.category,
                          pointsCost: Number(offerForm.pointsCost),
                          expiryDate: offerForm.expiryDate,
                          quantityRemaining: Number(offerForm.quantityRemaining),
                          instructions: offerForm.instructions,
                          status: 'Active',
                        });
                        setOfferForm({ ...offerForm, name: '', description: '' });
                        setPreviewConfirm(null);
                        setPublishToast('Offer published to Visitor → Offers.');
                      },
                    });
                  }}
                  className="btn btn-primary"
                >
                  Preview & Publish Offer
                </button>
              </div>
            )}

            {/* 6. SEASONAL CAMPAIGNS */}
            {openService === 'seasonal_campaigns' && (
              <div className="space-y-4 text-xs">
                {bizCampaigns.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-ink">Active Campaigns ({bizCampaigns.length})</p>
                    {bizCampaigns.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 cream-subcard flex justify-between items-center gap-2 min-w-0"
                      >
                        <span className="font-semibold text-ink truncate">{c.name}</span>
                        <span className="font-mono-num text-muted shrink-0">
                          {c.startDate} → {c.endDate}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="cream-subcard p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Campaign Name *</span>
                    <input
                      type="text"
                      value={campForm.name}
                      onChange={(e) => {
                        const next = { ...campForm, name: e.target.value };
                        setCampForm(next);
                        triggerDraftSave('seasonal_campaigns', next);
                      }}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Season *</span>
                    <input
                      type="text"
                      value={campForm.season}
                      onChange={(e) => setCampForm({ ...campForm, season: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Start Date *</span>
                    <input
                      type="date"
                      value={campForm.startDate}
                      onChange={(e) => setCampForm({ ...campForm, startDate: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">End Date *</span>
                    <input
                      type="date"
                      value={campForm.endDate}
                      onChange={(e) => setCampForm({ ...campForm, endDate: e.target.value })}
                      className="w-full min-w-0 px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
                    <span className="font-semibold text-ink">Description *</span>
                    <textarea
                      rows={2}
                      value={campForm.description}
                      onChange={(e) => setCampForm({ ...campForm, description: e.target.value })}
                      className="w-full min-w-0 px-3 py-2.5 glass-input"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!campForm.name.trim() || !campForm.description.trim()) {
                      setValidationError('Campaign Name and Description are required.');
                      return;
                    }
                    setValidationError(null);
                    setPreviewConfirm({
                      title: 'Launch Seasonal Campaign',
                      summary: [`${campForm.name} (${campForm.startDate} – ${campForm.endDate})`],
                      onConfirm: () => {
                        upsertCampaign({
                          businessId: activeBizId,
                          name: campForm.name,
                          description: campForm.description,
                          season: campForm.season,
                          bannerUrl: campForm.bannerUrl,
                          startDate: campForm.startDate,
                          endDate: campForm.endDate,
                          participatingIds: [activeBizId],
                          locations: [activeBiz?.area ?? 'Al Dhafra'],
                          promoDetails: campForm.promoDetails,
                          status: 'Active',
                        });
                        setCampForm({ ...campForm, name: '', description: '' });
                        setPreviewConfirm(null);
                        setPublishToast('Campaign active under Discover → Seasonal Highlights.');
                      },
                    });
                  }}
                  className="btn btn-primary"
                >
                  Preview & Launch Campaign
                </button>
              </div>
            )}

            {/* 7. LOCAL OPPORTUNITIES & APPLICANT MANAGER */}
            {openService === 'local_opportunities' && (
              <div className="space-y-6 text-xs">
                <div className="space-y-3">
                  <h2 className="text-[length:var(--fs-body)] font-bold flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-brand" />
                    Resident Applicants ({bizApplications.length})
                  </h2>
                  {bizApplications.length === 0 ? (
                    <p className="text-muted">No applicants yet for {activeBiz?.name}.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {bizApplications.map((app) => {
                        const opp = state.opportunities.find((o) => o.id === app.opportunityId);
                        return (
                          <div
                            key={app.id}
                            className="p-3.5 cream-subcard flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-ink">
                                {app.applicantName} ({app.applicantAgeBand})
                              </p>
                              <p className="text-muted">
                                {opp?.roleTitle} · {app.applicantArea}
                              </p>
                              <p className="text-xs text-muted mt-0.5">
                                “{app.introduction}”
                              </p>
                            </div>
                            <select
                              value={app.status}
                              onChange={(e) =>
                                updateApplicationStatus(app.id, e.target.value as ApplicationStatus)
                              }
                              className="px-3 h-10 glass-input font-semibold"
                            >
                              <option value="Submitted">Submitted</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Accepted">Accepted (Confirm Shift)</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="cream-subcard p-4 space-y-3">
                  <h3 className="text-[length:var(--fs-body)] font-bold flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-brand" />
                    Publish New Local Opportunity ({bizOpps.length} active)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Role Title *</span>
                      <input
                        type="text"
                        value={oppForm.roleTitle}
                        onChange={(e) => {
                          const next = { ...oppForm, roleTitle: e.target.value };
                          setOppForm(next);
                          triggerDraftSave('local_opportunities', next);
                        }}
                        placeholder="e.g., Weekend Oasis Tour Assistant"
                        className="w-full min-w-0 px-3 h-11 glass-input"
                      />
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Category *</span>
                      <select
                        value={oppForm.category}
                        onChange={(e) =>
                          setOppForm({
                            ...oppForm,
                            category: e.target.value as OpportunityCategory,
                          })
                        }
                        className="w-full min-w-0 px-3 h-11 glass-input"
                      >
                        {OPPORTUNITY_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Minimum Age *</span>
                      <input
                        type="number"
                        min={16}
                        value={oppForm.minimumAge}
                        onChange={(e) => setOppForm({ ...oppForm, minimumAge: e.target.value })}
                        className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                      />
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Pay (AED) & Basis *</span>
                      <div className="grid grid-cols-[minmax(80px,1fr)_minmax(0,2fr)] gap-2 min-w-0">
                        <input
                          type="number"
                          value={oppForm.paymentAmountAed}
                          onChange={(e) =>
                            setOppForm({ ...oppForm, paymentAmountAed: e.target.value })
                          }
                          className="w-full min-w-0 px-3 h-11 glass-input font-mono-num"
                        />
                        <select
                          value={oppForm.paymentBasis}
                          onChange={(e) => setOppForm({ ...oppForm, paymentBasis: e.target.value })}
                          className="w-full min-w-0 px-2.5 h-11 glass-input"
                        >
                          <option value="Per shift">Per shift</option>
                          <option value="Per hour">Per hour</option>
                          <option value="Per day">Per day</option>
                          <option value="Unpaid training">Unpaid training</option>
                        </select>
                      </div>
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Working Days *</span>
                      <input
                        type="text"
                        value={oppForm.workingDays}
                        onChange={(e) => setOppForm({ ...oppForm, workingDays: e.target.value })}
                        className="w-full min-w-0 px-3 h-11 glass-input"
                      />
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Daily Hours & Timings</span>
                      <input
                        type="text"
                        value={`${oppForm.shiftStart}-${oppForm.shiftEnd} (${oppForm.dailyHours}h)`}
                        readOnly
                        className="w-full min-w-0 px-3 h-11 glass-input text-muted"
                      />
                    </label>
                    <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
                      <span className="font-semibold text-ink">Role Description *</span>
                      <textarea
                        rows={2}
                        value={oppForm.description}
                        onChange={(e) => setOppForm({ ...oppForm, description: e.target.value })}
                        className="w-full min-w-0 px-3 py-2.5 glass-input"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!oppForm.roleTitle.trim() || !oppForm.description.trim()) {
                        setValidationError('Role Title and Description are required.');
                        return;
                      }
                      setValidationError(null);
                      setPreviewConfirm({
                        title: 'Publish Opportunity to Local Portal',
                        summary: [
                          `${oppForm.roleTitle} (${oppForm.category})`,
                          `AED ${oppForm.paymentAmountAed} ${oppForm.paymentBasis} · Min age ${oppForm.minimumAge}`,
                        ],
                        onConfirm: () => {
                          const minAge = Number(oppForm.minimumAge);
                          upsertOpportunity({
                            businessId: activeBizId,
                            roleTitle: oppForm.roleTitle,
                            category: oppForm.category,
                            description: oppForm.description,
                            responsibilities: oppForm.responsibilities
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                            skillsRequired: oppForm.skillsRequired
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                            experienceLevel: 'No experience needed',
                            minimumAge: minAge,
                            youthFriendly: minAge <= 17,
                            paymentAmountAed: Number(oppForm.paymentAmountAed),
                            paymentBasis: oppForm.paymentBasis as 'Per shift',
                            isPaid: oppForm.paymentBasis !== 'Unpaid training',
                            workingDays: oppForm.workingDays
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                            dailyHours: Number(oppForm.dailyHours),
                            shiftStart: oppForm.shiftStart,
                            shiftEnd: oppForm.shiftEnd,
                            duration: oppForm.duration,
                            location: oppForm.location,
                            coords: activeBiz?.coords ?? { lat: 23.6512, lng: 53.7024 },
                            workMode: 'In-person',
                            positions: Number(oppForm.positions),
                            deadline: oppForm.deadline,
                            opportunityType: minAge <= 17 ? 'Training' : 'Part-time',
                            status: 'Active',
                          });
                          setOppForm({ ...oppForm, roleTitle: '', description: '' });
                          setPreviewConfirm(null);
                          setPublishToast('Opportunity published to Local → Opportunities.');
                        },
                      });
                    }}
                    className="btn btn-primary"
                  >
                    Preview & Publish Opportunity
                  </button>
                </div>
              </div>
            )}
          </div>

          {previewConfirm && (
            <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
              <div className="sheet-panel max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2 min-w-0">
                    <Eye className="w-4 h-4 text-brand shrink-0" />
                    <span className="truncate">{previewConfirm.title}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPreviewConfirm(null)}
                    className="w-9 h-9 rounded-full cream-subcard flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4 text-ink" />
                  </button>
                </div>
                <div className="p-3.5 cream-subcard text-xs space-y-1.5">
                  {previewConfirm.summary.map((line, i) => (
                    <p key={i} className="text-ink">
                      {line}
                    </p>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPreviewConfirm(null)}
                    className="h-11 rounded-full cream-subcard text-ink text-xs font-semibold cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={previewConfirm.onConfirm}
                    className="btn btn-primary"
                  >
                    Confirm & Publish
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // SCREEN 10: APPLY FOR A SERVICE SHEET (Glass sheet over universal backdrop + photo header)
  const displayedServices = showAllServices ? SERVICE_CARDS : SERVICE_CARDS.slice(0, 4);

  return (
    <div className="relative w-full flex flex-col gap-3">
      {/* Main Translucent Glass Sheet */}
      <div className="relative z-10 w-full">
        <div className="glass-strong !rounded-[1.65rem] overflow-hidden shadow-2xl">
          {/* Sleek Photo Header */}
          <div className="relative h-24 bg-sand-100">
            <img
              src={IMG_BUSINESS_HERO || IMG_HERITAGE_FORT}
              alt="Al Dhafra Partner Portal"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15" />
            <div className="absolute inset-x-3.5 bottom-2.5 flex items-end justify-between gap-2 text-white">
              <div className="min-w-0 flex-1">
                <h1 className="text-[length:var(--fs-title)] font-extrabold tracking-tight leading-tight">
                  Apply for a Service
                </h1>
                <p className="text-[11px] text-white/85 truncate">
                  Active: <strong className="text-white">{activeBiz?.name}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={closeSheet}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-3.5 space-y-3">
            {!isDiscoveryApproved ? (
              <div className="p-3 cream-subcard text-xs text-gold-ink space-y-2 border border-gold/40">
                <p>
                  Complete <strong>Business Discovery</strong> first to unlock publishing across all services.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCardId('business_discovery');
                    setOpenService('business_discovery');
                  }}
                  className="btn btn-primary btn-sm btn-block"
                >
                  <span>Complete Business Discovery</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedCardId('business_discovery');
                  setOpenService('business_discovery');
                }}
                className="btn btn-tonal btn-sm btn-block justify-between"
              >
                <span>Complete or Update Business Discovery</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <div className="grid grid-cols-1 gap-2">
              {displayedServices.map((card) => {
                const st: ServiceStatus = serviceStatuses[card.id] ?? 'Not applied';
                const locked = card.id !== 'business_discovery' && !isDiscoveryApproved;
                const isSelected = selectedCardId === card.id;
                const isActiveService = st === 'Active';

                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={locked}
                    onClick={() => setSelectedCardId(card.id)}
                    onDoubleClick={() => {
                      if (!locked) setOpenService(card.id);
                    }}
                    className={`w-full text-start cream-subcard px-3 py-2.5 flex items-center justify-between gap-2.5 transition-all cursor-pointer disabled:opacity-55 ${
                      isSelected ? 'ring-2 ring-brand bg-surface-solid' : 'hover:bg-tint'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <ServiceIconTile glyph={card.iconGlyph} bg={card.iconBg} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-ink truncate">{card.title}</p>
                        <p className="text-[11px] text-muted truncate">{card.shortSubtitle}</p>
                      </div>
                    </div>

                    {locked ? (
                      <Lock className="w-4 h-4 text-muted shrink-0" />
                    ) : isSelected || isActiveService ? (
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-success text-white' : 'bg-success/20 text-success'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => setShowAllServices((v) => !v)}
                className="text-xs font-semibold text-brand hover:underline cursor-pointer h-8 px-3"
              >
                {showAllServices
                  ? 'Show Core Services'
                  : 'More Services (Discovery, Campaigns & Staffing) →'}
              </button>
            </div>

            <button
              type="button"
              disabled={selectedCardId !== 'business_discovery' && !isDiscoveryApproved}
              onClick={() => setOpenService(selectedCardId)}
              className="btn btn-primary btn-block disabled:opacity-45"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
