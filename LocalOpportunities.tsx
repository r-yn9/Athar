import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Coins,
  Filter,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  IMG_LIWA_OASIS,
  IMG_LOCAL_HOSPITALITY,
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
    return bizBanner ?? IMG_LOCAL_HOSPITALITY;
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
      <div className="glass p-3.5 space-y-3.5">
        <button
          type="button"
          onClick={() => {
            setSelectedOpp(null);
            setShowApplyForm(false);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand h-9 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Back to Opportunities</span>
        </button>

        <div className="relative h-40 rounded-2xl overflow-hidden bg-sand-100">
          <img
            src={getOppImage(selectedOpp, biz?.bannerUrl)}
            alt={selectedOpp.roleTitle}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-white/80 truncate">
                {getCompanyDisplay(selectedOpp, biz?.name)} · {selectedOpp.category}
              </p>
              <h1 className="text-base font-extrabold leading-tight truncate mt-0.5">
                {selectedOpp.roleTitle}
              </h1>
            </div>
            <div className="text-end shrink-0">
              <p className="text-sm font-extrabold font-mono-num text-white">
                {selectedOpp.isPaid ? `AED ${selectedOpp.paymentAmountAed}` : 'Training'}
              </p>
              <p className="text-[10px] text-white/80">{selectedOpp.paymentBasis}</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
          <span>
            {selectedOpp.location} · {selectedOpp.workMode} · {selectedOpp.opportunityType}
          </span>
        </p>

        {selectedOpp.youthFriendly && (
          <div className="p-3 cream-subcard text-brand text-xs font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Suitable supervised training / youth-eligible activity (Min age {selectedOpp.minimumAge}).
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 text-xs cream-subcard p-3">
          <div className="min-w-0">
            <p className="text-[11px] text-muted">Working Days</p>
            <p className="font-bold text-ink mt-0.5">{selectedOpp.workingDays.join(', ')}</p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-muted">Daily Hours</p>
            <p className="font-bold text-ink mt-0.5 tabular-nums">
              {selectedOpp.dailyHours} hrs ({selectedOpp.shiftStart}–{selectedOpp.shiftEnd})
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-muted">Duration & Spots</p>
            <p className="font-bold text-ink mt-0.5 tabular-nums">
              {selectedOpp.duration} · {selectedOpp.positions} pos.
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-muted">Min Age & Deadline</p>
            <p className="font-bold text-ink mt-0.5 tabular-nums">
              {selectedOpp.minimumAge}+ yrs · {selectedOpp.deadline}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <h2 className="text-sm font-extrabold tracking-tight">Role Description</h2>
            <p className="text-ink/85 mt-1 leading-relaxed">{selectedOpp.description}</p>
          </div>
          <div>
            <h2 className="text-sm font-extrabold tracking-tight">Responsibilities</h2>
            <ul className="mt-1 list-disc list-inside text-muted space-y-1">
              {selectedOpp.responsibilities.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-extrabold tracking-tight">Required Skills & Experience</h2>
            <p className="text-xs text-muted mt-1">
              Level: {selectedOpp.experienceLevel} · Skills: {selectedOpp.skillsRequired.join(', ')}
            </p>
          </div>
        </div>

        {existingApp ? (
          <div className="p-3.5 cream-subcard flex items-center gap-2 text-xs font-semibold text-brand">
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
            className="p-3.5 cream-subcard space-y-3 text-xs"
          >
            <h3 className="text-sm font-bold">
              Quick Application (Auto-filled from Profile)
            </h3>
            <div className="grid grid-cols-1 gap-1.5 text-muted">
              <p>
                Name: <strong className="text-ink">{state.localProfile.displayName || 'Not set'}</strong> · Age: <strong className="text-ink">{state.localProfile.ageBand}</strong>
              </p>
              <p>
                Area: <strong className="text-ink">{state.localProfile.residentialArea || 'Not set'}</strong> · <strong className="text-ink">{state.localProfile.phone || 'No phone set'}</strong>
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
                className="w-full px-3 py-2 glass-input"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-semibold text-ink">Relevant Skills Summary</span>
              <input
                type="text"
                value={skillsText}
                placeholder="e.g. Hospitality, Arabic & English"
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full px-3 h-10 glass-input"
              />
            </label>
            <p className="text-[11px] text-muted">
              No ID uploads or banking details are requested. Demonstration application only.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowApplyForm(false)}
                className="btn btn-tonal"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
              >
                Submit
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
    <div className="space-y-3">
      {/* Frosted Category Filter Strip */}
      <div className="-mx-3.5 px-3.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {QUICK_OPP_FILTERS.map((item) => {
          const active = catFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCatFilter(item.id)}
              className={`chip ${active ? 'chip-active' : ''}`}
            >
              {item.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setAgeFilter((a) => (a === 'all' ? 'youth16' : 'all'))}
          className={`chip ${ageFilter === 'youth16' ? 'chip-active' : ''}`}
        >
          16–17 Eligible
        </button>

        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className={`chip inline-flex items-center gap-1.5 ${showFilters ? 'chip-active' : ''}`}
        >
          <Filter className="w-3.5 h-3.5 shrink-0" />
          <span>Filters</span>
        </button>
      </div>

      {appliedBanner && (
        <div className="p-3 cream-subcard text-xs font-semibold text-brand flex items-center justify-between gap-2">
          <span>{appliedBanner}</span>
          <button type="button" onClick={() => setAppliedBanner(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Expandable Search & Filters */}
      {showFilters && (
        <div className="glass p-3.5 space-y-3">
          <div className="flex items-center gap-2 glass-input px-3 h-10">
            <Search className="w-4 h-4 text-muted shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, business, town, or keyword..."
              className="flex-1 min-w-0 bg-transparent text-xs focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="flex flex-col gap-1 col-span-2 min-w-0">
              <span className="text-[11px] text-muted font-semibold">Category</span>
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
              <span className="text-[11px] text-muted font-semibold">Location</span>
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
              <span className="text-[11px] text-muted font-semibold">Work Mode</span>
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
              <span className="text-[11px] text-muted font-semibold">Experience</span>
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
              <span className="text-[11px] text-muted font-semibold">Min AED</span>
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
        <div className="glass p-5 text-center space-y-3">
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
        <div className="space-y-3">
          {/* Featured Opportunity Card */}
          {featuredOpp && (() => {
            const biz = state.businesses.find((b) => b.id === featuredOpp.businessId);
            const applied = state.applications.some(
              (a) =>
                a.opportunityId === featuredOpp.id &&
                a.applicantId === state.localProfile.id &&
                a.status !== 'Withdrawn'
            );
            return (
              <div className="glass overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOpp(featuredOpp);
                    setShowApplyForm(false);
                  }}
                  className="relative block w-full h-36 bg-sand-100 overflow-hidden cursor-pointer text-start"
                >
                  <img
                    src={getOppImage(featuredOpp, biz?.bannerUrl)}
                    alt={featuredOpp.roleTitle}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-white/80 truncate">
                        {getCompanyDisplay(featuredOpp, biz?.name)}
                      </p>
                      <h2 className="text-sm font-extrabold leading-tight truncate mt-0.5">
                        {featuredOpp.roleTitle}
                      </h2>
                    </div>
                    <span className="text-xs font-extrabold font-mono-num text-white shrink-0">
                      {getPayLine(featuredOpp)}
                    </span>
                  </div>
                </button>

                <div className="p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-xs text-muted font-medium min-w-0">
                    <span className="inline-flex items-center gap-1 truncate">
                      <Calendar className="w-3.5 h-3.5 text-brand shrink-0" />
                      {getScheduleTag(featuredOpp)}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                      {featuredOpp.location}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOpp(featuredOpp);
                      setShowApplyForm(!applied);
                    }}
                    className="btn btn-primary !min-h-[2.35rem] !px-4 text-xs shrink-0"
                  >
                    {applied ? 'Applied ✓' : 'Apply'}
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Opportunity Cards List */}
          <div className="grid grid-cols-1 gap-2.5">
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
                  className="glass p-3 flex flex-col gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOpp(opp);
                      setShowApplyForm(false);
                    }}
                    className="text-start flex items-start gap-2.5 cursor-pointer min-w-0"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-sand-100 shrink-0">
                      <img
                        src={getOppImage(opp, biz?.bannerUrl)}
                        alt={opp.roleTitle}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold leading-snug truncate">
                        {opp.roleTitle}
                      </h3>
                      <p className="text-xs text-muted truncate mt-0.5">
                        {getCompanyDisplay(opp, biz?.name)} · {opp.location}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted font-medium">
                        <span className="inline-flex items-center gap-1 font-mono-num text-brand font-bold">
                          <Coins className="w-3 h-3 shrink-0" />
                          {getPayLine(opp)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-muted shrink-0" />
                          {getScheduleTag(opp)}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    {opp.youthFriendly ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        Youth {opp.minimumAge}+
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted">{opp.workMode}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOpp(opp);
                        setShowApplyForm(!applied);
                      }}
                      className="btn btn-primary !min-h-[2.3rem] !px-4 text-xs"
                    >
                      {applied ? 'Applied ✓' : 'Apply'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
