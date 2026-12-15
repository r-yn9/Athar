import React, { useMemo, useState } from 'react';
import { ArrowRight, Eye, Heart, ShoppingBag, Ticket, Users, X } from 'lucide-react';
import { IMG_STAFF_PORTRAIT } from './seed';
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
      {/* Business Map */}
      <div className="lg:col-span-7 min-w-0">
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

      {/* Dashboard Statistics & Staff Column */}
      <div className="lg:col-span-5 min-w-0 cream-card p-4 sm:p-6 space-y-6">
        {/* Symmetric 3-Column Statistics Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">Your Statistics</h2>
            <button
              type="button"
              onClick={onGoToInsights ?? onGoToApply}
              className="text-xs font-semibold text-brand inline-flex items-center gap-1 hover:underline cursor-pointer shrink-0"
            >
              <span>Insights</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 items-stretch">
            <button
              type="button"
              onClick={onGoToInsights ?? onGoToApply}
              className="cream-subcard p-3 flex flex-col items-center justify-between gap-1.5 text-center hover:bg-tint transition-colors cursor-pointer min-w-0"
            >
              <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                <Eye className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-lg sm:text-xl font-bold font-mono-num text-ink leading-tight">
                  {formattedViews}
                </p>
                <p className="text-xs text-muted font-medium">Views</p>
              </div>
              <p className="text-xs font-mono-num text-brand font-semibold truncate w-full">
                {totalCheckIns} check-ins
              </p>
            </button>

            <button
              type="button"
              onClick={onGoToInsights ?? onGoToApply}
              className="cream-subcard p-3 flex flex-col items-center justify-between gap-1.5 text-center hover:bg-tint transition-colors cursor-pointer min-w-0"
            >
              <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-lg sm:text-xl font-bold font-mono-num text-ink leading-tight">
                  {totalOrders}
                </p>
                <p className="text-xs text-muted font-medium">Orders</p>
              </div>
              <p className="text-xs font-mono-num text-brand font-semibold inline-flex items-center justify-center gap-1">
                <Heart className="w-3 h-3 fill-danger text-danger" />
                Active
              </p>
            </button>

            <button
              type="button"
              onClick={onGoToInsights ?? onGoToApply}
              className="cream-subcard p-3 flex flex-col items-center justify-between gap-1.5 text-center hover:bg-tint transition-colors cursor-pointer min-w-0"
            >
              <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                <Ticket className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-lg sm:text-xl font-bold font-mono-num text-ink leading-tight">
                  {totalBookings}
                </p>
                <p className="text-xs text-muted font-medium">Bookings</p>
              </div>
              <p className="text-xs font-mono-num text-brand font-semibold truncate w-full">
                {acceptedApps.length} staff
              </p>
            </button>
          </div>
        </section>

        {/* Upcoming Staff Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">Upcoming Staff</h2>
            <button
              type="button"
              onClick={onGoToApply}
              className="text-xs sm:text-sm font-semibold text-brand inline-flex items-center gap-1 hover:underline cursor-pointer shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {acceptedApps.length === 0 ? (
            <div className="cream-subcard p-5 text-center space-y-3">
              <Users className="w-6 h-6 text-brand mx-auto" />
              <p className="text-sm font-bold text-ink">No scheduled staff yet</p>
              <p className="text-xs text-muted">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {acceptedApps.map((app, idx) => {
                const opp = state.opportunities.find((o) => o.id === app.opportunityId);
                const biz = state.businesses.find((b) => b.id === app.businessId);
                if (!opp) return null;
                const roleLine =
                  app.applicantName === 'Ahmed Al Mansoori'
                    ? `Guide · ${format12HrRange('09:00', '13:00')}`
                    : `${opp.roleTitle} · ${format12HrRange(opp.shiftStart, opp.shiftEnd)}`;

                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() =>
                      setSelectedEmployee({
                        app,
                        opp,
                        bizName: biz?.name ?? opp.location,
                      })
                    }
                    className="w-full text-start cream-subcard p-3.5 flex items-center gap-3 hover:bg-tint transition-colors cursor-pointer min-w-0"
                  >
                    {idx === 0 || app.applicantName === 'Ahmed Al Mansoori' ? (
                      <img
                        src={IMG_STAFF_PORTRAIT}
                        alt={app.applicantName}
                        className="w-12 h-12 rounded-full object-cover border-2 border-white shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary text-white font-bold text-sm flex items-center justify-center border-2 border-white shrink-0">
                        {app.applicantName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-bold text-ink truncate">
                        {app.applicantName}
                      </p>
                      <p className="text-xs text-muted mt-0.5 truncate">{roleLine}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Employee Detail Modal */}
      {selectedEmployee && (
        <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
          <div className="sheet-panel max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <img
                  src={IMG_STAFF_PORTRAIT}
                  alt={selectedEmployee.app.applicantName}
                  className="w-11 h-11 rounded-full object-cover border-2 border-white shrink-0"
                  referrerPolicy="no-referrer"
                />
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
            <div className="p-3.5 cream-subcard text-xs space-y-1.5 text-ink">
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
            <p className="text-xs text-muted">
              Demonstration engagement record only — not an official employment contract.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
