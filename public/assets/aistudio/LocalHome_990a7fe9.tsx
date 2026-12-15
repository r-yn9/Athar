import React, { useMemo, useState } from 'react';
import { ArrowRight, Briefcase, Clock, DollarSign, X } from 'lucide-react';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { Opportunity } from './dhafra';
import { DhafraMap } from './DhafraMap';
import { Sheet } from './ui';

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

  return (
    <>
      {acceptedOpportunities.length > 0 && (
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
      )}

      <div className="min-w-0 cream-card p-4 sm:p-6 flex flex-col justify-between gap-4">
        <div>
          <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">
            Confirmed Work Schedule
          </h2>
          <div className="w-10 h-0.5 bg-gold rounded-full mt-1" />
          <p className="text-xs text-muted mt-2">
            Accepted shifts and regional commute routes appear here.
          </p>
        </div>

        {acceptedOpportunities.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-4 text-center gap-4">
            <div className="w-14 h-14 cream-subcard text-brand flex items-center justify-center">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">{copy.noAcceptedJobs}</h3>
              <p className="text-xs text-muted mt-1 max-w-sm mx-auto leading-relaxed">
                {copy.noAcceptedJobsDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreOpportunities}
              className="btn btn-primary"
            >
              <span>{copy.exploreOpportunities}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <div className="w-full pt-2 grid grid-cols-2 gap-3">
              <div className="cream-subcard p-3">
                <p className="font-mono-num text-base font-bold text-brand">
                  {state.opportunities.filter((o) => o.status === 'Active').length}
                </p>
                <p className="text-xs font-medium text-muted">Open Opportunities</p>
              </div>
              <div className="cream-subcard p-3">
                <p className="font-mono-num text-base font-bold text-gold">
                  {state.opportunities.filter((o) => o.status === 'Active' && o.youthFriendly).length}
                </p>
                <p className="text-xs font-medium text-muted">Youth Eligible (16+)</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {acceptedOpportunities.map((opp) => {
              const biz = state.businesses.find((b) => b.id === opp.businessId);
              const active = (selectedOppId ?? acceptedOpportunities[0]?.id) === opp.id;
              return (
                <div
                  key={opp.id}
                  onClick={() => setSelectedOppId(opp.id)}
                  className={`p-4 cursor-pointer transition-colors cream-subcard ${
                    active ? 'ring-2 ring-brand' : 'hover:bg-tint'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-brand truncate">
                        {biz?.name ?? opp.location} · Confirmed Shift
                      </p>
                      <h3 className="text-[length:var(--fs-body)] font-bold mt-0.5 truncate">
                        {opp.roleTitle}
                      </h3>
                    </div>
                    <span className="text-xs font-bold font-mono-num text-brand shrink-0">
                      {opp.isPaid ? `AED ${opp.paymentAmountAed}` : 'Training'}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-brand shrink-0" />
                      {opp.workingDays.join(', ')} ({opp.shiftStart}–{opp.shiftEnd})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-brand shrink-0" />
                      {opp.paymentBasis}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetailOpp(opp);
                    }}
                    className="mt-3 text-xs font-bold text-brand hover:underline cursor-pointer"
                  >
                    View Role Details →
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Sheet open={!!detailOpp} onClose={() => setDetailOpp(null)} title={detailOpp?.roleTitle}>
        {detailOpp && (
          <div className="flex flex-col gap-4">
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
    </>
  );
}
