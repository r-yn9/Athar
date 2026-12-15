import React, { useState } from 'react';
import { Bell, History, QrCode, Tag, Ticket, X } from 'lucide-react';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { IconButton, Row, RowList, Sheet } from './ui';

interface VisitorPassProps {
  onBack?: () => void;
  onOpenOffers?: () => void;
  onOpenDiscover?: () => void;
  onOpenProfile?: () => void;
  onTabChange?: (tab: string) => void;
}
function StampSealIcon({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 text-brand" fill="none">
        <path
          d="M24 38V19M24 19C19 14 14 13 10 15C14 15 18 17 20 20M24 19C29 14 34 13 38 15C34 15 30 17 28 20M24 17C20 11 16 8 11 8C16 9 20 12 22 17M24 17C28 11 32 8 37 8C32 9 28 12 26 17"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 48 48" className="w-9 h-9 text-brand" fill="none">
        <path
          d="M11 36V19H16V14H19V19H29V14H32V19H37V36H11Z"
          fill="currentColor"
          fillOpacity="0.85"
        />
        <path
          d="M20.5 36V28C20.5 26 22 24.5 24 24.5C26 24.5 27.5 26 27.5 28V36H20.5Z"
          fill="var(--c-surface-solid)"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 text-brand" fill="none">
      <path
        d="M13 35V26C13 23 15 21 17 21C19 21 20.5 18 23 18C26 18 27.5 22 30 22C31.5 22 33 17 34.5 15.5C35.2 14.8 36.8 15 37 16.5C37.2 18 35.5 20.5 34.5 23.5V35H31.5V27.5H28.5V35H25.5V27.5H19.5V35H16.5V28H13V35Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
    </svg>
  );
}

