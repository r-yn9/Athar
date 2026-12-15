import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Star, Ticket, X } from 'lucide-react';
import { Chevron, ChipRow } from './ui';
import { IMG_CAFE_PLATTER, OFFER_CATEGORIES } from './seed';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { Offer, OfferCategory } from './dhafra';

interface VisitorOffersProps {
  onOpenPass?: () => void;
}

const OFFER_FILTER_TABS: Array<{ id: 'All' | OfferCategory; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'Food & Dining', label: 'Food' },
  { id: 'Shopping & Products', label: 'Shopping' },
  { id: 'Experiences', label: 'Experiences' },
  { id: 'Tours & Guides', label: 'Tours' },
  { id: 'Transport', label: 'Transport' },
  { id: 'Accommodation', label: 'Stay' },
  { id: 'Seasonal Offers', label: 'Seasonal' },
];

export function VisitorOffers({ onOpenPass }: VisitorOffersProps) {
  const { state, redeemOffer } = useDhafra();
  const copy = t(state.language);

  const [offerCat, setOfferCat] = useState<'All' | OfferCategory>('All');
  const [confirmOffer, setConfirmOffer] = useState<Offer | null>(null);
  const [claimedModal, setClaimedModal] = useState<{
    offerName: string;
    code: string;
    instructions: string;
  } | null>(null);
  const [redeemError, setRedeemError] = useState<string | null>(null);

  const filteredOffers = useMemo(() => {
    return state.offers.filter(
      (o) =>
        o.status === 'Active' &&
        (offerCat === 'All' || o.category === offerCat || !OFFER_CATEGORIES.includes(o.category))
    );
  }, [state.offers, offerCat]);

  const splitOfferSubtitle = (offer: Offer, bizName?: string) => {
    if (offer.description.includes('—')) {
      return offer.description.split('—')[0].trim();
    }
    return bizName ?? offer.category;
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Balance: one clear tap target to My Pass */}
      <button type="button" onClick={onOpenPass} className="press glass px-4 py-3 flex items-center gap-3 text-start cursor-pointer">
        <span className="w-10 h-10 rounded-full bg-gold-tint grid place-items-center shrink-0">
          <Star className="w-5 h-5 fill-gold text-gold" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[length:var(--fs-caption)] font-semibold text-muted">{copy.yourPoints}</span>
          <span className="block text-[length:var(--fs-title)] font-extrabold tabular-nums">
            {state.pointsBalance} {copy.pts}
          </span>
        </span>
        <Chevron />
      </button>

      <ChipRow
        items={OFFER_FILTER_TABS.map((t) => ({ id: t.id, label: t.label }))}
        value={offerCat}
        onChange={(id) => setOfferCat(id as 'All' | OfferCategory)}
      />

      {/* Offer Cards Grid */}
      {filteredOffers.length === 0 ? (
        <div className="cream-card p-6 sm:p-8 text-center space-y-3">
          <Ticket className="w-8 h-8 text-muted mx-auto" />
          <p className="text-sm font-bold text-ink">No active offers in this category yet</p>
          <button
            type="button"
            onClick={() => setOfferCat('All')}
            className="btn btn-primary btn-sm"
          >
            View All Offers
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredOffers.map((offer) => {
            const biz = state.businesses.find((b) => b.id === offer.businessId);
            const coverImg = offer.imageUrl || biz?.bannerUrl || IMG_CAFE_PLATTER;
            const subtitle = splitOfferSubtitle(offer, biz?.name);
            const canAfford = state.pointsBalance >= offer.pointsCost && offer.quantityRemaining > 0;

            return (
              <button
                key={offer.id}
                type="button"
                onClick={() => {
                  setRedeemError(null);
                  setConfirmOffer(offer);
                }}
                className="press text-start glass overflow-hidden grid grid-rows-[auto_1fr] cursor-pointer"
              >
                <div className="h-44 w-full bg-primary overflow-hidden relative">
                  <img
                    src={coverImg}
                    alt={offer.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {!canAfford && (
                    <span className="absolute top-3 end-3 px-3 h-7 inline-flex items-center rounded-full bg-black/45 backdrop-blur-md text-white text-[length:var(--fs-caption)] font-bold">
                      Need {Math.max(0, offer.pointsCost - state.pointsBalance)} more PTS
                    </span>
                  )}
                </div>

                <div className="p-4 flex flex-col justify-between gap-3 min-w-0">
                  <div className="min-w-0">
                    <h3 className="text-[length:var(--fs-body)] font-bold leading-snug line-clamp-2">
                      {offer.name}
                    </h3>
                    <p className="text-[length:var(--fs-label)] text-muted mt-1 line-clamp-1">
                      {subtitle}
                    </p>
                    <p className="text-[length:var(--fs-caption)] text-muted mt-1 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Valid until {offer.expiryDate}
                    </p>
                  </div>

                  <div className="border-t border-line pt-3 flex items-center justify-between gap-2 flex-wrap">
                    <span className="badge gold tabular-nums !h-8 px-3 text-[length:var(--fs-label)]">
                      <Star className="w-3 h-3 fill-gold text-gold" />
                      {offer.pointsCost} {copy.pts}
                    </span>

                    <span className={`btn btn-sm ${canAfford ? 'btn-primary' : 'btn-tonal'}`} aria-hidden="true">
                      {canAfford ? 'Redeem' : 'Locked'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Claimed Vouchers Strip */}
      {state.redeemedOffers.length > 0 && (
        <section className="cream-card p-4 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[length:var(--fs-body)] font-bold flex items-center gap-2">
              <Award className="w-4 h-4 text-brand shrink-0" />
              <span>Your Claimed Vouchers ({state.redeemedOffers.length})</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {state.redeemedOffers.map((v) => (
              <div key={v.id} className="p-3.5 cream-subcard space-y-1 min-w-0">
                <p className="text-xs font-bold text-ink truncate">{v.offerName}</p>
                <p className="text-base font-bold font-mono-num text-brand">
                  {v.voucherCode}
                </p>
                <p className="text-xs text-muted">
                  {v.pointsCost} PTS · Claimed {v.redeemedAt}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Confirm Offer Redemption Modal */}
      {confirmOffer && (
        <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
          <div className="sheet-panel max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">Confirm Offer Redemption</h3>
              <button
                type="button"
                onClick={() => setConfirmOffer(null)}
                className="w-9 h-9 rounded-full cream-subcard flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-ink" />
              </button>
            </div>
            <div className="p-3.5 cream-subcard space-y-1">
              <p className="text-sm font-bold text-ink">{confirmOffer.name}</p>
              <p className="text-xs text-muted leading-relaxed">{confirmOffer.description}</p>
            </div>
            <p className="text-xs text-muted">
              Deducts <strong className="font-mono-num text-ink">{confirmOffer.pointsCost} PTS</strong>{' '}
              ({state.pointsBalance} PTS → {state.pointsBalance - confirmOffer.pointsCost} PTS).{' '}
              {confirmOffer.quantityRemaining} remaining.
            </p>
            {redeemError && <p className="text-xs font-semibold text-danger">{redeemError}</p>}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmOffer(null)}
                className="h-11 rounded-full cream-subcard text-xs font-semibold text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={state.pointsBalance < confirmOffer.pointsCost || confirmOffer.quantityRemaining <= 0}
                onClick={() => {
                  const res = redeemOffer(confirmOffer.id);
                  if (res.ok && res.voucherCode) {
                    setClaimedModal({
                      offerName: confirmOffer.name,
                      code: res.voucherCode,
                      instructions: confirmOffer.instructions,
                    });
                    setConfirmOffer(null);
                  } else {
                    setRedeemError(res.error || 'Insufficient points for this offer.');
                  }
                }}
                className="btn btn-primary disabled:opacity-45"
              >
                Claim Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Claimed Voucher Modal */}
      {claimedModal && (
        <div className="scrim-wrap fixed inset-0 z-[60] bg-black/45 backdrop-blur-[3px] flex items-end justify-center">
          <div className="cream-card max-w-md w-full p-6 shadow-2xl text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-brand mx-auto" />
            <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">Reward Claimed</h3>
            <p className="text-sm text-muted">{claimedModal.offerName}</p>
            <div className="py-3 px-4 cream-subcard">
              <p className="text-2xl font-bold font-mono-num text-brand tracking-wider">
                {claimedModal.code}
              </p>
              <p className="text-xs text-muted mt-1">Demonstration redemption code</p>
            </div>
            <p className="text-xs text-muted">{claimedModal.instructions}</p>
            <button
              type="button"
              onClick={() => setClaimedModal(null)}
              className="btn btn-primary btn-block"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
