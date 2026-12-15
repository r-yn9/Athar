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
  QrCode,
  Share2,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { useDhafra } from './DhafraContext';
import { Business, Product } from './dhafra';

interface BusinessProfileModalProps {
  business: Business;
  mode: 'half' | 'full';
  onPromoteToFull: () => void;
  onClose: () => void;
  onDirections?: (biz: Business) => void;
}

function PalmCrestBadge() {
  return (
    <div className="w-full h-full rounded-full bg-gold-tint flex items-center justify-center">
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none">
        <path
          d="M20 33 C20 26 20.4 19 21 14"
          stroke="#183B32"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path d="M21 14 C14 9 7 9 5 13 C11 12 16 13 21 14 Z" fill="#183B32" />
        <path d="M21 14 C15 16 11 20 10 25 C14 21 17.5 17 21 14 Z" fill="#183B32" />
        <path d="M21 14 C28 9 35 9 37 13 C31 12 26 13 21 14 Z" fill="#183B32" />
        <path d="M21 14 C27 16 31 20 32 25 C28 21 24.5 17 21 14 Z" fill="#183B32" />
        <path d="M21 14 C18 7 23 5 26 8 C24 10 22 12 21 14 Z" fill="#183B32" />
      </svg>
    </div>
  );
}

export function BusinessProfileModal({
  business,
  mode,
  onPromoteToFull,
  onClose,
  onDirections,
}: BusinessProfileModalProps) {
  const {
    state,
    recordBusinessView,
    toggleSaveBusiness,
    placeDemoOrder,
    collectStamp,
    redeemOffer,
  } = useDhafra();

  const [reviewIndex, setReviewIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [buyingProduct, setBuyingProduct] = useState<Product | null>(null);
  const [buyQty, setBuyQty] = useState(1);
  const [buyNotice, setBuyNotice] = useState<string | null>(null);
  const [checkInProgress, setCheckInProgress] = useState<number | null>(null);
  const [checkInMsg, setCheckInMsg] = useState<string | null>(null);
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

  useEffect(() => {
    if (mode !== 'full' || paused || bizReviews.length <= 1) return;
    const timer = setInterval(() => {
      setReviewIndex((prev) => (prev + 1) % bizReviews.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [mode, paused, bizReviews.length]);

  const startSimulatedCheckIn = () => {
    if (checkInProgress !== null) return;
    setCheckInMsg(null);
    setCheckInProgress(0);
    const start = Date.now();
    const durationMs = 2400;
    const interval = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / durationMs) * 100));
      setCheckInProgress(pct);
      if (pct >= 100) {
        clearInterval(interval);
        const res = collectStamp(business.id, 'qr_demo');
        setCheckInProgress(null);
        setCheckInMsg(res.message);
      }
    }, 60);
  };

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
      <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
        <div className="w-full max-w-xl sheet-panel overflow-hidden shadow-xl flex flex-col">
          <div className="relative aspect-[16/9] w-full bg-tint">
            <img
              src={business.bannerUrl}
              alt={business.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="absolute top-3 end-3 w-10 h-10 rounded-full bg-white text-ink flex items-center justify-center shadow-sm cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full border border-line shrink-0 overflow-hidden">
                <PalmCrestBadge />
              </div>
              <div className="min-w-0">
                <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight truncate">{business.name}</h3>
                <p className="text-xs text-muted flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                  <span className="font-semibold text-ink">{computedRating}</span>
                  <span>({business.reviewCount})</span>
                  <span>·</span>
                  <span className="truncate">{business.area}</span>
                </p>
              </div>
            </div>

            <p className="text-sm text-ink leading-relaxed">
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

  const currentReview = bizReviews[reviewIndex];

  return (
    <div className="modal-bg page-enter fixed inset-0 z-[60] flex flex-col overflow-hidden">
      {/* Floating controls over the hero image */}
      <div className="absolute z-20 inset-x-0 top-0 pt-[calc(0.75rem+env(safe-area-inset-top))] px-4 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto">
          <button type="button" onClick={onClose} aria-label="Back" className="icon-btn">
            <ArrowLeft className="rtl:rotate-180" />
          </button>
        </div>
        <div className="pointer-events-auto">
          <button type="button" onClick={handleShare} aria-label={shareCopied ? 'Link copied' : 'Share destination'} className="icon-btn">
            {shareCopied ? <Check /> : <Share2 />}
          </button>
        </div>
      </div>

      {/* Scrollable body: image bleeds to the top, content slides over it */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="relative h-[18rem] w-full bg-tint-strong">
          <img src={business.bannerUrl} alt={business.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-transparent" />
        </div>
        <div className="max-w-[34rem] mx-auto px-4 -mt-10 relative flex flex-col gap-4 pb-[calc(2rem+env(safe-area-inset-bottom))]">
          {/* Identity Card */}
          <section className="cream-card p-4 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="w-14 h-14 rounded-full border border-line shrink-0 overflow-hidden">
                <PalmCrestBadge />
              </div>
              <div className="min-w-0">
                <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight leading-tight">
                  {business.name}
                </h1>
                <p className="text-xs sm:text-sm font-medium text-muted mt-1 flex flex-wrap items-center gap-1.5">
                  <Star className="w-4 h-4 fill-gold text-gold" />
                  <span className="font-bold text-ink font-mono-num">{computedRating}</span>
                  <span>({bizReviews.length || business.reviewCount} Reviews)</span>
                  <span>·</span>
                  <span>{business.category}</span>
                </p>
              </div>
            </div>

            <p className="text-sm text-ink leading-relaxed">
              {business.fullDescription}
            </p>

            {/* Gallery Grid */}
            {business.gallery.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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

            {/* Key Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="cream-subcard p-3 flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-surface-solid text-brand flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">Opening Hours</p>
                  <p className="text-xs text-muted mt-0.5 truncate">{business.operatingHours}</p>
                </div>
              </div>

              <div className="cream-subcard p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-surface-solid text-brand flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">Location</p>
                    <p className="text-xs text-muted mt-0.5 truncate">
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
            </div>

            {/* Testimonial Row */}
            <div
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onTouchStart={() => setPaused(true)}
              onTouchEnd={() => setPaused(false)}
              className="cream-subcard p-3 sm:p-4"
            >
              {currentReview ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-line">
                      <PalmCrestBadge />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink truncate">
                        “{currentReview.text}”
                      </p>
                      <p className="text-xs text-muted mt-0.5 flex flex-wrap items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 fill-gold text-gold" />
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
                          setReviewIndex((prev) => (prev - 1 + bizReviews.length) % bizReviews.length)
                        }
                        className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-muted cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next review"
                        onClick={() => setReviewIndex((prev) => (prev + 1) % bizReviews.length)}
                        className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-muted cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted">No reviews recorded yet.</p>
              )}
            </div>

            {(checkInProgress !== null || checkInMsg) && (
              <div className="cream-subcard p-3 flex flex-col gap-2">
                {checkInProgress !== null && (
                  <>
                    <div className="flex items-center justify-between text-xs font-semibold text-brand">
                      <span>Verifying visit stamp...</span>
                      <span className="font-mono-num">{checkInProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-tint rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-75"
                        style={{ width: `${checkInProgress}%` }}
                      />
                    </div>
                  </>
                )}
                {checkInMsg && (
                  <p className="text-xs font-bold text-brand text-center">{checkInMsg}</p>
                )}
              </div>
            )}
          </section>

          {/* Experiences */}
          {bizExperiences.length > 0 && (
            <section className="cream-card p-4 sm:p-6 flex flex-col gap-3">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                Experiences & Packages
              </h2>
              <div className="flex flex-col gap-3">
                {bizExperiences.map((exp) => (
                  <div key={exp.id} className="cream-subcard p-3 sm:p-4 flex flex-col gap-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[length:var(--fs-body)] font-bold">{exp.name}</h3>
                        <p className="text-xs text-muted mt-0.5">
                          {exp.availableDates} · {exp.openingTimes}
                        </p>
                      </div>
                      {exp.bookingRequired && (
                        <span className="text-xs font-semibold text-gold-ink inline-flex items-center gap-1">
                          <CalendarCheck className="w-3.5 h-3.5" />
                          Booking Required
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink">{exp.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      {exp.options.map((opt) => (
                        <div
                          key={opt.id}
                          className="p-3 rounded-xl bg-surface-solid border border-line flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-ink truncate">{opt.name}</p>
                            <p className="text-xs text-muted tabular-nums">
                              {opt.durationMinutes} min
                            </p>
                          </div>
                          <span className="text-xs font-bold text-brand font-mono-num shrink-0">
                            AED {opt.priceAed}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Products */}
          {bizProducts.length > 0 && (
            <section className="cream-card p-4 sm:p-6 flex flex-col gap-3">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                Products from {business.name}
              </h2>
              {buyNotice && (
                <div className="p-3 rounded-xl bg-success-tint text-brand text-xs font-semibold">
                  {buyNotice}
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-stretch">
                {bizProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="cream-subcard overflow-hidden grid grid-rows-[auto_1fr_auto] h-full"
                  >
                    <div className="aspect-[4/3] bg-tint overflow-hidden">
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 flex flex-col justify-between gap-1">
                      <p className="text-xs font-bold text-ink line-clamp-2">
                        {prod.name}
                      </p>
                      <p className="text-xs text-muted tabular-nums">
                        ★ {prod.rating.toFixed(1)} · {prod.stock} left
                      </p>
                    </div>
                    <div className="px-3 py-2 bg-surface-solid border-t border-line flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-ink font-mono-num">
                        AED {prod.priceAed}
                      </span>
                      <button
                        type="button"
                        disabled={prod.stock <= 0}
                        onClick={() => {
                          setBuyingProduct(prod);
                          setBuyQty(1);
                        }}
                        className="btn btn-primary btn-sm disabled:opacity-40"
                      >
                        Buy
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Rewards & Offers */}
          {bizOffers.length > 0 && (
            <section className="cream-card p-4 sm:p-6 flex flex-col gap-3">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">Rewards & Offers</h2>
              {redeemResult && (
                <div className="p-3 rounded-xl bg-success-tint text-xs">
                  <p className="font-bold text-brand">Reward claimed: {redeemResult.name}</p>
                  <p className="font-mono-num text-sm font-bold mt-1 text-brand">
                    {redeemResult.code}
                  </p>
                  <p className="text-ink mt-0.5">Show this code at check-in</p>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {bizOffers.map((offer) => (
                  <div
                    key={offer.id}
                    className="p-3 cream-subcard flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink truncate">{offer.name}</p>
                      <p className="text-xs text-muted mt-0.5 line-clamp-2">{offer.description}</p>
                      <p className="text-xs font-mono-num font-bold text-gold-ink mt-1">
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
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Bottom action bar: one primary action + an icon for Save */}
      <footer className="shrink-0 glass-strong !rounded-none !border-x-0 !border-b-0 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <div className="max-w-[34rem] mx-auto flex items-center gap-3">
          <button type="button" onClick={startSimulatedCheckIn} disabled={checkInProgress !== null} className="btn btn-primary flex-1">
            <QrCode />
            <span>{checkInProgress !== null ? `Checking in ${checkInProgress}%` : 'Visit'}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleSaveBusiness(business.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? 'Remove from saved' : 'Save'}
            className="icon-btn !w-12 !h-12"
          >
            <Heart className={isSaved ? 'fill-danger text-danger' : ''} />
          </button>
        </div>
      </footer>

      {/* Product Checkout Sheet */}
      {buyingProduct && (
        <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
          <div className="sheet-panel max-w-md w-full p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-brand" />
                Order Checkout
              </h3>
              <button
                type="button"
                onClick={() => setBuyingProduct(null)}
                className="w-9 h-9 rounded-full cream-subcard flex items-center justify-center text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">{buyingProduct.name}</p>
              <p className="text-xs text-muted mt-0.5">
                Unit price: AED {buyingProduct.priceAed} · Stock: {buyingProduct.stock}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">Quantity</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBuyQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-full glass-input font-bold"
                >
                  -
                </button>
                <span className="w-8 text-center font-mono-num text-sm font-bold">{buyQty}</span>
                <button
                  type="button"
                  onClick={() => setBuyQty((q) => Math.min(buyingProduct.stock, q + 1))}
                  className="w-9 h-9 rounded-full glass-input font-bold"
                >
                  +
                </button>
              </div>
            </div>
            <div className="pt-3 border-t border-line flex items-center justify-between text-sm font-bold text-ink">
              <span>Order Total</span>
              <span className="font-mono-num">
                AED {buyingProduct.priceAed * buyQty}
              </span>
            </div>
            <p className="text-xs text-muted">
              Prototype checkout only — no real money or card details are collected.
            </p>
            <button
              type="button"
              onClick={() => {
                placeDemoOrder(
                  buyingProduct,
                  buyQty,
                  state.visitorProfile.name,
                  buyingProduct.deliveryOptions?.[0] ?? 'Local Pickup'
                );
                setBuyNotice(
                  `Order confirmed: ${buyQty}x ${buyingProduct.name} (AED ${buyingProduct.priceAed * buyQty}).`
                );
                setBuyingProduct(null);
              }}
              className="btn btn-primary btn-block"
            >
              Confirm Purchase
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
