import React, { useEffect, useRef, useState } from 'react';
import { Briefcase, CheckCircle2, PartyPopper, User } from 'lucide-react';
import { useDhafra } from './DhafraContext';
import { ApplicationStatus } from './dhafra';

export function LocalProfile() {
  const { state, updateLocalProfile, withdrawApplication } = useDhafra();
  const profile = state.localProfile;
  const [savedToast, setSavedToast] = useState(false);
  const [celebratingIds, setCelebratingIds] = useState<Record<string, boolean>>({});
  const prevStatusRef = useRef<Record<string, ApplicationStatus>>({});
  const celebratedIdsRef = useRef<Set<string>>(new Set());
  const celebrationTimersRef = useRef<Record<string, number>>({});

  const myApplications = state.applications.filter((a) => a.applicantId === profile.id);

  useEffect(() => {
    const now = Date.now();
    const newlyCelebrating: Array<{ id: string; durationMs: number }> = [];

    myApplications.forEach((app) => {
      if (app.status !== 'Accepted') {
        celebratedIdsRef.current.delete(app.id);
      }
      const prevStatus = prevStatusRef.current[app.id];
      const hasRecentAccept =
        app.status === 'Accepted' &&
        typeof app.acceptedAtMs === 'number' &&
        now - app.acceptedAtMs < 2000;
      const justTransitionedToAccepted =
        app.status === 'Accepted' && prevStatus !== undefined && prevStatus !== 'Accepted';

      if ((hasRecentAccept || justTransitionedToAccepted) && !celebratedIdsRef.current.has(app.id)) {
        celebratedIdsRef.current.add(app.id);
        const remaining =
          typeof app.acceptedAtMs === 'number'
            ? Math.max(250, app.acceptedAtMs + 2000 - now)
            : 2000;
        newlyCelebrating.push({ id: app.id, durationMs: remaining });
      }
      prevStatusRef.current[app.id] = app.status;
    });

    if (newlyCelebrating.length > 0) {
      setCelebratingIds((prev) => {
        const next = { ...prev };
        newlyCelebrating.forEach(({ id }) => {
          next[id] = true;
        });
        return next;
      });

      newlyCelebrating.forEach(({ id, durationMs }) => {
        if (celebrationTimersRef.current[id]) {
          window.clearTimeout(celebrationTimersRef.current[id]);
        }
        celebrationTimersRef.current[id] = window.setTimeout(() => {
          delete celebrationTimersRef.current[id];
          setCelebratingIds((prev) => {
            if (!prev[id]) return prev;
            const next = { ...prev };
            delete next[id];
            return next;
          });
        }, durationMs);
      });
    }
  }, [state.applications, profile.id]);

  useEffect(() => {
    const timersMap = celebrationTimersRef.current;
    return () => {
      Object.values(timersMap).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="space-y-3">
      <div className="glass p-3.5 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-brand/12 text-brand flex items-center justify-center shrink-0">
          <User className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
            Local Resident Profile
          </h1>
          <p className="text-xs text-muted mt-0.5 leading-snug">
            Manage your skills and track applications across Al Dhafra community roles.
          </p>
        </div>
      </div>

      {/* My Applications & Statuses */}
      <section className="glass p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold tracking-tight text-brand flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 shrink-0" />
            <span>My Applications</span>
          </h2>
          <span className="text-xs font-semibold text-muted tabular-nums">
            {myApplications.length} total
          </span>
        </div>

        {myApplications.length === 0 ? (
          <p className="text-xs text-muted py-1">
            You haven’t submitted any applications yet.
          </p>
        ) : (
          <div className="space-y-2">
            {myApplications.map((app) => {
              const opp = state.opportunities.find((o) => o.id === app.opportunityId);
              const biz = state.businesses.find((b) => b.id === app.businessId);
              const isCelebrating = app.status === 'Accepted' && Boolean(celebratingIds[app.id]);
              const isWithdrawn = app.status === 'Withdrawn';
              const statusColor =
                app.status === 'Accepted'
                  ? 'text-emerald-700'
                  : app.status === 'Rejected' || isWithdrawn
                  ? 'text-danger'
                  : 'text-gold-ink';

              return (
                <div
                  key={app.id}
                  className={`p-3 cream-subcard flex items-center justify-between gap-2.5 transition-all duration-300 ${
                    isCelebrating ? 'accept-card-celebrate' : ''
                  } ${isWithdrawn ? 'opacity-60' : ''}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink truncate">
                      {opp?.roleTitle ?? 'Opportunity'}
                    </p>
                    <p className="text-xs text-muted truncate mt-0.5">
                      {biz?.name} · Applied {app.submittedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="relative inline-flex items-center gap-1">
                      {isCelebrating && (
                        <>
                          <PartyPopper
                            className="w-4 h-4 text-emerald-600 accept-popper-left shrink-0"
                            aria-hidden="true"
                          />
                          <span
                            className="accept-confetti-dot bg-emerald-500 left-1 top-0"
                            style={{ ['--tx' as string]: '-10px', ['--ty' as string]: '-12px' }}
                            aria-hidden="true"
                          />
                          <span
                            className="accept-confetti-dot bg-green-400 left-1/2 -top-1"
                            style={{ ['--tx' as string]: '2px', ['--ty' as string]: '-14px' }}
                            aria-hidden="true"
                          />
                          <span
                            className="accept-confetti-dot bg-emerald-600 right-1 top-0"
                            style={{ ['--tx' as string]: '11px', ['--ty' as string]: '-11px' }}
                            aria-hidden="true"
                          />
                          <span
                            className="accept-confetti-dot bg-green-500 left-2 bottom-0"
                            style={{ ['--tx' as string]: '-8px', ['--ty' as string]: '11px' }}
                            aria-hidden="true"
                          />
                          <span
                            className="accept-confetti-dot bg-emerald-400 right-2 bottom-0"
                            style={{ ['--tx' as string]: '9px', ['--ty' as string]: '11px' }}
                            aria-hidden="true"
                          />
                        </>
                      )}
                      <span
                        className={`text-xs font-bold ${statusColor} ${
                          isCelebrating ? 'px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800' : ''
                        }`}
                      >
                        {app.status}
                      </span>
                      {isCelebrating && (
                        <PartyPopper
                          className="w-4 h-4 text-emerald-600 accept-popper-right shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    {(app.status === 'Submitted' || app.status === 'Under Review') && (
                      <button
                        type="button"
                        onClick={() => withdrawApplication(app.id)}
                        className="text-xs font-semibold text-muted hover:text-danger h-8 px-2 cursor-pointer"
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
        className="glass p-3.5 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold tracking-tight text-brand flex items-center gap-1.5">
            <User className="w-4 h-4 text-brand shrink-0" />
            <span>Personal Details & Preferences</span>
          </h2>
          {savedToast && (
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
              value={profile.displayName}
              placeholder="Your full name"
              onChange={(e) => updateLocalProfile({ displayName: e.target.value })}
              className="px-3 h-10 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="text-[11px] font-semibold text-muted">Age Band</span>
            <select
              value={profile.ageBand}
              onChange={(e) =>
                updateLocalProfile({
                  ageBand: e.target.value as typeof profile.ageBand,
                })
              }
              className="px-3 h-10 glass-input"
            >
              <option value="16-17">16–17 (Youth Supervised Eligible)</option>
              <option value="18-24">18–24</option>
              <option value="25-34">25–34</option>
              <option value="35+">35+</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-semibold text-muted">Email</span>
              <input
                type="email"
                value={profile.email}
                placeholder="you@example.com"
                onChange={(e) => updateLocalProfile({ email: e.target.value })}
                className="px-3 h-10 glass-input"
              />
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-semibold text-muted">Phone</span>
              <input
                type="text"
                value={profile.phone}
                placeholder="+971 50 000 0000"
                onChange={(e) => updateLocalProfile({ phone: e.target.value })}
                className="px-3 h-10 glass-input"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-semibold text-muted">Residential Area</span>
              <input
                type="text"
                value={profile.residentialArea}
                placeholder="e.g. Madinat Zayed"
                onChange={(e) => updateLocalProfile({ residentialArea: e.target.value })}
                className="px-3 h-10 glass-input"
              />
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[11px] font-semibold text-muted">Education Level</span>
              <input
                type="text"
                value={profile.educationLevel}
                placeholder="School or degree"
                onChange={(e) => updateLocalProfile({ educationLevel: e.target.value })}
                className="px-3 h-10 glass-input"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="text-[11px] font-semibold text-muted">Skills (comma-separated)</span>
            <input
              type="text"
              value={profile.skills.join(', ')}
              placeholder="e.g. Hospitality, Arabic & English"
              onChange={(e) =>
                updateLocalProfile({
                  skills: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="px-3 h-10 glass-input"
            />
          </label>
          <label className="flex flex-col gap-1 min-w-0">
            <span className="text-[11px] font-semibold text-muted">Short Portfolio / Bio</span>
            <textarea
              rows={2}
              value={profile.portfolioNote}
              placeholder="Tell local businesses a little about yourself..."
              onChange={(e) => updateLocalProfile({ portfolioNote: e.target.value })}
              className="px-3 py-2 glass-input"
            />
          </label>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
        >
          Save Profile Changes
        </button>
      </form>
    </div>
  );
}
