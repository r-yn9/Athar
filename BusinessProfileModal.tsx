import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  MessageSquarePlus,
  Phone,
  Plus,
  Share2,
  ShoppingCart,
  Star,
  Tag,
  X,
} from 'lucide-react';
import {
  computeDiscountedPrice,
  doesOfferMatchBusiness,
  doesOfferMatchProduct,
  useDhafra,
} from './DhafraContext';
import { Business, Experience, ExperienceOption, Product } from './dhafra';
import { AL_DHAFRA_BOUNDS } from './seed';
import { Atmosphere, CompanyLogo } from './ui';

interface BusinessProfileModalProps {
  business: Business;
  mode: 'half' | 'full';
  onPromoteToFull: () => void;
  onClose: () => void;
  onAddToCustomTrip?: (biz: Business) => void;
  isInTripQueue?: boolean;
  onOpenProduct?: (prod: Product) => void;
  onDirections?: (biz: Business) => void;
  onOpenClaimedOffers?: () => void;
  zIndexClass?: string;
}

function PalmCrestBadge() {
  return (
    <div className="w-full h-full rounded-full bg-gold-tint text-brand flex items-center justify-center">
      <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
        <path
          d="M20 33 C20 26 20.4 19 21 14"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path d="M21 14 C14 9 7 9 5 13 C11 12 16 13 21 14 Z" fill="currentColor" />
        <path d="M21 14 C15 16 11 20 10 25 C14 21 17.5 17 21 14 Z" fill="currentColor" />
        <path d="M21 14 C28 9 35 9 37 13 C31 12 26 13 21 14 Z" fill="currentColor" />
        <path d="M21 14 C27 16 31 20 32 25 C28 21 24.5 17 21 14 Z" fill="currentColor" />
        <path d="M21 14 C18 7 23 5 26 8 C24 10 22 12 21 14 Z" fill="currentColor" />
      </svg>
    </div>
  );
}

function SatelliteLocationCard({
  business,
  onOpenMap,
}: {
  business: Business;
  onOpenMap?: (biz: Business) => void;
}) {
  const latSpan = AL_DHAFRA_BOUNDS.maxLat - AL_DHAFRA_BOUNDS.minLat;
  const lngSpan = AL_DHAFRA_BOUNDS.maxLng - AL_DHAFRA_BOUNDS.minLng;
  const pinX = Math.max(
    14,
    Math.min(86, ((business.coords.lng - AL_DHAFRA_BOUNDS.minLng) / lngSpan) * 100)
  );
  const pinY = Math.max(
    18,
    Math.min(82, ((AL_DHAFRA_BOUNDS.maxLat - business.coords.lat) / latSpan) * 100)
  );

  return (
    <div
      onClick={() => onOpenMap?.(business)}
      role={onOpenMap ? 'button' : undefined}
      tabIndex={onOpenMap ? 0 : undefined}
      onKeyDown={(e) => {
        if (onOpenMap && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onOpenMap(business);
        }
      }}
      className={`relative rounded-xl overflow-hidden border border-line h-36 w-full select-none ${
        onOpenMap ? 'cursor-pointer press' : ''
      }`}
    >
      {/* Satellite-toned Al Dhafra Regional Map Graphic */}
      <svg
        viewBox="0 0 320 140"
        preserveAspectRatio="none"
        className="w-full h-full block"
        aria-label={`Satellite map location for ${business.name} in ${business.area}`}
      >
        <defs>
          <linearGradient id="satLandGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2F3B2E" />
            <stop offset="50%" stopColor="#464433" />
            <stop offset="100%" stopColor="#5D4C38" />
          </linearGradient>
          <linearGradient id="satGulfGrad" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#0E2D3D" />
            <stop offset="100%" stopColor="#164352" />
          </linearGradient>
        </defs>
        <rect width="320" height="140" fill="url(#satLandGrad)" />
        {/* Arabian Gulf northwest coast */}
        <path
          d="M 0,0 L 230,0 Q 175,30 130,36 Q 82,42 40,62 L 0,72 Z"
          fill="url(#satGulfGrad)"
          opacity="0.92"
        />
        {/* Dune ridges & oasis greenery */}
        <path
          d="M 0,98 Q 90,82 175,104 T 320,92 L 320,140 L 0,140 Z"
          fill="#6A543C"
          opacity="0.45"
        />
        <ellipse cx="215" cy="108" rx="46" ry="12" fill="#2A4C34" opacity="0.55" />
        {/* Subtle satellite coordinate grid */}
        <path
          d="M 80 0 V 140 M 160 0 V 140 M 240 0 V 140 M 0 46 H 320 M 0 94 H 320"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />
        {/* E11 / E45 Al Dhafra highway corridors */}
        <path
          d="M 10,72 Q 115,44 312,38"
          fill="none"
          stroke="rgba(245, 198, 120, 0.38)"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        <path
          d="M 186,44 Q 196,86 218,128"
          fill="none"
          stroke="rgba(245, 198, 120, 0.32)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
      </svg>

      {/* Pinned Location Marker */}
      <div
        className="absolute -translate-x-1/2 -translate-y-full pointer-events-none"
        style={{ left: `${pinX}%`, top: `${pinY}%` }}
      >
        <div className="w-7 h-7 rounded-full bg-primary border-2 border-white shadow-lg flex items-center justify-center text-white">
          <MapPin className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Overlay Info Strip */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 py-2 flex items-center justify-between gap-2 text-white">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold truncate">
            {business.area}, Al Dhafra
          </p>
          <p className="text-[10px] text-white/80 font-mono-num truncate">
            {business.coords.lat.toFixed(4)}°N, {business.coords.lng.toFixed(4)}°E
          </p>
        </div>
        {onOpenMap && (
          <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary text-[10px] font-bold shrink-0">
            Satellite Map
          </span>
        )}
      </div>
    </div>
  );
}

