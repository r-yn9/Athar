import React, { useMemo, useState } from 'react';
import { ArrowRight, Briefcase, ShieldCheck, Sparkles } from 'lucide-react';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { Opportunity } from './dhafra';
import { DhafraMap } from './DhafraMap';
import { Sheet } from './ui';
import { IMG_LOCAL_HOSPITALITY } from './seed';

interface LocalHomeProps {
  onExploreOpportunities: () => void;
  quotaExceeded: boolean;
}

export function LocalHome({ onExploreOpportunities, quotaExceeded }: LocalHomeProps) {
  const { state, setSimulatedLocation } = useDhafra();
  const copy = t(state.language);

  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);
  const [detailOpp, setDetailOpp] = useState<Opportunity | null>(null);

  const acceptedApplications = useMemo(
    () =>
      state.applications.filter(
        (a) => a.applicantId === state.localProfile.id && a.status === 'Accepted'
      ),
    [state.applications, state.localProfile.id]
  );

  const acceptedOpportunities = useMemo(() => {
    return acceptedApplications
      .map((app) => state.opportunities.find((o) => o.id === app.opportunityId))
      .filter((o): o is Opportunity => Boolean(o));
  }, [acceptedApplications, state.opportunities]);

  const activeCount = state.opportunities.filter((o) => o.status === 'Active').length;
  const youthCount = state.opportunities.filter(
    (o) => o.status === 'Active' && o.youthFriendly
  ).length;

  const [shiftDayFilter, setShiftDayFilter] = useState<string>('All');

  const uniqueShiftDays = useMemo(() => {
    const days = new Set<string>();
    acceptedOpportunities.forEach((o) => o.workingDays.forEach((d) => days.add(d)));
    return ['All', ...Array.from(days).slice(0, 4)];
  }, [acceptedOpportunities]);

  const visibleShiftOpps = useMemo(() => {
    if (shiftDayFilter === 'All') return acceptedOpportunities;
    return acceptedOpportunities.filter((o) => o.workingDays.includes(shiftDayFilter));
  }, [acceptedOpportunities, shiftDayFilter]);

  const formatShift12h = (start: string, end: string) => {
    const fmt = (t24: string) => {
      const [hStr, mStr] = t24.split(':');
      const h = Number(hStr);
      if (Number.isNaN(h)) return t24;
      return `${h % 12 === 0 ? 12 : h % 12}:${mStr || '00'} ${h >= 12 ? 'PM' : 'AM'}`;
    };
    return `${fmt(start)} – ${fmt(end)}`;
  };

  return (
    <div className="space-y-3">
      {acceptedOpportunities.length > 0 ? (
        <div className="map-schedule-stack">
          <div className="min-w-0">
            <DhafraMap
              mode="local-work"
              businesses={state.businesses}
              acceptedOpportunities={acceptedOpportunities}
              selectedOpportunityId={selectedOppId}
              onSelectOpportunity={setSelectedOppId}
              userLocation={state.simulatedUserLocation}
              onUpdateUserLocation={setSimulatedLocation}
              language={state.language}
              quotaExceeded={quotaExceeded}
            />
          </div>

          <section className="schedule-panel min-w-0 p-3.5 flex flex-col gap-3" aria-label="Confirmed Work Schedule">
        <div className="flex items-start justify-between gap-2 px-0.5">
          <div>
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
              Confirmed Work Schedule
            </h2>
            <p className="text-xs text-white/85 mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
              Accepted shifts and regional commute routes
            </p>
          </div>
          {acceptedOpportunities.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F4D08A] shrink-0 tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              {acceptedOpportunities.length} active
            </span>
          )}
        </div>

        {acceptedOpportunities.length === 0 ? (
          <div className="flex flex-col gap-3">
            {/* Compact Photo Promo Card */}
            <div className="relative h-32 rounded-2xl overflow-hidden bg-white/10 border border-white/25">
              <img
                src={IMG_LOCAL_HOSPITALITY}
                alt="Community & Hospitality Roles"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/80 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    Community & Hospitality Roles
                  </p>
                  <p className="text-sm font-extrabold leading-tight truncate mt-0.5">
                    {copy.noAcceptedJobs}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs text-white/85 leading-relaxed px-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
              {copy.noAcceptedJobsDesc}
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="schedule-item p-3 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/14 border border-white/28 text-[#F4D08A] flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono-num text-base font-extrabold text-white leading-tight">
                    {activeCount}
                  </p>
                  <p className="text-[11px] font-semibold text-white/80 truncate">Open Roles</p>
                </div>
              </div>
              <div className="schedule-item p-3 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/14 border border-white/28 text-[#F4D08A] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono-num text-base font-extrabold text-white leading-tight">
                    {youthCount}
                  </p>
                  <p className="text-[11px] font-semibold text-white/80 truncate">Youth Eligible (16+)</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onExploreOpportunities}
              className="btn btn-primary btn-block"
            >
              <span>{copy.exploreOpportunities}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        ) : (
          <>
            {uniqueShiftDays.length > 1 && (
              <div className="schedule-tabs overflow-x-auto no-scrollbar" role="tablist" aria-label="Shift day">
                {uniqueShiftDays.map((day) => (
                  <button
                    key={day}
                    type="button"
                    role="tab"
                    aria-selected={shiftDayFilter === day}
                    onClick={() => setShiftDayFilter(day)}
                    className="schedule-tab"
                  >
                    {day}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-col">
              {visibleShiftOpps.map((opp, idx) => {
                const biz = state.businesses.find((b) => b.id === opp.businessId);
                const active = (selectedOppId ?? acceptedOpportunities[0]?.id) === opp.id;
                return (
                  <React.Fragment key={opp.id}>
                    {idx > 0 && <div className="schedule-divider my-0.5" aria-hidden="true" />}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOppId(opp.id);
                        setDetailOpp(opp);
                      }}
                      className={`press w-full text-start py-2.5 px-1.5 rounded-xl flex items-center gap-3.5 cursor-pointer transition-colors ${
                        active ? 'bg-white/18 border border-white/28' : 'hover:bg-white/12'
                      }`}
                    >
                      <span className="w-[5.25rem] h-[4.75rem] rounded-xl overflow-hidden bg-white/15 border border-white/28 shrink-0">
                        <img
                          src={biz?.bannerUrl ?? IMG_LOCAL_HOSPITALITY}
                          alt={opp.roleTitle}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span dir="ltr" className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[#F4D08A] tabular-nums leading-tight truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
                          <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#E8B85D] shrink-0 shadow-[0_0_6px_rgba(232,184,93,0.45)]" />
                          {formatShift12h(opp.shiftStart, opp.shiftEnd)} · {opp.workingDays.join(', ')}
                        </span>
                        <span className="block text-[1.02rem] font-bold text-white tracking-tight leading-snug truncate mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
                          {opp.roleTitle}
                        </span>
                        <span className="block text-[0.8rem] font-medium text-white/85 truncate mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
                          {biz?.name ?? opp.location} · {opp.isPaid ? `AED ${opp.paymentAmountAed} (${opp.paymentBasis})` : 'Training'}
                        </span>
                      </span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </>
        )}
      </section>
        </div>
      ) : (
        <section className="edge-fitted-box schedule-panel min-w-0 p-3.5 flex flex-col gap-3" aria-label="Confirmed Work Schedule">
          <div className="flex items-start justify-between gap-2 px-0.5">
            <div>
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
                Confirmed Work Schedule
              </h2>
              <p className="text-xs text-white/85 mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
                Accepted shifts and regional commute routes
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div className="relative h-32 rounded-2xl overflow-hidden bg-white/10 border border-white/25">
              <img
                src={IMG_LOCAL_HOSPITALITY}
                alt="Community & Hospitality Roles"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/80 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    Community & Hospitality Roles
                  </p>
                  <p className="text-sm font-extrabold leading-tight truncate mt-0.5">
                    {copy.noAcceptedJobs}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs text-white/85 leading-relaxed px-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
              {copy.noAcceptedJobsDesc}
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="schedule-item p-3 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/14 border border-white/28 text-[#F4D08A] flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono-num text-base font-extrabold text-white leading-tight">
                    {activeCount}
                  </p>
                  <p className="text-[11px] font-semibold text-white/80 truncate">Open Roles</p>
                </div>
              </div>
              <div className="schedule-item p-3 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/14 border border-white/28 text-[#F4D08A] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono-num text-base font-extrabold text-white leading-tight">
                    {youthCount}
                  </p>
                  <p className="text-[11px] font-semibold text-white/80 truncate">Youth Eligible (16+)</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onExploreOpportunities}
              className="btn btn-primary btn-block"
            >
              <span>{copy.exploreOpportunities}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </section>
      )}

      <Sheet open={!!detailOpp} onClose={() => setDetailOpp(null)} title={detailOpp?.roleTitle}>
        {detailOpp && (
          <div className="flex flex-col gap-3.5">
            <p className="text-[length:var(--fs-label)] text-muted -mt-1">
              {detailOpp.location} · {detailOpp.workingDays.join(', ')} · {detailOpp.shiftStart}–{detailOpp.shiftEnd}
            </p>
            <p className="text-[length:var(--fs-body)] leading-relaxed">{detailOpp.description}</p>
            <div className="p-3.5 cream-subcard">
              <p className="text-[length:var(--fs-label)] font-bold">Responsibilities</p>
              <ul className="mt-1.5 list-disc list-inside text-[length:var(--fs-label)] text-muted space-y-1">
                {detailOpp.responsibilities.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
            <p className="text-[length:var(--fs-caption)] text-muted">
              Demonstration engagement only — does not represent a formal employment contract.
            </p>
          </div>
        )}
      </Sheet>
    </div>
  );
}
