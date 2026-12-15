import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarPlus,
  Check,
  ChevronRight,
  MapPinned,
  Pencil,
  Plus,
  Route,
  ShoppingBag,
  Star,
  Trash2,
} from 'lucide-react';
import { t } from './translations';
import { detectScheduleConflicts } from './scheduler';
import {
  computeDiscountedPrice,
  doesOfferMatchBusiness,
  getBusinessPlacePriceAed,
  useDhafra,
} from './DhafraContext';
import { Business, ItineraryStop } from './dhafra';
import { DhafraMap } from './DhafraMap';
import { IconButton, Segmented, Sheet } from './ui';

interface VisitorHomeProps {
  onGoToPlans: () => void;
  onOpenBusiness: (biz: Business, mode: 'half' | 'full') => void;
  onOpenPlacesCheckout: () => void;
  quotaExceeded: boolean;
  focusedBusiness?: Business | null;
  onClearFocusedBusiness?: () => void;
}

function format12Hour(time24: string) {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || '00'} ${suffix}`;
}

export function VisitorHome({
  onGoToPlans,
  onOpenBusiness,
  onOpenPlacesCheckout,
  quotaExceeded,
  focusedBusiness = null,
  onClearFocusedBusiness,
}: VisitorHomeProps) {
  const {
    state,
    activeOffer,
    customQueuedBusinessIds,
    selectItinerary,
    updateItinerary,
    deleteItinerary,
    setSimulatedLocation,
    recordDirectionsClick,
  } = useDhafra();

  const copy = t(state.language);
  const [mapMode, setMapMode] = useState<'visitor-trips' | 'visitor-businesses'>('visitor-trips');
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDeleteTrip, setConfirmDeleteTrip] = useState(false);
  const [addStopBizId, setAddStopBizId] = useState<string>('');

  useEffect(() => {
    if (focusedBusiness) {
      setMapMode('visitor-businesses');
    }
  }, [focusedBusiness]);

  const featuredHighlights = useMemo(() => {
    return state.businesses
      .filter((b) => b.approvalStatus === 'Active')
      .slice(0, 5);
  }, [state.businesses]);

  const selectedTrip = useMemo(() => {
    if (state.itineraries.length === 0) return null;
    return (
      state.itineraries.find((it) => it.id === state.selectedItineraryId) ??
      state.itineraries[0]
    );
  }, [state.itineraries, state.selectedItineraryId]);

  const dayTabs = useMemo(() => {
    if (!selectedTrip) return [1, 2, 3];
    const maxDay = Math.max(
      selectedTrip.days,
      ...selectedTrip.stops.map((s) => s.day)
    );
    return Array.from({ length: maxDay }, (_, i) => i + 1);
  }, [selectedTrip]);

  const activeDay = dayTabs.includes(selectedDay) ? selectedDay : 1;

  const dayStops = useMemo(() => {
    if (!selectedTrip) return [];
    return [...selectedTrip.stops.filter((s) => s.day === activeDay)].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
  }, [selectedTrip, activeDay]);

  const conflicts = useMemo(() => {
    if (!selectedTrip) return {};
    return detectScheduleConflicts(selectedTrip.stops, activeDay, state.businesses);
  }, [selectedTrip, activeDay, state.businesses]);

  const updateStopField = (stopId: string, patch: Partial<ItineraryStop>) => {
    if (!selectedTrip) return;
    const nextStops = selectedTrip.stops.map((s) =>
      s.id === stopId ? { ...s, ...patch } : s
    );
    updateItinerary({ ...selectedTrip, stops: nextStops });
  };

  const removeStop = (stopId: string) => {
    if (!selectedTrip) return;
    updateItinerary({
      ...selectedTrip,
      stops: selectedTrip.stops.filter((s) => s.id !== stopId),
    });
  };

  const moveStopOrder = (stopId: string, direction: -1 | 1) => {
    if (!selectedTrip) return;
    const idxInDay = dayStops.findIndex((s) => s.id === stopId);
    const swapIdx = idxInDay + direction;
    if (idxInDay < 0 || swapIdx < 0 || swapIdx >= dayStops.length) return;

    const currentStop = dayStops[idxInDay];
    const targetStop = dayStops[swapIdx];

    const nextStops = selectedTrip.stops.map((s) => {
      if (s.id === currentStop.id) return { ...s, startTime: targetStop.startTime };
      if (s.id === targetStop.id) return { ...s, startTime: currentStop.startTime };
      return s;
    });
    updateItinerary({ ...selectedTrip, stops: nextStops });
  };

  const handleAddStop = () => {
    if (!selectedTrip || !addStopBizId) return;
    const biz = state.businesses.find((b) => b.id === addStopBizId);
    if (!biz) return;
    const newStop: ItineraryStop = {
      id: `stop-${biz.id}-${Date.now()}`,
      day: activeDay,
      startTime: '15:00',
      businessId: biz.id,
      activityName: `${biz.category.split(' ')[0]} · Visit`,
      durationMinutes: 60,
      travelMinutes: 20,
      bookingRequired: biz.bookingRequired,
      bookingConfirmed: false,
      bookingUrl: biz.bookingUrl,
    };
    updateItinerary({
      ...selectedTrip,
      stops: [...selectedTrip.stops, newStop],
    });
    setAddStopBizId('');
  };

  const placesCartSummary = useMemo(() => {
    let count = 0;
    let originalTotalAed = 0;
    let totalAed = 0;
    customQueuedBusinessIds.forEach((bizId) => {
      const biz = state.businesses.find((b) => b.id === bizId);
      if (!biz) return;
      count += 1;
      const base = getBusinessPlacePriceAed(biz, state.experiences);
      originalTotalAed += base;
      const matched = doesOfferMatchBusiness(activeOffer, biz.id) ? activeOffer : null;
      totalAed += computeDiscountedPrice(base, matched).final;
    });
    return {
      count,
      originalTotalAed,
      totalAed,
      hasDiscount: totalAed < originalTotalAed,
    };
  }, [customQueuedBusinessIds, state.businesses, state.experiences, activeOffer]);

  const ar = state.language === 'ar';
  const placesCount = state.businesses.filter((b) => b.approvalStatus === 'Active').length;
  const totalStops = selectedTrip?.stops.length ?? 0;
  const showPlacesCartBar = placesCartSummary.count > 0;

  return (
    <div className={`flex flex-col gap-3 ${showPlacesCartBar ? 'pb-24' : ''}`}>
      <Segmented
        label="Map view"
        value={mapMode}
        onChange={setMapMode}
        options={[
          { value: 'visitor-trips', label: copy.myTrips },
          { value: 'visitor-businesses', label: copy.allBusinesses },
        ]}
      />

      <div className="map-schedule-stack">
        <div className="w-full min-w-0">
          <DhafraMap
            mode={mapMode}
            businesses={state.businesses}
            selectedTrip={selectedTrip}
            selectedDay={activeDay}
            allTrips={state.itineraries}
            onSelectTrip={selectItinerary}
            onSelectBusiness={(biz) => onOpenBusiness(biz, 'full')}
            userLocation={state.simulatedUserLocation}
            onUpdateUserLocation={setSimulatedLocation}
            language={state.language}
            quotaExceeded={quotaExceeded}
            onDirectionsClick={recordDirectionsClick}
            showTransportBar={!isEditing}
            focusedBusiness={focusedBusiness}
            onClearFocusedBusiness={onClearFocusedBusiness}
          />
        </div>

        {/* Unified Frosted Schedule connected directly below Satellite Map */}
        <section className="schedule-panel relative p-3.5 flex flex-col gap-3" aria-label="Itinerary">
          {!selectedTrip ? (
            <div className="flex flex-col items-center text-center gap-3 py-2">
              <div className="w-12 h-12 rounded-2xl bg-tint-strong border border-line text-brand grid place-items-center">
                <Route className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight text-ink">{copy.noTripTitle}</h2>
                <p className="text-[length:var(--fs-label)] text-muted max-w-[20rem] mx-auto">{copy.noTripDesc}</p>
              </div>
              <button type="button" onClick={onGoToPlans} className="btn btn-primary btn-block">
                <span>{copy.planATrip}</span>
                <ArrowRight className={ar ? 'rotate-180' : ''} />
              </button>
              <div className="w-full grid grid-cols-3 gap-2">
                {[
                  [placesCount, ar ? 'أماكن' : 'Places'],
                  [state.packages.filter((p) => p.status === 'Active').length, ar ? 'باقات' : 'Packages'],
                  [state.pointsBalance, ar ? 'نقاط' : 'Points'],
                ].map(([n, label]) => (
                  <div key={String(label)} className="schedule-item py-2.5 text-center">
                    <p className="text-[length:var(--fs-title)] font-extrabold text-brand tabular-nums">{n}</p>
                    <p className="text-[length:var(--fs-caption)] font-semibold text-muted">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2.5 px-0.5">
                <div className="min-w-0">
                  <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-ink truncate">{selectedTrip.title}</h2>
                  <p className="text-[length:var(--fs-caption)] text-muted font-medium tabular-nums">
                    {ar
                      ? `${selectedTrip.days} أيام · ${totalStops} محطات`
                      : `${selectedTrip.days} ${selectedTrip.days === 1 ? 'day' : 'days'} · ${totalStops} ${totalStops === 1 ? 'stop' : 'stops'}`}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {isEditing && (
                    <IconButton size="sm" variant="danger" icon={<Trash2 />} label={ar ? 'حذف الرحلة' : 'Delete trip'} onClick={() => setConfirmDeleteTrip(true)} />
                  )}
                  {!isEditing && <IconButton size="sm" icon={<CalendarPlus />} label={copy.planATrip} onClick={onGoToPlans} />}
                  <IconButton
                    size="sm"
                    icon={isEditing ? <Check /> : <Pencil />}
                    label={isEditing ? copy.doneEditing : copy.editSchedule}
                    onClick={() => setIsEditing((v) => !v)}
                    pressed={isEditing}
                    className={isEditing ? '!bg-primary !text-on-primary !border-transparent shadow-sm' : ''}
                  />
                </div>
              </div>

              <div className="schedule-tabs overflow-x-auto no-scrollbar" role="tablist" aria-label="Day">
                {dayTabs.map((d) => (
                  <button
                    key={d}
                    type="button"
                    role="tab"
                    aria-selected={activeDay === d}
                    aria-pressed={activeDay === d}
                    onClick={() => setSelectedDay(d)}
                    className="schedule-tab"
                  >
                    {ar ? `اليوم ${d}` : `Day ${d}`}
                  </button>
                ))}
              </div>

              {dayStops.length === 0 ? (
                <div className="py-7 px-4 text-center flex flex-col items-center gap-2">
                  <MapPinned className="w-5 h-5 text-brand" />
                  <p className="text-[length:var(--fs-label)] text-muted font-medium">
                    {ar ? `لا توجد محطات في اليوم ${activeDay}` : `Nothing planned for Day ${activeDay}`}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col">
                  {dayStops.map((stop, idx) => {
                    const biz = state.businesses.find((b) => b.id === stop.businessId);
                    const stopWarnings = conflicts[stop.id];
                    const isLast = idx === dayStops.length - 1;
                    const hrsLabel =
                      stop.durationMinutes >= 60
                        ? `${Number((stop.durationMinutes / 60).toFixed(1))}h`
                        : `${stop.durationMinutes}m`;

                    return (
                      <React.Fragment key={stop.id}>
                        {idx > 0 && <div className="schedule-divider my-0.5" aria-hidden="true" />}
                        <div className="py-1">
                          <button
                            type="button"
                            onClick={() => biz && onOpenBusiness(biz, 'full')}
                            className="press w-full flex items-center gap-3.5 py-2 px-1 rounded-xl text-start cursor-pointer hover:bg-tint transition-colors"
                          >
                            <span className="w-[5.25rem] h-[4.75rem] rounded-xl overflow-hidden bg-tint-strong border border-line shrink-0 grid place-items-center">
                              {biz?.bannerUrl ? (
                                <img src={biz.bannerUrl} alt={biz.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                              ) : (
                                <span className="font-extrabold text-brand text-base">{idx + 1}</span>
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span dir="ltr" className="inline-flex items-center gap-1.5 text-[0.8rem] font-bold text-gold-ink tabular-nums leading-tight">
                                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                                {format12Hour(stop.startTime)}
                              </span>
                              <span className="block text-[1.02rem] font-extrabold text-ink tracking-tight leading-snug truncate mt-0.5">
                                {biz?.name ?? stop.businessId}
                              </span>
                              <span className="block text-[0.8rem] font-medium text-muted truncate mt-0.5">
                                {stop.activityName} · {hrsLabel}
                              </span>
                            </span>
                          </button>

                          {stopWarnings && (
                            <div className="px-1 pb-2 flex flex-col gap-1">
                              {stopWarnings.map((w, wi) => (
                                <p key={wi} className="text-[length:var(--fs-caption)] font-semibold text-gold-ink flex items-start gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" />
                                  <span>{w}</span>
                                </p>
                              ))}
                            </div>
                          )}

                          {isEditing && (
                            <div className="px-1 pb-2 pt-2 flex flex-col gap-2.5">
                              <div className="grid grid-cols-1 gap-2">
                                <label className="flex flex-col gap-1 min-w-0">
                                  <span className="text-[length:var(--fs-caption)] font-bold text-muted">{ar ? 'وقت البدء' : 'Start time'}</span>
                                  <input
                                    type="time"
                                    value={stop.startTime}
                                    onChange={(e) => updateStopField(stop.id, { startTime: e.target.value })}
                                    className="field !h-11 tabular-nums"
                                  />
                                </label>
                                <label className="flex flex-col gap-1 min-w-0">
                                  <span className="text-[length:var(--fs-caption)] font-bold text-muted">{ar ? 'نقل إلى يوم' : 'Move to day'}</span>
                                  <select
                                    value={stop.day}
                                    onChange={(e) => updateStopField(stop.id, { day: Number(e.target.value) })}
                                    className="field !h-11"
                                  >
                                    {dayTabs.map((d) => (
                                      <option key={d} value={d}>
                                        {ar ? `اليوم ${d}` : `Day ${d}`}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              </div>
                              <div className="flex items-center justify-end gap-2">
                                <IconButton size="sm" icon={<ArrowUp />} label={ar ? 'نقل لأعلى' : 'Move up'} onClick={() => moveStopOrder(stop.id, -1)} className={idx === 0 ? 'opacity-30 pointer-events-none' : ''} />
                                <IconButton size="sm" icon={<ArrowDown />} label={ar ? 'نقل لأسفل' : 'Move down'} onClick={() => moveStopOrder(stop.id, 1)} className={isLast ? 'opacity-30 pointer-events-none' : ''} />
                                <IconButton size="sm" variant="danger" icon={<Trash2 />} label={ar ? 'إزالة المحطة' : 'Remove stop'} onClick={() => removeStop(stop.id)} />
                              </div>
                            </div>
                          )}
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              )}

              {isEditing && (
                <div className="flex items-center gap-2">
                  <select
                    value={addStopBizId}
                    onChange={(e) => setAddStopBizId(e.target.value)}
                    aria-label={ar ? 'إضافة محطة' : 'Add a stop'}
                    className="field flex-1 min-w-0 truncate"
                  >
                    <option value="">{ar ? `إضافة محطة لليوم ${activeDay}…` : `Add a stop to Day ${activeDay}…`}</option>
                    {state.businesses
                      .filter((b) => b.approvalStatus === 'Active')
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.area})
                        </option>
                      ))}
                  </select>
                  <button type="button" onClick={handleAddStop} disabled={!addStopBizId} aria-label={ar ? 'إضافة' : 'Add stop'} className="btn btn-primary !w-12 !px-0 shrink-0">
                    <Plus />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* ONLY Featured Places in Al Dhafra below the schedule + Plan a trip sign */}
      <section className="flex flex-col gap-2.5 pt-1">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div>
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-ink">
              {ar ? 'أماكن مميزة في الظفرة' : 'Featured Places in Al Dhafra'}
            </h2>
            <p className="text-[length:var(--fs-caption)] text-muted">
              {ar ? 'أضف أي وجهة مباشرة لخطة رحلتك' : 'Tap any place to explore or add it to a trip'}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToPlans}
            className="btn btn-primary btn-sm shrink-0 shadow-sm"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>{copy.planATrip}</span>
          </button>
        </div>

        {featuredHighlights[0] && (
          <div className="relative w-full aspect-[16/9] rounded-[var(--radius-card)] overflow-hidden shadow-[var(--glass-shadow)] border border-[var(--glass-border)]">
            <button
              type="button"
              onClick={() => onOpenBusiness(featuredHighlights[0], 'full')}
              className="press absolute inset-0 w-full h-full text-start cursor-pointer"
            >
              <img
                src={featuredHighlights[0].bannerUrl}
                alt={featuredHighlights[0].name}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <span className="absolute top-2.5 start-2.5 inline-flex items-center gap-1 h-6 px-2 rounded-full bg-black/50 backdrop-blur-md text-white text-[11px] font-bold tabular-nums">
                <Star className="w-3 h-3 fill-gold text-gold" />
                {featuredHighlights[0].rating.toFixed(1)}
              </span>
              <span className="absolute inset-x-0 bottom-0 p-3 text-white">
                <span className="block text-[length:var(--fs-body)] font-extrabold leading-tight truncate">{featuredHighlights[0].name}</span>
                <span className="block text-[length:var(--fs-caption)] text-white/80 font-medium truncate">{featuredHighlights[0].area} · {featuredHighlights[0].category}</span>
              </span>
            </button>
          </div>
        )}

        {featuredHighlights.length > 1 && (
          <div className="grid grid-cols-2 gap-2.5">
            {featuredHighlights.slice(1).map((biz) => (
              <div
                key={biz.id}
                className="relative w-full aspect-[16/11] rounded-[var(--radius-card)] overflow-hidden shadow-[var(--glass-shadow)] border border-[var(--glass-border)]"
              >
                <button
                  type="button"
                  onClick={() => onOpenBusiness(biz, 'full')}
                  className="press absolute inset-0 w-full h-full text-start cursor-pointer"
                >
                  <img src={biz.bannerUrl} alt={biz.name} referrerPolicy="no-referrer" loading="lazy" className="w-full h-full object-cover" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/25 to-transparent" />
                  <span className="absolute top-2 start-2 inline-flex items-center gap-1 h-5 px-2 rounded-full bg-black/50 backdrop-blur-md text-white text-[10px] font-bold tabular-nums">
                    <Star className="w-2.5 h-2.5 fill-gold text-gold" />
                    {biz.rating.toFixed(1)}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-2.5 text-white">
                    <span className="block text-[length:var(--fs-label)] font-extrabold leading-tight truncate">{biz.name}</span>
                    <span className="block text-[10px] text-white/80 font-medium truncate">{biz.area}</span>
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Floating Horizontal Places Cart Bar synced with Discover > Places */}
      {showPlacesCartBar && (
        <div className="mobile-fixed-bottom bottom-[calc(var(--h-nav)+0.75rem+env(safe-area-inset-bottom))] z-40 px-2.5 pointer-events-none">
          <div className="max-w-[var(--mobile-w)] mx-auto pointer-events-auto">
            <button
              type="button"
              onClick={onOpenPlacesCheckout}
              className="press w-full glass-strong px-3.5 py-2.5 border border-brand/35 shadow-xl flex items-center justify-between gap-3 text-start cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-primary text-on-primary grid place-items-center shrink-0 relative">
                  <ShoppingBag className="w-4 h-4" />
                  <span className="absolute -top-1 -end-1 min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-gold text-[#241806] text-[10px] font-extrabold grid place-items-center tabular-nums">
                    {placesCartSummary.count}
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink truncate tabular-nums">
                    {placesCartSummary.count} {placesCartSummary.count === 1 ? 'place' : 'places'} in Cart ·{' '}
                    {placesCartSummary.hasDiscount && (
                      <span className="line-through text-muted/70 me-1">
                        AED {placesCartSummary.originalTotalAed}
                      </span>
                    )}
                    <span className="text-brand">AED {placesCartSummary.totalAed}</span>
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    Tap to review places & plan trip
                  </p>
                </div>
              </div>
              <span className="btn btn-primary btn-sm shrink-0">
                <span>Checkout</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </span>
            </button>
          </div>
        </div>
      )}

      <Sheet open={confirmDeleteTrip} onClose={() => setConfirmDeleteTrip(false)} title={ar ? 'حذف هذه الرحلة؟' : 'Delete this trip?'}>
        <p className="text-[length:var(--fs-body)] text-muted pb-4">
          {ar ? 'سيتم حذف الرحلة وجميع محطاتها.' : 'The trip and all of its stops will be removed.'}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="btn btn-tonal" onClick={() => setConfirmDeleteTrip(false)}>
            {ar ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="button"
            className="btn !bg-danger !text-white"
            onClick={() => {
              if (selectedTrip) deleteItinerary(selectedTrip.id);
              setConfirmDeleteTrip(false);
              setIsEditing(false);
            }}
          >
            {ar ? 'حذف' : 'Delete'}
          </button>
        </div>
      </Sheet>
    </div>
  );
}
