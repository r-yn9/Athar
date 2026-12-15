import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  Compass,
  ExternalLink,
  Globe,
  Luggage,
  MapPin,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  AL_DHAFRA_TOWNS,
  IMG_DISCOVER_BANNER,
  IMG_LIWA_OASIS,
} from './seed';
import { t } from './translations';
import {
  buildItineraryFromSelection,
  localRecommendBusinesses,
} from './scheduler';
import { useDhafra } from './DhafraContext';
import { Business, BusinessCategory, TripPackage } from './dhafra';
import { SplashScreen } from './SplashScreen';

export type PlanIntentMode = 'hub' | 'custom' | 'custom_from_places' | 'bundle_loading';

interface VisitorPlansProps {
  onOpenBusiness: (biz: Business, mode: 'half' | 'full') => void;
  onTripConfirmed: () => void;
  onChoosePreplannedTrips: () => void;
  onOpenCustomTripDiscover: () => void;
  onLoadingChange?: (loading: boolean) => void;
  planIntent?: { mode: PlanIntentMode; ts: number };
}

type InterestTileId =
  | 'food'
  | 'crafts'
  | 'heritage'
  | 'nature'
  | 'farms'
  | 'shopping'
  | 'family'
  | 'tours'
  | 'stay'
  | 'wellness';

const INTEREST_TILES: Array<{
  id: InterestTileId;
  label: string;
  cat: BusinessCategory;
}> = [
  { id: 'food', label: 'Food', cat: 'Food & Dining' },
  { id: 'crafts', label: 'Crafts', cat: 'Arts & Crafts' },
  { id: 'heritage', label: 'Heritage', cat: 'Heritage & Culture' },
  { id: 'nature', label: 'Nature', cat: 'Nature & Outdoors' },
  { id: 'farms', label: 'Farms', cat: 'Farms & Local Produce' },
  { id: 'shopping', label: 'Shopping', cat: 'Shopping & Retail' },
  { id: 'family', label: 'Family', cat: 'Family & Recreation' },
  { id: 'tours', label: 'Tours', cat: 'Tours & Guides' },
  { id: 'stay', label: 'Stay', cat: 'Accommodation' },
  { id: 'wellness', label: 'Wellness', cat: 'Wellness & Leisure' },
];

const INTEREST_OPTIONS: BusinessCategory[] = INTEREST_TILES.map((tItem) => tItem.cat);

const AVAILABLE_CUISINES = [
  'Emirati & Local Cafes',
  'Gulf Seafood & Grill',
  'Arabic Bakery & Pastries',
  'Specialty Coffee & Karak',
  'Vegetarian & Farm-to-Table',
  'Any Available Cuisine',
];

function computeTripDays(startStr: string, endStr: string): number {
  const s = new Date(startStr);
  const e = new Date(endStr);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1;
  const diff = Math.round((e.getTime() - s.getTime()) / 86400000) + 1;
  return Math.max(1, Math.min(14, diff));
}

function InterestTileIcon({ id }: { id: InterestTileId }) {
  if (id === 'food') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 text-gold" fill="none">
        <path
          d="M20 33V17M20 17C16 12 11 11 8 13C12 13 15 15 17 18M20 17C24 12 29 11 32 13C28 13 25 15 23 18M20 16C17 10 14 7 10 7C14 8 17 11 19 15M20 16C23 10 26 7 30 7C26 8 23 11 21 15"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'crafts') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 text-ink" fill="none">
        <path
          d="M14 14C14 10.5 16.7 8 20 8C23.3 8 26 10.5 26 14C26 16.5 28.5 19.5 28.5 23.5C28.5 28.5 24.7 32 20 32C15.3 32 11.5 28.5 11.5 23.5C11.5 19.5 14 16.5 14 14Z"
          fill="#D3A45F"
          fillOpacity="0.28"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M13.5 21H26.5M14.5 26H25.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'heritage') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 text-ink" fill="none">
        <path
          d="M9 32V15H13V11H15V15H18V10L20 7L22 10V15H25V11H27V15H31V32H9Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M17.5 32V24.5C17.5 23.1 18.6 22 20 22C21.4 22 22.5 23.1 22.5 24.5V32" stroke="currentColor" strokeWidth="1.9" />
      </svg>
    );
  }
  if (id === 'nature') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 text-brand" fill="none">
        <path
          d="M20 32V12M20 12C20 8.5 24 7 29 8C28 13 24 16 20 16M20 20C14 20 10 17 9 12C14 11 18 13 20 18M20 25C25 25 29 22.5 30 18.5C25 18 22 20 20 23.5"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'farms') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 text-brand" fill="none">
        <path
          d="M8 29C14 25 26 25 32 29M12 25C12 18 15 13 20 11C25 13 28 18 28 25"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="20" cy="18" r="3" fill="#D3A45F" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (id === 'shopping') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 text-gold" fill="none">
        <path
          d="M11 15H29L27.5 31H12.5L11 15Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M15.5 15V12.5C15.5 10 17.5 8.5 20 8.5C22.5 8.5 24.5 10 24.5 12.5V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'family') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 text-ink" fill="none">
        <circle cx="14.5" cy="14" r="3.2" fill="#D3A45F" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="25.5" cy="15.5" r="2.8" stroke="currentColor" strokeWidth="1.9" />
        <path d="M9 29C9.5 24 12 22 14.5 22C17 22 19.5 24 20 29M21.5 29C22 25 23.8 23.2 25.8 23.2C28 23.2 30 25 30.5 29" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'tours') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 text-brand" fill="none">
        <circle cx="20" cy="20" r="10.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="2" />
        <path d="M23.8 16.2L17.5 17.5L16.2 23.8L22.5 22.5L23.8 16.2Z" fill="#D3A45F" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === 'stay') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7 text-ink" fill="none">
        <path d="M9 28V16M31 28V20C31 18 29.5 17 27.5 17H17V28M9 23H31" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="13.5" cy="17.5" r="2.3" fill="#D3A45F" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="w-7 h-7 text-brand" fill="none">
      <path
        d="M20 10C22.5 14 27 16 27 21C27 25 23.9 28.5 20 28.5C16.1 28.5 13 25 13 21C13 16 17.5 14 20 10Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M12 31.5H28" stroke="#D3A45F" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function buildLocalInsightFallback(
  mode: 'search' | 'maps',
  query: string,
  town: string,
  lat: number,
  lng: number
): { text: string; links: Array<{ uri: string; title: string }> } {
  const q = query.toLowerCase();
  if (mode === 'maps') {
    return {
      text: `Regional landmarks near ${town} (${lat.toFixed(3)}, ${lng.toFixed(3)}):\n• ADNOC Service Stations & EV Chargers along E11 / E45 corridors\n• Al Dhafra Heritage Fort & Mezaira'a Oasis Palms\n• Moreeb Dune Viewpoint & Desert Camping Grounds`,
      links: [
        {
          title: `Open ${town} on Google Maps`,
          uri: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
        },
        {
          title: `ADNOC Stations near ${town}`,
          uri: `https://www.google.com/maps/search/?api=1&query=ADNOC+Station+${encodeURIComponent(town)}`,
        },
        {
          title: `Directions from ${town} to Moreeb Dune`,
          uri: `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=22.9765,53.7858`,
        },
      ],
    };
  }
  const festivalNote =
    q.includes('liwa') || q.includes('festival') || q.includes('moreeb')
      ? 'Winter highlights in Liwa & Moreeb Dune (Dec–Feb) feature stargazing camps, traditional Al Sadu artisan markets, dune safaris, and heritage falaj walks. Late afternoon (15:30–18:30) offers cooler temperatures around 22–26°C.'
      : q.includes('sir bani yas') || q.includes('mirfa') || q.includes('beach')
      ? 'Al Mirfa & Sir Bani Yas Island mornings are calmest for mangrove kayaking, wildlife drives, and seaside dining. Reserve ferry crossings or eco-lodge slots 24h in advance on weekends.'
      : `Travel advisory for ${town}: Carry sun protection and hydration when exploring dunes, confirm advance reservations for heritage lodges on Fri–Sun, and refuel at ADNOC hubs before taking desert spurs toward Liwa Oasis.`;

  return {
    text: festivalNote,
    links: [
      {
        title: `Explore ${town} Landmarks on Maps`,
        uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(town + ' Al Dhafra UAE')}`,
      },
      {
        title: 'Al Dhafra Region Overview (OSM)',
        uri: `https://www.openstreetmap.org/#map=11/${lat}/${lng}`,
      },
    ],
  };
}

