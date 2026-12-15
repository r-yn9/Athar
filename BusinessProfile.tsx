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
  } = useDhafra();

  const owner = state.ownerAccount;
  const ownedBusinesses = state.businesses.filter((b) =>
    owner.ownedBusinessIds.includes(b.id)
  );
  const activeBiz = state.businesses.find((b) => b.id === owner.activeBusinessId);
  const statuses = state.businessServiceStatuses[owner.activeBusinessId];
  const [savedNotice, setSavedNotice] = useState(false);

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
    <div className="space-y-3">
      <div className="glass p-3.5 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-brand/12 text-brand flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
            Business Owner & Account
          </h1>
          <p className="text-xs text-muted mt-0.5 leading-snug">
            Manage your active Al Dhafra businesses, contact details, and preferences.
          </p>
        </div>
      </div>

      {/* Business Management Switcher */}
      <section className="glass p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold tracking-tight text-brand flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-brand shrink-0" />
            <span>Managed Businesses</span>
          </h2>
          <button
            type="button"
            onClick={handleCreateNewBusinessShell}
            className="btn btn-primary btn-sm shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Register New</span>
          </button>
        </div>

        {ownedBusinesses.length === 0 ? (
          <p className="text-xs text-muted py-1">
            No businesses registered yet. Tap Register New to add your first business.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {ownedBusinesses.map((biz) => {
              const isSelected = biz.id === owner.activeBusinessId;
              return (
                <button
                  key={biz.id}
                  type="button"
                  onClick={() => switchActiveBusiness(biz.id)}
                  className={`text-start p-3 flex items-center gap-3 cream-subcard transition-all cursor-pointer min-w-0 ${
                    isSelected ? 'ring-2 ring-brand bg-surface-solid' : 'hover:bg-tint'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl text-white font-bold text-xs flex items-center justify-center shrink-0"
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
        )}
      </section>

      {/* Owner Account */}
      <section className="glass p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold tracking-tight text-brand flex items-center gap-1.5">
            <User className="w-4 h-4 text-brand shrink-0" />
            <span>Owner Account</span>
          </h2>
          {savedNotice && (
            <span className="text-xs font-bold text-brand flex items-center gap-1 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 gap-2.5 text-xs">
          <label className="flex flex-col gap-1 min-w-0">
            <span className="text-[11px] font-semibold text-muted">Display Name</span>
            <input
              type="text"
              value={owner.displayName}
              placeholder="Your full name"
              onChange={(e) => {
                updateOwnerAccount({ displayName: e.target.value });
                setSavedNotice(true);
              }}
              className="px-3 h-10 glass-input"
            />
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-semibold text-muted">Email</span>
              <input
                type="email"
                value={owner.email}
                placeholder="you@example.com"
                onChange={(e) => {
                  updateOwnerAccount({ email: e.target.value });
                  setSavedNotice(true);
                }}
                className="px-3 h-10 glass-input"
              />
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-semibold text-muted">Phone</span>
              <input
                type="text"
                value={owner.phone}
                placeholder="+971 50 000 0000"
                onChange={(e) => {
                  updateOwnerAccount({ phone: e.target.value });
                  setSavedNotice(true);
                }}
                className="px-3 h-10 glass-input"
              />
            </label>
          </div>
        </div>
      </section>

      {/* Active Business Information */}
      {activeBiz && (
        <section className="glass p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-brand truncate">
              {activeBiz.name}
            </h2>
            <button
              type="button"
              onClick={onOpenDiscoveryForm}
              className="text-xs font-bold text-brand hover:underline shrink-0 cursor-pointer"
            >
              Edit in Apply →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-1.5 text-xs text-muted cream-subcard p-3">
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
            <p>
              <strong className="text-ink">Active Services:</strong>{' '}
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
    </div>
  );
}
