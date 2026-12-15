import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Filter,
  Landmark,
  Leaf,
  Palette,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Utensils,
  X,
} from 'lucide-react';
import { DISCOVER_CATEGORIES, IMG_LIWA_OASIS, IMG_SIR_BANI_YAS } from './seed';
import { IconButton, Segmented } from './ui';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { Business, BusinessCategory, Product } from './dhafra';

interface VisitorDiscoverProps {
  onOpenBusiness: (biz: Business, mode: 'half' | 'full') => void;
  onOpenOffers?: () => void;
  externalSearchTrigger?: number;
}

type SortOption = 'popular' | 'latest' | 'rating' | 'price_asc' | 'price_desc';

function CategoryGlyph({ catId, active }: { catId: BusinessCategory; active: boolean }) {
  if (catId === 'Seasonal Highlights') {
    return (
      <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
        <path d="M18 31 C18 24 18.5 18 19 13" stroke="#B48136" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M19 13 C13 9 7 9 5 13 C10 12 14.5 12.5 19 13 Z" fill="#C9923F" />
        <path d="M19 13 C14 15 10 19 9 23 C13 19.5 16 16 19 13 Z" fill="#B48136" />
        <path d="M19 13 C25 9 31 9 33 13 C28 12 23.5 12.5 19 13 Z" fill="#C9923F" />
        <path d="M19 13 C24 15 28 19 29 23 C25 19.5 22 16 19 13 Z" fill="#B48136" />
      </svg>
    );
  }
  const color = active ? '#183B32' : '#4A392B';
  if (catId === 'Food & Dining' || catId === 'Farms & Local Produce') {
    return <Utensils className="w-6 h-6" style={{ color }} />;
  }
  if (catId === 'Arts & Crafts') {
    return <Palette className="w-6 h-6" style={{ color }} />;
  }
  if (catId === 'Heritage & Culture') {
    return <Landmark className="w-6 h-6" style={{ color }} />;
  }
  if (catId === 'Shopping & Retail') {
    return <ShoppingBag className="w-6 h-6" style={{ color }} />;
  }
  if (catId === 'Hidden Gems') {
    return <Compass className="w-6 h-6" style={{ color }} />;
  }
  if (catId === 'Wellness & Leisure' || catId === 'Nature & Outdoors') {
    return <Leaf className="w-6 h-6" style={{ color }} />;
  }
  return <Sparkles className="w-6 h-6" style={{ color }} />;
}

function shortCategoryLabel(id: BusinessCategory): string {
  const map: Record<BusinessCategory, string> = {
    'Seasonal Highlights': 'Special',
    'Hidden Gems': 'Hidden Gems',
    'Food & Dining': 'Food',
    'Arts & Crafts': 'Crafts',
    'Heritage & Culture': 'Heritage',
    'Shopping & Retail': 'Shopping',
    'Farms & Local Produce': 'Farms',
    'Wellness & Leisure': 'Wellness',
    'Tours & Guides': 'Tours',
    'Nature & Outdoors': 'Nature',
    'Family & Recreation': 'Family',
    Accommodation: 'Stays',
    'Events & Seasonal Experiences': 'Events',
    Transport: 'Transport',
  };
  return map[id] ?? id;
}

