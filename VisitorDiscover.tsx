import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Compass,
  Luggage,
  MapPin,
  Search,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { isInsideAlDhafra } from './seed';
import { filterBusinessesForCustomPlan } from './scheduler';
import { CompanyLogo, IconButton, Segmented } from './ui';
import { t } from './translations';
import {
  computeDiscountedPrice,
  doesOfferMatchBusiness,
  doesOfferMatchPackage,
  doesOfferMatchProduct,
  getBusinessPlacePriceAed,
  useDhafra,
} from './DhafraContext';
import { Business, Product, TripPackage } from './dhafra';

interface VisitorDiscoverProps {
  onOpenBusiness: (biz: Business, mode: 'half' | 'full') => void;
  onOpenPackage: (pkg: TripPackage) => void;
  onOpenProduct: (prod: Product) => void;
  onOpenCheckout: () => void;
  onOpenPlacesCheckout: () => void;
  onOpenClaimedOffers: () => void;
  onDoneCustomTrip: () => void;
  onEditCustomQuestions?: () => void;
  discoverIntent?: {
    subTab: 'businesses' | 'marketplace';
    placesCategory?: string;
    customPlannerMode?: boolean;
    ts: number;
  };
  externalNotice?: string | null;
  onClearExternalNotice?: () => void;
}

