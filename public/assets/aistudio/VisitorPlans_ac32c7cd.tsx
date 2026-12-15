import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  Compass,
  ExternalLink,
  Globe,
  MapPin,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AL_DHAFRA_TOWNS,
  IMG_CAMEL_LOADING,
  IMG_LIWA_OASIS,
} from './seed';
import { t } from './translations';
import {
  buildItineraryFromSelection,
  localRecommendBusinesses,
} from './scheduler';
import { useDhafra } from './DhafraContext';
import { Business, BusinessCategory, TripPackage } from './dhafra';

interface VisitorPlansProps {
  onOpenBusiness: (biz: Business, mode: 'half' | 'full') => void;
  onTripConfirmed: () => void;
  onLoadingChange?: (loading: boolean) => void;
}

const INTEREST_OPTIONS: BusinessCategory[] = [
  'Food & Dining',
  'Farms & Local Produce',
  'Shopping & Retail',
  'Arts & Crafts',
  'Heritage & Culture',
  'Nature & Outdoors',
  'Family & Recreation',
  'Tours & Guides',
  'Accommodation',
  'Wellness & Leisure',
];

function InterestTileIcon({ id }: { id: 'food' | 'crafts' | 'heritage' | 'nature' }) {
  if (id === 'food') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
        <path
          d="M20 33V17M20 17C16 12 11 11 8 13C12 13 15 15 17 18M20 17C24 12 29 11 32 13C28 13 25 15 23 18M20 16C17 10 14 7 10 7C14 8 17 11 19 15M20 16C23 10 26 7 30 7C26 8 23 11 21 15"
          stroke="#B57A2E"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'crafts') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
        <path
          d="M14 14C14 10.5 16.7 8 20 8C23.3 8 26 10.5 26 14C26 16.5 28.5 19.5 28.5 23.5C28.5 28.5 24.7 32 20 32C15.3 32 11.5 28.5 11.5 23.5C11.5 19.5 14 16.5 14 14Z"
          fill="#D3A45F"
          fillOpacity="0.24"
          stroke="#292B27"
          strokeWidth="2"
        />
        <path d="M13.5 21H26.5M14.5 26H25.5" stroke="#292B27" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'heritage') {
    return (
      <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
        <path
          d="M9 32V15H13V11H15V15H18V10L20 7L22 10V15H25V11H27V15H31V32H9Z"
          fill="#292B27"
          fillOpacity="0.16"
          stroke="#292B27"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M17.5 32V24.5C17.5 23.1 18.6 22 20 22C21.4 22 22.5 23.1 22.5 24.5V32" stroke="#292B27" strokeWidth="1.9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
      <path
        d="M20 32V12M20 12C20 8.5 24 7 29 8C28 13 24 16 20 16M20 20C14 20 10 17 9 12C14 11 18 13 20 18M20 25C25 25 29 22.5 30 18.5C25 18 22 20 20 23.5"
        fill="#244D40"
        fillOpacity="0.18"
        stroke="#244D40"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
  onLoadingChange,
}: VisitorPlansProps) {
  const { state, updateCustomPlanDraft, addItinerary, bookPremadePackage } = useDhafra();
  const copy = t(state.language);
  const draft = state.customPlanDraft;

  const [view, setView] = useState<'custom_form' | 'loading' | 'results' | 'premade' | 'insights'>('custom_form');
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [durationChip, setDurationChip] = useState<'1h' | 'half' | 'full'>('full');
  const [showMoreInterests, setShowMoreInterests] = useState(false);

  const [loadPct, setLoadPct] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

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

  useEffect(() => {
    onLoadingChange?.(view === 'loading');
    return () => {
      onLoadingChange?.(false);
    };
  }, [view, onLoadingChange]);

  const activeBusinesses = useMemo(
    () => state.businesses.filter((b) => b.approvalStatus === 'Active'),
    [state.businesses]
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

  const runRecommendations = async () => {
    if (draft.interests.length === 0) {
      setFormError('Please select at least one interest category.');
      return;
    }
    if (!draft.startDate || draft.days < 1 || draft.adults < 1) {
      setFormError('Please check your trip dates, number of days, and adult count.');
      return;
    }
    setFormError(null);
    setView('loading');
    setLoadPct(18);

    const timer = setInterval(() => {
      setLoadPct((prev) => (prev < 88 ? prev + 8 : prev));
    }, 170);

    try {
      const resp = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionnaire: draft,
          businesses: activeBusinesses,
        }),
      });
      const data = await resp.json();
      clearInterval(timer);

      if (resp.ok && Array.isArray(data.recommendedBusinessIds) && data.recommendedBusinessIds.length > 0) {
        setRecommendedIds(data.recommendedBusinessIds);
        setAiRationale(data.reasoningSummary || '');
        setAiTip(data.localTip || '');
        setUsedFallback(Boolean(data.fallback));
      } else {
        const fb = localRecommendBusinesses(draft, activeBusinesses);
        setRecommendedIds(fb.recommendedBusinessIds);
        setAiRationale(fb.reasoningSummary);
        setAiTip(fb.localTip);
        setUsedFallback(true);
      }
    } catch {
      clearInterval(timer);
      const fb = localRecommendBusinesses(draft, activeBusinesses);
      setRecommendedIds(fb.recommendedBusinessIds);
      setAiRationale(fb.reasoningSummary);
      setAiTip(fb.localTip);
      setUsedFallback(true);
    }

    setLoadPct(100);
    setHasResultsReady(true);
    setTimeout(() => {
      setView('results');
    }, 350);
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
    setBookingChecklist(null);
    onTripConfirmed();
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

  // SCREEN 05: DESERT LOADING VIEW (Clean Flexbox layout, zero negative margins, zero backdrop blur)
  if (view === 'loading') {
    return (
      <div className="relative min-h-[100svh] w-full flex flex-col justify-between bg-surface">
        <img
          src={IMG_CAMEL_LOADING}
          alt="Al Dhafra desert dunes"
          className="absolute inset-0 w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,244,231,0.92) 0%, rgba(255,244,231,0.78) 42%, rgba(255,244,231,0.16) 70%, rgba(24,59,50,0.22) 100%)',
          }}
        />

        {/* Top Bar */}
        <div className="relative z-10 max-w-xl w-full mx-auto px-4 pt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setView('custom_form')}
            aria-label={copy.back}
            className="w-10 h-10 rounded-full bg-white/90 border border-line text-ink flex items-center justify-center shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (navigator.clipboard) {
                navigator.clipboard.writeText(window.location.href).catch(() => {});
              }
              setShareToast('Trip planner link ready to share.');
              setTimeout(() => setShareToast(null), 2200);
            }}
            aria-label="Share"
            className="w-10 h-10 rounded-full bg-white/90 border border-line text-ink flex items-center justify-center shadow-sm cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Centered Progress Content */}
        <div className="relative z-10 max-w-md w-full mx-auto px-6 py-8 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 flex items-center justify-center">
            <svg viewBox="0 0 56 56" className="w-12 h-12" fill="none">
              <path
                d="M32 10L34.7 21.3L46 24L34.7 26.7L32 38L29.3 26.7L18 24L29.3 21.3L32 10Z"
                fill="#292B27"
              />
              <path
                d="M16 14L17.4 19.6L23 21L17.4 22.4L16 28L14.6 22.4L9 21L14.6 19.6L16 14Z"
                fill="#C49345"
              />
              <path
                d="M18 32L19 36L23 37L19 38L18 42L17 38L13 37L17 36L18 32Z"
                fill="#8B6832"
              />
              <circle cx="38" cy="14" r="2.2" fill="#292B27" />
            </svg>
          </div>

          <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">
            Finding your perfect trip...
          </h2>

          <div className="w-full flex items-center gap-3">
            <div className="flex-1 h-3 rounded-full bg-tint overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-200 bg-primary"
                style={{ width: `${loadPct}%` }}
              />
            </div>
            <span className="text-sm font-bold font-mono-num text-ink shrink-0">
              {loadPct}%
            </span>
          </div>

          <p className="text-sm text-muted leading-relaxed max-w-xs">
            Curating the best experiences in Al Dhafra for you
          </p>

          {shareToast && (
            <p className="text-xs font-semibold text-brand bg-white/90 rounded-full py-1.5 px-4">
              {shareToast}
            </p>
          )}
        </div>

        <div className="h-20" />
      </div>
    );
  }

  // RESULTS VIEW
  if (view === 'results') {
    return (
      <div className="space-y-6 pb-20">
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
                <span className="text-xs text-muted shrink-0">Swipe to explore →</span>
              </div>

              {group.businesses.length === 0 ? (
                <div className="p-4 cream-card text-xs text-muted">
                  No active businesses currently listed under {group.category}.
                </div>
              ) : (
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 items-stretch">
                  {group.businesses.map((biz) => {
                    const checked = selectedBizIds.includes(biz.id);
                    const bizExp = state.experiences.find((e) => e.businessId === biz.id);
                    const chosenOptId = selectedOptionMap[biz.id] ?? bizExp?.options[0]?.id;
                    const chosenOpt = bizExp?.options.find((o) => o.id === chosenOptId);

                    return (
                      <div
                        key={biz.id}
                        className={`w-[82%] max-w-[300px] sm:w-[280px] shrink-0 cream-card overflow-hidden grid grid-rows-[auto_1fr_auto] ${
                          checked ? 'ring-2 ring-brand' : ''
                        }`}
                      >
                        <div className="relative h-28 bg-primary">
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

        {/* Sticky Confirm CTA */}
        {selectedBizIds.length > 0 && (
          <div className="fixed bottom-20 md:bottom-5 left-4 right-4 max-w-xl mx-auto z-30">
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

        {/* Booking-Required Checklist Modal */}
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
                These businesses recommend advance booking. Open their booking site or mark them booked below to add them to your schedule.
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

  return (
    <div className="max-w-[34rem] mx-auto space-y-4 sm:space-y-6">
      {/* Top Mode Switcher Segmented Pill */}
      <div className="p-1.5 rounded-full bg-tint grid grid-cols-3 gap-1 max-w-md mx-auto">
        {[
          { id: 'custom_form' as const, label: copy.customPlan },
          { id: 'premade' as const, label: copy.premadePlan },
          { id: 'insights' as const, label: 'Insights' },
        ].map((tab) => {
          const active = view === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              className={`h-9 px-2 rounded-full text-xs sm:text-sm font-semibold truncate cursor-pointer transition-colors ${
                active
                  ? 'bg-surface-solid text-brand shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SCREEN 04: 4-STEP PLAN YOUR TRIP WIZARD (No blur-[4px], clean unblurred background + high-contrast warm scrim) */}
      {view === 'custom_form' && (
        <div className="relative rounded-2xl overflow-hidden border border-line shadow-sm bg-surface">
          <img
            src={IMG_LIWA_OASIS}
            alt="Liwa desert backdrop"
            className="absolute inset-0 w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,244,231,0.88) 0%, rgba(255,243,231,0.92) 45%, rgba(248,235,221,0.94) 100%)',
            }}
          />

          <div className="relative z-10 p-4 sm:p-6 space-y-6">
            {/* 4-Node Stepper */}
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
                  onClick={() => setView('results')}
                  className="text-xs font-bold text-brand bg-surface-solid px-3 h-9 rounded-full inline-flex items-center gap-1 border border-line cursor-pointer"
                >
                  <span>Back to Results</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* WIZARD STEP 1 */}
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
                      {showMoreInterests ? 'Show fewer' : `+ More (${INTEREST_OPTIONS.length})`}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2 sm:gap-3">
                    {(
                      [
                        { id: 'food', label: 'Food', cat: 'Food & Dining' },
                        { id: 'crafts', label: 'Crafts', cat: 'Arts & Crafts' },
                        { id: 'heritage', label: 'Heritage', cat: 'Heritage & Culture' },
                        { id: 'nature', label: 'Nature', cat: 'Nature & Outdoors' },
                      ] as const
                    ).map((tile) => {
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
                    })}
                  </div>

                  {showMoreInterests && (
                    <div className="pt-1 flex flex-wrap gap-2">
                      {INTEREST_OPTIONS.filter(
                        (c) =>
                          c !== 'Food & Dining' &&
                          c !== 'Arts & Crafts' &&
                          c !== 'Heritage & Culture' &&
                          c !== 'Nature & Outdoors'
                      ).map((cat) => {
                        const selected = draft.interests.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleInterest(cat)}
                            className={`px-3 h-9 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                              selected
                                ? 'bg-primary text-white'
                                : 'bg-surface-solid text-ink border border-line'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="space-y-3">
                  <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                    Do you have a car?
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Yes', active: draft.transportMode === 'own_car', mode: 'own_car' as const },
                      { label: 'No', active: draft.transportMode !== 'own_car', mode: 'taxi' as const },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => updateCustomPlanDraft({ transportMode: opt.mode })}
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

            {/* WIZARD STEP 2 */}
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
                      onChange={(e) => updateCustomPlanDraft({ startDate: e.target.value })}
                      className="w-full px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">End Date</span>
                    <input
                      type="date"
                      value={draft.endDate}
                      onChange={(e) => updateCustomPlanDraft({ endDate: e.target.value })}
                      className="w-full px-3 h-11 glass-input"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Number of Days (1–7)</span>
                    <input
                      type="number"
                      min={1}
                      max={7}
                      value={draft.days}
                      onChange={(e) => updateCustomPlanDraft({ days: Math.max(1, Number(e.target.value)) })}
                      className="w-full px-3 h-11 glass-input font-mono-num"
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

            {/* WIZARD STEP 3 */}
            {wizardStep === 3 && (
              <div className="space-y-4">
                <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                  Travel style & preferences
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="font-semibold text-ink">Transportation Mode</span>
                    <select
                      value={draft.transportMode}
                      onChange={(e) =>
                        updateCustomPlanDraft({
                          transportMode: e.target.value as typeof draft.transportMode,
                        })
                      }
                      className="w-full px-3 h-11 glass-input"
                    >
                      <option value="own_car">Own Car</option>
                      <option value="taxi">Taxi / Private Driver</option>
                      <option value="bus">Public Bus</option>
                      <option value="needed">Transportation Needed</option>
                    </select>
                  </label>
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
                    <input
                      type="text"
                      value={draft.mealPreference}
                      onChange={(e) => updateCustomPlanDraft({ mealPreference: e.target.value })}
                      placeholder="e.g., Emirati Traditional, Vegetarian"
                      className="w-full px-3 h-11 glass-input"
                    />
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

            {/* WIZARD STEP 4 */}
            {wizardStep === 4 && (
              <div className="space-y-4">
                <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                  Ready to generate your itinerary
                </h2>

                <div className="cream-card p-4 space-y-2 text-xs text-ink">
                  <p>
                    <span className="text-muted">Dates & Duration:</span>{' '}
                    <strong>{draft.startDate}</strong> ({draft.days}{' '}
                    {draft.days === 1 ? 'day' : 'days'} · {draft.pace})
                  </p>
                  <p>
                    <span className="text-muted">Group & Start:</span>{' '}
                    <strong>{draft.adults} Adults</strong>
                    {draft.children > 0 ? `, ${draft.children} Children` : ''} · {draft.startingTown}
                  </p>
                  <p>
                    <span className="text-muted">Transport & Budget:</span>{' '}
                    <strong>{draft.transportMode.replace('_', ' ')}</strong> · {draft.budget}
                  </p>
                  <p>
                    <span className="text-muted">Interests:</span>{' '}
                    <strong>{draft.interests.join(', ') || 'None selected'}</strong>
                  </p>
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
                    <span>Find My Perfect Trip →</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PREMADE PLANS VIEW */}
      {view === 'premade' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {activePackages.map((pkg) => {
              const organiser = state.businesses.find((b) => b.id === pkg.organiserBusinessId);
              return (
                <div
                  key={pkg.id}
                  className="cream-card overflow-hidden grid grid-rows-[auto_1fr_auto]"
                >
                  <div className="h-44 bg-primary overflow-hidden">
                    <img
                      src={pkg.coverImage}
                      alt={pkg.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex flex-col justify-between gap-3 min-w-0">
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-xs font-bold text-gold truncate">
                        {pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'} ·{' '}
                        {organiser?.name ?? 'Local Host'}
                      </p>
                      <h3 className="text-[length:var(--fs-body)] font-bold line-clamp-2">{pkg.name}</h3>
                      <p className="text-xs text-muted leading-relaxed line-clamp-3">{pkg.description}</p>
                    </div>
                    <div className="p-3 cream-subcard text-xs text-ink space-y-1">
                      <p className="truncate">
                        <span className="font-semibold">Transport:</span> {pkg.transport}
                      </p>
                      <p className="truncate">
                        <span className="font-semibold">Meals:</span> {pkg.meals}
                      </p>
                      <p>
                        <span className="font-semibold">Stops:</span> {pkg.schedule.length} scheduled activities
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-tint border-t border-line flex items-center justify-between gap-3">
                    <div className="text-xs min-w-0">
                      <p className="font-bold text-brand font-mono-num">
                        Adult AED {pkg.adultPriceAed}
                      </p>
                      <p className="text-muted font-mono-num truncate">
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
                      className="btn btn-primary shrink-0"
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
                          onTripConfirmed();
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
        <section className="cream-card p-4 sm:p-6 space-y-4">
          <div>
            <h3 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight flex items-center gap-2">
              <Compass className="w-5 h-5 text-brand shrink-0" />
              <span>Al Dhafra Travel & Route Insights</span>
            </h3>
            <p className="text-xs text-muted mt-1">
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
