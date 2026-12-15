import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  MessageSquarePlus,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Store,
  Tag,
} from 'lucide-react';
import { computeDiscountedPrice, doesOfferMatchProduct, useDhafra } from './DhafraContext';
import { Business, Product } from './dhafra';
import { Atmosphere } from './ui';

interface ProductProfileModalProps {
  product: Product;
  onClose: () => void;
  onOpenBusiness: (biz: Business) => void;
  onOpenClaimedOffers?: () => void;
  onOrderComplete?: (msg: string) => void;
  onAddedToCart?: () => void;
  zIndexClass?: string;
}

export function ProductProfileModal({
  product: initialProduct,
  onClose,
  onOpenBusiness,
  onOpenClaimedOffers,
  onOrderComplete,
  onAddedToCart,
  zIndexClass = 'z-[75]',
}: ProductProfileModalProps) {
  const { state, activeOffer, addToCart, placeDemoOrder, addProductReview } = useDhafra();

  // Read live version from context so reviews & stock update immediately
  const product = useMemo(
    () => state.products.find((p) => p.id === initialProduct.id) ?? initialProduct,
    [state.products, initialProduct]
  );

  const seller = useMemo(
    () => state.businesses.find((b) => b.id === product.businessId) ?? null,
    [state.businesses, product.businessId]
  );

  const matchedOffer = doesOfferMatchProduct(activeOffer, product) ? activeOffer : null;
  const unitPrice = computeDiscountedPrice(product.priceAed, matchedOffer, 1);

  const [qty, setQty] = useState(1);
  const [delivery, setDelivery] = useState(
    product.deliveryOptions?.[0] ?? 'Al Dhafra Courier'
  );
  const [reviewOpen, setReviewOpen] = useState(false);
  const [newStar, setNewStar] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const breakdown = product.ratingBreakdown ?? {
    5: Math.max(1, Math.round(product.ratingCount * 0.72)),
    4: Math.max(0, Math.round(product.ratingCount * 0.18)),
    3: Math.max(0, Math.round(product.ratingCount * 0.06)),
    2: Math.max(0, Math.round(product.ratingCount * 0.03)),
    1: Math.max(0, Math.round(product.ratingCount * 0.01)),
  };
  const totalRaters = Math.max(
    1,
    ([5, 4, 3, 2, 1] as const).reduce((sum, s) => sum + (breakdown[s] ?? 0), 0)
  );

  const specs = product.specifications ?? [
    { label: 'Origin', value: seller ? `${seller.area}, Al Dhafra` : 'Al Dhafra, UAE' },
    { label: 'Category', value: product.category },
    { label: 'Dispatch', value: 'Al Dhafra Courier & Store Collection' },
  ];

  const details = product.details ?? [
    `Crafted and fulfilled in ${seller?.area ?? 'Al Dhafra'} by verified local merchants.`,
    `Available for ${[...(product.deliveryOptions ?? ['Al Dhafra Courier'])].join(' / ')}.`,
  ];

  const reviews = product.reviews ?? [];

  const totalPrice = computeDiscountedPrice(product.priceAed * qty, matchedOffer, qty);

  return (
    <div className={`modal-bg page-enter fixed inset-0 ${zIndexClass} flex flex-col overflow-hidden`}>
      <Atmosphere />

      {/* Top Back Bar + Tag Icon */}
      <div className="absolute z-20 inset-x-0 top-0 pt-[calc(0.75rem+env(safe-area-inset-top))] px-3.5 flex items-center justify-between pointer-events-none max-w-[var(--mobile-w)] mx-auto">
        <div className="pointer-events-auto">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="icon-btn"
          >
            <ArrowLeft className="rtl:rotate-180" />
          </button>
        </div>
        <div className="pointer-events-auto flex items-center justify-end gap-2">
          {onOpenClaimedOffers && (
            <button
              type="button"
              onClick={onOpenClaimedOffers}
              aria-label="Claimed discounts"
              className={`icon-btn relative ${
                activeOffer ? '!bg-gold !text-[#241806] !border-gold shadow-md' : 'text-gold-ink'
              }`}
            >
              <Tag />
              {state.redeemedOffers.length > 0 && (
                <span className="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-gold text-[#241806] text-[9px] font-extrabold grid place-items-center">
                  {state.redeemedOffers.length}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Product Body */}
      <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain">
        <div className="relative h-[17rem] w-full bg-tint-strong">
          <img
            src={product.imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/30"
          />
        </div>

        <div className="max-w-[var(--mobile-w)] mx-auto px-3.5 -mt-6 relative flex flex-col gap-3 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
          {/* Title, Provider & Price Card */}
          <section className="glass-strong p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <span className="badge gold">{product.category}</span>
                <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight text-ink mt-1.5 leading-snug">
                  {product.name}
                </h1>
              </div>
              <div className="text-end shrink-0">
                {unitPrice.hasDiscount ? (
                  <div>
                    <p className="text-xs text-muted line-through font-mono-num">
                      AED {unitPrice.original}
                    </p>
                    <p className="text-lg font-extrabold text-brand font-mono-num">
                      AED {unitPrice.final}
                    </p>
                  </div>
                ) : (
                  <p className="text-lg font-extrabold text-brand font-mono-num">
                    AED {product.priceAed}
                  </p>
                )}
                <p className="text-[11px] text-muted tabular-nums">
                  {product.salesCount} sold
                </p>
              </div>
            </div>

            {seller && (
              <button
                type="button"
                onClick={() => onOpenBusiness(seller)}
                className="cream-subcard p-2.5 flex items-center justify-between gap-2.5 text-start cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl text-white font-bold text-xs grid place-items-center shrink-0"
                    style={{ backgroundColor: seller.logoColor }}
                  >
                    {seller.logoInitials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-muted">Provided by</p>
                    <p className="text-xs font-extrabold text-ink truncate">{seller.name}</p>
                    <p className="text-[11px] text-muted truncate">{seller.area} · Tap to view place</p>
                  </div>
                </div>
                <Store className="w-4 h-4 text-brand shrink-0" />
              </button>
            )}

            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted mb-1">
                Description
              </h2>
              <p className="text-xs text-ink/90 leading-relaxed">{product.description}</p>
            </div>
          </section>

          {/* Specifications */}
          <section className="glass p-4 space-y-2.5">
            <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight flex items-center gap-2">
              <Package className="w-4 h-4 text-brand" />
              <span>Specifications & Product Details</span>
            </h2>

            <div className="grid grid-cols-1 gap-1.5">
              {specs.map((sp) => (
                <div
                  key={sp.label}
                  className="cream-subcard px-3 py-2 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="font-semibold text-muted shrink-0">{sp.label}</span>
                  <span className="font-bold text-ink text-end truncate">{sp.value}</span>
                </div>
              ))}
            </div>

            <ul className="space-y-1.5 pt-1">
              {details.map((d, i) => (
                <li key={i} className="text-xs text-ink/85 flex items-start gap-2 leading-relaxed">
                  <Check className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Rating Breakdown (Exact counts for how many people rated each star level) & Reviews */}
          <section className="glass p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
                Ratings & Reviews
              </h2>
              <button
                type="button"
                onClick={() => setReviewOpen((v) => !v)}
                className="text-xs font-bold text-brand inline-flex items-center gap-1 cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>{reviewOpen ? 'Cancel' : 'Write Review'}</span>
              </button>
            </div>

            {/* Summary + Star Distribution Bars */}
            <div className="cream-subcard p-3 grid grid-cols-[auto_1fr] gap-4 items-center">
              <div className="text-center pe-2 border-e border-line">
                <p className="text-2xl font-extrabold text-ink font-mono-num">
                  {product.rating.toFixed(1)}
                </p>
                <div className="flex items-center justify-center gap-0.5 my-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3 h-3 ${
                        s <= Math.round(product.rating)
                          ? 'fill-gold text-gold'
                          : 'text-muted/30'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-muted font-semibold tabular-nums">
                  {totalRaters} {totalRaters === 1 ? 'rating' : 'ratings'}
                </p>
              </div>

              <div className="space-y-1">
                {([5, 4, 3, 2, 1] as const).map((starLevel) => {
                  const cnt = breakdown[starLevel] ?? 0;
                  const pct = Math.round((cnt / totalRaters) * 100);
                  return (
                    <div key={starLevel} className="flex items-center gap-2 text-[11px] tabular-nums">
                      <span className="w-6 font-bold text-ink flex items-center gap-0.5 shrink-0">
                        {starLevel}
                        <Star className="w-2.5 h-2.5 fill-gold text-gold" />
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-tint overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gold transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-9 text-end font-semibold text-muted shrink-0">
                        ({cnt})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {reviewOpen && (
              <div className="cream-subcard p-3 space-y-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setNewStar(s)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          s <= newStar ? 'fill-gold text-gold' : 'text-muted/35'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="Share your review of this product..."
                  className="field text-xs"
                />
                <button
                  type="button"
                  disabled={!newReviewText.trim()}
                  onClick={() => {
                    addProductReview(product.id, newStar, newReviewText);
                    setNewReviewText('');
                    setReviewOpen(false);
                    setToast('Your review has been published.');
                  }}
                  className="btn btn-primary btn-sm"
                >
                  Post Review
                </button>
              </div>
            )}

            <div className="space-y-2">
              {reviews.length === 0 ? (
                <p className="text-xs text-muted">Be the first to review this item.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="cream-subcard p-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-ink">{rev.reviewerName}</span>
                      <span className="text-muted tabular-nums">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3 h-3 ${
                            s <= rev.rating ? 'fill-gold text-gold' : 'text-muted/30'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-ink/90 leading-relaxed">{rev.text}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          {toast && (
            <div className="glass-strong p-3 text-xs font-bold text-brand text-center">
              {toast}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Sticky Purchase Bar */}
      <footer className="relative z-20 shrink-0 glass-strong !rounded-none !border-x-0 !border-b-0 px-3.5 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <div className="max-w-[var(--mobile-w)] mx-auto space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full glass-input grid place-items-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-extrabold font-mono-num">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="w-8 h-8 rounded-full glass-input grid place-items-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <select
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
              className="field flex-1 min-w-0 !h-8 text-xs"
            >
              {[
                ...(product.deliveryOptions ?? ['Al Dhafra Courier']),
                ...(product.collectionOptions ?? ['Store Collection']),
              ].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                addToCart(product, qty, delivery);
                setToast(`Added ${qty}× ${product.name} to cart.`);
                onOrderComplete?.(`Added ${qty}× ${product.name} to cart.`);
                if (onAddedToCart) {
                  onAddedToCart();
                } else {
                  setTimeout(() => onClose(), 320);
                }
              }}
              className="btn btn-tonal disabled:opacity-40"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => {
                placeDemoOrder(product, qty, state.visitorProfile.name, delivery);
                const msg = `Order placed: ${qty}× ${product.name} (AED ${totalPrice.final}).`;
                onOrderComplete?.(msg);
                onClose();
              }}
              className="btn btn-primary disabled:opacity-40"
            >
              <span>
                Buy Now ·{' '}
                {totalPrice.hasDiscount && (
                  <span className="line-through opacity-75 me-1">AED {totalPrice.original}</span>
                )}
                AED {totalPrice.final}
              </span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
