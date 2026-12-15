import React, { useState } from 'react';
import { Building2, CheckCircle2, Plus, User } from 'lucide-react';
import { IMG_HERITAGE_MAJLIS } from './seed';
import { useDhafra } from './DhafraContext';

interface BusinessProfileProps {
  onOpenDiscoveryForm: () => void;
}

export function BusinessProfile({ onOpenDiscoveryForm }: BusinessProfileProps) {
  const {
    state,
    switchActiveBusiness,
    updateOwnerAccount,
    registerBusinessProfile,
    setLanguage,
    setRole,
    resetDemoData,
  } = useDhafra();

  const owner = state.ownerAccount;
  const ownedBusinesses = state.businesses.filter((b) =>
    owner.ownedBusinessIds.includes(b.id)
  );
  const activeBiz = state.businesses.find((b) => b.id === owner.activeBusinessId);
  const statuses = state.businessServiceStatuses[owner.activeBusinessId];
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleCreateNewBusinessShell = () => {
    const newId = registerBusinessProfile({
      name: 'New Al Dhafra Business (Draft)',
      category: 'Tours & Guides',
      categories: ['Tours & Guides'],
      area: 'Madinat Zayed',
      address: '',
      coords: { lat: 23.6512, lng: 53.7024 },
      shortDescription: '',
      fullDescription: '',
      bannerUrl: IMG_HERITAGE_MAJLIS,
      logoColor: '#183B32',
      logoInitials: 'NB',
      gallery: [],
      operatingHours: '09:00 – 20:00',
      openHour: 9,
      closeHour: 20,
      phone: owner.phone,
      email: owner.email,
      tags: [],
      priceTier: 'Mid-range',
      bookingRequired: false,
    });
    switchActiveBusiness(newId);
    onOpenDiscoveryForm();
  };

  return (
    <div className="max-w-[34rem] mx-auto space-y-4 sm:space-y-6">
      <div className="cream-card p-4 sm:p-6">
        <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">
          Business Owner & Account Profile
        </h1>
        <div className="w-12 h-0.5 bg-gold rounded-full mt-1" />
        <p className="text-xs sm:text-sm text-muted mt-2">
          Manage your active Al Dhafra businesses, contact details, and portal preferences.
        </p>
      </div>

      {/* Business Management Switcher */}
      <section className="cream-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-brand flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand shrink-0" />
            <span>Managed Businesses</span>
          </h2>
          <button
            type="button"
            onClick={handleCreateNewBusinessShell}
            className="btn btn-primary"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Register New Business</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ownedBusinesses.map((biz) => {
            const isSelected = biz.id === owner.activeBusinessId;
            return (
              <button
                key={biz.id}
                type="button"
                onClick={() => switchActiveBusiness(biz.id)}
                className={`text-start p-3.5 flex items-center gap-3 cream-subcard transition-colors cursor-pointer min-w-0 ${
                  isSelected ? 'ring-2 ring-brand bg-surface-solid' : 'hover:bg-tint'
                }`}
              >
                <div
                  className="w-11 h-11 rounded-xl text-white font-bold text-xs flex items-center justify-center shrink-0"
                  style={{ backgroundColor: biz.logoColor }}
                >
                  {biz.logoInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink truncate">{biz.name}</p>
                  <p className="text-xs text-muted truncate">
                    {biz.category} · {biz.approvalStatus}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Owner Account */}
      <section className="cream-card p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-brand flex items-center gap-2">
            <User className="w-4 h-4 text-brand shrink-0" />
            <span>A. Owner Account</span>
          </h2>
          {savedNotice && (
            <span className="text-xs font-bold text-brand flex items-center gap-1 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-semibold text-muted">Display Name</span>
            <input
              type="text"
              value={owner.displayName}
              onChange={(e) => {
                updateOwnerAccount({ displayName: e.target.value });
                setSavedNotice(true);
              }}
              className="px-3 h-11 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-semibold text-muted">Email</span>
            <input
              type="email"
              value={owner.email}
              onChange={(e) => {
                updateOwnerAccount({ email: e.target.value });
                setSavedNotice(true);
              }}
              className="px-3 h-11 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-semibold text-muted">Phone Number</span>
            <input
              type="text"
              value={owner.phone}
              onChange={(e) => {
                updateOwnerAccount({ phone: e.target.value });
                setSavedNotice(true);
              }}
              className="px-3 h-11 glass-input"
            />
          </label>
        </div>
      </section>

      {/* Active Business Information */}
      {activeBiz && (
        <section className="cream-card p-4 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[length:var(--fs-body)] font-bold text-brand truncate">
              B. Business Information ({activeBiz.name})
            </h2>
            <button
              type="button"
              onClick={onOpenDiscoveryForm}
              className="text-xs font-bold text-brand hover:underline shrink-0 cursor-pointer"
            >
              Edit in Apply →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-muted">
            <p>
              <strong className="text-ink">Category:</strong> {activeBiz.category}
            </p>
            <p>
              <strong className="text-ink">Location:</strong> {activeBiz.area} ·{' '}
              {activeBiz.address}
            </p>
            <p>
              <strong className="text-ink">Hours:</strong> {activeBiz.operatingHours}
            </p>
            <p>
              <strong className="text-ink">Contact:</strong> {activeBiz.phone} ·{' '}
              {activeBiz.email}
            </p>
            <p className="sm:col-span-2">
              <strong className="text-ink">Activated Services:</strong>{' '}
              {statuses
                ? Object.entries(statuses)
                    .filter(([, v]) => v === 'Active')
                    .map(([k]) => k.replace(/_/g, ' '))
                    .join(', ') || 'None yet'
                : 'None yet'}
            </p>
          </div>
        </section>
      )}

      {/* Account Settings */}
      <section className="cream-card p-4 sm:p-6 space-y-3">
        <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-brand">D. Account Settings</h2>
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => setLanguage(state.language === 'en' ? 'ar' : 'en')}
            className="px-4 h-11 glass-input font-semibold cursor-pointer"
          >
            Language: {state.language === 'en' ? 'English (Switch to العربية)' : 'العربية (Switch to English)'}
          </button>
          <button
            type="button"
            onClick={() =>
              updateOwnerAccount({ notificationsEnabled: !owner.notificationsEnabled })
            }
            className="px-4 h-11 glass-input font-semibold cursor-pointer"
          >
            Notifications: {owner.notificationsEnabled ? 'Enabled' : 'Muted'}
          </button>
          <button
            type="button"
            onClick={() => setRole(null)}
            className="px-4 h-11 glass-input font-semibold cursor-pointer"
          >
            Switch Account Role
          </button>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 h-11 glass-input text-danger font-semibold cursor-pointer"
            >
              Reset Local Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="px-4 h-11 rounded-xl bg-danger text-white font-semibold cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 h-11 glass-input font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
