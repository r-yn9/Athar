import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  Heart,
  MapPin,
  ShoppingBag,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { IMG_BUSINESS_HERO } from './seed';
import { useDhafra } from './DhafraContext';
import { LocalApplication, Opportunity } from './dhafra';
import { DhafraMap } from './DhafraMap';

interface BusinessHomeProps {
  onGoToApply: () => void;
  onGoToInsights?: () => void;
  quotaExceeded: boolean;
}

function format12HrRange(start: string, end: string) {
  const fmt = (time: string) => {
    const [hStr, mStr] = time.split(':');
    const h = Number(hStr);
    if (Number.isNaN(h)) return time;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${mStr || '00'} ${suffix}`;
  };
  return `${fmt(start)} – ${fmt(end)}`;
}

export function BusinessHome({
  onGoToApply,
  onGoToInsights,
  quotaExceeded,
}: BusinessHomeProps) {
  const { state, setSimulatedLocation } = useDhafra();
  const [selectedEmployee, setSelectedEmployee] = useState<{
    app: LocalApplication;
    opp: Opportunity;
    bizName: string;
  } | null>(null);

  const ownedIds = state.ownerAccount.ownedBusinessIds;
  const ownerBusinesses = useMemo(
    () => state.businesses.filter((b) => ownedIds.includes(b.id)),
    [state.businesses, ownedIds]
  );

  const activeBiz =
    ownerBusinesses.find((b) => b.id === state.ownerAccount.activeBusinessId) ??
    ownerBusinesses[0];

  const totalViews = ownedIds.reduce(
    (sum, id) => sum + (state.analytics.profileViews[id] ?? 0),
    0
  );
  const totalCheckIns = ownedIds.reduce(
    (sum, id) => sum + (state.analytics.visitorCheckIns[id] ?? 0),
    0
  );
  const totalOrders = state.orders.filter((o) => ownedIds.includes(o.businessId)).length;
  const totalBookings = state.bookings.filter((b) => ownedIds.includes(b.businessId)).length;

  const formattedViews =
    totalViews >= 1000 ? `${(totalViews / 1000).toFixed(1)}K` : String(totalViews);

  const acceptedApps = useMemo(
    () =>
      state.applications.filter(
        (a) => ownedIds.includes(a.businessId) && a.status === 'Accepted'
      ),
    [state.applications, ownedIds]
  );

  return (
    <div className="space-y-3">
      {/* Compact Active Business Executive Banner */}
      <div className="glass overflow-hidden">
        <div className="relative h-28 bg-sand-100">
          <img
            src={activeBiz?.bannerUrl || IMG_BUSINESS_HERO}
            alt={activeBiz?.name ?? 'Al Dhafra Business'}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/80 flex items-center gap-1">
                <Building2 className="w-3 h-3 shrink-0" />
                Active Business · {ownerBusinesses.length} managed
              </p>
              <h2 className="text-sm font-extrabold leading-tight truncate mt-0.5">
                {activeBiz ? activeBiz.name : 'No business registered yet'}
              </h2>
              {activeBiz ? (
                <p className="text-[11px] text-white/80 flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {activeBiz.area} · {activeBiz.category}
                </p>
              ) : (
                <p className="text-[11px] text-white/80 mt-0.5 truncate">
                  Tap Manage Services to register your first business
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onGoToApply}
              className="shrink-0 px-3 h-8 rounded-full bg-white/95 text-[#183B32] text-[11px] font-bold inline-flex items-center gap-1 shadow-sm cursor-pointer"
            >
              <span>Manage Services</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Business Map */}
      <div className="min-w-0">
        <DhafraMap
          mode="business-locations"
          businesses={state.businesses}
          ownerBusinesses={ownerBusinesses}
          userLocation={state.simulatedUserLocation}
          onUpdateUserLocation={setSimulatedLocation}
          language={state.language}
          quotaExceeded={quotaExceeded}
        />
      </div>

      {/* Dashboard Statistics */}
      <div className="min-w-0 glass p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
            Your Statistics
          </h2>
          <button
            type="button"
            onClick={onGoToInsights ?? onGoToApply}
            className="text-xs font-bold text-brand inline-flex items-center gap-1 hover:underline cursor-pointer shrink-0"
          >
            <span>Insights</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 items-stretch">
          <button
            type="button"
            onClick={onGoToInsights ?? onGoToApply}
            className="cream-subcard p-2.5 flex flex-col items-center justify-between gap-1.5 text-center hover:bg-tint transition-colors cursor-pointer min-w-0"
          >
            <span className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
              <Eye className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-base font-extrabold font-mono-num text-ink leading-tight">
                {formattedViews}
              </p>
              <p className="text-[11px] text-muted font-medium">Views</p>
            </div>
            <p className="text-[10px] font-mono-num text-brand font-bold truncate w-full">
              {totalCheckIns} check-ins
            </p>
          </button>

          <button
            type="button"
            onClick={onGoToInsights ?? onGoToApply}
            className="cream-subcard p-2.5 flex flex-col items-center justify-between gap-1.5 text-center hover:bg-tint transition-colors cursor-pointer min-w-0"
          >
            <span className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-base font-extrabold font-mono-num text-ink leading-tight">
                {totalOrders}
              </p>
              <p className="text-[11px] text-muted font-medium">Orders</p>
            </div>
            <p className="text-[10px] font-mono-num text-brand font-bold inline-flex items-center justify-center gap-1">
              <Heart className="w-2.5 h-2.5 fill-danger text-danger" />
              {totalOrders > 0 ? 'Active' : 'Ready'}
            </p>
          </button>

          <button
            type="button"
            onClick={onGoToInsights ?? onGoToApply}
            className="cream-subcard p-2.5 flex flex-col items-center justify-between gap-1.5 text-center hover:bg-tint transition-colors cursor-pointer min-w-0"
          >
            <span className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
              <Ticket className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-base font-extrabold font-mono-num text-ink leading-tight">
                {totalBookings}
              </p>
              <p className="text-[11px] text-muted font-medium">Bookings</p>
            </div>
            <p className="text-[10px] font-mono-num text-brand font-bold truncate w-full">
              {acceptedApps.length} staff
            </p>
          </button>
        </div>
      </div>

      {/* Upcoming Staff Schedule — matching unified frosted glass schedule layout */}
      <section className="edge-fitted-box schedule-panel min-w-0 p-3.5 flex flex-col gap-3" aria-label="Upcoming Staff Schedule">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
            Upcoming Staff
          </h2>
          <button
            type="button"
            onClick={onGoToApply}
            className="text-xs font-bold text-[#F4D08A] inline-flex items-center gap-1 hover:underline cursor-pointer shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="schedule-tabs" role="tablist" aria-label="Staff schedule view">
          <button type="button" role="tab" aria-selected="true" className="schedule-tab">
            Upcoming Shifts
          </button>
          <button type="button" role="tab" aria-selected="false" onClick={onGoToApply} className="schedule-tab">
            Manage Roles
          </button>
        </div>

        {acceptedApps.length === 0 ? (
          <div className="py-6 px-3 text-center space-y-2.5">
            <Users className="w-5 h-5 text-[#F4D08A] mx-auto" />
            <p className="text-sm font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">No scheduled staff yet</p>
            <p className="text-xs text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
              Open Apply → Local Opportunities to accept local resident applicants.
            </p>
            <button
              type="button"
              onClick={onGoToApply}
              className="btn btn-primary"
            >
              Review Applicants
            </button>
          </div>
        ) : (
          <div className="flex flex-col">
            {acceptedApps.map((app, idx) => {
              const opp = state.opportunities.find((o) => o.id === app.opportunityId);
              const biz = state.businesses.find((b) => b.id === app.businessId);
              if (!opp) return null;
              const shiftTime = format12HrRange(opp.shiftStart, opp.shiftEnd);
              const roleName = opp.roleTitle;

              return (
                <React.Fragment key={app.id}>
                  {idx > 0 && <div className="schedule-divider my-0.5" aria-hidden="true" />}
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedEmployee({
                        app,
                        opp,
                        bizName: biz?.name ?? opp.location,
                      })
                    }
                    className="press w-full text-start py-2.5 px-1.5 rounded-xl flex items-center gap-3.5 cursor-pointer hover:bg-white/12 transition-colors min-w-0"
                  >
                    <div className="w-[5.25rem] h-[4.75rem] rounded-xl bg-white/15 border border-white/28 text-[#F4D08A] font-bold text-base flex items-center justify-center shrink-0">
                      {(app.applicantName || 'ST').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p dir="ltr" className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[#F4D08A] tabular-nums leading-tight truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
                        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#E8B85D] shrink-0 shadow-[0_0_6px_rgba(232,184,93,0.45)]" />
                        {shiftTime}
                      </p>
                      <p className="text-[1.02rem] font-bold text-white tracking-tight leading-snug truncate mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
                        {app.applicantName}
                      </p>
                      <p className="text-[0.8rem] font-medium text-white/85 truncate mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
                        {roleName} · {biz?.name ?? opp.location}
                      </p>
                    </div>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        )}
      </section>

      {/* Employee Detail Modal */}
      {selectedEmployee && (
        <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
          <div className="sheet-panel max-w-[27.5rem] w-full p-4 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-11 h-11 rounded-xl bg-brand/15 border border-brand/30 text-brand font-bold text-sm flex items-center justify-center shrink-0">
                  {(selectedEmployee.app.applicantName || 'ST').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[length:var(--fs-body)] font-bold truncate">
                    {selectedEmployee.app.applicantName}
                  </h3>
                  <p className="text-xs text-muted truncate">
                    {selectedEmployee.opp.roleTitle} · {selectedEmployee.bizName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEmployee(null)}
                className="w-9 h-9 rounded-full cream-subcard flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4 text-ink" />
              </button>
            </div>
            <div className="p-3 cream-subcard text-xs space-y-1.5 text-ink">
              <p>
                <strong>Age Band:</strong> {selectedEmployee.app.applicantAgeBand} ·{' '}
                {selectedEmployee.app.applicantArea}
              </p>
              <p>
                <strong>Contact:</strong> {selectedEmployee.app.applicantPhone} ·{' '}
                {selectedEmployee.app.applicantEmail}
              </p>
              <p>
                <strong>Schedule:</strong> {selectedEmployee.opp.workingDays.join(', ')} (
                {selectedEmployee.opp.shiftStart}–{selectedEmployee.opp.shiftEnd})
              </p>
              <p>
                <strong>Payment:</strong>{' '}
                {selectedEmployee.opp.isPaid
                  ? `AED ${selectedEmployee.opp.paymentAmountAed} (${selectedEmployee.opp.paymentBasis})`
                  : 'Unpaid training'}
              </p>
              <p>
                <strong>Skills:</strong> {selectedEmployee.app.skillsSummary}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-ink">Responsibilities</p>
              <ul className="mt-1 list-disc list-inside text-xs text-muted space-y-1">
                {selectedEmployee.opp.responsibilities.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
            <p className="text-[11px] text-muted">
              Demonstration engagement record only — not an official employment contract.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
