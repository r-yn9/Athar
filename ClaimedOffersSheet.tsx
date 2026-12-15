import React, { useMemo, useState } from 'react';
import { ArrowLeft, Award, Check, ShoppingBag, Store, Tag } from 'lucide-react';
import { formatOfferBadge, useDhafra } from './DhafraContext';
import { RedeemedOffer } from './dhafra';
import { Atmosphere, Segmented } from './ui';

interface ClaimedOffersSheetProps {
  onClose: () => void;
  onUseOffer: (voucher: RedeemedOffer) => void;
  zIndexClass?: string;
}

export function ClaimedOffersSheet({
  onClose,
  onUseOffer,
  zIndexClass = 'z-[80]',
}: ClaimedOffersSheetProps) {
  const { state, activeOfferId, applyClaimedOffer, redeemOffer } = useDhafra();
  const [tab, setTab] = useState<'claimed' | 'redeem'>('claimed');
  const [feedback, setFeedback] = useState<string | null>(null);

  const productOffers = state.redeemedOffers.filter((v) => v.offerType === 'product');
  const bookingOffers = state.redeemedOffers.filter((v) => v.offerType !== 'product');

  const activeCatalogOffers = useMemo(
    () => state.offers.filter((o) => o.status === 'Active'),
    [state.offers]
  );

  const renderClaimedRow = (v: RedeemedOffer) => {
    const isProduct = v.offerType === 'product';
    const isActive = activeOfferId === v.id;

    return (
      <div
        key={v.id}
        className={`glass p-3.5 flex items-center justify-between gap-3 border transition-colors ${
          isActive ? 'border-brand ring-2 ring-brand/25 bg-success-tint/50' : 'border-line'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-tint text-gold-ink text-[10px] font-extrabold uppercase tracking-wide">
              {isProduct ? <ShoppingBag className="w-3 h-3" /> : <Store className="w-3 h-3" />}
              {isProduct ? 'Product Offer' : 'Business Booking'}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary text-[10px] font-extrabold font-mono-num">
              {formatOfferBadge(v)}
            </span>
          </div>

          <p className="text-xs font-extrabold text-ink leading-snug">{v.offerName}</p>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onUseOffer(v)}
            className={`btn btn-sm ${isActive ? 'btn-tonal text-brand' : 'btn-primary'}`}
          >
            {isActive ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Using</span>
              </>
            ) : (
              <span>Use</span>
            )}
          </button>
          {isActive && (
            <button
              type="button"
              onClick={() => applyClaimedOffer(null)}
              className="text-[10px] font-bold text-danger hover:underline cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`modal-bg page-enter mobile-fixed-inset ${zIndexClass} flex flex-col overflow-hidden`}
    >
      <Atmosphere />

      {/* Full-Page Popup Header with Top-Left Back */}
      <header className="relative z-20 shrink-0 glass-strong !rounded-none !border-x-0 !border-t-0 px-3.5 pt-[calc(0.7rem+env(safe-area-inset-top))] pb-2.5">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="icon-btn sm shrink-0"
            >
              <ArrowLeft className="rtl:rotate-180" />
            </button>
            <h1 className="text-[length:var(--fs-title)] font-extrabold text-ink truncate">
              Offers & Discounts
            </h1>
          </div>

          <span className="badge gold tabular-nums shrink-0">{state.pointsBalance} pts</span>
        </div>

        <div className="mt-2.5">
          <Segmented
            label="Offer section"
            value={tab}
            onChange={(val) => {
              setTab(val);
              setFeedback(null);
            }}
            options={[
              { value: 'claimed', label: `My Offers (${state.redeemedOffers.length})` },
              { value: 'redeem', label: `Redeem (${activeCatalogOffers.length})` },
            ]}
          />
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain px-3.5 py-3 flex flex-col gap-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        {feedback && (
          <div className="glass-strong p-3 text-xs font-bold text-brand text-center">
            {feedback}
          </div>
        )}

        {tab === 'claimed' ? (
          state.redeemedOffers.length === 0 ? (
            <div className="glass p-6 text-center space-y-3 my-6">
              <Award className="w-9 h-9 text-gold mx-auto" />
              <p className="text-sm font-extrabold text-ink">No claimed offers yet</p>
              <p className="text-xs text-muted">
                Switch to Redeem to exchange your explorer points for discounts.
              </p>
              <button
                type="button"
                onClick={() => setTab('redeem')}
                className="btn btn-primary btn-sm"
              >
                Redeem with Points
              </button>
            </div>
          ) : (
            <>
              {productOffers.length > 0 && (
                <section className="flex flex-col gap-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted px-0.5">
                    Product Offers ({productOffers.length})
                  </p>
                  <div className="flex flex-col gap-2">
                    {productOffers.map(renderClaimedRow)}
                  </div>
                </section>
              )}

              {bookingOffers.length > 0 && (
                <section className="flex flex-col gap-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted px-0.5">
                    Business Booking Offers ({bookingOffers.length})
                  </p>
                  <div className="flex flex-col gap-2">
                    {bookingOffers.map(renderClaimedRow)}
                  </div>
                </section>
              )}
            </>
          )
        ) : (
          <section className="flex flex-col gap-2">
            {activeCatalogOffers.map((offer) => {
              const isProduct = offer.offerType === 'product';
              const canAfford = state.pointsBalance >= offer.pointsCost;
              const inStock = offer.quantityRemaining > 0;
              return (
                <div
                  key={offer.id}
                  className="glass p-3.5 flex items-center justify-between gap-3 border border-line"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-tint text-gold-ink text-[10px] font-extrabold uppercase tracking-wide">
                        {isProduct ? (
                          <ShoppingBag className="w-3 h-3" />
                        ) : (
                          <Store className="w-3 h-3" />
                        )}
                        {isProduct ? 'Product Offer' : 'Business Booking'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary text-[10px] font-extrabold font-mono-num">
                        {formatOfferBadge(offer)}
                      </span>
                    </div>
                    <p className="text-xs font-extrabold text-ink leading-snug">{offer.name}</p>
                    <p className="text-[11px] font-bold font-mono-num text-gold-ink flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      <span>{offer.pointsCost} pts</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!canAfford || !inStock}
                    onClick={() => {
                      const res = redeemOffer(offer.id);
                      if (res.ok) {
                        setFeedback(`Claimed "${offer.name}"! Switched to My Offers.`);
                        setTab('claimed');
                      } else if (res.error) {
                        setFeedback(res.error);
                      }
                    }}
                    className="btn btn-primary btn-sm shrink-0 disabled:opacity-45"
                  >
                    {!inStock ? 'Sold out' : !canAfford ? 'Need pts' : 'Redeem'}
                  </button>
                </div>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}
