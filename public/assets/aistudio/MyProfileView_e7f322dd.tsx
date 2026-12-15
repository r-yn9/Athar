import React, { useState } from 'react';
import {
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Compass,
  Globe,
  HelpCircle,
  Heart,
  LogOut,
  RotateCcw,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { IMG_OWNER_PORTRAIT } from './seed';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { Segmented } from './ui';
import { Business, UserRole } from './dhafra';
import { BusinessProfile } from './BusinessProfile';
import { LocalProfile } from './LocalProfile';

interface MyProfileViewProps {
  role: UserRole;
  onOpenDiscoveryForm?: () => void;
  onOpenBusiness?: (biz: Business, mode: 'half' | 'full') => void;
  onOpenPlans?: () => void;
  onOpenHome?: () => void;
}

export function MyProfileView({
  role,
  onOpenDiscoveryForm,
  onOpenBusiness,
  onOpenPlans,
  onOpenHome,
}: MyProfileViewProps) {
  const {
    state,
    setRole,
    setLanguage,
    updateOwnerAccount,
    updateVisitorProfile,
    dismissNotification,
    deleteItinerary,
    selectItinerary,
    resetDemoData,
  } = useDhafra();

  const copy = t(state.language);
  const [segment, setSegment] = useState<'account' | 'secondary'>('account');
  const [openDrawer, setOpenDrawer] = useState<'notifications' | 'help' | null>(null);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedVisitor, setSavedVisitor] = useState(false);

  const secondaryTabLabel =
    role === 'business'
      ? copy.businessTab
      : role === 'local'
      ? copy.profileAppsTab
      : copy.tripsSavedTab;

  const displayName =
    role === 'business'
      ? state.ownerAccount.displayName
      : role === 'local'
      ? state.localProfile.displayName
      : state.visitorProfile.name;

  const roleSubtitle =
    role === 'business'
      ? 'Business Owner'
      : role === 'local'
      ? `Al Dhafra Resident · ${state.localProfile.residentialArea}`
      : `Visitor · ${state.visitorProfile.homeCity}`;

  const savedBusinesses = state.businesses.filter((b) =>
    state.savedBusinessIds.includes(b.id)
  );

  return (
    <div className="flex flex-col gap-4">
      <Segmented
        label="Profile"
        value={segment}
        onChange={setSegment}
        options={[
          { value: 'account', label: copy.accountTab },
          { value: 'secondary', label: secondaryTabLabel },
        ]}
      />

      {segment === 'account' ? (
        <div className="flex flex-col gap-4">
          {/* Profile Identity Header Row */}
          <div className="flex items-center gap-4 px-1">
            <div className="w-16 h-16 rounded-full p-0.5 bg-white/90 border-2 border-white shadow-md shrink-0 overflow-hidden">
              {role === 'business' ? (
                <img
                  src={IMG_OWNER_PORTRAIT}
                  alt={displayName}
                  className="w-full h-full rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-primary text-on-primary flex items-center justify-center font-editorial text-xl font-bold">
                  {displayName
                    .split(' ')
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight truncate">
                {displayName}
              </h2>
              <p className="text-sm text-muted mt-0.5 truncate">{roleSubtitle}</p>
            </div>
          </div>

          {/* 4-Row Grouped Settings Card */}
          <div className="glass overflow-hidden divide-y divide-line">
            {/* Row 1: Role-Specific Workspace Link */}
            <button
              type="button"
              onClick={() => setSegment('secondary')}
              className="press w-full px-4 py-3 min-h-[56px] flex items-center justify-between gap-3 cursor-pointer text-start"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="row-icon">
                  {role === 'business' ? (
                    <Building2 className="w-4 h-4" />
                  ) : role === 'local' ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <Compass className="w-4 h-4" />
                  )}
                </span>
                <span className="text-[length:var(--fs-body)] font-semibold text-ink truncate">
                  {role === 'business'
                    ? 'My Business'
                    : role === 'local'
                    ? 'My Profile & Applications'
                    : 'My Saved Places & Trips'}
                </span>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-muted shrink-0 ${
                  state.language === 'ar' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Row 2: Notifications */}
            <button
              type="button"
              onClick={() =>
                setOpenDrawer(openDrawer === 'notifications' ? null : 'notifications')
              }
              className="press w-full px-4 py-3 min-h-[56px] flex items-center justify-between gap-3 cursor-pointer text-start"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="row-icon">
                  <Bell className="w-4 h-4" />
                </span>
                <span className="text-[length:var(--fs-body)] font-semibold text-ink">
                  {copy.notifications}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {state.notifications.length > 0 && (
                  <span className="text-xs font-semibold text-brand tabular-nums">
                    {state.notifications.length} new
                  </span>
                )}
                <ChevronRight
                  className={`w-4 h-4 text-muted ${
                    openDrawer === 'notifications' ? 'rotate-90' : ''
                  } ${state.language === 'ar' ? 'rotate-180' : ''}`}
                />
              </div>
            </button>

            {openDrawer === 'notifications' && (
              <div className="bg-tint px-4 py-3.5 space-y-2.5">
                {role === 'business' && (
                  <div className="flex items-center justify-between gap-2 text-xs pb-2.5 border-b border-line">
                    <span className="font-semibold text-ink">
                      Push alerts for bookings & staff updates
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateOwnerAccount({
                          notificationsEnabled: !state.ownerAccount.notificationsEnabled,
                        })
                      }
                      className={`px-3 h-8 rounded-full text-xs font-semibold shrink-0 cursor-pointer ${
                        state.ownerAccount.notificationsEnabled
                          ? 'bg-primary text-white'
                          : 'peach-pill'
                      }`}
                    >
                      {state.ownerAccount.notificationsEnabled ? 'Enabled' : 'Muted'}
                    </button>
                  </div>
                )}
                {state.notifications.length === 0 ? (
                  <p className="text-xs text-muted">You are all caught up.</p>
                ) : (
                  state.notifications.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-start justify-between gap-3 text-xs bg-surface-solid p-3 rounded-xl border border-line"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-ink">{n.title}</p>
                        <p className="text-muted mt-0.5">{n.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => dismissNotification(n.id)}
                        aria-label="Dismiss"
                        className="p-1 text-muted hover:text-ink cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Row 3: Language Toggle */}
            <button
              type="button"
              onClick={() => setLanguage(state.language === 'en' ? 'ar' : 'en')}
              className="press w-full px-4 py-3 min-h-[56px] flex items-center justify-between gap-3 cursor-pointer text-start"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="row-icon">
                  <Globe className="w-4 h-4" />
                </span>
                <span className="text-[length:var(--fs-body)] font-semibold text-ink">
                  {copy.languageLabel}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-sm font-medium text-muted">
                  {state.language === 'en' ? 'English' : 'العربية'}
                </span>
                <ChevronRight
                  className={`w-4 h-4 text-muted ${
                    state.language === 'ar' ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {/* Row 4: Help & Support + Demo Reset */}
            <button
              type="button"
              onClick={() => setOpenDrawer(openDrawer === 'help' ? null : 'help')}
              className="press w-full px-4 py-3 min-h-[56px] flex items-center justify-between gap-3 cursor-pointer text-start"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="row-icon">
                  <HelpCircle className="w-4 h-4" />
                </span>
                <span className="text-[length:var(--fs-body)] font-semibold text-ink">
                  {copy.helpSupport}
                </span>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-muted shrink-0 ${
                  openDrawer === 'help' ? 'rotate-90' : ''
                } ${state.language === 'ar' ? 'rotate-180' : ''}`}
              />
            </button>

            {openDrawer === 'help' && (
              <div className="bg-tint px-4 py-4 space-y-3 text-xs text-ink">
                <p className="leading-relaxed">
                  <strong className="text-ink">Dhafra Connect Concierge:</strong> For visitor bookings, oasis permits, or local opportunity verification in Madinat Zayed, Mezaira’a, Al Mirfa, and Ruwais, contact <span className="font-semibold">support@dhafraconnect.ae</span>.
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-muted">
                    Restore sample trips, points, and business listings anytime.
                  </span>
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="btn btn-tonal btn-sm text-danger"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{copy.resetDemo}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          resetDemoData();
                          setConfirmReset(false);
                          setOpenDrawer(null);
                        }}
                        className="px-3.5 h-9 rounded-full bg-danger text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="btn btn-tonal btn-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Full-Width Sign Out Button */}
          {!confirmSignOut ? (
            <button
              type="button"
              onClick={() => setConfirmSignOut(true)}
              className="btn btn-block !bg-danger-tint !text-danger"
            >
              <LogOut /><span>{copy.signOut}</span>
            </button>
          ) : (
            <div className="glass p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                <LogOut className="w-4 h-4 text-danger shrink-0" />
                <span>Return to role selection screen?</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSignOut(false)}
                  className="btn btn-tonal"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setRole(null)}
                  className="px-4 h-10 rounded-full bg-danger text-white text-xs font-semibold cursor-pointer"
                >
                  {copy.signOut}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : role === 'business' ? (
        <BusinessProfile onOpenDiscoveryForm={onOpenDiscoveryForm ?? (() => {})} />
      ) : role === 'local' ? (
        <LocalProfile />
      ) : (
        <div className="flex flex-col gap-4">
          <section className="glass p-4 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">Traveller Details</h2>
              {savedVisitor && (
                <span className="text-xs font-bold text-brand flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 grid-cols-3 gap-3 text-xs">
              <label className="flex flex-col gap-1 min-w-0">
                <span className="font-semibold text-muted">Name</span>
                <input
                  type="text"
                  value={state.visitorProfile.name}
                  onChange={(e) => {
                    updateVisitorProfile({ name: e.target.value });
                    setSavedVisitor(true);
                  }}
                  className="px-3 h-11 glass-input"
                />
              </label>
              <label className="flex flex-col gap-1 min-w-0">
                <span className="font-semibold text-muted">Email</span>
                <input
                  type="email"
                  value={state.visitorProfile.email}
                  onChange={(e) => {
                    updateVisitorProfile({ email: e.target.value });
                    setSavedVisitor(true);
                  }}
                  className="px-3 h-11 glass-input"
                />
              </label>
              <label className="flex flex-col gap-1 min-w-0">
                <span className="font-semibold text-muted">Home City</span>
                <input
                  type="text"
                  value={state.visitorProfile.homeCity}
                  onChange={(e) => {
                    updateVisitorProfile({ homeCity: e.target.value });
                    setSavedVisitor(true);
                  }}
                  className="px-3 h-11 glass-input"
                />
              </label>
            </div>
          </section>

          {/* Planned Trips */}
          <section className="glass p-4 p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2 min-w-0">
                <Calendar className="w-4 h-4 text-brand shrink-0" />
                <span className="truncate">Planned Trips ({state.itineraries.length})</span>
              </h2>
              {onOpenPlans && (
                <button
                  type="button"
                  onClick={onOpenPlans}
                  className="btn btn-primary btn-sm shrink-0"
                >
                  + Plan a Trip
                </button>
              )}
            </div>
            {state.itineraries.length === 0 ? (
              <p className="text-xs text-muted">No saved trips right now.</p>
            ) : (
              <div className="space-y-2.5">
                {state.itineraries.map((trip) => (
                  <div
                    key={trip.id}
                    className="cream-subcard p-3.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        selectItinerary(trip.id);
                        onOpenHome?.();
                      }}
                      className="text-start min-w-0 flex-1 cursor-pointer"
                    >
                      <p className="text-sm font-bold text-ink truncate">{trip.title}</p>
                      <p className="text-xs text-muted">
                        {trip.days} {trip.days === 1 ? 'Day' : 'Days'} · {trip.stops.length} stops · {trip.startDate}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItinerary(trip.id)}
                      aria-label={`Delete ${trip.title}`}
                      className="w-9 h-9 rounded-full bg-white text-muted hover:text-danger flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Saved Destinations */}
          <section className="glass p-4 p-6 space-y-3">
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2">
              <Heart className="w-4 h-4 text-danger shrink-0" />
              <span>Saved Destinations ({savedBusinesses.length})</span>
            </h2>
            {savedBusinesses.length === 0 ? (
              <p className="text-xs text-muted">
                Tap Save on any destination in Discover to bookmark it here.
              </p>
            ) : (
              <div className="grid grid-cols-1 grid-cols-2 gap-3">
                {savedBusinesses.map((biz) => (
                  <button
                    key={biz.id}
                    type="button"
                    onClick={() => onOpenBusiness?.(biz, 'full')}
                    className="cream-subcard p-3 flex items-center gap-3 text-start hover:bg-tint transition-colors cursor-pointer min-w-0"
                  >
                    <img
                      src={biz.bannerUrl}
                      alt={biz.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-ink truncate">{biz.name}</p>
                      <p className="text-xs text-muted truncate">
                        {biz.area} · ★ {biz.rating.toFixed(1)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Recent Orders & Bookings */}
          <section className="glass p-4 p-6 space-y-3">
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-brand shrink-0" />
              <span>Orders & Bookings ({state.orders.length + state.bookings.length})</span>
            </h2>
            <div className="space-y-2 text-xs">
              {state.orders.map((ord) => (
                <div
                  key={ord.id}
                  className="cream-subcard p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink truncate">
                      {ord.quantity}× {ord.productName}
                    </p>
                    <p className="text-muted">
                      {ord.deliveryMethod} · {ord.createdAt}
                    </p>
                  </div>
                  <span className="font-bold text-brand font-mono-num shrink-0">
                    AED {ord.totalAed}
                  </span>
                </div>
              ))}
              {state.bookings.map((b) => (
                <div
                  key={b.id}
                  className="cream-subcard p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink truncate">{b.itemName}</p>
                    <p className="text-muted">
                      {b.adults} Adults{b.children > 0 ? `, ${b.children} Children` : ''} · {b.date}
                    </p>
                  </div>
                  <span className="font-bold text-brand font-mono-num shrink-0">
                    AED {b.totalAed}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
