import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Coins,
  Filter,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  IMG_LIWA_OASIS,
  IMG_WINTER_FESTIVAL,
  OPPORTUNITY_CATEGORIES,
} from './seed';
import { useDhafra } from './DhafraContext';
import { Opportunity, OpportunityCategory } from './dhafra';

const QUICK_OPP_FILTERS: Array<{
  id: 'All' | OpportunityCategory;
  label: string;
}> = [
  { id: 'All', label: 'All' },
  { id: 'Retail & Customer Service', label: 'Retail' },
  { id: 'Hospitality & Food', label: 'Hospitality' },
  { id: 'Events & Tourism', label: 'Events' },
  { id: 'Agriculture', label: 'Farms' },
  { id: 'Creative & Media', label: 'Creative' },
  { id: 'Digital & Technology', label: 'Digital' },
  { id: 'Training & Internships', label: 'Training' },
];

export function LocalOpportunities() {
  const { state, submitApplication } = useDhafra();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | OpportunityCategory>('All');
  const [ageFilter, setAgeFilter] = useState<'all' | 'youth16'>('all');
  const [modeFilter, setModeFilter] = useState<'All' | 'In-person' | 'Remote' | 'Hybrid'>('All');
  const [expFilter, setExpFilter] = useState<'All' | Opportunity['experienceLevel']>('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [minPay, setMinPay] = useState('');
  const [maxHours, setMaxHours] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [introText, setIntroText] = useState('');
  const [skillsText, setSkillsText] = useState(state.localProfile.skills.join(', '));
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);

  const locations = useMemo(() => {
    const set = new Set<string>();
    state.opportunities.forEach((o) => {
      if (o.status === 'Active') set.add(o.location);
    });
    return ['All', ...Array.from(set)];
  }, [state.opportunities]);

  const filteredOpps = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minP = minPay ? Number(minPay) : 0;
    const maxH = maxHours ? Number(maxHours) : Infinity;

    return state.opportunities.filter((o) => {
      if (o.status !== 'Active') return false;
      const biz = state.businesses.find((b) => b.id === o.businessId);
      const matchesCat = catFilter === 'All' || o.category === catFilter;
      const matchesAge =
        ageFilter === 'all' || (o.minimumAge <= 17 && o.youthFriendly);
      const matchesMode = modeFilter === 'All' || o.workMode === modeFilter;
      const matchesExp = expFilter === 'All' || o.experienceLevel === expFilter;
      const matchesLoc = locationFilter === 'All' || o.location === locationFilter;
      const matchesPay = o.paymentAmountAed >= minP;
      const matchesHours = o.dailyHours <= maxH;
      const matchesQ =
        !q ||
        o.roleTitle.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q) ||
        (biz?.name.toLowerCase().includes(q) ?? false);
      return (
        matchesCat &&
        matchesAge &&
        matchesMode &&
        matchesExp &&
        matchesLoc &&
        matchesPay &&
        matchesHours &&
        matchesQ
      );
    });
  }, [
    state.opportunities,
    state.businesses,
    search,
    catFilter,
    ageFilter,
    modeFilter,
    expFilter,
    locationFilter,
    minPay,
    maxHours,
  ]);

  const isYoungUser = state.localProfile.ageBand === '16-17';

  const getCompanyDisplay = (opp: Opportunity, bizName?: string) => {
    if (opp.id === 'opp-camp-host') return 'Al Dhafra Events Co.';
    if (opp.id === 'opp-farm-helper') return 'Al Dhafra Farms';
    return bizName ?? opp.location;
  };

  const getPayLine = (opp: Opportunity) => {
    if (!opp.isPaid) return 'Supervised Training';
    const unit = opp.paymentBasis.replace('Per ', '/').toLowerCase();
    return `AED ${opp.paymentAmountAed}${unit}`;
  };

  const getScheduleTag = (opp: Opportunity) => {
    return `${opp.workingDays.length} ${opp.workingDays.length === 1 ? 'day' : 'days'}/week`;
  };

  const getOppImage = (opp: Opportunity, bizBanner?: string) => {
    if (opp.id === 'opp-camp-host') return IMG_WINTER_FESTIVAL;
    if (opp.id === 'opp-farm-helper') return IMG_LIWA_OASIS;
    return bizBanner ?? IMG_LIWA_OASIS;
  };

  if (selectedOpp) {
    const biz = state.businesses.find((b) => b.id === selectedOpp.businessId);
    const existingApp = state.applications.find(
      (a) =>
        a.opportunityId === selectedOpp.id &&
        a.applicantId === state.localProfile.id &&
        a.status !== 'Withdrawn'
    );

    return (
      <div className="max-w-[34rem] mx-auto cream-card p-4 sm:p-6 space-y-5">
        <button
          type="button"
          onClick={() => {
            setSelectedOpp(null);
            setShowApplyForm(false);
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand h-11 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Back to Opportunities</span>
        </button>

        <div className="h-44 sm:h-52 rounded-2xl overflow-hidden bg-primary">
          <img
            src={getOppImage(selectedOpp, biz?.bannerUrl)}
            alt={selectedOpp.roleTitle}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-muted truncate">
              {getCompanyDisplay(selectedOpp, biz?.name)} · {selectedOpp.category}
            </p>
            <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight mt-1">
              {selectedOpp.roleTitle}
            </h1>
            <p className="text-xs text-muted mt-1">
              {selectedOpp.location} · {selectedOpp.workMode} · {selectedOpp.opportunityType}
            </p>
          </div>

          <div className="text-end shrink-0">
            <p className="text-base font-bold text-brand font-mono-num">
              {selectedOpp.isPaid ? `AED ${selectedOpp.paymentAmountAed}` : 'Training'}
            </p>
            <p className="text-xs text-muted">{selectedOpp.paymentBasis}</p>
          </div>
        </div>

        {selectedOpp.youthFriendly && (
          <div className="p-3.5 cream-subcard text-brand text-xs font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Suitable supervised training / youth-eligible activity (Min age {selectedOpp.minimumAge}).
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs cream-subcard p-4">
          <div className="min-w-0">
            <p className="text-muted">Working Days</p>
            <p className="font-bold text-ink mt-0.5">{selectedOpp.workingDays.join(', ')}</p>
          </div>
          <div className="min-w-0">
            <p className="text-muted">Daily Hours</p>
            <p className="font-bold text-ink mt-0.5 tabular-nums">
              {selectedOpp.dailyHours} hrs ({selectedOpp.shiftStart}–{selectedOpp.shiftEnd})
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-muted">Duration & Spots</p>
            <p className="font-bold text-ink mt-0.5 tabular-nums">
              {selectedOpp.duration} · {selectedOpp.positions} pos.
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-muted">Min Age & Deadline</p>
            <p className="font-bold text-ink mt-0.5 tabular-nums">
              {selectedOpp.minimumAge}+ yrs · {selectedOpp.deadline}
            </p>
          </div>
        </div>

        <div className="space-y-4 text-sm">
          <div>
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">Role Description</h2>
            <p className="text-ink/85 mt-1 leading-relaxed">{selectedOpp.description}</p>
          </div>
          <div>
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">Responsibilities</h2>
            <ul className="mt-1 list-disc list-inside text-muted space-y-1">
              {selectedOpp.responsibilities.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">Required Skills & Experience</h2>
            <p className="text-xs text-muted mt-1">
              Level: {selectedOpp.experienceLevel} · Skills: {selectedOpp.skillsRequired.join(', ')}
            </p>
          </div>
        </div>

        {existingApp ? (
          <div className="p-4 cream-subcard flex items-center gap-2 text-xs font-semibold text-brand">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Application submitted ({existingApp.status}) on {existingApp.submittedAt}. Track updates in your Profile.
            </span>
          </div>
        ) : showApplyForm ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitApplication(selectedOpp.id, introText, skillsText);
              setAppliedBanner(`Applied to ${selectedOpp.roleTitle} at ${getCompanyDisplay(selectedOpp, biz?.name)}.`);
              setShowApplyForm(false);
            }}
            className="p-4 sm:p-5 cream-subcard space-y-3.5 text-xs"
          >
            <h3 className="text-[length:var(--fs-body)] font-bold">
              Quick Application (Auto-filled from Profile)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-muted">
              <p>
                Name: <strong className="text-ink">{state.localProfile.displayName}</strong>
              </p>
              <p>
                Age Band: <strong className="text-ink">{state.localProfile.ageBand}</strong>
              </p>
              <p>
                Area: <strong className="text-ink">{state.localProfile.residentialArea}</strong>
              </p>
              <p>
                Contact: <strong className="text-ink">{state.localProfile.phone}</strong>
              </p>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-semibold text-ink">Short Introduction *</span>
              <textarea
                required
                rows={3}
                value={introText}
                onChange={(e) => setIntroText(e.target.value)}
                placeholder="Share why you're interested and your weekly availability..."
                className="w-full px-3 py-2.5 glass-input"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-semibold text-ink">Relevant Skills Summary</span>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full px-3 h-11 glass-input"
              />
            </label>
            <p className="text-xs text-muted">
              No ID uploads or banking details are requested. Submitting creates a demonstration application only.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowApplyForm(false)}
                className="h-11 rounded-full bg-white text-ink border border-line font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
              >
                Submit Application
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            disabled={isYoungUser && selectedOpp.minimumAge > 17}
            onClick={() => setShowApplyForm(true)}
            className="btn btn-primary btn-block disabled:opacity-40"
          >
            {isYoungUser && selectedOpp.minimumAge > 17
              ? `Requires Age ${selectedOpp.minimumAge}+ (Profile set to 16–17)`
              : 'Apply for Opportunity'}
          </button>
        )}
      </div>
    );
  }

  const featuredOpp = filteredOpps[0];
  const restOpps = filteredOpps.slice(1);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Category Filter Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {QUICK_OPP_FILTERS.map((item) => {
          const active = catFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCatFilter(item.id)}
              className={`px-4 h-9 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'peach-pill-active' : 'peach-pill'
              }`}
            >
              {item.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setAgeFilter((a) => (a === 'all' ? 'youth16' : 'all'))}
          className={`px-3.5 h-9 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            ageFilter === 'youth16' ? 'emerald-pill-btn' : 'peach-pill'
          }`}
        >
          16–17 Eligible
        </button>

        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className={`px-3.5 h-9 text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
            showFilters ? 'emerald-pill-btn' : 'peach-pill'
          }`}
        >
          <Filter className="w-3.5 h-3.5 shrink-0" />
          <span>Search & Filters</span>
        </button>
      </div>

      {appliedBanner && (
        <div className="p-3.5 cream-subcard text-xs font-semibold text-brand flex items-center justify-between gap-2">
          <span>{appliedBanner}</span>
          <button type="button" onClick={() => setAppliedBanner(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Expandable Search & Filters */}
      {showFilters && (
        <div className="cream-card p-4 space-y-3">
          <div className="flex items-center gap-2 glass-input px-3 h-11">
            <Search className="w-4 h-4 text-muted shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, business, town, or keyword..."
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-xs">
            <label className="flex flex-col gap-1 col-span-2 min-w-0">
              <span className="text-muted font-semibold">Category</span>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value as 'All' | OpportunityCategory)}
                className="px-2.5 h-10 glass-input"
              >
                <option value="All">All Categories</option>
                {OPPORTUNITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-muted font-semibold">Location</span>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="px-2.5 h-10 glass-input"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-muted font-semibold">Work Mode</span>
              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value as typeof modeFilter)}
                className="px-2.5 h-10 glass-input"
              >
                <option value="All">All</option>
                <option value="In-person">In-person</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-muted font-semibold">Experience</span>
              <select
                value={expFilter}
                onChange={(e) => setExpFilter(e.target.value as typeof expFilter)}
                className="px-2.5 h-10 glass-input"
              >
                <option value="All">All</option>
                <option value="No experience needed">No experience</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-muted font-semibold">Min AED</span>
              <input
                type="number"
                value={minPay}
                onChange={(e) => setMinPay(e.target.value)}
                placeholder="0"
                className="px-2.5 h-10 glass-input font-mono-num"
              />
            </label>
          </div>
        </div>
      )}

      {filteredOpps.length === 0 ? (
        <div className="cream-card p-6 sm:p-8 text-center space-y-3">
          <p className="text-sm font-bold text-ink">No matching opportunities</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCatFilter('All');
              setAgeFilter('all');
              setModeFilter('All');
              setExpFilter('All');
              setLocationFilter('All');
              setMinPay('');
              setMaxHours('');
            }}
            className="btn btn-primary"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Featured Hero Opportunity Card */}
          {featuredOpp && (() => {
            const biz = state.businesses.find((b) => b.id === featuredOpp.businessId);
            const applied = state.applications.some(
              (a) =>
                a.opportunityId === featuredOpp.id &&
                a.applicantId === state.localProfile.id &&
                a.status !== 'Withdrawn'
            );
            return (
              <div className="cream-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOpp(featuredOpp);
                    setShowApplyForm(false);
                  }}
                  className="block w-full h-44 sm:h-52 bg-primary overflow-hidden cursor-pointer"
                >
                  <img
                    src={getOppImage(featuredOpp, biz?.bannerUrl)}
                    alt={featuredOpp.roleTitle}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>

                <div className="p-4 sm:p-5 space-y-3">
                  <div className="min-w-0">
                    <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight leading-tight">
                      {featuredOpp.roleTitle}
                    </h2>
                    <p className="text-sm text-muted mt-0.5 truncate">
                      {getCompanyDisplay(featuredOpp, biz?.name)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted font-medium">
                    <span className="inline-flex items-center gap-1.5 font-mono-num">
                      <Coins className="w-4 h-4 text-muted shrink-0" />
                      {getPayLine(featuredOpp)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-muted shrink-0" />
                      {getScheduleTag(featuredOpp)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOpp(featuredOpp);
                      setShowApplyForm(!applied);
                    }}
                    className="btn btn-primary btn-block sm:w-auto sm:px-8"
                  >
                    {applied ? 'Applied ✓' : 'Apply'}
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Uniform Opportunity Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {restOpps.map((opp) => {
              const biz = state.businesses.find((b) => b.id === opp.businessId);
              const applied = state.applications.some(
                (a) =>
                  a.opportunityId === opp.id &&
                  a.applicantId === state.localProfile.id &&
                  a.status !== 'Withdrawn'
              );
              return (
                <div
                  key={opp.id}
                  className="cream-card p-4 flex flex-col justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOpp(opp);
                      setShowApplyForm(false);
                    }}
                    className="text-start flex items-start gap-3 cursor-pointer min-w-0"
                  >
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-primary shrink-0">
                      <img
                        src={getOppImage(opp, biz?.bannerUrl)}
                        alt={opp.roleTitle}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="text-[length:var(--fs-body)] font-bold leading-snug line-clamp-2">
                        {opp.roleTitle}
                      </h3>
                      <p className="text-xs text-muted truncate">
                        {getCompanyDisplay(opp, biz?.name)}
                      </p>
                      <div className="pt-1 space-y-1 text-xs text-muted font-medium">
                        <p className="flex items-center gap-1.5 font-mono-num">
                          <Coins className="w-3.5 h-3.5 text-muted shrink-0" />
                          <span className="truncate">{getPayLine(opp)}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-muted shrink-0" />
                          <span className="truncate">{getScheduleTag(opp)}</span>
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOpp(opp);
                      setShowApplyForm(!applied);
                    }}
                    className="btn btn-primary btn-block"
                  >
                    {applied ? 'Applied ✓' : 'Apply'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
