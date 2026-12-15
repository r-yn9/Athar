import React from 'react';
import { Award, BarChart3, Briefcase, Compass, Eye, ShoppingBag } from 'lucide-react';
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
      icon: Eye,
      metrics: [
        { label: 'Profile Views', value: profileViews },
        { label: 'Business Saves', value: businessSaves },
        { label: 'Search Appearances', value: searchAppearances },
        { label: 'Directions Clicks', value: directionsClicks },
      ],
    },
    {
      title: 'B. Tourist Activity',
      icon: Compass,
      metrics: [
        { label: 'Itinerary Additions', value: itineraryAdditions },
        { label: 'Visitor Check-Ins', value: checkIns },
        { label: 'Stamps Collected', value: stampsCollected },
        { label: 'Unique Visitors', value: uniqueVisitors },
      ],
    },
    {
      title: 'C. Sales & Bookings',
      icon: ShoppingBag,
      metrics: [
        { label: 'Product Orders', value: bizOrders.length },
        { label: 'Experience Bookings', value: expBookings },
        { label: 'Package Bookings', value: pkgBookings },
        { label: 'Order Volume (AED)', value: demoRevenue },
      ],
    },
    {
      title: 'D. Rewards',
      icon: Award,
      metrics: [
        { label: 'Published Offers', value: publishedOffers },
        { label: 'Offer Claims', value: offerRedemptions },
        { label: 'Offer Redemptions', value: offerRedemptions },
        { label: 'Points Used', value: pointsUsed },
      ],
    },
    {
      title: 'E. Employment',
      icon: Briefcase,
      metrics: [
        { label: 'Active Opportunities', value: activeOpportunities },
        { label: 'Applications', value: bizApps.length },
        { label: 'Accepted Applicants', value: acceptedApps },
        { label: 'Confirmed Staff', value: acceptedApps },
      ],
    },
  ];

  return (
    <div className="space-y-3">
      <div className="glass p-3.5 flex items-start gap-3">
        <div className="w-11 h-11 rounded-2xl bg-brand/12 text-brand flex items-center justify-center shrink-0">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-[length:var(--fs-title)] font-extrabold tracking-tight truncate">
            {activeBiz?.name ?? 'Business Insights'}
          </h1>
          <p className="text-xs text-muted mt-0.5 leading-relaxed">
            Live engagement statistics across discovery, check-ins, marketplace purchases, rewards, and staffing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <section
              key={sec.title}
              className="glass p-3.5 space-y-2.5"
            >
              <h2 className="text-sm font-extrabold tracking-tight flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-brand/12 text-brand flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span>{sec.title}</span>
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {sec.metrics.map((m) => (
                  <div key={m.label} className="p-3 cream-subcard min-w-0">
                    <p className="text-[11px] font-medium text-muted truncate">{m.label}</p>
                    <p className="text-lg font-extrabold text-brand font-mono-num tabular-nums mt-0.5 leading-tight">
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