export function VisitorPass({ onOpenOffers }: VisitorPassProps) {
  const { state, collectStamp, dismissNotification } = useDhafra();
  const copy = t(state.language);
  const ar = state.language === 'ar';

  const [sheet, setSheet] = useState<null | 'history' | 'checkin' | 'vouchers'>(null);
  const [selectedBusinessForCheckIn, setSelectedBusinessForCheckIn] = useState<string>(
    state.businesses.find((b) => b.approvalStatus === 'Active')?.id ?? ''
  );
  const [simProgress, setSimProgress] = useState<number | null>(null);
  const [checkInFeedback, setCheckInFeedback] = useState<string | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const handleSimulatedVisit = () => {
    if (!selectedBusinessForCheckIn || simProgress !== null) return;
    setCheckInFeedback(null);
    setSimProgress(0);
    const start = Date.now();
    const duration = 2400;
    const iv = setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - start) / duration) * 100));
      setSimProgress(pct);
      if (pct >= 100) {
        clearInterval(iv);
        const res = collectStamp(selectedBusinessForCheckIn, 'location_demo');
        setSimProgress(null);
        setCheckInFeedback(res.message);
      }
    }, 60);
  };

  const stampTarget = 3;
  const stampsUnlocked = Math.min(stampTarget, state.stamps.length);
  const isComplete = state.stamps.length >= stampTarget;

  return (
    <>
      {/* Notifications first: they are the newest thing */}
      {state.notifications.slice(0, 2).map((notif) => (
        <div
          key={notif.id}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX !== null && Math.abs(e.changedTouches[0].clientX - touchStartX) > 60) dismissNotification(notif.id);
            setTouchStartX(null);
          }}
          className="glass-strong toast !rounded-[var(--radius-inner)] pl-4 pr-1.5 py-2 flex items-center gap-3"
        >
          <span className="w-9 h-9 rounded-full bg-success-tint text-success grid place-items-center shrink-0"><Bell className="w-4 h-4" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[length:var(--fs-label)] font-bold truncate">{notif.title}</p>
            <p className="text-[length:var(--fs-caption)] text-muted line-clamp-2">{notif.message}</p>
          </div>
          <IconButton size="sm" variant="plain" icon={<X />} label="Dismiss" onClick={() => dismissNotification(notif.id)} />
        </div>
      ))}

      {/* Points */}
      <section className="hero-card p-5">
        <div className="corner-action">
          <button type="button" aria-label={ar ? 'سجل النقاط' : 'Points history'} onClick={() => setSheet('history')} className="icon-btn sm !bg-white/15 !border-white/20 !text-white">
            <History />
          </button>
        </div>
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 drop-shadow-[0_4px_14px_rgba(255,200,90,.55)]" aria-hidden="true">
            <defs>
              <linearGradient id="passStarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE8A3" /><stop offset="55%" stopColor="#E6B85C" /><stop offset="100%" stopColor="#C99238" />
              </linearGradient>
            </defs>
            <path d="M32 6L39.6 21.5L56.8 24L44.4 36.1L47.3 53.2L32 45.1L16.7 53.2L19.6 36.1L7.2 24L24.4 21.5L32 6Z" fill="url(#passStarGrad)" stroke="#FFF4D1" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <div className="min-w-0">
            <p className="text-[length:var(--fs-label)] font-semibold text-sand">{copy.yourPoints}</p>
            <p className="text-[2.5rem] leading-none font-extrabold tracking-tight tabular-nums">
              {state.pointsBalance}
              <span className="ms-1.5 text-[length:var(--fs-body)] font-bold text-white/80">{copy.pts}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Stamps */}
      <section className="glass p-4 flex flex-col gap-4" aria-label="Stamps">
        <div className="flex items-center justify-between">
          <h2 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">{ar ? 'أختامك' : 'Your stamps'}</h2>
          <span className="badge gold tabular-nums">{stampsUnlocked} / {stampTarget}</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((idx) => {
            const collected = idx < state.stamps.length;
            const stampItem = state.stamps[idx];
            return (
              <div key={idx} className="flex flex-col items-center gap-2 min-w-0">
                <div className={`w-[4.5rem] h-[4.5rem] rounded-full grid place-items-center ${collected ? 'bg-surface-solid ring-2 ring-brand shadow-md' : 'border-2 border-dashed border-line opacity-60'}`}>
                  <StampSealIcon index={idx} />
                </div>
                <span className="text-[length:var(--fs-caption)] font-semibold text-muted text-center line-clamp-2 min-h-[2.2em]">
                  {stampItem?.businessName ?? (ar ? 'بانتظارك' : 'To collect')}
                </span>
              </div>
            );
          })}
        </div>

        {/* progress */}
        <div className="h-2 rounded-full bg-tint-strong overflow-hidden" role="progressbar" aria-valuenow={stampsUnlocked} aria-valuemin={0} aria-valuemax={stampTarget}>
          <div className="h-full rounded-full bg-gradient-to-r from-gold to-primary transition-all duration-500" style={{ width: `${(stampsUnlocked / stampTarget) * 100}%` }} />
        </div>

        <button type="button" onClick={() => setSheet('checkin')} className="btn btn-primary btn-block">
          <QrCode />
          <span>{ar ? 'تسجيل زيارة' : 'Check in'}</span>
        </button>
      </section>

      {/* Achievement */}
      <section className="hero-card p-5 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full p-1 bg-gradient-to-br from-[#FFE8A3] to-[#C99238] shrink-0 shadow-[0_6px_18px_rgba(0,0,0,.25)]">
          <div className="w-full h-full rounded-full bg-[#FFF4D9] grid place-items-center">
            <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
              <path d="M24 38V19M24 19C19 14 14 13 10 15C14 15 18 17 20 20M24 19C29 14 34 13 38 15C34 15 30 17 28 20M24 17C20 11 16 8 11 8C16 9 20 12 22 17M24 17C28 11 32 8 37 8C32 9 28 12 26 17" stroke="#4E391D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        <div className="min-w-0">
          <h3 className="text-[length:var(--fs-title)] font-extrabold tracking-tight">{isComplete ? copy.tripComplete : ar ? 'واصل الاستكشاف!' : 'Keep exploring!'}</h3>
          <p className="text-[length:var(--fs-label)] text-sand mt-0.5">
            {isComplete
              ? copy.tripCompleteSub
              : ar
                ? `اجمع ${stampTarget - state.stamps.length} أختام لفتح شارة المستكشف`
                : `Collect ${stampTarget - state.stamps.length} more to unlock your explorer badge`}
          </p>
        </div>
      </section>

      {/* Rewards */}
      <RowList>
        {onOpenOffers && <Row icon={<Tag />} title={ar ? 'تصفح المكافآت' : 'Browse rewards'} onClick={onOpenOffers} />}
        <Row icon={<Ticket />} title={ar ? 'قسائمي' : 'My vouchers'} value={String(state.redeemedOffers.length)} onClick={() => setSheet('vouchers')} />
        <Row icon={<Bell />} title={copy.stayConnected} value={ar ? 'العروض والفعاليات' : 'Offers & events'} onClick={onOpenOffers} />
      </RowList>

      {/* Sheets */}
      <Sheet open={sheet === 'history'} onClose={() => setSheet(null)} title={ar ? 'سجل النقاط' : 'Points history'}>
        <div className="flex flex-col gap-2">
          {state.pointTransactions.map((tx) => (
            <div key={tx.id} className="cream-subcard px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[length:var(--fs-body)] font-semibold truncate">{tx.title}</p>
                <p className="text-[length:var(--fs-caption)] text-muted">{tx.date}</p>
              </div>
              <span className={`font-extrabold tabular-nums shrink-0 ${tx.delta >= 0 ? 'text-success' : 'text-gold-ink'}`}>
                {tx.delta >= 0 ? `+${tx.delta}` : tx.delta}
              </span>
            </div>
          ))}
        </div>
      </Sheet>

      <Sheet open={sheet === 'vouchers'} onClose={() => setSheet(null)} title={ar ? 'قسائمي' : 'My vouchers'}>
        {state.redeemedOffers.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center gap-3">
            <Ticket className="w-8 h-8 text-muted" />
            <p className="text-[length:var(--fs-body)] text-muted">{ar ? 'لا توجد قسائم بعد' : 'No vouchers yet. Redeem a reward to see it here.'}</p>
            {onOpenOffers && <button type="button" className="btn btn-primary" onClick={() => { setSheet(null); onOpenOffers(); }}>{ar ? 'تصفح المكافآت' : 'Browse rewards'}</button>}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {state.redeemedOffers.map((v) => (
              <div key={v.id} className="cream-subcard p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[length:var(--fs-body)] font-bold truncate">{v.offerName}</p>
                  <p className="text-[length:var(--fs-caption)] text-muted">{ar ? 'تم الاستبدال' : 'Redeemed'} {v.redeemedAt}</p>
                </div>
                <span className="badge gold tabular-nums text-[length:var(--fs-label)] !h-8 px-3">{v.voucherCode}</span>
              </div>
            ))}
          </div>
        )}
      </Sheet>

      <Sheet open={sheet === 'checkin'} onClose={() => { setSheet(null); setCheckInFeedback(null); }} title={ar ? 'تسجيل زيارة' : 'Check in'}>
        <div className="flex flex-col gap-3">
          <p className="text-[length:var(--fs-label)] text-muted">
            {ar ? 'محاكاة سريعة لقاعدة التحقق من الموقع لمدة 10 دقائق.' : 'A fast demo of the 10-minute on-site check. Pick a place and collect its stamp.'}
          </p>
          <select value={selectedBusinessForCheckIn} onChange={(e) => setSelectedBusinessForCheckIn(e.target.value)} className="field" aria-label="Place">
            {state.businesses.filter((b) => b.approvalStatus === 'Active').map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.area})</option>
            ))}
          </select>
          <button type="button" disabled={simProgress !== null} onClick={handleSimulatedVisit} className="btn btn-primary btn-block">
            {simProgress !== null ? `${ar ? 'جارٍ التحقق' : 'Verifying'} ${simProgress}%` : ar ? 'اجمع الختم (+15 نقطة)' : 'Collect stamp (+15 pts)'}
          </button>
          {simProgress !== null && (
            <div className="h-2 rounded-full bg-tint-strong overflow-hidden">
              <div className="h-full bg-primary transition-all duration-75" style={{ width: `${simProgress}%` }} />
            </div>
          )}
          {checkInFeedback && <p className="badge success !h-auto py-2 px-3 text-[length:var(--fs-label)] justify-center text-center">{checkInFeedback}</p>}
        </div>
      </Sheet>
    </>
  );
}
