import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  Check,
  Clock,
  MapPin,
  Minus,
  Plus,
  Route,
  Share2,
  Star,
  Tag,
  Truck,
  Utensils,
} from 'lucide-react';
import { computeDiscountedPrice, doesOfferMatchPackage, useDhafra } from './DhafraContext';
import { Business, TripPackage } from './dhafra';
import { Atmosphere, CompanyLogo } from './ui';

interface PackageProfileModalProps {
  pkg: TripPackage;
  onClose: () => void;
  onOpenBusiness: (biz: Business) => void;
  onOpenClaimedOffers?: () => void;
  onDirectBook: (pkg: TripPackage, date: string, adults: number, children: number) => void;
  zIndexClass?: string;
}

export function PackageProfileModal({
  pkg,
  onClose,
  onOpenBusiness,
  onOpenClaimedOffers,
  onDirectBook,
  zIndexClass = 'z-[65]',
}: PackageProfileModalProps) {
  const { state, activeOffer } = useDhafra();
  const [selectedDate, setSelectedDate] = useState(pkg.availableDates[0] ?? '2026-12-20');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [shareCopied, setShareCopied] = useState(false);

  const organiser = useMemo(
    () => state.businesses.find((b) => b.id === pkg.organiserBusinessId) ?? null,
    [state.businesses, pkg.organiserBusinessId]
  );

  const stopsResolved = useMemo(
    () =>
      pkg.schedule.map((stop) => ({
        ...stop,
        business: state.businesses.find((b) => b.id === stop.businessId) ?? null,
      })),
    [pkg.schedule, state.businesses]
  );

  const matchedOffer = doesOfferMatchPackage(activeOffer, pkg) ? activeOffer : null;
  const baseTotal = adults * pkg.adultPriceAed + children * pkg.childPriceAed;
  const discountedTotal = computeDiscountedPrice(baseTotal, matchedOffer);
  const adultPrice = computeDiscountedPrice(pkg.adultPriceAed, matchedOffer);
  const childPrice = computeDiscountedPrice(pkg.childPriceAed, matchedOffer);
  const ratingValue = organiser?.rating ?? 4.8;

  const handleShare = () => {
    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(`${pkg.name} — ${pkg.pickupLocation} to ${pkg.returnLocation}, Al Dhafra`);
      }
    } catch {
      // ignore clipboard permissions
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  return (
    <div className={`modal-bg page-enter fixed inset-0 ${zIndexClass} flex flex-col overflow-hidden`}>
      <Atmosphere />

      {/* Top Floating Navigation Controls */}
      <div className="absolute z-20 inset-x-0 top-0 pt-[calc(0.75rem+env(safe-area-inset-top))] px-3.5 flex items-center justify-between pointer-events-none max-w-[var(--mobile-w)] mx-auto">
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
            aria-label={shareCopied ? 'Link copied' : 'Share trip'}
            className="icon-btn"
          >
            {shareCopied ? <Check /> : <Share2 />}
          </button>
        </div>
      </div>

      {/* Scrollable Profile Body */}
      <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain">
        <div className="relative h-[15.5rem] w-full bg-tint-strong">
          <img
            src={pkg.coverImage}
            alt={pkg.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/35"
          />
        </div>

        <div className="max-w-[var(--mobile-w)] mx-auto px-3.5 -mt-8 relative flex flex-col gap-3 pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
          {/* Single unified card — no extra nested booking boxes; sections separated with centered horizontal lines */}
          <section className="glass-strong p-4 flex flex-col gap-3.5">
            {/* Cross-section company logo + rating + trip title */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CompanyLogo
                  initials={organiser?.logoInitials ?? 'AD'}
                  color={organiser?.logoColor ?? '#154C3B'}
                  name={organiser?.name ?? 'Al Dhafra Host'}
                  size="lg"
                />
                <div className="min-w-0">
                  <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight leading-tight text-ink">
                    {pkg.name}
                  </h1>
                  {organiser ? (
                    <button
                      type="button"
                      onClick={() => onOpenBusiness(organiser)}
                      className="text-xs font-bold text-brand hover:underline mt-0.5 text-start truncate block cursor-pointer"
                    >
                      by {organiser.name}
                    </button>
                  ) : (
                    <p className="text-xs font-bold text-brand mt-0.5">Al Dhafra Verified Host</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs font-extrabold text-ink shrink-0 pt-1 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                <span>{ratingValue.toFixed(1)}</span>
              </div>
            </div>

            <p className="text-xs text-ink/90 leading-relaxed">{pkg.description}</p>

            <div className="schedule-divider" aria-hidden="true" />

            {/* Route Logistics (flat rows, center-aligned lines) */}
            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <Route className="w-4 h-4 text-brand shrink-0" />
                <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                  <span className="font-semibold text-muted">Route</span>
                  <span className="font-bold text-ink text-end truncate">
                    {pkg.pickupLocation} → {pkg.returnLocation}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-brand shrink-0" />
                <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                  <span className="font-semibold text-muted">Duration</span>
                  <span className="font-bold text-ink">
                    {pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'} · {pkg.schedule.length} Stops
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-brand shrink-0" />
                <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                  <span className="font-semibold text-muted">Transport</span>
                  <span className="font-bold text-ink text-end truncate">{pkg.transport}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Utensils className="w-4 h-4 text-brand shrink-0" />
                <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                  <span className="font-semibold text-muted">Meals</span>
                  <span className="font-bold text-ink text-end truncate">{pkg.meals}</span>
                </div>
              </div>
            </div>

            <div className="schedule-divider" aria-hidden="true" />

            {/* Itinerary Stops separated cleanly by center-aligned horizontal lines */}
            <div className="flex flex-col gap-2">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-ink">
                Where This Trip Goes
              </h2>
              <div className="flex flex-col">
                {stopsResolved.map((stop, idx) => (
                  <React.Fragment key={`${stop.day}-${stop.time}-${stop.businessId}`}>
                    {idx > 0 && <div className="schedule-divider my-2" aria-hidden="true" />}
                    <button
                      type="button"
                      onClick={() => stop.business && onOpenBusiness(stop.business)}
                      className="w-full py-1.5 flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-tint/60 rounded-lg px-1 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CompanyLogo
                          initials={stop.business?.logoInitials ?? String(idx + 1)}
                          color={stop.business?.logoColor ?? '#154C3B'}
                          name={stop.business?.name}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-ink truncate">
                            {stop.activity}
                          </p>
                          <p className="text-[11px] text-muted truncate flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-brand shrink-0" />
                            <span>
                              {stop.business?.name ?? stop.businessId} · {stop.business?.area ?? 'Al Dhafra'}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="text-end shrink-0 tabular-nums">
                        <p className="text-[11px] font-bold text-gold-ink">
                          Day {stop.day} · {stop.time}
                        </p>
                        <p className="text-[10px] text-muted">{stop.durationMinutes} min</p>
                      </div>
                    </button>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="schedule-divider" aria-hidden="true" />

            {/* Inline Date & Group Selection — separated by horizontal lines, no nested card box */}
            <div className="flex flex-col gap-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-ink inline-flex items-center gap-1.5 shrink-0">
                  <Calendar className="w-4 h-4 text-brand" />
                  Departure Date
                </span>
                <select
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="field !h-9 w-44 text-xs"
                >
                  {pkg.availableDates.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="schedule-divider" aria-hidden="true" />

              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-ink">Adults</p>
                  <p className="text-[11px] text-muted tabular-nums flex items-center gap-1.5">
                    {adultPrice.hasDiscount ? (
                      <>
                        <span className="line-through text-muted/70">AED {adultPrice.original}</span>
                        <span className="font-extrabold text-brand">AED {adultPrice.final} each</span>
                      </>
                    ) : (
                      <span>AED {pkg.adultPriceAed} each</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.max(1, a - 1))}
                    className="w-8 h-8 rounded-full glass-input grid place-items-center cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-extrabold font-mono-num">{adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.min(pkg.capacity, a + 1))}
                    className="w-8 h-8 rounded-full glass-input grid place-items-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-ink">Children ({pkg.childAgeRange})</p>
                  <p className="text-[11px] text-muted tabular-nums flex items-center gap-1.5">
                    {childPrice.hasDiscount ? (
                      <>
                        <span className="line-through text-muted/70">AED {childPrice.original}</span>
                        <span className="font-extrabold text-brand">AED {childPrice.final} each</span>
                      </>
                    ) : (
                      <span>AED {pkg.childPriceAed} each</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.max(0, c - 1))}
                    className="w-8 h-8 rounded-full glass-input grid place-items-center cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-extrabold font-mono-num">{children}</span>
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.min(pkg.capacity, c + 1))}
                    className="w-8 h-8 rounded-full glass-input grid place-items-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="schedule-divider" aria-hidden="true" />

              <div className="flex items-center justify-between text-sm font-extrabold text-ink">
                <span>Package Estimate</span>
                <span className="font-mono-num flex items-center gap-2">
                  {discountedTotal.hasDiscount && (
                    <span className="text-xs text-muted line-through">AED {discountedTotal.original}</span>
                  )}
                  <span className="text-brand">AED {discountedTotal.final}</span>
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Sticky Action Bar: Direct Scheduling Only */}
      <footer className="relative z-20 shrink-0 glass-strong !rounded-none !border-x-0 !border-b-0 px-3.5 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <div className="max-w-[var(--mobile-w)] mx-auto">
          <button
            type="button"
            onClick={() => onDirectBook(pkg, selectedDate, adults, children)}
            className="btn btn-primary btn-block"
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span>
              Schedule Trip ·{' '}
              {discountedTotal.hasDiscount && (
                <span className="line-through opacity-75 me-1">AED {discountedTotal.original}</span>
              )}
              AED {discountedTotal.final}
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}
