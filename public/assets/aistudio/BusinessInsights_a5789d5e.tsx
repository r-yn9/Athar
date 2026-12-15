import React from 'react';
import { BarChart3 } from 'lucide-react';
import { useDhafra } from './DhafraContext';

export function BusinessInsights() {
  const { state } = useDhafra();
  const activeBizId = state.ownerAccount.activeBusinessId;
  const activeBiz = state.businesses.find((b) => b.id === activeBizId);

  const profileViews = state.analytics.profileViews[activeBizId] ?? 0;
  const businessSaves = state.analytics.businessSaves[activeBizId] ?? 0;
  const searchAppearances = state.analytics.searchAppearances[activeBizId] ?? 0;
  const directionsClicks = state.analytics.directionsClicks[activeBizId] ?? 0;

  const itineraryAdditions = state.analytics.itineraryAdditions[activeBizId] ?? 0;
  const checkIns = state.analytics.visitorCheckIns[activeBizId] ?? 0;
  const stampsCollected = state.stamps.filter((s) => s.businessId === activeBizId).length;
  const uniqueVisitors = Math.max(stampsCollected, checkIns > 0 ? Math.ceil(checkIns * 0.8) : 0);

  const bizOrders = state.orders.filter((o) => o.businessId === activeBizId);
  const bizBookings = state.bookings.filter((b) => b.businessId === activeBizId);
  const expBookings = bizBookings.filter((b) => b.itemType === 'experience').length;
  const pkgBookings = bizBookings.filter((b) => b.itemType === 'package').length;
  const demoRevenue =
    bizOrders.reduce((s, o) => s + o.totalAed, 0) +
    bizBookings.reduce((s, b) => s + b.totalAed, 0);

  const publishedOffers = state.offers.filter(
    (o) => o.businessId === activeBizId && o.status === 'Active'
  ).length;
  const offerRedemptions = state.offers
    .filter((o) => o.businessId === activeBizId)
    .reduce((s, o) => s + o.redemptionsCount, 0);
  const pointsUsed = state.redeemedOffers
    .filter((r) => r.businessId === activeBizId)
    .reduce((s, r) => s + r.pointsCost, 0);

  const activeOpportunities = state.opportunities.filter(
    (o) => o.businessId === activeBizId && o.status === 'Active'
  ).length;
  const bizApps = state.applications.filter((a) => a.businessId === activeBizId);
  const acceptedApps = bizApps.filter((a) => a.status === 'Accepted').length;

  const sections = [
    {
      title: 'A. Business Visibility',
      metrics: [
        { label: 'Profile Views', value: profileViews },
        { label: 'Business Saves', value: businessSaves },
        { label: 'Search Appearances', value: searchAppearances },
        { label: 'Directions Clicks', value: directionsClicks },
      ],
    },
    {
      title: 'B. Tourist Activity',
      metrics: [
        { label: 'Itinerary Additions', value: itineraryAdditions },
        { label: 'Visitor Check-Ins', value: checkIns },
        { label: 'Stamps Collected', value: stampsCollected },
        { label: 'Unique Visitors', value: uniqueVisitors },
      ],
    },
    {
      title: 'C. Sales & Bookings',
      metrics: [
        { label: 'Product Orders', value: bizOrders.length },
        { label: 'Experience Bookings', value: expBookings },
        { label: 'Package Bookings', value: pkgBookings },
        { label: 'Order Volume (AED)', value: demoRevenue },
      ],
    },
    {
      title: 'D. Rewards',
      metrics: [
        { label: 'Published Offers', value: publishedOffers },
        { label: 'Offer Claims', value: offerRedemptions },
        { label: 'Offer Redemptions', value: offerRedemptions },
        { label: 'Points Used', value: pointsUsed },
      ],
    },
    {
      title: 'E. Employment',
      metrics: [
        { label: 'Active Opportunities', value: activeOpportunities },
        { label: 'Applications', value: bizApps.length },
        { label: 'Accepted Applicants', value: acceptedApps },
        { label: 'Confirmed Staff', value: acceptedApps },
      ],
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="cream-card p-4 sm:p-6 space-y-2">
        <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight flex items-center gap-2.5">
          <BarChart3 className="w-6 h-6 text-brand shrink-0" />
          <span>Business Insights — {activeBiz?.name}</span>
        </h1>
        <div className="w-12 h-0.5 bg-gold rounded-full" />
        <p className="text-xs sm:text-sm text-muted max-w-[34rem]">
          Live engagement statistics across visitor discovery, check-ins, marketplace purchases, rewards, and employment applications.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sections.map((sec, idx) => {
          const isFullRow = idx === sections.length - 1;
          return (
            <section
              key={sec.title}
              className={`cream-card p-4 sm:p-6 space-y-3 ${
                isFullRow ? 'md:col-span-2' : ''
              }`}
            >
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">{sec.title}</h2>
              <div
                className={`grid gap-3 ${
                  isFullRow ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'
                }`}
              >
                {sec.metrics.map((m) => (
                  <div key={m.label} className="p-3 sm:p-4 cream-subcard min-w-0">
                    <p className="text-xs font-medium text-muted truncate">{m.label}</p>
                    <p className="text-xl font-bold text-brand font-mono-num mt-1">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