export function VisitorDiscover({
  onOpenBusiness,
  onOpenPackage,
  onOpenProduct,
  onOpenCheckout,
  onOpenPlacesCheckout,
  onOpenClaimedOffers,
  onDoneCustomTrip,
  onEditCustomQuestions,
  discoverIntent,
  externalNotice = null,
  onClearExternalNotice,
}: VisitorDiscoverProps) {
  const {
    state,
    activeOffer,
    customQueuedBusinessIds,
  } = useDhafra();
  const copy = t(state.language);

  const [subTab, setSubTab] = useState<'businesses' | 'marketplace'>('businesses');
  const [customPlannerMode, setCustomPlannerMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [placesCategory, setPlacesCategory] = useState<string>('All');
  const [marketCategory, setMarketCategory] = useState<string>('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const filterWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (discoverIntent && discoverIntent.ts > 0) {
      setSubTab(discoverIntent.subTab);
      setCustomPlannerMode(Boolean(discoverIntent.customPlannerMode));
      if (discoverIntent.placesCategory !== undefined) {
        setPlacesCategory(discoverIntent.placesCategory);
      } else if (!discoverIntent.customPlannerMode) {
        setPlacesCategory('All');
      }
      setSearchQuery('');
      setFilterOpen(false);
    }
  }, [discoverIntent]);

  // Close filter dropdown on outside click
  useEffect(() => {
    if (!filterOpen) return;
    const onDown = (e: MouseEvent) => {
      if (filterWrapRef.current && !filterWrapRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [filterOpen]);

  // Enforce Al Dhafra regional rule for all displayed Places
  const activeBusinesses = useMemo(
    () =>
      state.businesses.filter(
        (b) => b.approvalStatus === 'Active' && isInsideAlDhafra(b.coords)
      ),
    [state.businesses]
  );

  const seasonalBizIds = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const ids = new Set<string>();
    state.campaigns.forEach((c) => {
      if (c.status === 'Active' && c.startDate <= today && c.endDate >= today) {
        c.participatingIds.forEach((id) => ids.add(id));
      }
    });
    return ids;
  }, [state.campaigns]);

  const placeCategories = useMemo(() => {
    if (customPlannerMode) {
      return ['All', ...state.customPlanDraft.interests];
    }
    const cats = new Set<string>();
    activeBusinesses.forEach((b) => cats.add(b.category));
    return ['All', 'Preplanned Trips', 'Seasonal Highlights', 'Hidden Gems', ...Array.from(cats)];
  }, [activeBusinesses, customPlannerMode, state.customPlanDraft.interests]);

  const productCategories = useMemo(() => {
    const cats = new Set<string>();
    state.products.forEach((p) => {
      if (p.available) cats.add(p.category);
    });
    return ['All', ...Array.from(cats)];
  }, [state.products]);

  const customPlanFiltered = useMemo(
    () => filterBusinessesForCustomPlan(state.customPlanDraft, activeBusinesses),
    [state.customPlanDraft, activeBusinesses]
  );

  const customPlanFilteredGroups = customPlanFiltered.groups;

  const activePackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.packages.filter((pkg) => {
      if (pkg.status !== 'Active') return false;
      if (!q) return true;
      const org = state.businesses.find((b) => b.id === pkg.organiserBusinessId);
      return (
        pkg.name.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q) ||
        pkg.pickupLocation.toLowerCase().includes(q) ||
        pkg.returnLocation.toLowerCase().includes(q) ||
        (org?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [state.packages, state.businesses, searchQuery]);

  const matchesPlaceFilters = useMemo(() => {
    if (placesCategory === 'Preplanned Trips') return [];
    const q = searchQuery.trim().toLowerCase();
    return activeBusinesses.filter((b) => {
      const catMatch =
        placesCategory === 'All'
          ? true
          : placesCategory === 'Seasonal Highlights'
          ? seasonalBizIds.has(b.id) || b.categories.includes('Seasonal Highlights')
          : placesCategory === 'Hidden Gems'
          ? b.isHiddenGem || b.categories.includes('Hidden Gems')
          : b.category === placesCategory || b.categories.includes(placesCategory as Business['category']);

      const qMatch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.area.toLowerCase().includes(q) ||
        b.shortDescription.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.tags.some((tag) => tag.toLowerCase().includes(q));

      return catMatch && qMatch;
    });
  }, [activeBusinesses, placesCategory, seasonalBizIds, searchQuery]);

  // Seasonal highlights top row (RTL swipeable order)
  const seasonalHighlightPlaces = useMemo(() => {
    if (placesCategory === 'Preplanned Trips') return [];
    const list = matchesPlaceFilters.filter(
      (b) => seasonalBizIds.has(b.id) || b.categories.includes('Seasonal Highlights')
    );
    return list.length > 0 ? list : matchesPlaceFilters.slice(0, 8);
  }, [matchesPlaceFilters, seasonalBizIds, placesCategory]);

  const remainingPlaces = useMemo(() => {
    if (placesCategory === 'Preplanned Trips') return [];
    if (searchQuery.trim() || placesCategory !== 'All') {
      return matchesPlaceFilters;
    }
    const topIds = new Set(seasonalHighlightPlaces.map((b) => b.id));
    const rest = matchesPlaceFilters.filter((b) => !topIds.has(b.id));
    return rest.length > 0 ? rest : matchesPlaceFilters;
  }, [matchesPlaceFilters, seasonalHighlightPlaces, searchQuery, placesCategory]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.products.filter((p) => {
      if (!p.available) return false;
      const matchesCat = marketCategory === 'All' || p.category === marketCategory;
      const seller = state.businesses.find((b) => b.id === p.businessId);
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (seller?.name.toLowerCase().includes(q) ?? false);
      return matchesCat && matchesQ;
    });
  }, [state.products, state.businesses, searchQuery, marketCategory]);

  const cartSummary = useMemo(() => {
    let count = 0;
    let originalTotalAed = 0;
    let totalAed = 0;
    state.cart.forEach((item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) return;
      count += item.quantity;
      const base = product.priceAed * item.quantity;
      originalTotalAed += base;
      const matched = doesOfferMatchProduct(activeOffer, product) ? activeOffer : null;
      totalAed += computeDiscountedPrice(base, matched, item.quantity).final;
    });
    return {
      count,
      originalTotalAed,
      totalAed,
      hasDiscount: totalAed < originalTotalAed,
    };
  }, [state.cart, state.products, activeOffer]);

  const selectedCustomBusinesses = useMemo(
    () =>
      customQueuedBusinessIds
        .map((id) => activeBusinesses.find((b) => b.id === id))
        .filter((b): b is Business => Boolean(b)),
    [customQueuedBusinessIds, activeBusinesses]
  );

  const placesCartSummary = useMemo(() => {
    let count = 0;
    let originalTotalAed = 0;
    let totalAed = 0;
    selectedCustomBusinesses.forEach((biz) => {
      count += 1;
      const base = getBusinessPlacePriceAed(biz, state.experiences);
      originalTotalAed += base;
      const matched = doesOfferMatchBusiness(activeOffer, biz.id) ? activeOffer : null;
      totalAed += computeDiscountedPrice(base, matched).final;
    });
    return {
      count,
      originalTotalAed,
      totalAed,
      hasDiscount: totalAed < originalTotalAed,
    };
  }, [selectedCustomBusinesses, state.experiences, activeOffer]);

  const activeFilterValue = subTab === 'marketplace' ? marketCategory : placesCategory;
  const activeFilterOptions = subTab === 'marketplace' ? productCategories : placeCategories;
  const hasActiveFilter = activeFilterValue !== 'All';

  const showCustomTrackerBar = customPlannerMode && subTab === 'businesses';
  const showDiscoverQueueBar =
    !customPlannerMode && subTab === 'businesses' && placesCartSummary.count > 0;
  const showCartBar = !customPlannerMode && subTab === 'marketplace' && cartSummary.count > 0;

  const renderPlaceCard = (biz: Business, compact = false) => {
    const isSelected = customQueuedBusinessIds.includes(biz.id);

    return (
      <button
        key={biz.id}
        type="button"
        onClick={() => onOpenBusiness(biz, 'full')}
        className={`press text-start rounded-[var(--radius-card)] overflow-hidden shadow-[var(--glass-shadow)] border flex flex-col cursor-pointer bg-white/92 backdrop-blur-md ${
          compact ? 'snap-start shrink-0 w-[12.5rem]' : 'h-full'
        } ${isSelected ? 'border-brand ring-2 ring-brand/45' : 'border-white/75'}`}
      >
        <div className={`relative w-full bg-tint overflow-hidden ${compact ? 'h-28' : 'aspect-[16/10]'}`}>
          <img
            src={biz.bannerUrl}
            alt={biz.name}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full object-cover"
          />
          {isSelected && (
            <span className="absolute top-2 end-2 w-6 h-6 rounded-full bg-primary text-on-primary grid place-items-center shadow">
              <Check className="w-3.5 h-3.5" />
            </span>
          )}
        </div>

        <div className="px-2.5 pb-2.5 pt-0 flex-1 flex flex-col justify-between gap-1 min-w-0 w-full">
          {/* Square company logo at left cross-section + rating shifted to the right */}
          <div className="relative z-10 flex items-end justify-between gap-2 -mt-5 mb-0.5">
            <CompanyLogo
              initials={biz.logoInitials}
              color={biz.logoColor}
              name={biz.name}
              size="md"
            />
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-ink tabular-nums pt-5">
              <Star className="w-3.5 h-3.5 fill-gold text-gold shrink-0" />
              <span>{biz.rating.toFixed(1)}</span>
            </span>
          </div>

          <div className="min-w-0">
            <h3 className="text-[length:var(--fs-label)] font-extrabold text-ink leading-snug line-clamp-2">
              {biz.name}
            </h3>
            <p className="text-[11px] text-muted truncate flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-brand shrink-0" />
              <span className="truncate">{biz.area}</span>
            </p>
          </div>

          <p className="text-[10px] font-semibold text-muted/90 truncate pt-0.5">
            {biz.category} · {biz.priceTier}
          </p>
        </div>
      </button>
    );
  };

  return (
    <div className={`flex flex-col gap-3 ${showCustomTrackerBar || showDiscoverQueueBar || showCartBar ? 'pb-24' : ''}`}>
      {/* Sub-view toggle + Claimed Offers Price Tag (hidden inside Custom Trip Planner Results view) */}
      {!customPlannerMode && (
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <Segmented
              label="Discover"
              value={subTab}
              onChange={(val) => {
                setSubTab(val);
                setFilterOpen(false);
              }}
              options={[
                { value: 'businesses', label: `${copy.businessesTab} (${activeBusinesses.length})` },
                {
                  value: 'marketplace',
                  label: `${copy.marketplaceTab} (${state.products.filter((p) => p.available).length})`,
                },
              ]}
            />
          </div>
          <div className="relative shrink-0">
            <IconButton
              icon={<Tag />}
              label="Claimed discounts"
              onClick={onOpenClaimedOffers}
              className={
                activeOffer
                  ? '!bg-gold !text-[#241806] !border-gold shadow-md'
                  : '!text-gold-ink'
              }
            />
            {state.redeemedOffers.length > 0 && (
              <span className="pointer-events-none absolute -top-0.5 -end-0.5 min-w-[1rem] h-4 px-1 rounded-full bg-gold text-[#241806] text-[9px] font-extrabold grid place-items-center tabular-nums">
                {state.redeemedOffers.length}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Minimalist Search Bar + Top-Right Icon Filter Dropdown (hidden in Custom Trip Planner view) */}
      {!customPlannerMode && (
        <div className="flex items-center gap-2 relative" ref={filterWrapRef}>
          <div className="glass !rounded-full px-3.5 h-10 flex-1 min-w-0 flex items-center gap-2">
            <Search className="w-4 h-4 text-muted shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                subTab === 'marketplace'
                  ? 'Search Al Dhafra products...'
                  : placesCategory === 'Preplanned Trips'
                  ? 'Search preplanned trips...'
                  : 'Search places in Al Dhafra...'
              }
              className="flex-1 min-w-0 bg-transparent text-xs text-ink placeholder:text-muted/75 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="p-1 text-muted hover:text-ink cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen((v) => !v)}
            aria-label={subTab === 'marketplace' ? 'Filter products' : 'Filter places'}
            aria-expanded={filterOpen}
            className={`relative w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
              hasActiveFilter || filterOpen
                ? 'bg-primary text-on-primary shadow-md'
                : 'glass text-ink'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {hasActiveFilter && !filterOpen && (
              <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-gold border border-white" />
            )}
          </button>

          {filterOpen && (
            <div className="absolute end-0 top-12 z-40 w-56 max-h-72 overflow-y-auto glass-strong rounded-2xl p-1.5 shadow-2xl border border-glass-border">
              {activeFilterOptions.map((cat) => {
                const selected = activeFilterValue === cat;
                const label =
                  cat === 'All'
                    ? subTab === 'marketplace'
                      ? 'All Categories'
                      : 'All Places'
                    : cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      if (subTab === 'marketplace') {
                        setMarketCategory(cat);
                      } else {
                        setPlacesCategory(cat);
                      }
                      setFilterOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2 text-start cursor-pointer transition-colors ${
                      selected
                        ? 'bg-primary text-on-primary'
                        : 'text-ink hover:bg-tint-strong'
                    }`}
                  >
                    <span className="truncate">{label}</span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Top-left back icon + "Places you'd like" heading in Custom Trip Planner view */}
      {customPlannerMode && (
        <div className="flex items-center gap-2.5 px-0.5">
          {onEditCustomQuestions && (
            <button
              type="button"
              onClick={onEditCustomQuestions}
              aria-label={copy.back}
              className="icon-btn shrink-0"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
          )}
          <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight text-ink">
            {state.language === 'ar' ? 'أماكن قد تعجبك' : "Places you'd like"}
          </h1>
        </div>
      )}

      {/* Global Order Confirmation Banner */}
      {externalNotice && (
        <div className="glass p-3 text-brand text-xs font-semibold flex items-center justify-between gap-2">
          <span>{externalNotice}</span>
          {onClearExternalNotice && (
            <button
              type="button"
              onClick={onClearExternalNotice}
              aria-label="Dismiss notice"
              className="cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* VIEW 1: CUSTOM TRIP PLANNER RESULTS GROUPED BY CHOSEN INTEREST CATEGORIES */}
      {customPlannerMode ? (
        <div className="flex flex-col gap-4">
          {customPlanFilteredGroups.map((group) => (
            <section key={group.category} className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand" />
                  <span>{group.category}</span>
                </h2>
                <span className="text-[11px] font-bold text-muted tabular-nums">
                  {group.businesses.length} left
                </span>
              </div>

              {group.businesses.length === 0 ? (
                <div className="glass p-4 text-xs text-muted">
                  No places left in {group.category} for your selected preferences.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 items-stretch">
                  {group.businesses.map((biz) => renderPlaceCard(biz))}
                </div>
              )}
            </section>
          ))}
        </div>
      ) : subTab === 'businesses' && placesCategory === 'Preplanned Trips' ? (
        /* VIEW 2: PREPLANNED WHOLE TRIPS (No extra Trip Bundles card; rich whole trip cards) */
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-1.5">
              <Luggage className="w-4 h-4 text-brand" />
              <span>Preplanned Trips ({activePackages.length})</span>
            </h2>
          </div>

          {activePackages.length === 0 ? (
            <div className="glass p-5 text-center space-y-2.5">
              <p className="text-sm font-semibold text-ink">No preplanned trips match this search</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="btn btn-primary btn-sm"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {activePackages.map((pkg) => {
                const organiser = state.businesses.find((b) => b.id === pkg.organiserBusinessId);
                const ratingVal = organiser?.rating ?? 4.9;
                const stopNames = pkg.schedule
                  .map((s) => state.businesses.find((b) => b.id === s.businessId)?.area)
                  .filter(Boolean);
                const uniqueAreas = Array.from(new Set(stopNames)).join(' → ');
                const pkgOffer = doesOfferMatchPackage(activeOffer, pkg) ? activeOffer : null;
                const pkgPrice = computeDiscountedPrice(pkg.adultPriceAed, pkgOffer);

                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => onOpenPackage(pkg)}
                    className="press text-start rounded-[var(--radius-card)] overflow-hidden shadow-[var(--glass-shadow)] border border-white/75 flex flex-col cursor-pointer bg-white/92 backdrop-blur-md"
                  >
                    <div className="relative h-36 w-full bg-tint overflow-hidden">
                      <img
                        src={pkg.coverImage}
                        alt={pkg.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="px-3.5 pb-3 pt-0 flex flex-col gap-1.5 w-full">
                      {/* Square organiser logo at left cross-section + rating on the right */}
                      <div className="relative z-10 flex items-end justify-between gap-2 -mt-5 mb-0.5">
                        <CompanyLogo
                          initials={organiser?.logoInitials ?? 'AD'}
                          color={organiser?.logoColor ?? '#154C3B'}
                          name={organiser?.name}
                          size="md"
                        />
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-ink tabular-nums pt-5">
                          <Star className="w-3.5 h-3.5 fill-gold text-gold shrink-0" />
                          <span>{ratingVal.toFixed(1)}</span>
                        </span>
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-[length:var(--fs-body)] font-extrabold text-ink leading-snug">
                          {pkg.name}
                        </h3>
                        <p className="text-xs font-bold text-brand truncate mt-0.5">
                          {organiser?.name ?? 'Al Dhafra Tours'}
                        </p>
                      </div>

                      <p className="text-xs text-ink/85 leading-relaxed line-clamp-2">
                        {pkg.description}
                      </p>

                      <div className="pt-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-muted tabular-nums">
                        <span className="truncate">
                          {uniqueAreas || `${pkg.pickupLocation} → ${pkg.returnLocation}`}
                        </span>
                        <span className="font-extrabold text-ink shrink-0 flex items-center gap-1">
                          <span>{pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'} ·</span>
                          {pkgPrice.hasDiscount ? (
                            <>
                              <span className="line-through text-muted/70">AED {pkgPrice.original}</span>
                              <span className="text-brand">AED {pkgPrice.final}</span>
                            </>
                          ) : (
                            <span>AED {pkg.adultPriceAed}</span>
                          )}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      ) : subTab === 'businesses' ? (
        /* VIEW 3: PLACES (Seasonal Highlights R-to-L + All Places Grid) */
        <div className="flex flex-col gap-3.5">
          {seasonalHighlightPlaces.length > 0 && (
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-gold" />
                  <span>Seasonal Highlights</span>
                </h2>
                <span className="text-[11px] font-semibold text-muted">← Swipe R to L</span>
              </div>

              <div
                dir="rtl"
                className="flex gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-3.5 px-3.5 pb-1"
              >
                {seasonalHighlightPlaces.map((biz) => (
                  <div key={biz.id} dir={state.language === 'ar' ? 'rtl' : 'ltr'}>
                    {renderPlaceCard(biz, true)}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-brand" />
                <span>
                  {placesCategory === 'All' && !searchQuery
                    ? 'All Al Dhafra Places'
                    : `${placesCategory === 'All' ? 'Results' : placesCategory} (${remainingPlaces.length})`}
                </span>
              </h2>
            </div>

            {remainingPlaces.length === 0 ? (
              <div className="glass p-5 text-center space-y-2.5">
                <p className="text-sm font-semibold text-ink">
                  No places in Al Dhafra match this search
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPlacesCategory('All');
                  }}
                  className="btn btn-primary btn-sm"
                >
                  Show All Places
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 items-stretch">
                {remainingPlaces.map((biz) => renderPlaceCard(biz))}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* VIEW 4: MARKETPLACE TAB */
        <div className="flex flex-col gap-3">
          {filteredProducts.length === 0 ? (
            <div className="glass p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-ink">No matching products</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setMarketCategory('All');
                }}
                className="btn btn-primary btn-sm"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 items-stretch">
              {filteredProducts.map((prod) => {
                const seller = state.businesses.find((b) => b.id === prod.businessId);
                const prodOffer = doesOfferMatchProduct(activeOffer, prod) ? activeOffer : null;
                const prodPrice = computeDiscountedPrice(prod.priceAed, prodOffer, 1);
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => onOpenProduct(prod)}
                    className="press text-start rounded-[var(--radius-card)] overflow-hidden shadow-[var(--glass-shadow)] border border-white/75 flex flex-col cursor-pointer bg-white/92 backdrop-blur-md h-full"
                  >
                    <div className="relative aspect-[16/10] w-full bg-tint overflow-hidden">
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="px-2.5 pb-2.5 pt-0 flex-1 flex flex-col justify-between gap-1 min-w-0 w-full">
                      {/* Square seller logo at left cross-section + rating shifted to the right */}
                      <div className="relative z-10 flex items-end justify-between gap-2 -mt-5 mb-0.5">
                        <CompanyLogo
                          initials={seller?.logoInitials ?? 'AD'}
                          color={seller?.logoColor ?? '#154C3B'}
                          name={seller?.name ?? 'Al Dhafra Store'}
                          size="md"
                        />
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-ink tabular-nums pt-5">
                          <Star className="w-3.5 h-3.5 fill-gold text-gold shrink-0" />
                          <span>{prod.rating.toFixed(1)}</span>
                        </span>
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-[length:var(--fs-label)] font-extrabold text-ink line-clamp-2 leading-snug">
                          {prod.name}
                        </h3>
                        <p className="text-[11px] text-muted truncate mt-0.5">
                          {seller?.name ?? 'Al Dhafra Store'}
                        </p>
                      </div>

                      <div className="pt-1 flex items-center justify-between gap-1.5 text-[11px] tabular-nums">
                        <span className="font-extrabold font-mono-num flex items-center gap-1">
                          {prodPrice.hasDiscount ? (
                            <>
                              <span className="text-muted/70 line-through">
                                AED {prodPrice.original}
                              </span>
                              <span className="text-brand">AED {prodPrice.final}</span>
                            </>
                          ) : (
                            <span className="text-brand">AED {prod.priceAed}</span>
                          )}
                        </span>
                        <span className="text-[10px] font-semibold text-muted">
                          {prod.stock > 0 ? `${prod.stock} left` : 'Sold out'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Floating Custom Trip Planner Tracker Bar (from Plan -> Discover) */}
      {showCustomTrackerBar && (
        <div className="mobile-fixed-bottom bottom-[calc(var(--h-nav)+0.75rem+env(safe-area-inset-bottom))] z-40 px-2.5 pointer-events-none">
          <div className="max-w-[var(--mobile-w)] mx-auto pointer-events-auto">
            <div className="glass-strong px-3.5 py-2.5 border border-brand/35 shadow-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-primary text-on-primary font-extrabold text-xs grid place-items-center shrink-0 tabular-nums">
                  {selectedCustomBusinesses.length}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink truncate">
                    Custom Trip · {selectedCustomBusinesses.length}{' '}
                    {selectedCustomBusinesses.length === 1 ? 'place' : 'places'} selected
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    {selectedCustomBusinesses.length > 0
                      ? selectedCustomBusinesses.map((b) => b.name).join(' · ')
                      : 'Open any place & tap Add in its profile'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={selectedCustomBusinesses.length === 0}
                onClick={onDoneCustomTrip}
                className="btn btn-primary btn-sm shrink-0"
              >
                <span>Done</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Horizontal Places Cart Bar on Places tab (opens Places Checkout) */}
      {showDiscoverQueueBar && (
        <div className="mobile-fixed-bottom bottom-[calc(var(--h-nav)+0.75rem+env(safe-area-inset-bottom))] z-40 px-2.5 pointer-events-none">
          <div className="max-w-[var(--mobile-w)] mx-auto pointer-events-auto">
            <button
              type="button"
              onClick={onOpenPlacesCheckout}
              className="press w-full glass-strong px-3.5 py-2.5 border border-brand/35 shadow-xl flex items-center justify-between gap-3 text-start cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-primary text-on-primary grid place-items-center shrink-0 relative">
                  <ShoppingBag className="w-4 h-4" />
                  <span className="absolute -top-1 -end-1 min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-gold text-[#241806] text-[10px] font-extrabold grid place-items-center tabular-nums">
                    {placesCartSummary.count}
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink truncate tabular-nums">
                    {placesCartSummary.count}{' '}
                    {placesCartSummary.count === 1 ? 'place' : 'places'} in Cart ·{' '}
                    {placesCartSummary.hasDiscount && (
                      <span className="line-through text-muted/70 me-1">
                        AED {placesCartSummary.originalTotalAed}
                      </span>
                    )}
                    <span className="text-brand">AED {placesCartSummary.totalAed}</span>
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    Tap to review places & plan trip
                  </p>
                </div>
              </div>
              <span className="btn btn-primary btn-sm shrink-0">
                <span>Checkout</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Horizontal Long Cart Bar directly above .bottom-nav */}
      {showCartBar && (
        <div className="mobile-fixed-bottom bottom-[calc(var(--h-nav)+0.75rem+env(safe-area-inset-bottom))] z-40 px-2.5 pointer-events-none">
          <div className="max-w-[var(--mobile-w)] mx-auto pointer-events-auto">
            <button
              type="button"
              onClick={onOpenCheckout}
              className="press w-full glass-strong px-3.5 py-2.5 border border-brand/35 shadow-xl flex items-center justify-between gap-3 text-start cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-primary text-on-primary grid place-items-center shrink-0 relative">
                  <ShoppingCart className="w-4 h-4" />
                  <span className="absolute -top-1 -end-1 min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-gold text-[#241806] text-[10px] font-extrabold grid place-items-center tabular-nums">
                    {cartSummary.count}
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-ink truncate tabular-nums">
                    {cartSummary.count} {cartSummary.count === 1 ? 'item' : 'items'} in Cart ·{' '}
                    {cartSummary.hasDiscount && (
                      <span className="line-through text-muted/70 me-1">
                        AED {cartSummary.originalTotalAed}
                      </span>
                    )}
                    <span className="text-brand">AED {cartSummary.totalAed}</span>
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    Tap to review products & checkout
                  </p>
                </div>
              </div>
              <span className="btn btn-primary btn-sm shrink-0">
                <span>Checkout</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