export function BusinessProfileModal({
  business,
  mode,
  onPromoteToFull,
  onClose,
  onAddToCustomTrip,
  isInTripQueue = false,
  onOpenProduct,
  onDirections,
  onOpenClaimedOffers,
  zIndexClass = 'z-[60]',
}: BusinessProfileModalProps) {
  const {
    state,
    activeOffer,
    recordBusinessView,
    toggleSaveBusiness,
    addToCart,
    bookExperience,
    addStopToActiveTrip,
    addReview,
    redeemOffer,
  } = useDhafra();

  const matchedBookingOffer = doesOfferMatchBusiness(activeOffer, business.id) ? activeOffer : null;

  const [reviewIndex, setReviewIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');

  const [buyNotice, setBuyNotice] = useState<string | null>(null);

  const [bookingTarget, setBookingTarget] = useState<{
    exp: Experience;
    option: ExperienceOption;
  } | null>(null);
  const [bookingDate, setBookingDate] = useState('2026-12-20');
  const [bookingAdults, setBookingAdults] = useState(2);
  const [bookingChildren, setBookingChildren] = useState(0);
  const [bookingNotice, setBookingNotice] = useState<string | null>(null);

  const [tripNotice, setTripNotice] = useState<string | null>(null);
  const [redeemResult, setRedeemResult] = useState<{ code: string; name: string } | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const bizReviews = state.reviews.filter((r) => r.businessId === business.id);
  const bizExperiences = state.experiences.filter(
    (e) => e.businessId === business.id && e.status === 'Active'
  );
  const bizProducts = state.products.filter(
    (p) => p.businessId === business.id && p.available
  );
  const bizOffers = state.offers.filter(
    (o) => o.businessId === business.id && o.status === 'Active'
  );
  const isSaved = state.savedBusinessIds.includes(business.id);

  const computedRating =
    bizReviews.length > 0
      ? (bizReviews.reduce((sum, r) => sum + r.rating, 0) / bizReviews.length).toFixed(1)
      : business.rating.toFixed(1);

  useEffect(() => {
    if (mode === 'full') {
      recordBusinessView(business.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [business.id, mode]);

  // Continuously rotating visitor reviews
  useEffect(() => {
    if (mode !== 'full' || paused || bizReviews.length <= 1) return;
    const timer = setInterval(() => {
      setReviewIndex((prev) => (prev + 1) % bizReviews.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [mode, paused, bizReviews.length]);

  const handleShare = () => {
    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(`${business.name} — ${business.area}, Al Dhafra`);
      }
    } catch {
      // ignore clipboard permissions
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2200);
  };

  if (mode === 'half') {
    return (
      <div className={`scrim-wrap fixed inset-0 ${zIndexClass} bg-black/45 backdrop-blur-[3px] flex items-end justify-center`}>
        <div className="w-full max-w-[27.5rem] sheet-panel overflow-hidden shadow-xl flex flex-col">
          <div className="relative aspect-[16/9] w-full bg-tint">
            <img
              src={business.bannerUrl}
              alt={business.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="icon-btn absolute top-3 end-3"
            >
              <X />
            </button>
          </div>

          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <CompanyLogo
                initials={business.logoInitials}
                color={business.logoColor}
                name={business.name}
                size="md"
              />
              <div className="min-w-0">
                <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight truncate">
                  {business.name}
                </h3>
                <p className="text-xs text-muted flex items-center gap-1.5 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                  <span className="font-semibold text-ink">{computedRating}</span>
                  <span>({business.reviewCount})</span>
                  <span>·</span>
                  <span className="truncate">{business.area}</span>
                </p>
              </div>
            </div>

            <p className="text-xs text-ink/85 leading-relaxed">
              {business.shortDescription}
            </p>

            <button
              type="button"
              onClick={onPromoteToFull}
              className="btn btn-primary btn-block"
            >
              View Full Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentReview = bizReviews[reviewIndex % Math.max(1, bizReviews.length)];

  return (
    <div className={`modal-bg page-enter fixed inset-0 ${zIndexClass} flex flex-col overflow-hidden`}>
      <Atmosphere />

      {/* Floating controls over the hero image */}
      <div className="absolute z-20 inset-x-0 top-0 pt-[calc(0.75rem+env(safe-area-inset-top))] px-3.5 flex items-center justify-between pointer-events-none max-w-[27.5rem] mx-auto">
        <div className="pointer-events-auto">
          <button type="button" onClick={onClose} aria-label="Back" className="icon-btn">
            <ArrowLeft className="rtl:rotate-180" />
          </button>
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          {onOpenClaimedOffers && (
            <button
              type="button"
              onClick={onOpenClaimedOffers}
              aria-label="Claimed discounts"
              className={`icon-btn relative ${
                activeOffer ? '!bg-gold !text-[#241806] !border-gold shadow-md' : 'text-gold-ink'
              }`}
            >
              <Tag />
              {state.redeemedOffers.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-gold text-[#241806] text-[9px] font-extrabold grid place-items-center">
                  {state.redeemedOffers.length}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            aria-label={shareCopied ? 'Link copied' : 'Share destination'}
            className="icon-btn"
          >
            {shareCopied ? <Check /> : <Share2 />}
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain">
        <div className="relative h-[15rem] w-full bg-tint-strong">
          <img
            src={business.bannerUrl}
            alt={business.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/25"
          />
        </div>
        <div className="max-w-[27.5rem] mx-auto px-3.5 -mt-8 relative flex flex-col gap-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {/* Identity Glass Card */}
          <section className="glass p-3.5 flex flex-col gap-3.5">
            <div className="flex items-center gap-3">
              <CompanyLogo
                initials={business.logoInitials}
                color={business.logoColor}
                name={business.name}
                size="lg"
              />
              <div className="min-w-0">
                <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight leading-tight">
                  {business.name}
                </h1>
                <p className="text-xs font-medium text-muted mt-0.5 flex flex-wrap items-center gap-1.5 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                  <span className="font-bold text-ink font-mono-num">{computedRating}</span>
                  <span>({Math.max(business.reviewCount, bizReviews.length)})</span>
                  <span>·</span>
                  <span>{business.category}</span>
                  <span>·</span>
                  <span className="text-gold-ink font-semibold">{business.priceTier}</span>
                </p>
              </div>
            </div>

            <p className="text-xs text-ink/90 leading-relaxed">
              {business.fullDescription}
            </p>

            {business.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {business.tags.map((tag) => (
                  <span key={tag} className="badge">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Gallery Grid */}
            {business.gallery.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {business.gallery.map((img, i) => (
                  <div key={i} className="aspect-[4/3] rounded-xl overflow-hidden bg-tint">
                    <img
                      src={img}
                      alt={`${business.name} gallery ${i + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="schedule-divider" aria-hidden="true" />

            {/* Key Info + Maps Location Preview separated by centered horizontal lines */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2.5 py-0.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-brand/12 text-brand flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink">Opening Hours</p>
                    <p className="text-xs text-muted truncate">{business.operatingHours}</p>
                  </div>
                </div>
                <a
                  href={`tel:${business.phone.replace(/\s+/g, '')}`}
                  className="btn btn-tonal btn-sm shrink-0"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
              </div>

              <div className="schedule-divider" aria-hidden="true" />

              <div className="flex flex-col gap-2.5 py-0.5">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-brand/12 text-brand flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink">Al Dhafra Location</p>
                      <p className="text-xs text-muted truncate">
                        {business.area} · {business.address}
                      </p>
                    </div>
                  </div>
                  {onDirections && (
                    <button
                      type="button"
                      onClick={() => onDirections(business)}
                      className="btn btn-tonal btn-sm shrink-0"
                    >
                      Maps
                    </button>
                  )}
                </div>

                <SatelliteLocationCard business={business} onOpenMap={onDirections} />
              </div>
            </div>

            {tripNotice && (
              <div className="p-2.5 rounded-xl bg-success-tint text-brand text-xs font-semibold flex items-center justify-between gap-2">
                <span>{tripNotice}</span>
                <button type="button" onClick={() => setTripNotice(null)} className="cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="schedule-divider" aria-hidden="true" />

            {/* Continuously Rotating Visitor Reviews + Write Review */}
            <div
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onTouchStart={() => setPaused(true)}
              onTouchEnd={() => setPaused(false)}
              className="py-0.5 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-ink">
                    Visitor Reviews ({bizReviews.length})
                  </span>
                  {bizReviews.length > 1 && (
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {bizReviews.slice(0, 5).map((_, idx) => (
                        <span
                          key={idx}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === reviewIndex % Math.min(5, bizReviews.length)
                              ? 'w-3.5 bg-brand'
                              : 'w-1.5 bg-brand/25'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setReviewOpen((v) => !v)}
                  className="text-xs font-bold text-brand inline-flex items-center gap-1 cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>{reviewOpen ? 'Cancel' : 'Write review'}</span>
                </button>
              </div>

              {reviewOpen && (
                <div className="p-2.5 rounded-xl bg-surface-solid border border-line flex flex-col gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setNewRating(starVal)}
                        className="p-1 cursor-pointer"
                        aria-label={`${starVal} stars`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            starVal <= newRating ? 'fill-gold text-gold' : 'text-muted/40'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={newReviewText}
                    onChange={(e) => setNewReviewText(e.target.value)}
                    placeholder="Share your experience at this destination..."
                    className="field text-xs"
                  />
                  <button
                    type="button"
                    disabled={!newReviewText.trim()}
                    onClick={() => {
                      addReview(business.id, newRating, newReviewText);
                      setNewReviewText('');
                      setReviewIndex(0);
                      setReviewOpen(false);
                    }}
                    className="btn btn-primary btn-sm self-end"
                  >
                    Post Review
                  </button>
                </div>
              )}

              {currentReview ? (
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-line">
                      <PalmCrestBadge />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink line-clamp-2">
                        “{currentReview.text}”
                      </p>
                      <p className="text-[11px] text-muted mt-0.5 flex flex-wrap items-center gap-1 tabular-nums">
                        <Star className="w-3 h-3 fill-gold text-gold" />
                        <span className="font-semibold text-ink font-mono-num">
                          {currentReview.rating}.0
                        </span>
                        <span>·</span>
                        <span>{currentReview.reviewerName}</span>
                        <span>·</span>
                        <span>{currentReview.date}</span>
                      </p>
                    </div>
                  </div>
                  {bizReviews.length > 1 && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label="Previous review"
                        onClick={() =>
                          setReviewIndex(
                            (prev) => (prev - 1 + bizReviews.length) % bizReviews.length
                          )
                        }
                        className="w-7 h-7 rounded-full cream-subcard flex items-center justify-center text-muted cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next review"
                        onClick={() => setReviewIndex((prev) => (prev + 1) % bizReviews.length)}
                        className="w-7 h-7 rounded-full cream-subcard flex items-center justify-center text-muted cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted">Be the first visitor to leave a review.</p>
              )}
            </div>

          </section>

          {/* Experiences — flat options separated by centered horizontal lines, no nested booking cards */}
          {bizExperiences.length > 0 && (
            <section className="glass p-3.5 flex flex-col gap-3">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                Experiences & Packages
              </h2>
              {bookingNotice && (
                <div className="p-3 rounded-xl bg-success-tint text-brand text-xs font-semibold flex items-center justify-between gap-2">
                  <span>{bookingNotice}</span>
                  <button
                    type="button"
                    onClick={() => setBookingNotice(null)}
                    className="cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <div className="flex flex-col">
                {bizExperiences.map((exp, eIdx) => (
                  <React.Fragment key={exp.id}>
                    {eIdx > 0 && <div className="schedule-divider my-3" aria-hidden="true" />}
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold">{exp.name}</h3>
                          <p className="text-xs text-muted mt-0.5">
                            {exp.availableDates} · {exp.openingTimes}
                          </p>
                        </div>
                        {exp.bookingRequired && (
                          <span className="text-[11px] font-semibold text-gold-ink inline-flex items-center gap-1">
                            <CalendarCheck className="w-3.5 h-3.5" />
                            Booking Required
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink/90">{exp.description}</p>
                      <div className="flex flex-col pt-1">
                        {exp.options.map((opt) => {
                          const optPrice = computeDiscountedPrice(opt.priceAed, matchedBookingOffer);
                          return (
                            <React.Fragment key={opt.id}>
                              <div className="schedule-divider my-2" aria-hidden="true" />
                              <div className="py-1 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-ink truncate">{opt.name}</p>
                                  <p className="text-[11px] text-muted tabular-nums flex items-center gap-1.5">
                                    <span>{opt.durationMinutes} min ·</span>
                                    {optPrice.hasDiscount ? (
                                      <>
                                        <span className="line-through text-muted/70">
                                          AED {optPrice.original}
                                        </span>
                                        <span className="font-extrabold text-brand">
                                          AED {optPrice.final}
                                        </span>
                                      </>
                                    ) : (
                                      <span className="font-bold text-brand">AED {opt.priceAed}</span>
                                    )}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setBookingTarget({ exp, option: opt });
                                    setBookingAdults(2);
                                    setBookingChildren(0);
                                  }}
                                  className="btn btn-primary btn-sm shrink-0"
                                >
                                  Book
                                </button>
                              </div>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </section>
          )}

          {/* Products sold by this place (opens ProductProfileModal or adds to cart) */}
          {bizProducts.length > 0 && (
            <section className="glass p-3.5 flex flex-col gap-2.5">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                Products from {business.name} ({bizProducts.length})
              </h2>
              {buyNotice && (
                <div className="p-3 rounded-xl bg-success-tint text-brand text-xs font-semibold flex items-center justify-between gap-2">
                  <span>{buyNotice}</span>
                  <button type="button" onClick={() => setBuyNotice(null)} className="cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2.5 items-stretch">
                {bizProducts.map((prod) => {
                  const prodOffer = doesOfferMatchProduct(activeOffer, prod) ? activeOffer : null;
                  const prodPrice = computeDiscountedPrice(prod.priceAed, prodOffer, 1);
                  return (
                    <div
                      key={prod.id}
                      className="cream-subcard overflow-hidden grid grid-rows-[auto_1fr_auto] h-full"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProduct?.(prod)}
                        className="aspect-[4/3] bg-tint overflow-hidden relative cursor-pointer text-start"
                      >
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenProduct?.(prod)}
                        className="p-2.5 flex flex-col justify-between gap-1 text-start cursor-pointer"
                      >
                        <p className="text-xs font-bold text-ink line-clamp-2">{prod.name}</p>
                        <p className="text-[11px] text-muted tabular-nums">
                          ★ {prod.rating.toFixed(1)} ·{' '}
                          {prod.stock > 0 ? `${prod.stock} left` : 'Sold out'}
                        </p>
                      </button>
                      <div className="px-2 py-2 bg-surface-solid border-t border-line flex items-center justify-between gap-1.5">
                        <div className="font-mono-num leading-tight min-w-0">
                          {prodPrice.hasDiscount ? (
                            <div className="flex flex-col">
                              <span className="text-[10px] text-muted line-through">
                                AED {prodPrice.original}
                              </span>
                              <span className="text-xs font-extrabold text-brand">
                                AED {prodPrice.final}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs font-bold text-ink">
                              AED {prod.priceAed}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={prod.stock <= 0}
                          onClick={() => {
                            addToCart(prod, 1, prod.deliveryOptions?.[0] ?? 'Al Dhafra Courier');
                            setBuyNotice(`Added 1× ${prod.name} to cart.`);
                          }}
                          aria-label={`Add ${prod.name} to cart`}
                          className="btn btn-primary btn-sm !h-7 !px-2.5 text-[11px] disabled:opacity-40"
                        >
                          <ShoppingCart className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Rewards & Offers — flat rows separated by centered horizontal lines */}
          {bizOffers.length > 0 && (
            <section className="glass p-3.5 flex flex-col gap-2.5">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                Rewards & Offers
              </h2>
              {redeemResult && (
                <div className="p-3 rounded-xl bg-success-tint text-xs">
                  <p className="font-bold text-brand">Reward claimed: {redeemResult.name}</p>
                  <p className="font-mono-num text-sm font-bold mt-1 text-brand">
                    {redeemResult.code}
                  </p>
                  <p className="text-ink mt-0.5">Show this code at check-in</p>
                </div>
              )}
              <div className="flex flex-col">
                {bizOffers.map((offer, idx) => (
                  <React.Fragment key={offer.id}>
                    {idx > 0 && <div className="schedule-divider my-2.5" aria-hidden="true" />}
                    <div className="py-1 flex items-center justify-between gap-2.5">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink truncate">{offer.name}</p>
                        <p className="text-xs text-muted mt-0.5 line-clamp-2">{offer.description}</p>
                        <p className="text-[11px] font-mono-num font-bold text-gold-ink mt-1">
                          {offer.pointsCost} PTS · Until {offer.expiryDate}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={state.pointsBalance < offer.pointsCost || offer.quantityRemaining <= 0}
                        onClick={() => {
                          const res = redeemOffer(offer.id);
                          if (res.ok && res.voucherCode) {
                            setRedeemResult({ code: res.voucherCode, name: offer.name });
                          }
                        }}
                        className="px-3 h-9 text-xs font-semibold gold-pts-pill disabled:opacity-40 shrink-0 cursor-pointer"
                      >
                        Redeem
                      </button>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Bottom action bar */}
      <footer className="relative z-20 shrink-0 glass-strong !rounded-none !border-x-0 !border-b-0 px-3.5 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <div className="max-w-[27.5rem] mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (onAddToCustomTrip) {
                onAddToCustomTrip(business);
                return;
              }
              const res = addStopToActiveTrip(business.id);
              if (res.ok) {
                setTripNotice(`Added ${business.name} to "${res.tripTitle}".`);
              }
            }}
            className={`btn flex-1 ${isInTripQueue ? 'btn-tonal text-brand' : 'btn-primary'}`}
          >
            {isInTripQueue ? <Check /> : <Plus />}
            <span>{isInTripQueue ? 'Added to Places Cart' : 'Add'}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleSaveBusiness(business.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? 'Remove from saved' : 'Save'}
            className="icon-btn !w-11 !h-11"
          >
            <Heart className={isSaved ? 'fill-danger text-danger' : ''} />
          </button>
        </div>
      </footer>

      {/* Experience Booking Sheet */}
      {bookingTarget && (() => {
        const baseTotal =
          bookingAdults * bookingTarget.option.priceAed +
          bookingChildren * Math.round(bookingTarget.option.priceAed * 0.5);
        const totalPricing = computeDiscountedPrice(baseTotal, matchedBookingOffer);
        return (
          <div className="scrim-wrap fixed inset-0 z-30 bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
            <div className="sheet-panel max-w-[27.5rem] w-full p-4 flex flex-col gap-3.5 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2">
                  <CalendarCheck className="w-4 h-4 text-brand" />
                  Book Experience
                </h3>
                <button
                  type="button"
                  onClick={() => setBookingTarget(null)}
                  className="w-9 h-9 rounded-full cream-subcard flex items-center justify-center text-ink cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div>
                <p className="text-sm font-bold text-ink">{bookingTarget.exp.name}</p>
                <p className="text-xs text-muted mt-0.5">
                  {bookingTarget.option.name} · {bookingTarget.option.durationMinutes} min · AED{' '}
                  {bookingTarget.option.priceAed} / adult
                </p>
              </div>
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-semibold text-muted">Preferred Date</span>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="field"
                />
              </label>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="cream-subcard p-2.5 flex items-center justify-between">
                  <span className="font-semibold">Adults</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setBookingAdults((n) => Math.max(1, n - 1))}
                      className="w-7 h-7 rounded-full glass-input font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-mono-num font-bold">{bookingAdults}</span>
                    <button
                      type="button"
                      onClick={() => setBookingAdults((n) => n + 1)}
                      className="w-7 h-7 rounded-full glass-input font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="cream-subcard p-2.5 flex items-center justify-between">
                  <span className="font-semibold">Children</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setBookingChildren((n) => Math.max(0, n - 1))}
                      className="w-7 h-7 rounded-full glass-input font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-mono-num font-bold">{bookingChildren}</span>
                    <button
                      type="button"
                      onClick={() => setBookingChildren((n) => n + 1)}
                      className="w-7 h-7 rounded-full glass-input font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              <div className="pt-2.5 border-t border-line flex items-center justify-between text-sm font-bold text-ink">
                <span>Booking Total</span>
                <span className="font-mono-num flex items-center gap-2">
                  {totalPricing.hasDiscount && (
                    <span className="text-xs text-muted line-through">
                      AED {totalPricing.original}
                    </span>
                  )}
                  <span className="text-brand">AED {totalPricing.final}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = bookExperience(
                    business.id,
                    bookingTarget.exp,
                    bookingTarget.option,
                    bookingDate,
                    bookingAdults,
                    bookingChildren
                  );
                  setBookingNotice(
                    `Booking confirmed: ${bookingTarget.option.name} on ${bookingDate} (AED ${res.totalAed}).`
                  );
                  setBookingTarget(null);
                }}
                className="btn btn-primary btn-block"
              >
                Confirm Booking · AED {totalPricing.final}
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
