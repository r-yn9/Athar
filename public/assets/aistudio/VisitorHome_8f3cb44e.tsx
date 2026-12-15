import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarPlus,
  Check,
  MapPinned,
  Pencil,
  Plus,
  Route,
  Star,
  Trash2,
} from 'lucide-react';
import { t } from './translations';
import { detectScheduleConflicts } from './scheduler';
import { useDhafra } from './DhafraContext';
import { Business, ItineraryStop } from './dhafra';
import { DhafraMap } from './DhafraMap';
import { Chevron, IconButton, SectionHeader, Segmented, Sheet } from './ui';

interface VisitorHomeProps {
  onGoToPlans: () => void;
  onOpenBusiness: (biz: Business, mode: 'half' | 'full') => void;
  quotaExceeded: boolean;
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
  quotaExceeded,
}: VisitorHomeProps) {
  const {
    state,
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

  const featuredHighlights = useMemo(() => {
    return state.businesses
      .filter((b) => b.approvalStatus === 'Active')
      .slice(0, 3);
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
    return selectedTrip.stops.filter((s) => s.day === activeDay);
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

  const ar = state.language === 'ar';
  const placesCount = state.businesses.filter((b) => b.approvalStatus === 'Active').length;
  const totalStops = selectedTrip?.stops.length ?? 0;

  return (
    <>
      {/* Map: what am I looking at? */}
      <Segmented
        label="Map view"
        value={mapMode}
        onChange={setMapMode}
        options={[
          { value: 'visitor-trips', label: copy.myTrips },
          { value: 'visitor-businesses', label: copy.allBusinesses },
        ]}
      />

      <DhafraMap
        mode={mapMode}
        businesses={state.businesses}
        selectedTrip={selectedTrip}
        allTrips={state.itineraries}
        onSelectTrip={selectItinerary}
        onSelectBusiness={(biz) => onOpenBusiness(biz, 'full')}
        userLocation={state.simulatedUserLocation}
        onUpdateUserLocation={setSimulatedLocation}
        language={state.language}
        quotaExceeded={quotaExceeded}
        onDirectionsClick={recordDirectionsClick}
        showTransportBar={!isEditing}
      />

      {/* Itinerary */}
      <section className="glass relative p-4 flex flex-col gap-4" aria-label="Itinerary">
        {!selectedTrip ? (
          <div className="flex flex-col items-center text-center gap-4 py-2">
            <div className="w-14 h-14 rounded-2xl bg-gold-tint text-gold-ink grid place-items-center">
              <Route className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">{copy.noTripTitle}</h2>
              <p className="text-[length:var(--fs-body)] text-muted max-w-[22rem] mx-auto">{copy.noTripDesc}</p>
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
                <div key={String(label)} className="cream-subcard py-3 text-center">
                  <p className="text-[length:var(--fs-title)] font-extrabold text-brand tabular-nums">{n}</p>
                  <p className="text-[length:var(--fs-caption)] font-semibold text-muted">{label}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Header: trip name + corner actions (edit lives in the corner, as an icon) */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight truncate">{selectedTrip.title}</h2>
                <p className="text-[length:var(--fs-label)] text-muted font-medium">
                  {ar
                    ? `${selectedTrip.days} أيام · ${totalStops} محطات`
                    : `${selectedTrip.days} ${selectedTrip.days === 1 ? 'day' : 'days'} · ${totalStops} ${totalStops === 1 ? 'stop' : 'stops'}`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isEditing && (
                  <IconButton variant="danger" icon={<Trash2 />} label={ar ? 'حذف الرحلة' : 'Delete trip'} onClick={() => setConfirmDeleteTrip(true)} />
                )}
                {!isEditing && <IconButton icon={<CalendarPlus />} label={copy.planATrip} onClick={onGoToPlans} />}
                <IconButton
                  icon={isEditing ? <Check /> : <Pencil />}
                  label={isEditing ? copy.doneEditing : copy.editSchedule}
                  onClick={() => setIsEditing((v) => !v)}
                  pressed={isEditing}
                  className={isEditing ? '!bg-primary !text-on-primary !border-transparent' : ''}
                />
              </div>
            </div>

            {/* Day selector */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4" role="tablist" aria-label="Day">
              {dayTabs.map((d) => (
                <button
                  key={d}
                  type="button"
                  role="tab"
                  aria-selected={activeDay === d}
                  aria-pressed={activeDay === d}
                  onClick={() => setSelectedDay(d)}
                  className="chip"
                >
                  {ar ? `اليوم ${d}` : `Day ${d}`}
                </button>
              ))}
            </div>

            {/* Timeline */}
            {dayStops.length === 0 ? (
              <div className="cream-subcard py-8 px-4 text-center flex flex-col items-center gap-2">
                <MapPinned className="w-6 h-6 text-muted" />
                <p className="text-[length:var(--fs-body)] text-muted font-medium">
                  {ar ? `لا توجد محطات في اليوم ${activeDay}` : `Nothing planned for Day ${activeDay}`}
                </p>
              </div>
            ) : (
              <ol className="flex flex-col">
                {dayStops.map((stop, idx) => {
                  const biz = state.businesses.find((b) => b.id === stop.businessId);
                  const stopWarnings = conflicts[stop.id];
                  const isLast = idx === dayStops.length - 1;
                  const hrsLabel =
                    stop.durationMinutes >= 60
                      ? `${Number((stop.durationMinutes / 60).toFixed(1))}h`
                      : `${stop.durationMinutes}m`;

                  return (
                    <li key={stop.id} className="grid grid-cols-[3.5rem_1.25rem_minmax(0,1fr)] gap-x-2">
                      {/* time */}
                      <p dir="ltr" className="pt-[1.9rem] text-[length:var(--fs-label)] font-bold tabular-nums text-muted text-end leading-none">
                        {format12Hour(stop.startTime).replace(' ', '\u00A0')}
                      </p>
                      {/* rail */}
                      <div className="relative flex justify-center" aria-hidden="true">
                        <span className={`mt-[1.95rem] w-2.5 h-2.5 rounded-full ring-4 ring-[var(--c-surface-solid)] z-10 ${stopWarnings ? 'bg-gold' : 'bg-brand'}`} />
                        {!isLast && <span className="absolute top-[3.25rem] -bottom-2 w-0.5 rounded-full bg-line" />}
                      </div>
                      {/* card */}
                      <div className={`pb-3 min-w-0`}>
                        <div className={`rounded-[var(--radius-inner)] border ${stopWarnings ? 'bg-warn-tint border-gold/40' : 'bg-tint border-line'}`}>
                          <button
                            type="button"
                            onClick={() => biz && onOpenBusiness(biz, 'full')}
                            className="press w-full flex items-center gap-3 p-2.5 text-start cursor-pointer rounded-[var(--radius-inner)]"
                          >
                            <span className="w-14 h-14 rounded-xl overflow-hidden bg-tint-strong shrink-0 grid place-items-center">
                              {biz?.bannerUrl ? (
                                <img src={biz.bannerUrl} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                              ) : (
                                <span className="font-extrabold text-brand">{idx + 1}</span>
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[length:var(--fs-body)] font-bold leading-snug line-clamp-2">{biz?.name ?? stop.businessId}</span>
                              <span className="block text-[length:var(--fs-label)] text-muted truncate">
                                {stop.activityName} · {hrsLabel}
                              </span>
                            </span>
                            {!isEditing && <Chevron />}
                          </button>

                          {stopWarnings && (
                            <div className="px-3 pb-2.5 flex flex-col gap-1">
                              {stopWarnings.map((w, wi) => (
                                <p key={wi} className="text-[length:var(--fs-caption)] font-semibold text-gold-ink flex items-start gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-px" />
                                  <span>{w}</span>
                                </p>
                              ))}
                            </div>
                          )}

                          {isEditing && (
                            <div className="px-2.5 pb-2.5 pt-2 border-t border-line flex flex-col gap-2.5">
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
                      </div>
                    </li>
                  );
                })}
              </ol>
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

      {/* Featured: swipeable image cards */}
      <section className="flex flex-col gap-3">
        <SectionHeader
          title={ar ? 'أبرز وجهات الظفرة' : 'Featured in Al Dhafra'}
          subtitle={ar ? 'واحات وقلاع وحرف محلية' : 'Oases, forts & local crafts'}
          action={copy.planATrip}
          onAction={onGoToPlans}
        />
        <div className="snap-row no-scrollbar">
          {featuredHighlights.map((biz) => (
            <button
              key={biz.id}
              type="button"
              onClick={() => onOpenBusiness(biz, 'full')}
              className="press relative w-[15.5rem] aspect-[4/3] rounded-[var(--radius-card)] overflow-hidden text-start cursor-pointer shadow-[var(--glass-shadow)] border border-white/50"
            >
              <img src={biz.bannerUrl} alt="" referrerPolicy="no-referrer" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <span className="absolute top-3 start-3 inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-black/35 backdrop-blur-md text-white text-[length:var(--fs-caption)] font-bold tabular-nums">
                <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                {biz.rating.toFixed(1)}
              </span>
              <span className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                <span className="block text-[length:var(--fs-title)] font-extrabold leading-tight truncate">{biz.name}</span>
                <span className="block text-[length:var(--fs-label)] text-white/80 font-medium truncate">{biz.area} · {biz.category}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Confirm delete: a sheet, not an inline text swap */}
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
    </>
  );
}
