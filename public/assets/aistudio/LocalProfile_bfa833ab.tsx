import React, { useState } from 'react';
import { CheckCircle2, User } from 'lucide-react';
import { useDhafra } from './DhafraContext';

export function LocalProfile() {
  const { state, updateLocalProfile, withdrawApplication } = useDhafra();
  const profile = state.localProfile;
  const [savedToast, setSavedToast] = useState(false);

  const myApplications = state.applications.filter((a) => a.applicantId === profile.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="max-w-[34rem] mx-auto space-y-4 sm:space-y-6">
      <div className="cream-card p-4 sm:p-6">
        <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">
          Local Resident Profile
        </h1>
        <div className="w-12 h-0.5 bg-gold rounded-full mt-1" />
        <p className="text-xs sm:text-sm text-muted mt-2">
          Manage your skills and track applications across Al Dhafra community roles.
        </p>
      </div>

      {/* My Applications & Statuses */}
      <section className="cream-card p-4 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-brand">My Applications</h2>
          <span className="text-xs font-semibold text-muted tabular-nums">
            {myApplications.length} total
          </span>
        </div>

        {myApplications.length === 0 ? (
          <p className="text-xs text-muted py-2">
            You haven’t submitted any applications yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {myApplications.map((app) => {
              const opp = state.opportunities.find((o) => o.id === app.opportunityId);
              const biz = state.businesses.find((b) => b.id === app.businessId);
              const statusColor =
                app.status === 'Accepted'
                  ? 'text-brand'
                  : app.status === 'Rejected' || app.status === 'Withdrawn'
                  ? 'text-danger'
                  : 'text-gold-ink';

              return (
                <div
                  key={app.id}
                  className="p-3.5 cream-subcard flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink truncate">
                      {opp?.roleTitle ?? 'Opportunity'}
                    </p>
                    <p className="text-xs text-muted truncate">
                      {biz?.name} · Applied {app.submittedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs font-bold ${statusColor}`}>{app.status}</span>
                    {(app.status === 'Submitted' || app.status === 'Under Review') && (
                      <button
                        type="button"
                        onClick={() => withdrawApplication(app.id)}
                        className="text-xs font-semibold text-muted hover:text-danger h-9 px-2 cursor-pointer"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Personal, Education & Preferences Form */}
      <form
        onSubmit={handleSave}
        className="cream-card p-4 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-brand flex items-center gap-2">
            <User className="w-4 h-4 text-brand shrink-0" />
            <span>Personal Details & Preferences</span>
          </h2>
          {savedToast && (
            <span className="text-xs font-bold text-brand flex items-center gap-1 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-semibold text-muted">Display Name</span>
            <input
              type="text"
              value={profile.displayName}
              onChange={(e) => updateLocalProfile({ displayName: e.target.value })}
              className="px-3 h-11 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-semibold text-muted">Age Band</span>
            <select
              value={profile.ageBand}
              onChange={(e) =>
                updateLocalProfile({
                  ageBand: e.target.value as typeof profile.ageBand,
                })
              }
              className="px-3 h-11 glass-input"
            >
              <option value="16-17">16–17 (Youth Supervised Eligible)</option>
              <option value="18-24">18–24</option>
              <option value="25-34">25–34</option>
              <option value="35+">35+</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-semibold text-muted">Email</span>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => updateLocalProfile({ email: e.target.value })}
              className="px-3 h-11 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-semibold text-muted">Phone</span>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => updateLocalProfile({ phone: e.target.value })}
              className="px-3 h-11 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-semibold text-muted">Residential Area</span>
            <input
              type="text"
              value={profile.residentialArea}
              onChange={(e) => updateLocalProfile({ residentialArea: e.target.value })}
              className="px-3 h-11 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="font-semibold text-muted">Education Level</span>
            <input
              type="text"
              value={profile.educationLevel}
              onChange={(e) => updateLocalProfile({ educationLevel: e.target.value })}
              className="px-3 h-11 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
            <span className="font-semibold text-muted">Skills (comma-separated)</span>
            <input
              type="text"
              value={profile.skills.join(', ')}
              onChange={(e) =>
                updateLocalProfile({
                  skills: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="px-3 h-11 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 sm:col-span-2 min-w-0">
            <span className="font-semibold text-muted">Short Portfolio / Bio</span>
            <textarea
              rows={2}
              value={profile.portfolioNote}
              onChange={(e) => updateLocalProfile({ portfolioNote: e.target.value })}
              className="px-3 py-2.5 glass-input"
            />
          </label>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
        >
          Save Profile Changes
        </button>
      </form>
    </div>
  );
}
