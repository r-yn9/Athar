import React, { useMemo, useRef, useState } from 'react';
import { Award, Bell, CalendarPlus, ChevronRight, History, Tag, Ticket } from 'lucide-react';
import { IMG_REWARDS_HERO, STAMP_CATALOG } from './seed';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { StampBadgeIcon } from './StampCollectionModal';
import { Row, RowList, Sheet } from './ui';

interface VisitorPassProps {
  onBack?: () => void;
  onOpenOffers?: () => void;
  onOpenClaimedOffers?: () => void;
  onOpenAllStamps?: () => void;
  onOpenPlanGuide?: () => void;
  onShowGuideToast?: (message: string) => void;
  onOpenDiscover?: () => void;
  onOpenProfile?: () => void;
  onTabChange?: (tab: string) => void;
}

const CARD_HEIGHT_PX = 68;
const PEEK_PX = 10;

export function VisitorPass({
  onOpenOffers,
  onOpenClaimedOffers,
  onOpenAllStamps,
  onOpenPlanGuide,
  onShowGuideToast,
  onTabChange,
}: VisitorPassProps) {
  const { state, activeOffer, dismissNotification } = useDhafra();
  const copy = t(state.language);
  const ar = state.language === 'ar';

  const [sheet, setSheet] = useState<null | 'history' | 'vouchers'>(null);

  // Interactive swipe-to-dismiss deck state for stacked notifications
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dismissAnimDir, setDismissAnimDir] = useState<0 | -1 | 1>(0);
  const swipeStart = useRef<{ x: number; dx: number; active: boolean } | null>(null);

  const visibleNotifs = useMemo(() => state.notifications.slice(0, 4), [state.notifications]);
  const stackCount = visibleNotifs.length;
  const deckHeight = stackCount > 0 ? CARD_HEIGHT_PX + (stackCount - 1) * PEEK_PX : 0;

  const acquiredIds = useMemo(() => {
    const set = new Set<string>();
    state.stamps.forEach((s) => {
      if (s.stampDefId) {
        set.add(s.stampDefId);
      } else {
        const match = STAMP_CATALOG.find((d) => d.businessId === s.businessId);
        if (match) set.add(match.id);
      }
    });
    return set;
  }, [state.stamps]);

  const totalStamps = STAMP_CATALOG.length;
  const acquiredCount = STAMP_CATALOG.filter((d) => acquiredIds.has(d.id)).length;
  const isComplete = acquiredCount >= totalStamps;

  // Preview 3 stamps in the Pass summary card: acquired ones first, then next upcoming ones
  const previewStamps = useMemo(() => {
    const acquired = STAMP_CATALOG.filter((d) => acquiredIds.has(d.id));
    const upcoming = STAMP_CATALOG.filter((d) => !acquiredIds.has(d.id));
    return [...acquired, ...upcoming].slice(0, 3);
  }, [acquiredIds]);

  const frontNotifId = visibleNotifs[0]?.id ?? null;

  const triggerSwipeDismiss = (dir: -1 | 1, notifId: string) => {
    setDismissAnimDir(dir);
    setIsDragging(false);
    setTimeout(() => {
      dismissNotification(notifId);
      setDragX(0);
      setDismissAnimDir(0);
    }, 170);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dismissAnimDir !== 0 || !frontNotifId) return;
    swipeStart.current = { x: e.clientX, dx: 0, active: true };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeStart.current?.active || dismissAnimDir !== 0) return;
    const dx = e.clientX - swipeStart.current.x;
    swipeStart.current.dx = dx;
    setDragX(dx);
  };

  const handlePointerUp = () => {
    if (!swipeStart.current?.active || !frontNotifId) return;
    const finalDx = swipeStart.current.dx;
    swipeStart.current = null;
    if (Math.abs(finalDx) >= 52) {
      triggerSwipeDismiss(finalDx >= 0 ? 1 : -1, frontNotifId);
    } else {
      setIsDragging(false);
      setDragX(0);
    }
  };

  return (
    <>
      {/* Stacked Layered Notifications: cards behind peek slightly from the top; swipe left or right to dismiss */}
      {stackCount > 0 && (
        <section
          aria-label={ar ? 'الإشعارات' : 'Notifications'}
          className="relative w-full select-none"
          style={{ height: `${deckHeight}px` }}
        >
          {[...visibleNotifs].reverse().map((notif, revIdx) => {
            const layerFromFront = stackCount - 1 - revIdx; // 0 = frontmost
            const isFront = layerFromFront === 0;
            const topPx = (stackCount - 1 - layerFromFront) * PEEK_PX;
            const insetPx = layerFromFront * 7;

            const translateX = isFront
              ? dismissAnimDir !== 0
                ? dismissAnimDir * 420
                : dragX
              : 0;
            const rotateDeg = isFront ? translateX * 0.025 : 0;
            const frontOpacity = isFront
              ? dismissAnimDir !== 0
                ? 0
                : Math.max(0.25, 1 - Math.abs(dragX) / 220)
              : 1;

            return (
              <div
                key={notif.id}
                onPointerDown={isFront ? handlePointerDown : undefined}
                onPointerMove={isFront ? handlePointerMove : undefined}
                onPointerUp={isFront ? handlePointerUp : undefined}
                onPointerCancel={isFront ? handlePointerUp : undefined}
                style={{
                  top: `${topPx}px`,
                  left: `${insetPx}px`,
                  right: `${insetPx}px`,
                  height: `${CARD_HEIGHT_PX}px`,
                  zIndex: 30 - layerFromFront,
                  transform: `translate3d(${translateX}px, 0, 0) rotate(${rotateDeg}deg)`,
                  opacity: frontOpacity,
                  transition:
                    isFront && isDragging
                      ? 'none'
                      : 'transform 200ms cubic-bezier(0.2, 0.85, 0.25, 1), opacity 180ms ease, top 200ms ease, left 200ms ease, right 200ms ease',
                  touchAction: isFront ? 'pan-y' : 'auto',
                }}
                className={`absolute rounded-[var(--radius-inner)] px-3 py-2 flex items-center gap-2.5 border shadow-md overflow-hidden ${
                  isFront
                    ? 'glass-strong cursor-grab active:cursor-grabbing border-glass-border'
                    : 'bg-surface-solid/95 backdrop-blur-md border-line/80 pointer-events-none'
                }`}
              >
                <span className="w-8 h-8 rounded-full bg-success-tint text-success grid place-items-center shrink-0">
                  <Bell className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[length:var(--fs-label)] font-bold truncate text-ink">
                      {notif.title}
                    </p>
                    {isFront && (
                      <span className="text-[10px] font-bold text-muted/85 shrink-0 tabular-nums">
                        {state.notifications.length > 1
                          ? `1/${state.notifications.length} · ${ar ? 'اسحب' : 'Swipe'}`
                          : ar
                          ? 'اسحب للإزالة'
                          : 'Swipe'}
                      </span>
                    )}
                  </div>
                  <p className="text-[length:var(--fs-caption)] text-muted line-clamp-1">
                    {notif.message}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Points Hero Card + Claimed Offers Tag Icon & History */}
      <section className="hero-card p-4">
        <img
          src={IMG_REWARDS_HERO}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-luminosity pointer-events-none"
        />
        <div className="corner-action z-20 flex items-center gap-1.5">
          {onOpenClaimedOffers && (
            <button
              type="button"
              aria-label={ar ? 'العروض المستلمة' : 'Claimed offers'}
              title={ar ? 'العروض المستلمة' : 'Claimed offers'}
              onClick={onOpenClaimedOffers}
              className={`icon-btn sm relative ${
                activeOffer
                  ? '!bg-gold !border-gold !text-[#241806] shadow-md'
                  : '!bg-white/15 !border-white/20 !text-white'
              }`}
            >
              <Tag />
              {state.redeemedOffers.length > 0 && (
                <span className="absolute -top-1 -end-1 min-w-[16px] h-4 px-1 rounded-full bg-gold text-[#241806] text-[9px] font-extrabold leading-none flex items-center justify-center shadow">
                  {state.redeemedOffers.length}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            aria-label={ar ? 'سجل النقاط' : 'Points history'}
            onClick={() => setSheet('history')}
            className="icon-btn sm !bg-white/15 !border-white/20 !text-white"
          >
            <History />
          </button>
        </div>
        <div className="relative z-10 flex items-center gap-3.5">
          <svg
            viewBox="0 0 64 64"
            className="w-14 h-14 shrink-0 drop-shadow-[0_4px_14px_rgba(255,200,90,.55)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="passStarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE8A3" />
                <stop offset="55%" stopColor="#E6B85C" />
                <stop offset="100%" stopColor="#C99238" />
              </linearGradient>
            </defs>
            <path
              d="M32 6L39.6 21.5L56.8 24L44.4 36.1L47.3 53.2L32 45.1L16.7 53.2L19.6 36.1L7.2 24L24.4 21.5L32 6Z"
              fill="url(#passStarGrad)"
              stroke="#FFF4D1"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <div className="min-w-0">
            <p className="text-[length:var(--fs-caption)] font-semibold text-sand">
              {copy.yourPoints}
            </p>
            <p className="text-[2.15rem] leading-none font-extrabold tracking-tight tabular-nums">
              {state.pointsBalance}
              <span className="ms-1.5 text-[length:var(--fs-body)] font-bold text-white/80">
                {copy.pts}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Clickable Stamp Collection Card ("See all" replaces "Check in", progress out of all 24 stamps) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenAllStamps?.()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenAllStamps?.();
          }
        }}
        className="glass press p-3.5 flex flex-col gap-3 cursor-pointer text-start"
        aria-label={ar ? 'مجموعة الأختام' : 'Open stamp collection'}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
            {ar ? 'أختامك' : 'Your stamps'}
          </h2>
          <span className="badge gold tabular-nums">
            {acquiredCount} / {totalStamps}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {previewStamps.map((def) => {
            const collected = acquiredIds.has(def.id);
            return (
              <div key={def.id} className="flex flex-col items-center gap-1 min-w-0">
                <div
                  className={`w-[3.75rem] h-[3.75rem] rounded-full grid place-items-center relative ${
                    collected
                      ? 'bg-surface-solid ring-2 shadow-md'
                      : 'border-2 border-dashed border-line opacity-65'
                  }`}
                  style={
                    collected
                      ? { color: def.accentColor, borderColor: def.accentColor }
                      : { color: def.accentColor }
                  }
                >
                  <StampBadgeIcon iconType={def.iconType} className="w-6 h-6" />
                  <span className="absolute -bottom-1.5 px-1.5 py-0.5 rounded-full bg-surface-solid border border-line text-[9px] font-extrabold font-mono-num text-gold-ink shadow-sm">
                    +{def.pointsReward}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-ink text-center line-clamp-1 mt-1">
                  {ar ? def.titleAr : def.title}
                </span>
              </div>
            );
          })}
        </div>

        {/* Full-collection progress bar */}
        <div
          className="h-2 rounded-full bg-tint-strong overflow-hidden"
          role="progressbar"
          aria-valuenow={acquiredCount}
          aria-valuemin={0}
          aria-valuemax={totalStamps}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold to-primary transition-all duration-500"
            style={{ width: `${Math.max(4, (acquiredCount / totalStamps) * 100)}%` }}
          />
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenAllStamps?.();
          }}
          className="btn btn-primary btn-block"
        >
          <span>{ar ? 'عرض جميع الأختام' : 'See all'}</span>
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>

      {/* Keep exploring! card */}
      <section className="hero-card p-4 flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-full p-1 bg-gradient-to-br from-[#FFE8A3] to-[#C99238] shrink-0 shadow-[0_6px_18px_rgba(0,0,0,.25)]">
          <div className="w-full h-full rounded-full bg-[#FFF4D9] grid place-items-center">
            <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" aria-hidden="true">
              <path
                d="M24 38V19M24 19C19 14 14 13 10 15C14 15 18 17 20 20M24 19C29 14 34 13 38 15C34 15 30 17 28 20M24 17C20 11 16 8 11 8C16 9 20 12 22 17M24 17C28 11 32 8 37 8C32 9 28 12 26 17"
                stroke="#4E391D"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        <div className="min-w-0">
          <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">
            {isComplete ? copy.tripComplete : ar ? 'واصل الاستكشاف!' : 'Keep exploring!'}
          </h3>
          <p className="text-[length:var(--fs-caption)] text-sand mt-0.5">
            {isComplete
              ? copy.tripCompleteSub
              : ar
              ? `اجمع ${totalStamps - acquiredCount} أختام أخرى عبر الظفرة`
              : `Collect ${totalStamps - acquiredCount} more stamps across Al Dhafra`}
          </p>
        </div>
      </section>

      {/* Redeem offers! card directly under Keep exploring! -> leads to Claimed Offers (Tag icon page) */}
      <button
        type="button"
        onClick={() => onOpenClaimedOffers?.()}
        className="glass-strong press p-3.5 flex items-center justify-between gap-3 text-start cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-gold-tint text-gold-ink grid place-items-center shrink-0">
            <Tag className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight text-ink">
              {ar ? 'استبدل العروض!' : 'Redeem offers!'}
            </h3>
            <p className="text-[length:var(--fs-caption)] text-muted mt-0.5 truncate">
              {ar
                ? `${state.redeemedOffers.length} عروض جاهزة للاستخدام أو التصفح`
                : `${state.redeemedOffers.length} claimed discounts ready to apply`}
            </p>
          </div>
        </div>
        <span className="w-8 h-8 rounded-full cream-subcard grid place-items-center text-brand shrink-0">
          <ChevronRight className="w-4 h-4 rtl:rotate-180" />
        </span>
      </button>

      {/* How-To Guide Rows */}
      <RowList>
        <Row
          icon={<Award />}
          title={ar ? 'كيف تكسب النقاط' : 'How to earn points'}
          onClick={() => {
            onOpenAllStamps?.();
            onShowGuideToast?.(
              ar ? 'احصل على المزيد من الأختام لكسب النقاط!' : 'Get more stamps to earn points!'
            );
          }}
        />
        <Row
          icon={<Tag />}
          title={ar ? 'كيف تستبدل العروض' : 'How to redeem offers'}
          onClick={() => {
            onOpenClaimedOffers?.();
            onShowGuideToast?.(
              ar ? 'استبدل العروض باستخدام النقاط!' : 'Redeem offers using points!'
            );
          }}
        />
        <Row
          icon={<CalendarPlus />}
          title={ar ? 'كيف تخطط لرحلة' : 'How to plan a trip'}
          onClick={() => {
            if (onOpenPlanGuide) {
              onOpenPlanGuide();
            } else {
              onTabChange?.('plans');
            }
            onShowGuideToast?.(
              ar
                ? 'اختر من الرحلات المخصصة أو المخططة مسبقاً للتخطيط لرحلتك!'
                : 'Choose from custom or preplanned trips to plan a journey!'
            );
          }}
        />
      </RowList>

      {/* Sheets */}
      <Sheet
        open={sheet === 'history'}
        onClose={() => setSheet(null)}
        title={ar ? 'سجل النقاط' : 'Points history'}
      >
        {state.pointTransactions.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center gap-2.5">
            <History className="w-8 h-8 text-muted" />
            <p className="text-[length:var(--fs-body)] text-muted">
              {ar
                ? 'لا يوجد سجل نقاط بعد. قم بزيارة الأماكن وجمع الأختام لكسب النقاط!'
                : 'No points history yet. Visit places and collect stamps to earn points!'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {state.pointTransactions.map((tx) => (
              <div
                key={tx.id}
                className="cream-subcard px-3.5 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[length:var(--fs-body)] font-semibold truncate">{tx.title}</p>
                  <p className="text-[length:var(--fs-caption)] text-muted">{tx.date}</p>
                </div>
                <span
                  className={`font-extrabold tabular-nums shrink-0 ${
                    tx.delta >= 0 ? 'text-success' : 'text-gold-ink'
                  }`}
                >
                  {tx.delta >= 0 ? `+${tx.delta}` : tx.delta}
                </span>
              </div>
            ))}
          </div>
        )}
      </Sheet>

      <Sheet
        open={sheet === 'vouchers'}
        onClose={() => setSheet(null)}
        title={ar ? 'قسائمي' : 'My vouchers'}
      >
        {state.redeemedOffers.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center gap-3">
            <Ticket className="w-8 h-8 text-muted" />
            <p className="text-[length:var(--fs-body)] text-muted">
              {ar ? 'لا توجد قسائم بعد' : 'No vouchers yet. Redeem a reward to see it here.'}
            </p>
            {onOpenOffers && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setSheet(null);
                  onOpenOffers();
                }}
              >
                {ar ? 'تصفح المكافآت' : 'Browse rewards'}
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {state.redeemedOffers.map((v) => (
              <div
                key={v.id}
                className="cream-subcard p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[length:var(--fs-body)] font-bold truncate">{v.offerName}</p>
                  <p className="text-[length:var(--fs-caption)] text-muted">
                    {ar ? 'تم الاستبدال' : 'Redeemed'} {v.redeemedAt}
                  </p>
                </div>
                <span className="badge gold tabular-nums text-[length:var(--fs-label)] !h-8 px-3">
                  {v.voucherCode}
                </span>
              </div>
            ))}
          </div>
        )}
      </Sheet>
    </>
  );
}