export function VisitorDiscover({
  onOpenBusiness,
  onOpenOffers,
  externalSearchTrigger = 0,
}: VisitorDiscoverProps) {
  const { state, placeDemoOrder } = useDhafra();
  const copy = t(state.language);

  const [subTab, setSubTab] = useState<'businesses' | 'marketplace'>('businesses');
  const [selectedCategory, setSelectedCategory] = useState<BusinessCategory>('Seasonal Highlights');
  const [searchOpen, setSearchOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [marketCategory, setMarketCategory] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [checkoutProduct, setCheckoutProduct] = useState<Product | null>(null);
  const [checkoutQty, setCheckoutQty] = useState(1);
  const [deliveryMethod, setDeliveryMethod] = useState('Al Dhafra Courier');
  const [orderConfirmedMsg, setOrderConfirmedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (externalSearchTrigger > 0) {
      setSearchOpen((prev) => !prev);
    }
  }, [externalSearchTrigger]);

  const activeBusinesses = useMemo(
    () => state.businesses.filter((b) => b.approvalStatus === 'Active'),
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

  const displayedBusinesses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base =
      q.length > 0
        ? activeBusinesses.filter(
            (b) =>
              b.name.toLowerCase().includes(q) ||
              b.area.toLowerCase().includes(q) ||
              b.shortDescription.toLowerCase().includes(q) ||
              b.category.toLowerCase().includes(q)
          )
        : selectedCategory === 'Seasonal Highlights'
        ? activeBusinesses.filter(
            (b) => seasonalBizIds.has(b.id) || b.categories.includes('Seasonal Highlights')
          )
        : selectedCategory === 'Hidden Gems'
        ? activeBusinesses.filter(
            (b) => b.isHiddenGem || b.categories.includes('Hidden Gems')
          )
        : activeBusinesses.filter(
            (b) => b.category === selectedCategory || b.categories.includes(selectedCategory)
          );
    return base;
  }, [activeBusinesses, selectedCategory, seasonalBizIds, searchQuery]);

  const productCategories = useMemo(() => {
    const cats = new Set<string>();
    state.products.forEach((p) => {
      if (p.available) cats.add(p.category);
    });
    return ['All', ...Array.from(cats)];
  }, [state.products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;

    const list = state.products.filter((p) => {
      if (!p.available) return false;
      const matchesCat = marketCategory === 'All' || p.category === marketCategory;
      const seller = state.businesses.find((b) => b.id === p.businessId);
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (seller?.name.toLowerCase().includes(q) ?? false);
      const matchesPrice = p.priceAed >= min && p.priceAed <= max;
      return matchesCat && matchesQ && matchesPrice;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') return b.salesCount - a.salesCount;
      if (sortBy === 'latest') return b.createdAt.localeCompare(a.createdAt);
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price_asc') return a.priceAed - b.priceAed;
      return b.priceAed - a.priceAed;
    });
  }, [state.products, state.businesses, searchQuery, marketCategory, minPrice, maxPrice, sortBy]);

  return (
    <div className="flex flex-col gap-4">
      {searchOpen && (
        <div className="glass !rounded-full px-4 h-12 flex items-center gap-2.5">
          <Search className="w-5 h-5 text-muted shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              subTab === 'marketplace'
                ? 'Search chairs, shampoo, plates, phones...'
                : 'Search Al Dhafra destinations or towns...'
            }
            autoFocus
            className="flex-1 min-w-0 bg-transparent text-[length:var(--fs-body)] text-ink placeholder:text-muted/70 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear" className="icon-btn plain sm"
            >
              <X />
            </button>
          )}
        </div>
      )}

      {/* Sub-view toggle + Offers shortcut */}
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <Segmented
            label="Discover"
            value={subTab}
            onChange={setSubTab}
            options={[
              { value: 'businesses', label: copy.businessesTab },
              { value: 'marketplace', label: copy.marketplaceTab },
            ]}
          />
        </div>
        {onOpenOffers && <IconButton icon={<Tag />} label={copy.navOffers} onClick={onOpenOffers} className="!text-gold-ink" />}
      </div>

      {/* Category Strip */}
      {subTab === 'businesses' && (
        <div className="flex items-start gap-2 overflow-x-auto no-scrollbar py-1 -mx-4 px-4">
          {DISCOVER_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id && !searchQuery;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory(cat.id);
                }}
                className="press flex flex-col items-center gap-1.5 shrink-0 w-[4.5rem] cursor-pointer"
              >
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                    active
                      ? 'bg-surface-solid ring-2 ring-gold shadow-md scale-105'
                      : 'glass !rounded-full'
                  }`}
                >
                  <CategoryGlyph catId={cat.id} active={active} />
                </div>
                <span
                  className={`text-[length:var(--fs-caption)] leading-tight text-center line-clamp-2 max-w-full ${
                    active ? 'font-bold text-brand' : 'font-medium text-muted'
                  }`}
                >
                  {shortCategoryLabel(cat.id)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {subTab === 'businesses' ? (
        <div className="flex flex-col gap-4">
          {/* Featured Category Banner */}
          <button
            type="button"
            onClick={() => setSelectedCategory('Seasonal Highlights')}
            className="press relative w-full h-40 rounded-[var(--radius-card)] overflow-hidden text-start cursor-pointer shadow-[var(--glass-shadow)]"
          >
            <img
              src={selectedCategory === 'Hidden Gems' ? IMG_SIR_BANI_YAS : IMG_LIWA_OASIS}
              alt={selectedCategory}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-4 sm:p-6">
              <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight text-white leading-tight">
                {searchQuery ? `Search results (${displayedBusinesses.length})` : selectedCategory}
              </h2>
              <p className="text-[length:var(--fs-label)] text-white/85 mt-0.5">
                {selectedCategory === 'Seasonal Highlights'
                  ? "Explore what's special this season"
                  : `${displayedBusinesses.length} verified places across Al Dhafra`}
              </p>
            </div>
          </button>

          {/* Businesses Grid */}
          {displayedBusinesses.length === 0 ? (
            <div className="glass p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-ink">
                No destinations match this filter yet
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Seasonal Highlights');
                }}
                className="btn btn-primary"
              >
                Show Seasonal Highlights
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 items-stretch">
              {displayedBusinesses.map((biz) => (
                <button
                  key={biz.id}
                  type="button"
                  onClick={() => onOpenBusiness(biz, 'full')}
                  className="press text-start glass overflow-hidden grid grid-rows-[auto_1fr] h-full cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full bg-tint overflow-hidden">
                    <img
                      src={biz.bannerUrl}
                      alt={biz.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 flex flex-col justify-between gap-2 min-w-0">
                    <div>
                      <h3 className="text-[length:var(--fs-body)] font-bold text-ink leading-snug line-clamp-2 min-h-[2.6em]">
                        {biz.name}
                      </h3>
                      <p className="text-xs font-medium text-muted mt-1 flex items-center gap-1 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-gold text-gold shrink-0" />
                        <span className="font-semibold text-ink">
                          {biz.rating.toFixed(1)}
                        </span>
                        <span>({biz.reviewCount})</span>
                      </p>
                    </div>
                    <p className="text-[length:var(--fs-caption)] text-muted line-clamp-2">
                      {biz.shortDescription}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Explorer Strip */}
          <div className="relative h-32 rounded-[var(--radius-card)] overflow-hidden">
            <img
              src={IMG_SIR_BANI_YAS}
              alt="Al Dhafra Coast & Dunes"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/85 via-primary/45 to-transparent flex items-center p-4 sm:p-6">
              <div className="max-w-md text-white">
                <p className="text-[length:var(--fs-label)] font-bold text-sand">
                  Al Dhafra Explorer
                </p>
                <p className="text-[length:var(--fs-title)] font-extrabold mt-1 leading-snug">
                  Collect visit stamps at every stop for rewards & offers
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* MARKETPLACE TAB */
        <div className="flex flex-col gap-4">
          {orderConfirmedMsg && (
            <div className="p-3 glass text-brand text-xs font-semibold flex items-center justify-between gap-2">
              <span>{orderConfirmedMsg}</span>
              <button type="button" onClick={() => setOrderConfirmedMsg(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="glass p-3 flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-muted absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chairs, shampoo, phones, plates, crafts..."
                  className="field ps-10"
                />
              </div>
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <select
                  value={marketCategory}
                  onChange={(e) => setMarketCategory(e.target.value)}
                  className="field truncate"
                >
                  {productCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  className={`btn ${showFilters ? 'btn-primary' : 'btn-tonal'}`}
                >
                  <Filter className="w-4 h-4 shrink-0" />
                  <span>Filter & Sort</span>
                </button>
              </div>
            </div>

            {showFilters && (
              <div className="pt-2 border-t border-line grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-muted">Sort by</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="field"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="latest">Latest</option>
                    <option value="rating">Highest Rated</option>
                    <option value="price_asc">Lowest Price</option>
                    <option value="price_desc">Highest Price</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-muted">Min Budget (AED)</span>
                  <input
                    type="number"
                    min={0}
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="0"
                    className="field tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-muted">Max Budget (AED)</span>
                  <input
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="4000"
                    className="field tabular-nums"
                  />
                </label>
              </div>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="glass p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-ink">No matching products</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setMarketCategory('All');
                  setMinPrice('');
                  setMaxPrice('');
                }}
                className="btn btn-primary"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 items-stretch">
              {filteredProducts.map((prod) => {
                const seller = state.businesses.find((b) => b.id === prod.businessId);
                return (
                  <div
                    key={prod.id}
                    className="glass overflow-hidden grid grid-rows-[auto_1fr_auto] h-full"
                  >
                    <div className="aspect-[4/3] w-full bg-tint overflow-hidden">
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 flex flex-col justify-between gap-2 min-w-0">
                      <div>
                        <h3 className="text-[length:var(--fs-body)] font-bold line-clamp-2 leading-snug">
                          {prod.name}
                        </h3>
                        <p className="text-xs text-muted mt-1 truncate">
                          {seller?.name ?? 'Al Dhafra Store'}
                        </p>
                      </div>
                      <p className="text-xs text-muted font-mono-num flex items-center gap-1">
                        <Star className="w-3 h-3 fill-gold text-gold" />
                        <span>
                          {prod.rating.toFixed(1)} ({prod.ratingCount})
                        </span>
                      </p>
                    </div>

                    <div className="px-3 py-2.5 bg-tint border-t border-line flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-ink font-mono-num whitespace-nowrap">
                        AED {prod.priceAed}
                      </span>
                      <button
                        type="button"
                        disabled={prod.stock <= 0}
                        onClick={() => {
                          setCheckoutProduct(prod);
                          setCheckoutQty(1);
                          setDeliveryMethod(prod.deliveryOptions?.[0] ?? 'Local Pickup');
                        }}
                        className="btn btn-primary btn-sm disabled:opacity-40 whitespace-nowrap"
                      >
                        {prod.stock > 0 ? 'Buy' : 'Out'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutProduct && (
        <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
          <div className="glass rounded-t-2xl sm:rounded-2xl max-w-md w-full p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-brand" />
                Demo Checkout Preview
              </h3>
              <button
                type="button"
                onClick={() => setCheckoutProduct(null)}
                className="w-9 h-9 rounded-full cream-subcard flex items-center justify-center"
              >
                <X className="w-4 h-4 text-muted" />
              </button>
            </div>

            <div>
              <p className="text-sm font-semibold text-ink">{checkoutProduct.name}</p>
              <p className="text-xs text-muted mt-0.5">
                AED {checkoutProduct.priceAed} each · {checkoutProduct.stock} available in stock
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink">Quantity</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutQty((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full glass-input font-bold"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-mono-num text-sm font-semibold">
                    {checkoutQty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckoutQty((q) => Math.min(checkoutProduct.stock, q + 1))
                    }
                    className="w-9 h-9 rounded-full glass-input font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-muted">Delivery / Collection</span>
                <select
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                  className="w-full field"
                >
                  {[
                    ...(checkoutProduct.deliveryOptions ?? ['Al Dhafra Courier']),
                    ...(checkoutProduct.collectionOptions ?? ['Seller Collection']),
                  ].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between text-sm font-bold text-ink">
              <span>Simulated Total</span>
              <span className="font-mono-num">
                AED {checkoutProduct.priceAed * checkoutQty}
              </span>
            </div>
            <p className="text-xs text-muted">
              Prototype order only — no real payment is processed.
            </p>
            <button
              type="button"
              onClick={() => {
                placeDemoOrder(
                  checkoutProduct,
                  checkoutQty,
                  state.visitorProfile.name,
                  deliveryMethod
                );
                setOrderConfirmedMsg(
                  `Demo order confirmed: ${checkoutQty}x ${checkoutProduct.name} (AED ${
                    checkoutProduct.priceAed * checkoutQty
                  }).`
                );
                setCheckoutProduct(null);
              }}
              className="btn btn-primary btn-block"
            >
              Confirm Demo Purchase
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
