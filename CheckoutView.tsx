import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { AL_DHAFRA_TOWNS } from './seed';
import {
  computeDiscountedPrice,
  doesOfferMatchBusiness,
  doesOfferMatchProduct,
  formatOfferBadge,
  getBusinessPlacePriceAed,
  useDhafra,
} from './DhafraContext';
import { Business, Product } from './dhafra';
import { Atmosphere } from './ui';

interface CheckoutViewProps {
  mode?: 'marketplace' | 'places';
  onClose: () => void;
  onOrderConfirmed: (message: string) => void;
  onConfirmPlacesPlan?: () => void;
  onOpenProduct?: (product: Product) => void;
  onOpenBusiness?: (biz: Business) => void;
  onOpenClaimedOffers?: () => void;
  zIndexClass?: string;
}

export function CheckoutView({
  mode = 'marketplace',
  onClose,
  onOrderConfirmed,
  onConfirmPlacesPlan,
  onOpenProduct,
  onOpenBusiness,
  onOpenClaimedOffers,
  zIndexClass = 'z-[72]',
}: CheckoutViewProps) {
  const {
    state,
    activeOffer,
    customQueuedBusinessIds,
    removeQueuedBusinessForCustomTrip,
    clearQueuedCustomTrip,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    checkoutCart,
  } = useDhafra();

  const [buyerName, setBuyerName] = useState(state.visitorProfile.name || '');
  const [deliveryTown, setDeliveryTown] = useState(
    state.customPlanDraft.startingTown || AL_DHAFRA_TOWNS[0].name
  );
  const [orderDone, setOrderDone] = useState<{ count: number; totalAed: number } | null>(null);

  const isPlacesMode = mode === 'places';

  const cartRows = useMemo(() => {
    return state.cart
      .map((item) => {
        const product = state.products.find((p) => p.id === item.productId);
        if (!product) return null;
        const seller = state.businesses.find((b) => b.id === product.businessId);
        const baseTotal = product.priceAed * item.quantity;
        const matched = doesOfferMatchProduct(activeOffer, product) ? activeOffer : null;
        const pricing = computeDiscountedPrice(baseTotal, matched, item.quantity);
        return {
          ...item,
          product,
          sellerName: seller?.name ?? 'Al Dhafra Store',
          lineTotal: pricing.final,
          originalLineTotal: pricing.original,
          lineSaved: pricing.saved,
          hasDiscount: pricing.hasDiscount,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [state.cart, state.products, state.businesses, activeOffer]);

  const placesRows = useMemo(() => {
    return customQueuedBusinessIds
      .map((bizId) => {
        const biz = state.businesses.find((b) => b.id === bizId);
        if (!biz) return null;
        const basePrice = getBusinessPlacePriceAed(biz, state.experiences);
        const matched = doesOfferMatchBusiness(activeOffer, biz.id) ? activeOffer : null;
        const pricing = computeDiscountedPrice(basePrice, matched);
        return {
          biz,
          originalPrice: pricing.original,
          finalPrice: pricing.final,
          saved: pricing.saved,
          hasDiscount: pricing.hasDiscount,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [customQueuedBusinessIds, state.businesses, state.experiences, activeOffer]);

  const totalCount = isPlacesMode
    ? placesRows.length
    : cartRows.reduce((s, r) => s + r.quantity, 0);

  const originalSubtotalAed = isPlacesMode
    ? placesRows.reduce((s, r) => s + r.originalPrice, 0)
    : cartRows.reduce((s, r) => s + r.originalLineTotal, 0);

  const totalSavedAed = isPlacesMode
    ? placesRows.reduce((s, r) => s + r.saved, 0)
    : cartRows.reduce((s, r) => s + r.lineSaved, 0);

  const finalTotalAed = isPlacesMode
    ? placesRows.reduce((s, r) => s + r.finalPrice, 0)
    : cartRows.reduce((s, r) => s + r.lineTotal, 0);

  const hasItems = isPlacesMode ? placesRows.length > 0 : cartRows.length > 0;

  return (
    <div className={`modal-bg page-enter fixed inset-0 ${zIndexClass} flex flex-col overflow-hidden`}>
      <Atmosphere />

      {/* Header */}
      <header className="relative z-20 shrink-0 glass-strong !rounded-none !border-x-0 !border-t-0 px-3.5 pt-[calc(0.65rem+env(safe-area-inset-top))] pb-2.5">
        <div className="max-w-[var(--mobile-w)] mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="icon-btn sm"
            >
              <ArrowLeft className="rtl:rotate-180" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[length:var(--fs-title)] font-extrabold text-ink truncate">
                {isPlacesMode
                  ? `Places Checkout (${totalCount} ${totalCount === 1 ? 'place' : 'places'})`
                  : `Checkout (${totalCount} ${totalCount === 1 ? 'item' : 'items'})`}
              </h1>
              <p className="text-[11px] text-muted truncate">
                {isPlacesMode ? 'Selected Al Dhafra Destinations' : 'Al Dhafra Marketplace Order'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenClaimedOffers && !orderDone && (
              <button
                type="button"
                onClick={onOpenClaimedOffers}
                aria-label="Claimed discounts"
                className={`icon-btn sm relative ${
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
            {hasItems && !orderDone && (
              <button
                type="button"
                onClick={() => {
                  if (isPlacesMode) {
                    clearQueuedCustomTrip();
                  } else {
                    clearCart();
                  }
                  onClose();
                }}
                className="text-xs font-bold text-danger px-2.5 py-1.5 rounded-full hover:bg-danger-tint cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-[var(--mobile-w)] mx-auto px-3.5 py-3 flex flex-col gap-3 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
          {!isPlacesMode && orderDone ? (
            <div className="glass-strong p-6 text-center space-y-3 my-8">
              <div className="w-14 h-14 rounded-2xl bg-success text-white mx-auto grid place-items-center shadow-sm">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="text-[length:var(--fs-headline)] font-extrabold text-ink">
                Order Confirmed
              </h2>
              <p className="text-xs text-muted leading-relaxed">
                {orderDone.count} {orderDone.count === 1 ? 'product' : 'products'} reserved for{' '}
                <strong className="text-ink">{buyerName}</strong> in {deliveryTown}. Total:{' '}
                <strong className="text-brand font-mono-num">AED {orderDone.totalAed}</strong>.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="btn btn-primary btn-block"
              >
                Back to Marketplace
              </button>
            </div>
          ) : !hasItems ? (
            <div className="glass p-6 text-center space-y-3 my-8">
              <ShoppingBag className="w-8 h-8 text-muted mx-auto" />
              <p className="text-sm font-bold text-ink">
                {isPlacesMode ? 'Your places cart is empty' : 'Your cart is empty'}
              </p>
              <button type="button" onClick={onClose} className="btn btn-primary">
                {isPlacesMode ? 'Browse Places' : 'Browse Marketplace'}
              </button>
            </div>
          ) : isPlacesMode ? (
            <>
              {/* Places Added (No descriptions, concise rows) */}
              <section className="glass p-3.5 space-y-2.5">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">
                  Places in Your Cart ({placesRows.length})
                </h2>

                <div className="flex flex-col gap-2">
                  {placesRows.map((row) => (
                    <div
                      key={row.biz.id}
                      className="cream-subcard p-2.5 flex items-center gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenBusiness?.(row.biz)}
                        className="w-16 h-16 rounded-xl overflow-hidden bg-tint shrink-0 cursor-pointer"
                      >
                        <img
                          src={row.biz.bannerUrl}
                          alt={row.biz.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onOpenBusiness?.(row.biz)}
                          className="text-start w-full cursor-pointer"
                        >
                          <p className="text-xs font-extrabold text-ink truncate">
                            {row.biz.name}
                          </p>
                        </button>
                        <p className="text-[11px] text-muted truncate">
                          {row.biz.area} · {row.biz.category}
                        </p>
                        <p className="text-xs font-bold text-brand font-mono-num mt-0.5 flex flex-wrap items-center gap-1.5">
                          {row.hasDiscount && (
                            <span className="text-muted line-through">AED {row.originalPrice}</span>
                          )}
                          <span className="text-brand font-extrabold">AED {row.finalPrice}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeQueuedBusinessForCustomTrip(row.biz.id)}
                        aria-label={`Remove ${row.biz.name}`}
                        className="text-danger p-1.5 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Places Estimate Breakdown */}
              <section className="glass p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between text-muted">
                  <span>Places ({placesRows.length})</span>
                  <span className="font-mono-num font-bold text-ink">AED {originalSubtotalAed}</span>
                </div>
                {totalSavedAed > 0 && activeOffer && (
                  <div className="flex items-center justify-between text-success">
                    <span className="truncate pe-2">
                      Offer Applied ({formatOfferBadge(activeOffer)})
                    </span>
                    <span className="font-mono-num font-extrabold shrink-0">
                      -AED {totalSavedAed}
                    </span>
                  </div>
                )}
                <div className="pt-2 border-t border-line flex items-center justify-between text-sm font-extrabold text-ink">
                  <span>Estimated Total</span>
                  <span className="font-mono-num flex items-center gap-2">
                    {totalSavedAed > 0 && (
                      <span className="text-xs text-muted line-through">
                        AED {originalSubtotalAed}
                      </span>
                    )}
                    <span className="text-brand">AED {finalTotalAed}</span>
                  </span>
                </div>
              </section>
            </>
          ) : (
            <>
              {/* Every Product Added (No descriptions) */}
              <section className="glass p-3.5 space-y-2.5">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted">
                  Items in Your Cart ({cartRows.length})
                </h2>

                <div className="flex flex-col gap-2">
                  {cartRows.map((row) => (
                    <div
                      key={row.productId}
                      className="cream-subcard p-2.5 flex items-center gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProduct?.(row.product)}
                        className="w-16 h-16 rounded-xl overflow-hidden bg-tint shrink-0 cursor-pointer"
                      >
                        <img
                          src={row.product.imageUrl}
                          alt={row.product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onOpenProduct?.(row.product)}
                          className="text-start w-full cursor-pointer"
                        >
                          <p className="text-xs font-extrabold text-ink truncate">
                            {row.product.name}
                          </p>
                        </button>
                        <p className="text-[11px] text-muted truncate">{row.sellerName}</p>
                        <p className="text-xs font-bold text-brand font-mono-num mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span>AED {row.product.priceAed} × {row.quantity} =</span>
                          {row.hasDiscount && (
                            <span className="text-muted line-through">AED {row.originalLineTotal}</span>
                          )}
                          <span className="text-brand font-extrabold">AED {row.lineTotal}</span>
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => removeFromCart(row.productId)}
                          aria-label="Remove item"
                          className="text-danger p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(row.productId, row.quantity - 1)}
                            className="w-7 h-7 rounded-full bg-surface-solid border border-line grid place-items-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold tabular-nums">
                            {row.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(row.productId, row.quantity + 1)}
                            className="w-7 h-7 rounded-full bg-surface-solid border border-line grid place-items-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Delivery Details */}
              <section className="glass p-3.5 space-y-2.5 text-xs">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand" />
                  <span>Al Dhafra Delivery Details</span>
                </h2>
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-ink">Recipient Name</span>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Your name"
                    className="field"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-ink">Delivery Town (Al Dhafra)</span>
                  <select
                    value={deliveryTown}
                    onChange={(e) => setDeliveryTown(e.target.value)}
                    className="field"
                  >
                    {AL_DHAFRA_TOWNS.map((tItem) => (
                      <option key={tItem.name} value={tItem.name}>
                        {tItem.name}
                      </option>
                    ))}
                  </select>
                </label>
              </section>

              {/* Price Breakdown */}
              <section className="glass p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between text-muted">
                  <span>Items ({totalCount})</span>
                  <span className="font-mono-num font-bold text-ink">AED {originalSubtotalAed}</span>
                </div>
                {totalSavedAed > 0 && activeOffer && (
                  <div className="flex items-center justify-between text-success">
                    <span className="truncate pe-2">
                      Offer Applied ({formatOfferBadge(activeOffer)})
                    </span>
                    <span className="font-mono-num font-extrabold shrink-0">
                      -AED {totalSavedAed}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-muted">
                  <span>Al Dhafra Local Courier</span>
                  <span className="font-bold text-success">Complimentary</span>
                </div>
                <div className="pt-2 border-t border-line flex items-center justify-between text-sm font-extrabold text-ink">
                  <span>Order Total</span>
                  <span className="font-mono-num flex items-center gap-2">
                    {totalSavedAed > 0 && (
                      <span className="text-xs text-muted line-through">
                        AED {originalSubtotalAed}
                      </span>
                    )}
                    <span className="text-brand">AED {finalTotalAed}</span>
                  </span>
                </div>
              </section>
            </>
          )}
        </div>
      </div>

      {/* Confirm Footer */}
      {hasItems && !orderDone && (
        <footer className="relative z-20 shrink-0 glass-strong !rounded-none !border-x-0 !border-b-0 px-3.5 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]">
          <div className="max-w-[var(--mobile-w)] mx-auto">
            {isPlacesMode ? (
              <button
                type="button"
                onClick={() => onConfirmPlacesPlan?.()}
                className="btn btn-primary btn-block"
              >
                <CalendarCheck className="w-4 h-4 shrink-0" />
                <span>
                  Confirm & Plan Trip ·{' '}
                  {totalSavedAed > 0 && (
                    <span className="line-through opacity-75 me-1">AED {originalSubtotalAed}</span>
                  )}
                  AED {finalTotalAed}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const res = checkoutCart(buyerName.trim() || 'Al Dhafra Visitor');
                  if (res.ok) {
                    setOrderDone({ count: res.orderCount, totalAed: res.totalAed });
                    onOrderConfirmed(
                      `Order confirmed: ${res.orderCount} items purchased (AED ${res.totalAed}).`
                    );
                  }
                }}
                className="btn btn-primary btn-block"
              >
                <span>
                  Confirm Order ·{' '}
                  {totalSavedAed > 0 && (
                    <span className="line-through opacity-75 me-1">AED {originalSubtotalAed}</span>
                  )}
                  AED {finalTotalAed}
                </span>
              </button>
            )}
          </div>
        </footer>
      )}
    </div>
  );
}
