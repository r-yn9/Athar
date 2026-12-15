import React, { useMemo, useState } from 'react';
import { ArrowRight, Briefcase, ShieldCheck } from 'lucide-react';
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

  const ar = state.language === 'ar';

  return (
    <div className="flex flex-col gap-3">
      <div className="map-schedule-stack">
        <div className="w-full min-w-0">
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

        {/* Unified Frosted Schedule connected directly below Satellite Map (matching VisitorHome) */}
        <section className="schedule-panel relative min-w-0 p-3.5 flex flex-col gap-3" aria-label="Confirmed Work Schedule">
          {acceptedOpportunities.length === 0 ? (
            <div className="flex flex-col items-center text-center gap-3 py-2">
              <div className="w-12 h-12 rounded-2xl bg-tint-strong border border-line text-brand grid place-items-center">
                <Briefcase className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight text-ink">
                  {copy.noAcceptedJobs}
                </h2>
                <p className="text-[length:var(--fs-label)] text-muted max-w-[20rem] mx-auto">
                  {copy.noAcceptedJobsDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onExploreOpportunities}
                className="btn btn-primary btn-block"
              >
                <span>{copy.exploreOpportunities}</span>
                <ArrowRight className={ar ? 'rotate-180' : ''} />
              </button>
              <div className="w-full grid grid-cols-2 gap-2">
                <div className="schedule-item py-2.5 px-3 flex items-center justify-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-tint-strong border border-line text-brand grid place-items-center shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div className="text-start min-w-0">
                    <p className="text-[length:var(--fs-title)] font-extrabold text-brand tabular-nums leading-tight">
                      {activeCount}
                    </p>
                    <p className="text-[length:var(--fs-caption)] font-semibold text-muted truncate">
                      {ar ? 'وظائف مفتوحة' : 'Open Roles'}
                    </p>
                  </div>
                </div>
                <div className="schedule-item py-2.5 px-3 flex items-center justify-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-tint-strong border border-line text-brand grid place-items-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="text-start min-w-0">
                    <p className="text-[length:var(--fs-title)] font-extrabold text-brand tabular-nums leading-tight">
                      {youthCount}
                    </p>
                    <p className="text-[length:var(--fs-caption)] font-semibold text-muted truncate">
                      {ar ? 'مناسب للشباب (+16)' : 'Youth Eligible (16+)'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-ink">
                    {ar ? 'جدول العمل المؤكد' : 'Confirmed Work Schedule'}
                  </h2>
                  <p className="text-[length:var(--fs-caption)] text-muted font-medium mt-0.5">
                    {ar ? 'النوبات المقبولة ومسارات التنقل' : 'Accepted shifts and regional commute routes'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand shrink-0 tabular-nums">
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  {acceptedOpportunities.length} {ar ? 'نشط' : 'active'}
                </span>
              </div>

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
                        className={`press w-full text-start py-2 px-1.5 rounded-xl flex items-center gap-3.5 cursor-pointer transition-colors ${
                          active ? 'bg-tint-strong border border-line' : 'hover:bg-tint'
                        }`}
                      >
                        <span className="w-[5.25rem] h-[4.75rem] rounded-xl overflow-hidden bg-tint-strong border border-line shrink-0">
                          <img
                            src={biz?.bannerUrl ?? IMG_LOCAL_HOSPITALITY}
                            alt={opp.roleTitle}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span dir="ltr" className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-brand tabular-nums leading-tight truncate">
                            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                            {formatShift12h(opp.shiftStart, opp.shiftEnd)} · {opp.workingDays.join(', ')}
                          </span>
                          <span className="block text-[1.02rem] font-bold text-ink tracking-tight leading-snug truncate mt-0.5">
                            {opp.roleTitle}
                          </span>
                          <span className="block text-[0.8rem] font-medium text-muted truncate mt-0.5">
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