export function VisitorPlans({
  onOpenBusiness,
  onTripConfirmed,
  onChoosePreplannedTrips,
  onOpenCustomTripDiscover,
  onLoadingChange,
  planIntent,
}: VisitorPlansProps) {
  const {
    state,
    updateCustomPlanDraft,
    addItinerary,
    bookPremadePackage,
    customQueuedBusinessIds,
    removeQueuedBusinessForCustomTrip,
    clearQueuedCustomTrip,
  } = useDhafra();
  const copy = t(state.language);
  const draft = state.customPlanDraft;

  const [view, setView] = useState<'hub' | 'custom_form' | 'loading' | 'bundle_loading' | 'results' | 'premade' | 'insights'>('hub');
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [skipInterests, setSkipInterests] = useState(false);
  const [durationChip, setDurationChip] = useState<'1h' | 'half' | 'full'>('full');
  const [showMoreInterests, setShowMoreInterests] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);

  const [recommendedIds, setRecommendedIds] = useState<string[]>([]);
  const [aiRationale, setAiRationale] = useState<string>('');
  const [aiTip, setAiTip] = useState<string>('');
  const [usedFallback, setUsedFallback] = useState(false);
  const [hasResultsReady, setHasResultsReady] = useState(false);

  const [selectedBizIds, setSelectedBizIds] = useState<string[]>([]);
  const [selectedOptionMap, setSelectedOptionMap] = useState<Record<string, string>>({});

  const [bookingChecklist, setBookingChecklist] = useState<Business[] | null>(null);
  const [checkedBookingIds, setCheckedBookingIds] = useState<string[]>([]);

  const [activePackage, setActivePackage] = useState<TripPackage | null>(null);
  const [pkgDate, setPkgDate] = useState<string>('');
  const [pkgAdults, setPkgAdults] = useState(2);
  const [pkgChildren, setPkgChildren] = useState(0);
  const [pkgPreview, setPkgPreview] = useState(false);

  const [groundQuery, setGroundQuery] = useState('');
  const [groundMode, setGroundMode] = useState<'search' | 'maps'>('search');
  const [groundLoading, setGroundLoading] = useState(false);
  const [groundText, setGroundText] = useState<string | null>(null);
  const [groundLinks, setGroundLinks] = useState<Array<{ uri: string; title: string }>>([]);

  const onTripConfirmedRef = useRef(onTripConfirmed);
  onTripConfirmedRef.current = onTripConfirmed;
  const onOpenCustomTripDiscoverRef = useRef(onOpenCustomTripDiscover);
  onOpenCustomTripDiscoverRef.current = onOpenCustomTripDiscover;
  const onLoadingChangeRef = useRef(onLoadingChange);
  onLoadingChangeRef.current = onLoadingChange;

  useEffect(() => {
    if (!planIntent) return;
    if (planIntent.mode === 'custom_from_places') {
      setSkipInterests(true);
      setHasResultsReady(false);
      setWizardStep(1);
      setFormError(null);
      setView('custom_form');
    } else if (planIntent.mode === 'custom') {
      setSkipInterests(false);
      setHasResultsReady(false);
      setWizardStep(1);
      setFormError(null);
      setView('custom_form');
    } else if (planIntent.mode === 'bundle_loading') {
      setView('bundle_loading');
    } else {
      setSkipInterests(false);
      setView('hub');
    }
  }, [planIntent?.mode, planIntent?.ts]);

  useEffect(() => {
    const isLoad = view === 'loading' || view === 'bundle_loading';
    onLoadingChangeRef.current?.(isLoad);
    return () => {
      onLoadingChangeRef.current?.(false);
    };
  }, [view]);

  // Seed selectedBizIds with any places added via "+ Add"
  useEffect(() => {
    if (customQueuedBusinessIds.length > 0) {
      setSelectedBizIds((prev) => {
        const merged = [...customQueuedBusinessIds];
        prev.forEach((id) => {
          if (!merged.includes(id)) merged.push(id);
        });
        return merged;
      });
    }
  }, [customQueuedBusinessIds]);

  const activeBusinesses = useMemo(
    () => state.businesses.filter((b) => b.approvalStatus === 'Active'),
    [state.businesses]
  );

  const queuedBusinesses = useMemo(
    () =>
      customQueuedBusinessIds
        .map((id) => activeBusinesses.find((b) => b.id === id))
        .filter((b): b is Business => Boolean(b)),
    [customQueuedBusinessIds, activeBusinesses]
  );

  const toggleInterest = (cat: BusinessCategory) => {
    const exists = draft.interests.includes(cat);
    const next = exists
      ? draft.interests.filter((i) => i !== cat)
      : [...draft.interests, cat];
    updateCustomPlanDraft({ interests: next });
  };

  const handleDurationChoice = (choice: '1h' | 'half' | 'full') => {
    setDurationChip(choice);
    if (choice === '1h') {
      updateCustomPlanDraft({ days: 1, pace: 'Relaxed' });
    } else if (choice === 'half') {
      updateCustomPlanDraft({ days: 1, pace: 'Balanced' });
    } else {
      updateCustomPlanDraft({ days: Math.max(draft.days, 1), pace: 'Packed' });
    }
  };

  const runRecommendations = () => {
    if (!skipInterests && draft.interests.length === 0) {
      setFormError('Please select at least one interest category.');
      return;
    }
    if (!draft.startDate || !draft.endDate || draft.adults < 1) {
      setFormError('Please check your start date, end date, and adult count.');
      return;
    }
    const computedDays = computeTripDays(draft.startDate, draft.endDate);
    const nextDraft = computedDays !== draft.days ? { ...draft, days: computedDays } : draft;
    if (computedDays !== draft.days) {
      updateCustomPlanDraft({ days: computedDays });
    }
    setFormError(null);

    if (skipInterests && customQueuedBusinessIds.length > 0) {
      const itinerary = buildItineraryFromSelection(
        nextDraft,
        customQueuedBusinessIds,
        {},
        activeBusinesses,
        state.experiences
      );
      addItinerary(itinerary);
      clearQueuedCustomTrip();
      setView('bundle_loading');
      return;
    }

    const fb = localRecommendBusinesses(nextDraft, activeBusinesses);
    setRecommendedIds(Array.from(new Set([...customQueuedBusinessIds, ...fb.recommendedBusinessIds])));
    setAiRationale(fb.reasoningSummary);
    setAiTip(fb.localTip);
    setUsedFallback(false);
    setHasResultsReady(true);
    setView('loading');
  };

  const resultsByInterest = useMemo(() => {
    const recBusinesses = recommendedIds
      .map((id) => activeBusinesses.find((b) => b.id === id))
      .filter((b): b is Business => Boolean(b));

    return draft.interests.map((cat) => {
      const matches = recBusinesses.filter(
        (b) => b.category === cat || b.categories.includes(cat)
      );
      const fallbackExtras = activeBusinesses.filter(
        (b) =>
          (b.category === cat || b.categories.includes(cat)) &&
          !matches.some((m) => m.id === b.id)
      );
      return {
        category: cat,
        businesses: [...matches, ...fallbackExtras].slice(0, 5),
      };
    });
  }, [recommendedIds, activeBusinesses, draft.interests]);

  const toggleSelectBusiness = (bizId: string) => {
    setSelectedBizIds((prev) =>
      prev.includes(bizId) ? prev.filter((id) => id !== bizId) : [...prev, bizId]
    );
  };

  const finalizeCustomTrip = (confirmedBookings = false) => {
    const selectedObjects = selectedBizIds
      .map((id) => activeBusinesses.find((b) => b.id === id))
      .filter((b): b is Business => Boolean(b));

    const needsBooking = selectedObjects.filter((b) => b.bookingRequired);
    if (!confirmedBookings && needsBooking.length > 0) {
      setBookingChecklist(needsBooking);
      setCheckedBookingIds([]);
      return;
    }

    const itinerary = buildItineraryFromSelection(
      draft,
      selectedBizIds,
      selectedOptionMap,
      activeBusinesses,
      state.experiences
    );
    if (confirmedBookings) {
      itinerary.stops = itinerary.stops.map((s) => ({
        ...s,
        bookingConfirmed: s.bookingRequired,
      }));
    }
    addItinerary(itinerary);
    clearQueuedCustomTrip();
    setBookingChecklist(null);
    setView('bundle_loading');
  };

  const runGroundedInsight = async (mode: 'search' | 'maps') => {
    setGroundMode(mode);
    setGroundLoading(true);
    setGroundText(null);
    setGroundLinks([]);
    const townObj =
      AL_DHAFRA_TOWNS.find((tItem) => tItem.name === draft.startingTown) ?? AL_DHAFRA_TOWNS[0];
    try {
      const endpoint = mode === 'search' ? '/api/ai/search-tips' : '/api/ai/maps-context';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: groundQuery,
          town: draft.startingTown,
          lat: townObj.coords.lat,
          lng: townObj.coords.lng,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.text) {
        setGroundText(data.text);
        setGroundLinks(mode === 'search' ? data.sources ?? [] : data.places ?? []);
      } else {
        const fb = buildLocalInsightFallback(
          mode,
          groundQuery,
          draft.startingTown,
          townObj.coords.lat,
          townObj.coords.lng
        );
        setGroundText(fb.text);
        setGroundLinks(fb.links);
      }
    } catch {
      const fb = buildLocalInsightFallback(
        mode,
        groundQuery,
        draft.startingTown,
        townObj.coords.lat,
        townObj.coords.lng
      );
      setGroundText(fb.text);
      setGroundLinks(fb.links);
    } finally {
      setGroundLoading(false);
    }
  };

  // UNIFIED LOADING SCREEN ("Plan My Trip" & "Done")
  if (view === 'loading' || view === 'bundle_loading') {
    const isFinding = view === 'loading';
    return (
      <SplashScreen
        message={copy.settingUpTrip}
        onComplete={() => {
          if (isFinding) {
            onOpenCustomTripDiscoverRef.current();
          } else {
            onTripConfirmedRef.current();
          }
        }}
      />
    );
  }

  // RESULTS VIEW
  if (view === 'results') {
    return (
      <div className="space-y-4 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setView('custom_form')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand h-11 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Questions</span>
          </button>
          <span className="text-xs font-semibold text-muted">
            {usedFallback ? 'Curated Al Dhafra match' : 'Smart curated match'} · {selectedBizIds.length} selected
          </span>
        </div>

        {(aiRationale || aiTip) && (
          <div className="cream-card p-4 space-y-2">
            {aiRationale && <p className="text-sm text-ink leading-relaxed">{aiRationale}</p>}
            {aiTip && (
              <p className="text-xs text-brand font-semibold">Al Dhafra Tip: {aiTip}</p>
            )}
          </div>
        )}

        <div className="space-y-6">
          {resultsByInterest.map((group) => (
            <section key={group.category} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">{group.category}</h3>
                <span className="text-xs text-muted shrink-0">Tap to include</span>
              </div>

              {group.businesses.length === 0 ? (
                <div className="p-4 cream-card text-xs text-muted">
                  No active places currently listed under {group.category}.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {group.businesses.map((biz) => {
                    const checked = selectedBizIds.includes(biz.id);
                    const bizExp = state.experiences.find((e) => e.businessId === biz.id);
                    const chosenOptId = selectedOptionMap[biz.id] ?? bizExp?.options[0]?.id;
                    const chosenOpt = bizExp?.options.find((o) => o.id === chosenOptId);

                    return (
                      <div
                        key={biz.id}
                        className={`w-full cream-card overflow-hidden grid grid-rows-[auto_1fr_auto] ${
                          checked ? 'ring-2 ring-brand' : ''
                        }`}
                      >
                        <div className="relative h-32 bg-tint-strong">
                          <img
                            src={biz.bannerUrl}
                            alt={biz.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => toggleSelectBusiness(biz.id)}
                            aria-label={`Select ${biz.name}`}
                            className={`absolute top-2.5 end-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm cursor-pointer ${
                              checked
                                ? 'bg-primary text-white'
                                : 'bg-white/90 text-brand'
                            }`}
                          >
                            {checked ? <Check className="w-4 h-4" /> : null}
                          </button>
                        </div>

                        <div className="p-3.5 space-y-2.5 min-w-0 flex flex-col justify-between">
                          <div className="space-y-2 min-w-0">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
                                style={{ backgroundColor: biz.logoColor }}
                              >
                                {biz.logoInitials}
                              </div>
                              <button
                                type="button"
                                onClick={() => onOpenBusiness(biz, 'full')}
                                className="text-start flex-1 min-w-0 cursor-pointer"
                              >
                                <h4 className="text-[length:var(--fs-body)] font-bold hover:text-brand leading-snug line-clamp-2">
                                  {biz.name}
                                </h4>
                                <p className="text-xs font-mono-num font-semibold text-gold">
                                  ★ {biz.rating.toFixed(1)}
                                </p>
                              </button>
                            </div>
                            <p className="text-xs text-muted line-clamp-2 leading-relaxed">
                              {biz.shortDescription}
                            </p>
                          </div>

                          {bizExp && bizExp.options.length > 0 && (
                            <select
                              value={chosenOptId}
                              onChange={(e) =>
                                setSelectedOptionMap((prev) => ({
                                  ...prev,
                                  [biz.id]: e.target.value,
                                }))
                              }
                              className="w-full px-3 h-10 text-xs glass-input"
                            >
                              {bizExp.options.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.name} · {opt.durationMinutes}m · AED {opt.priceAed}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        <div className="px-3.5 py-2.5 bg-tint border-t border-line flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono-num text-muted truncate min-w-0">
                            {chosenOpt
                              ? `${chosenOpt.durationMinutes} min · AED ${chosenOpt.priceAed}`
                              : biz.operatingHours}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleSelectBusiness(biz.id)}
                            className={`font-bold shrink-0 cursor-pointer ${
                              checked ? 'text-brand' : 'text-muted hover:text-ink'
                            }`}
                          >
                            {checked ? 'Selected ✓' : 'Select'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>

        {selectedBizIds.length > 0 && (
          <div className="mobile-fixed-bottom bottom-[calc(var(--h-nav)+1.1rem+env(safe-area-inset-bottom))] max-w-[var(--mobile-w)] px-3.5 mx-auto z-30">
            <button
              type="button"
              onClick={() => finalizeCustomTrip(false)}
              className="btn btn-primary btn-block justify-between"
            >
              <span>
                Confirm Trip ({selectedBizIds.length}{' '}
                {selectedBizIds.length === 1 ? 'destination' : 'destinations'})
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}

        {bookingChecklist && (
          <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
            <div className="sheet-panel max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2 min-w-0">
                  <CalendarCheck className="w-5 h-5 text-gold shrink-0" />
                  <span className="truncate">Booking Required for Selected Stops</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setBookingChecklist(null)}
                  className="w-9 h-9 rounded-full cream-subcard flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4 text-ink" />
                </button>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                These places recommend advance booking. Mark them booked below to add them to your schedule.
              </p>

              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {bookingChecklist.map((biz) => {
                  const done = checkedBookingIds.includes(biz.id);
                  return (
                    <div
                      key={biz.id}
                      className="p-3 cream-subcard flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-ink truncate">{biz.name}</p>
                        <p className="text-xs text-muted truncate">{biz.operatingHours}</p>
                        {biz.bookingUrl && (
                          <a
                            href={biz.bookingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand mt-1 hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Visit website to book</span>
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCheckedBookingIds((prev) =>
                            prev.includes(biz.id)
                              ? prev.filter((id) => id !== biz.id)
                              : [...prev, biz.id]
                          )
                        }
                        className={`px-3 h-9 text-xs font-semibold rounded-full shrink-0 cursor-pointer ${
                          done
                            ? 'emerald-pill-btn'
                            : 'bg-white text-ink border border-line'
                        }`}
                      >
                        {done ? 'Confirmed ✓' : 'Mark Booked'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => finalizeCustomTrip(true)}
                className="btn btn-primary btn-block"
              >
                Confirm & Schedule Trip on Home
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const activePackages = state.packages.filter((p) => p.status === 'Active');

  // PLAN HUB: 2 MAIN OPTIONS (Custom Trip Planner + Choose from Preplanned Trips)
  if (view === 'hub') {
    return (
      <div className="flex flex-col gap-3">
        <div className="px-0.5">
          <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight text-ink">
            Plan Your Al Dhafra Trip
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Build a custom itinerary step by step or pick from curated preplanned trips.
          </p>
        </div>

        {/* Option 1: Custom Trip Planner */}
        <button
          type="button"
          onClick={() => {
            setSkipInterests(false);
            setHasResultsReady(false);
            setSelectedBizIds(customQueuedBusinessIds);
            setWizardStep(1);
            setFormError(null);
            setView('custom_form');
          }}
          className="press relative w-full h-44 rounded-[var(--radius-card)] overflow-hidden text-start cursor-pointer shadow-[var(--glass-shadow)] border border-[var(--glass-border)]"
        >
          <img
            src={IMG_LIWA_OASIS}
            alt="Custom Trip Planner"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/40 to-black/15"
          />
          <span className="relative z-10 h-full p-4 flex flex-col justify-between text-white">
            <span className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 grid place-items-center">
              <Sparkles className="w-5 h-5 text-gold" />
            </span>
            <span className="space-y-1">
              <span className="inline-flex items-center gap-2">
                <span className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">
                  Custom Trip Planner
                </span>
                {queuedBusinesses.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-gold text-[#1E140F] text-[10px] font-extrabold">
                    {queuedBusinesses.length} added
                  </span>
                )}
              </span>
              <span className="block text-xs text-white/85">
                Pick dates, pace, starting town, and interests to generate a tailored schedule
              </span>
            </span>
          </span>
        </button>

        {/* Option 2: Choose from Preplanned Trips -> Sends user to Discover with Trip Bundles */}
        <button
          type="button"
          onClick={onChoosePreplannedTrips}
          className="press relative w-full h-44 rounded-[var(--radius-card)] overflow-hidden text-start cursor-pointer shadow-[var(--glass-shadow)] border border-[var(--glass-border)]"
        >
          <img
            src={IMG_DISCOVER_BANNER}
            alt="Choose from Preplanned Trips"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0D2B22]/92 via-[#0D2B22]/45 to-black/15"
          />
          <span className="relative z-10 h-full p-4 flex flex-col justify-between text-white">
            <span className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 grid place-items-center">
              <Luggage className="w-5 h-5 text-gold" />
            </span>
            <span className="space-y-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">
                  Choose from Preplanned Trips
                </span>
                <ArrowRight className="w-5 h-5 text-gold shrink-0" />
              </span>
              <span className="block text-xs text-white/85">
                Explore curated Al Dhafra Trip Bundles, pick your stops, and map your route
              </span>
            </span>
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Top Back Arrow Icon Only */}
      <div className="flex items-center justify-start">
        <button
          type="button"
          onClick={() => setView('hub')}
          aria-label={copy.back}
          className="icon-btn"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>

      {/* Selected Places Chip Strip (from Discover Confirm / Place Add) */}
      {view === 'custom_form' && queuedBusinesses.length > 0 && (
        <div className="glass-strong p-3.5 space-y-2 border border-brand/25">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-brand flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Selected Places ({queuedBusinesses.length})</span>
            </p>
            <button
              type="button"
              onClick={clearQueuedCustomTrip}
              className="text-[11px] font-bold text-danger cursor-pointer"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {queuedBusinesses.map((b) => (
              <span
                key={b.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-solid border border-line text-[11px] font-bold text-ink"
              >
                <span className="truncate max-w-[11rem]">{b.name}</span>
                <button
                  type="button"
                  onClick={() => removeQueuedBusinessForCustomTrip(b.id)}
                  aria-label={`Remove ${b.name}`}
                  className="text-muted hover:text-danger cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 4-STEP PLAN YOUR TRIP WIZARD */}
      {view === 'custom_form' && (
        <div className="glass overflow-hidden">
          <div className="relative h-24 w-full overflow-hidden">
            <img
              src={IMG_LIWA_OASIS}
              alt="Liwa Oasis & Dunes"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end justify-between p-3">
              <div>
                <p className="text-[11px] font-bold text-gold uppercase tracking-wider">Custom Trip Planner</p>
                <p className="text-sm font-extrabold text-white leading-tight">Tailor your itinerary</p>
              </div>
              <span className="text-[11px] font-bold text-white/90 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full tabular-nums">
                Step {wizardStep} / 4
              </span>
            </div>
          </div>

          <div className="p-3.5 space-y-4">
            <div className="flex items-center justify-between max-w-sm mx-auto">
              {([1, 2, 3, 4] as const).map((stepNum, idx) => {
                const isCurrent = wizardStep === stepNum;
                const isDone = wizardStep > stepNum;
                return (
                  <React.Fragment key={stepNum}>
                    <button
                      type="button"
                      onClick={() => setWizardStep(stepNum)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-surface-solid text-brand ring-2 ring-brand shadow-sm'
                          : isDone
                          ? 'bg-primary text-white'
                          : 'bg-surface-solid/80 text-muted border border-line'
                      }`}
                    >
                      {isDone ? <Check className="w-4 h-4" /> : stepNum}
                    </button>
                    {idx < 3 && (
                      <div
                        className={`flex-1 h-0.5 mx-2 rounded-full ${
                          wizardStep > stepNum ? 'bg-primary' : 'bg-muted/20'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {hasResultsReady && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onOpenCustomTripDiscover}
                  className="text-xs font-bold text-brand bg-surface-solid px-3 h-9 rounded-full inline-flex items-center gap-1 border border-line cursor-pointer"
                >
                  <span>Back to Results</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {wizardStep === 1 && (
              <div className="space-y-6">
                <section className="space-y-3">
                  <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                    What&apos;s your trip duration?
                  </h2>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: '1h' as const, label: '1 Hour' },
                      { id: 'half' as const, label: 'Half Day' },
                      { id: 'full' as const, label: 'Full Day' },
                    ].map((opt) => {
                      const active = durationChip === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleDurationChoice(opt.id)}
                          className={`h-11 px-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                            active
                              ? 'bg-surface-solid text-brand border-2 border-brand'
                              : 'bg-surface-solid/85 text-ink border border-line hover:bg-surface-solid'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {!skipInterests && (
                  <section className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                        What interests you?
                      </h2>
                      <button
                        type="button"
                        onClick={() => setShowMoreInterests((v) => !v)}
                        className="text-xs font-semibold text-brand hover:underline cursor-pointer shrink-0"
                      >
                        {showMoreInterests ? 'Show fewer' : `+ More (${INTEREST_TILES.length})`}
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-2 sm:gap-3">
                      {(showMoreInterests ? INTEREST_TILES : INTEREST_TILES.slice(0, 4)).map(
                        (tile) => {
                          const selected = draft.interests.includes(tile.cat);
                          return (
                            <button
                              key={tile.id}
                              type="button"
                              onClick={() => toggleInterest(tile.cat)}
                              className="flex flex-col items-center gap-1.5 cursor-pointer min-w-0"
                            >
                              <div
                                className={`w-full aspect-square max-w-[76px] rounded-2xl flex items-center justify-center transition-colors ${
                                  selected
                                    ? 'bg-surface-solid ring-2 ring-brand'
                                    : 'bg-tint border border-line hover:bg-surface-solid'
                                }`}
                              >
                                <InterestTileIcon id={tile.id} />
                              </div>
                              <span
                                className={`text-xs truncate max-w-full ${
                                  selected ? 'font-bold text-brand' : 'font-medium text-ink'
                                }`}
                              >
                                {tile.label}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </section>
                )}

                <section className="space-y-3">
                  <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                    Do you have a car?
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        label: 'Yes',
                        active: draft.transportMode === 'own_car',
                        onPick: () => updateCustomPlanDraft({ transportMode: 'own_car' }),
                      },
                      {
                        label: 'No',
                        active: draft.transportMode !== 'own_car',
                        onPick: () => {
                          if (draft.transportMode === 'own_car') {
                            updateCustomPlanDraft({ transportMode: 'taxi' });
                          }
                        },
                      },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={opt.onPick}
                        className={`h-11 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
                          opt.active
                            ? 'bg-surface-solid text-brand border-2 border-brand'
                            : 'bg-surface-solid/85 text-ink border border-line hover:bg-surface-solid'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {draft.transportMode !== 'own_car' && (
                    <label className="flex flex-col gap-1.5 text-xs pt-1">
                      <span className="font-semibold text-ink">
                        Which transportation do you prefer?
                      </span>
                      <select
                        value={
                          draft.transportMode === 'taxi' || draft.transportMode === 'bus'
                            ? draft.transportMode
                            : 'other'
                        }
                        onChange={(e) =>
                          updateCustomPlanDraft({
                            transportMode: e.target.value as typeof draft.transportMode,
                          })
                        }
                        className="w-full px-3 h-11 glass-input"
                      >
                        <option value="taxi">Taxi</option>
                        <option value="bus">Bus</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                  )}
                </section>

                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  className="btn btn-primary btn-block"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-4">
                <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                  When are you visiting?
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Start Date</span>
                    <input
                      type="date"
                      value={draft.startDate}
                      onChange={(e) => {
                        const nextStart = e.target.value;
                        const nextEnd =
                          draft.endDate && draft.endDate >= nextStart ? draft.endDate : nextStart;
                        updateCustomPlanDraft({
                          startDate: nextStart,
                          endDate: nextEnd,
                          days: computeTripDays(nextStart, nextEnd),
                        });
                      }}
                      className="w-full px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">End Date</span>
                    <input
                      type="date"
                      min={draft.startDate}
                      value={draft.endDate}
                      onChange={(e) => {
                        const nextEnd = e.target.value;
                        const clampedEnd = nextEnd < draft.startDate ? draft.startDate : nextEnd;
                        updateCustomPlanDraft({
                          endDate: clampedEnd,
                          days: computeTripDays(draft.startDate, clampedEnd),
                        });
                      }}
                      className="w-full px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Starting Town</span>
                    <select
                      value={draft.startingTown}
                      onChange={(e) => updateCustomPlanDraft({ startingTown: e.target.value })}
                      className="w-full px-3 h-11 glass-input"
                    >
                      {AL_DHAFRA_TOWNS.map((tItem) => (
                        <option key={tItem.name} value={tItem.name}>
                          {tItem.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Adults</span>
                      <input
                        type="number"
                        min={1}
                        value={draft.adults}
                        onChange={(e) => updateCustomPlanDraft({ adults: Math.max(1, Number(e.target.value)) })}
                        className="w-full px-3 h-11 glass-input font-mono-num"
                      />
                    </label>
                    <label className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-ink">Children</span>
                      <input
                        type="number"
                        min={0}
                        value={draft.children}
                        onChange={(e) => updateCustomPlanDraft({ children: Math.max(0, Number(e.target.value)) })}
                        className="w-full px-3 h-11 glass-input font-mono-num"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="h-11 rounded-full bg-surface-solid border border-line text-ink font-semibold text-sm cursor-pointer"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizardStep(3)}
                    className="btn btn-primary"
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-4">
                <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                  Preferences
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Budget Tier</span>
                    <select
                      value={draft.budget}
                      onChange={(e) =>
                        updateCustomPlanDraft({ budget: e.target.value as typeof draft.budget })
                      }
                      className="w-full px-3 h-11 glass-input"
                    >
                      <option value="Budget">Budget</option>
                      <option value="Mid-range">Mid-range</option>
                      <option value="Premium">Premium</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Schedule Pace</span>
                    <select
                      value={draft.pace}
                      onChange={(e) =>
                        updateCustomPlanDraft({ pace: e.target.value as typeof draft.pace })
                      }
                      className="w-full px-3 h-11 glass-input"
                    >
                      <option value="Relaxed">Relaxed (2 stops/day)</option>
                      <option value="Balanced">Balanced (3 stops/day)</option>
                      <option value="Packed">Packed (4 stops/day)</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Meal Preferences</span>
                    <select
                      value={
                        AVAILABLE_CUISINES.includes(draft.mealPreference)
                          ? draft.mealPreference
                          : AVAILABLE_CUISINES[0]
                      }
                      onChange={(e) => updateCustomPlanDraft({ mealPreference: e.target.value })}
                      className="w-full px-3 h-11 glass-input"
                    >
                      {AVAILABLE_CUISINES.map((cuisine) => (
                        <option key={cuisine} value={cuisine}>
                          {cuisine}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setWizardStep(2)}
                    className="h-11 rounded-full bg-surface-solid border border-line text-ink font-semibold text-sm cursor-pointer"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizardStep(4)}
                    className="btn btn-primary"
                  >
                    Review →
                  </button>
                </div>
              </div>
            )}

            {wizardStep === 4 && (
              <div className="space-y-4">
                <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                  Ready to plan your trip
                </h2>

                <div className="cream-card p-4 space-y-2 text-xs text-ink">
                  <p>
                    <span className="text-muted">Dates:</span>{' '}
                    <strong>{draft.startDate}</strong> to <strong>{draft.endDate}</strong> ({draft.days}{' '}
                    {draft.days === 1 ? 'day' : 'days'} · {draft.pace})
                  </p>
                  <p>
                    <span className="text-muted">Group & Start:</span>{' '}
                    <strong>{draft.adults} Adults</strong>
                    {draft.children > 0 ? `, ${draft.children} Children` : ''} · {draft.startingTown}
                  </p>
                  <p>
                    <span className="text-muted">Transport & Budget:</span>{' '}
                    <strong>
                      {draft.transportMode === 'own_car'
                        ? 'Own Car'
                        : draft.transportMode === 'taxi'
                        ? 'Taxi'
                        : draft.transportMode === 'bus'
                        ? 'Bus'
                        : 'Other'}
                    </strong>{' '}
                    · {draft.budget}
                  </p>
                  <p>
                    <span className="text-muted">Cuisine:</span>{' '}
                    <strong>{draft.mealPreference || AVAILABLE_CUISINES[0]}</strong>
                  </p>
                  {!skipInterests && (
                    <p>
                      <span className="text-muted">Interests:</span>{' '}
                      <strong>{draft.interests.join(', ') || 'None selected'}</strong>
                    </p>
                  )}
                </div>

                {formError && (
                  <p className="text-xs font-semibold text-danger bg-surface-solid px-3 py-2 rounded-xl border border-danger/20">
                    {formError}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setWizardStep(3)}
                    className="h-11 rounded-full bg-surface-solid border border-line text-ink font-semibold text-sm cursor-pointer"
                  >
                    ← Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={runRecommendations}
                    className="btn btn-primary"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Plan My Trip</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PREMADE PACKAGES VIEW */}
      {view === 'premade' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 items-stretch">
            {activePackages.map((pkg) => {
              const organiser = state.businesses.find((b) => b.id === pkg.organiserBusinessId);
              return (
                <div
                  key={pkg.id}
                  className="glass overflow-hidden grid grid-rows-[auto_1fr_auto]"
                >
                  <div className="relative h-36 bg-primary overflow-hidden">
                    <img
                      src={pkg.coverImage}
                      alt={pkg.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2 text-white">
                      <p className="text-[11px] font-bold text-gold truncate">
                        {pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'} · {organiser?.name ?? 'Local Host'}
                      </p>
                      <span className="px-2.5 h-6 inline-flex items-center rounded-full bg-black/50 backdrop-blur-md text-[11px] font-bold tabular-nums shrink-0">
                        AED {pkg.adultPriceAed}
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 flex flex-col justify-between gap-2.5 min-w-0">
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-[length:var(--fs-body)] font-extrabold line-clamp-2">{pkg.name}</h3>
                      <p className="text-[length:var(--fs-caption)] text-muted leading-relaxed line-clamp-2">{pkg.description}</p>
                    </div>
                    <div className="p-2.5 cream-subcard text-[11px] text-ink space-y-0.5">
                      <p className="truncate">
                        <span className="font-semibold">Transport:</span> {pkg.transport} · <span className="font-semibold">Meals:</span> {pkg.meals}
                      </p>
                      <p>
                        <span className="font-semibold">Stops:</span> {pkg.schedule.length} scheduled activities
                      </p>
                    </div>
                  </div>

                  <div className="px-3.5 py-2.5 bg-tint border-t border-line flex items-center justify-between gap-3">
                    <div className="text-xs min-w-0">
                      <p className="font-bold text-brand font-mono-num">
                        Adult AED {pkg.adultPriceAed}
                      </p>
                      <p className="text-[11px] text-muted font-mono-num truncate">
                        Child AED {pkg.childPriceAed} ({pkg.childAgeRange})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActivePackage(pkg);
                        setPkgDate(pkg.availableDates[0] ?? '2026-12-20');
                        setPkgAdults(2);
                        setPkgChildren(0);
                        setPkgPreview(false);
                      }}
                      className="btn btn-primary btn-sm shrink-0"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {activePackage && (
            <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
              <div className="sheet-panel max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                    {pkgPreview ? 'Checkout Preview' : 'Book Premade Package'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActivePackage(null)}
                    className="w-9 h-9 rounded-full cream-subcard flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4 text-ink" />
                  </button>
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{activePackage.name}</p>
                  <p className="text-xs text-muted mt-0.5 truncate">
                    Pickup: {activePackage.pickupLocation}
                  </p>
                </div>

                {!pkgPreview ? (
                  <div className="space-y-3 text-xs">
                    <label className="flex flex-col gap-1">
                      <span className="font-semibold text-muted">Available Date</span>
                      <select
                        value={pkgDate}
                        onChange={(e) => setPkgDate(e.target.value)}
                        className="w-full px-3 h-11 glass-input"
                      >
                        {activePackage.availableDates.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex flex-col gap-1 min-w-0">
                        <span className="font-semibold text-muted truncate">
                          Adults (AED {activePackage.adultPriceAed})
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={activePackage.capacity}
                          value={pkgAdults}
                          onChange={(e) => setPkgAdults(Math.max(1, Number(e.target.value)))}
                          className="w-full px-3 h-11 glass-input font-mono-num"
                        />
                      </label>
                      <label className="flex flex-col gap-1 min-w-0">
                        <span className="font-semibold text-muted truncate">
                          Children (AED {activePackage.childPriceAed})
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={activePackage.capacity}
                          value={pkgChildren}
                          onChange={(e) => setPkgChildren(Math.max(0, Number(e.target.value)))}
                          className="w-full px-3 h-11 glass-input font-mono-num"
                        />
                      </label>
                    </div>
                    <div className="p-3 cream-subcard flex items-center justify-between text-sm font-bold">
                      <span>Estimated Total</span>
                      <span className="font-mono-num text-brand">
                        AED{' '}
                        {pkgAdults * activePackage.adultPriceAed +
                          pkgChildren * activePackage.childPriceAed}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPkgPreview(true)}
                      className="btn btn-primary btn-block"
                    >
                      Continue to Checkout Preview
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 cream-subcard space-y-1">
                      <p>Date: {pkgDate}</p>
                      <p>
                        Guests: {pkgAdults} Adults, {pkgChildren} Children
                      </p>
                      <p className="text-sm font-bold text-brand font-mono-num pt-1">
                        Total: AED{' '}
                        {pkgAdults * activePackage.adultPriceAed +
                          pkgChildren * activePackage.childPriceAed}
                      </p>
                    </div>
                    <p className="text-xs text-muted">
                      Prototype booking only — no real money or card details are collected.
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPkgPreview(false)}
                        className="h-11 rounded-full cream-subcard text-ink font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          bookPremadePackage(activePackage, pkgDate, pkgAdults, pkgChildren);
                          setActivePackage(null);
                          setView('bundle_loading');
                        }}
                        className="btn btn-primary"
                      >
                        Confirm Booking
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TRAVEL & ROUTE INSIGHTS VIEW */}
      {view === 'insights' && (
        <section className="glass p-3.5 space-y-3.5">
          <div>
            <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2">
              <Compass className="w-4 h-4 text-brand shrink-0" />
              <span>Al Dhafra Travel & Route Insights</span>
            </h3>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Ask about seasonal highlights, desert road conditions, or nearby stops around {draft.startingTown}.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={groundQuery}
              onChange={(e) => setGroundQuery(e.target.value)}
              placeholder="e.g., Liwa Festival dates or fuel stations near Mezaira'a"
              className="flex-1 min-w-0 px-3.5 h-11 text-sm glass-input"
            />
            <div className="grid grid-cols-2 sm:flex gap-2">
              <button
                type="button"
                disabled={groundLoading}
                onClick={() => runGroundedInsight('search')}
                className="btn btn-primary disabled:opacity-50 whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>Search Tips</span>
              </button>
              <button
                type="button"
                disabled={groundLoading}
                onClick={() => runGroundedInsight('maps')}
                className="btn btn-tonal disabled:opacity-50 whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>Nearby Maps</span>
              </button>
            </div>
          </div>

          {groundLoading && (
            <p className="text-xs text-muted">
              Fetching {groundMode === 'search' ? 'seasonal travel' : 'nearby landmark'} insights...
            </p>
          )}
          {groundText && (
            <div className="p-4 cream-subcard space-y-3">
              <p className="text-sm text-ink whitespace-pre-line leading-relaxed">
                {groundText}
              </p>
              {groundLinks.length > 0 && (
                <div className="p-3 rounded-xl bg-surface-solid flex flex-wrap gap-3">
                  {groundLinks.map((lnk, idx) => (
                    <a
                      key={idx}
                      href={lnk.uri}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span>{lnk.title}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
