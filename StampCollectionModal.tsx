import React, { useMemo, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  Award,
  BookOpen,
  Building2,
  Castle,
  Check,
  Coffee,
  Compass,
  Droplets,
  Flame,
  Flower2,
  Footprints,
  Gem,
  MapPin,
  Mountain,
  Palmtree,
  Shell,
  Sparkles,
  Sun,
  Trees,
  UtensilsCrossed,
  Waves,
} from 'lucide-react';
import { StampDefinition, StampIconType } from './dhafra';
import { STAMP_CATALOG } from './seed';
import { useDhafra } from './DhafraContext';
import { Atmosphere } from './ui';

export function StampBadgeIcon({
  iconType,
  className = 'w-6 h-6',
}: {
  iconType: StampIconType;
  className?: string;
}) {
  switch (iconType) {
    case 'fort':
      return <Castle className={className} strokeWidth={2.1} />;
    case 'palm':
      return <Palmtree className={className} strokeWidth={2.1} />;
    case 'dune':
      return <Mountain className={className} strokeWidth={2.1} />;
    case 'coffee':
      return <Coffee className={className} strokeWidth={2.1} />;
    case 'sadu':
      return <Sparkles className={className} strokeWidth={2.1} />;
    case 'kayak':
      return <Waves className={className} strokeWidth={2.1} />;
    case 'spa':
      return <Flower2 className={className} strokeWidth={2.1} />;
    case 'solar':
      return <Sun className={className} strokeWidth={2.1} />;
    case 'lantern':
      return <Flame className={className} strokeWidth={2.1} />;
    case 'boat':
      return <Anchor className={className} strokeWidth={2.1} />;
    case 'dallah':
      return <UtensilsCrossed className={className} strokeWidth={2.1} />;
    case 'island':
      return <Trees className={className} strokeWidth={2.1} />;
    case 'pottery':
      return <Droplets className={className} strokeWidth={2.1} />;
    case 'pearl':
      return <Shell className={className} strokeWidth={2.1} />;
    case 'watchtower':
      return <Building2 className={className} strokeWidth={2.1} />;
    case 'fossil':
      return <Footprints className={className} strokeWidth={2.1} />;
    case 'falcon':
      return <Award className={className} strokeWidth={2.1} />;
    case 'camel':
      return <MapPin className={className} strokeWidth={2.1} />;
    case 'honey':
      return <Gem className={className} strokeWidth={2.1} />;
    case 'spice':
      return <BookOpen className={className} strokeWidth={2.1} />;
    case 'compass':
    default:
      return <Compass className={className} strokeWidth={2.1} />;
  }
}

interface StampCollectionModalProps {
  onClose: () => void;
  zIndexClass?: string;
}

export function StampCollectionModal({
  onClose,
  zIndexClass = 'z-[65]',
}: StampCollectionModalProps) {
  const { state } = useDhafra();
  const ar = state.language === 'ar';

  const [filter, setFilter] = useState<'all' | 'acquired' | 'locked'>('all');
  const [selectedDef, setSelectedDef] = useState<StampDefinition | null>(null);

  const acquiredMap = useMemo(() => {
    const map = new Map<string, (typeof state.stamps)[number]>();
    state.stamps.forEach((s) => {
      if (s.stampDefId) {
        map.set(s.stampDefId, s);
      } else {
        const match = STAMP_CATALOG.find((d) => d.businessId === s.businessId);
        if (match && !map.has(match.id)) map.set(match.id, s);
      }
    });
    return map;
  }, [state.stamps]);

  const acquiredCount = STAMP_CATALOG.filter((d) => acquiredMap.has(d.id)).length;
  const totalCount = STAMP_CATALOG.length;
  const remainingCount = totalCount - acquiredCount;
  const pct = totalCount > 0 ? Math.round((acquiredCount / totalCount) * 100) : 0;

  const visibleStamps = useMemo(() => {
    if (filter === 'acquired') return STAMP_CATALOG.filter((d) => acquiredMap.has(d.id));
    if (filter === 'locked') return STAMP_CATALOG.filter((d) => !acquiredMap.has(d.id));
    return STAMP_CATALOG;
  }, [filter, acquiredMap]);

  return (
    <div className={`mobile-fixed-inset ${zIndexClass} modal-bg flex flex-col overflow-hidden`}>
      <Atmosphere />

      {/* Top Sticky Bar with Back button on top left */}
      <header className="relative z-10 shrink-0 px-3.5 pt-[calc(0.65rem+env(safe-area-inset-top))] pb-2.5 flex items-center justify-between gap-2 bg-black/15 backdrop-blur-md border-b border-white/15">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={ar ? 'رجوع' : 'Back'}
            className="w-9 h-9 rounded-full bg-white/85 text-ink shadow-md flex items-center justify-center active:scale-95 transition-transform shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={2.3} />
          </button>
          <div className="min-w-0">
            <h1 className="text-[1.05rem] font-extrabold tracking-tight text-white truncate drop-shadow-sm">
              {ar ? 'مجموعة الأختام' : 'Stamp Collection'}
            </h1>
            <p className="text-[11px] font-semibold text-white/85 tabular-nums truncate">
              {ar
                ? `تم جمع ${acquiredCount} من أصل ${totalCount} ختماً`
                : `${acquiredCount} of ${totalCount} Al Dhafra stamps acquired`}
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-gold text-[#241806] text-xs font-extrabold tabular-nums shrink-0 shadow-sm">
          {acquiredCount} / {totalCount}
        </span>
      </header>

      {/* Scrollable Collection Content */}
      <div className="relative z-10 flex-1 overflow-y-auto overscroll-contain px-3.5 pt-3 pb-[calc(1.75rem+env(safe-area-inset-bottom))] flex flex-col gap-3">
        {/* Progress Summary Banner */}
        <section className="glass-strong p-3.5 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-ink">
                {ar ? 'تقدمك في استكشاف الظفرة' : 'Al Dhafra Explorer Progress'}
              </p>
              <p className="text-[11px] text-muted">
                {ar
                  ? 'تُمنح الأختام تلقائياً بمجرد وصولك إلى موقع الوجهة'
                  : 'Stamps unlock automatically when you reach each destination'}
              </p>
            </div>
            <span className="text-sm font-extrabold font-mono-num text-brand shrink-0">
              {pct}%
            </span>
          </div>

          <div
            className="h-2.5 rounded-full bg-tint-strong overflow-hidden"
            role="progressbar"
            aria-valuenow={acquiredCount}
            aria-valuemin={0}
            aria-valuemax={totalCount}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-gold to-primary transition-all duration-500"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-0.5">
            {(
              [
                ['all', ar ? `الكل (${totalCount})` : `All (${totalCount})`],
                ['acquired', ar ? `مكتسبة (${acquiredCount})` : `Acquired (${acquiredCount})`],
                ['locked', ar ? `متبقية (${remainingCount})` : `Locked (${remainingCount})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`h-8 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  filter === id
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'cream-subcard text-ink hover:bg-white/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* All 24 Stamps Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {visibleStamps.map((def) => {
            const acquired = acquiredMap.get(def.id);
            const isAcquired = Boolean(acquired);

            return (
              <button
                key={def.id}
                type="button"
                onClick={() => setSelectedDef(def)}
                className={`press text-start p-3 rounded-[var(--radius-card)] flex flex-col items-center text-center gap-2 transition-all cursor-pointer relative ${
                  isAcquired
                    ? 'glass-strong border-brand/35 shadow-md'
                    : 'glass opacity-90'
                }`}
              >
                {/* Points Badge Top Right */}
                <span
                  className={`absolute top-2 end-2 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold font-mono-num ${
                    isAcquired
                      ? 'bg-success-tint text-success'
                      : 'bg-gold-tint text-gold-ink'
                  }`}
                >
                  +{def.pointsReward} {ar ? 'ن' : 'pts'}
                </span>

                {/* Acquired check top left */}
                {isAcquired && (
                  <span className="absolute top-2 start-2 w-5 h-5 rounded-full bg-primary text-on-primary grid place-items-center shadow-sm">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                )}

                {/* Emblem Seal */}
                <div
                  className={`mt-3 w-14 h-14 rounded-full grid place-items-center relative transition-transform ${
                    isAcquired
                      ? 'bg-surface-solid shadow-md ring-2'
                      : 'border-2 border-dashed border-line bg-tint/40'
                  }`}
                  style={
                    isAcquired
                      ? {
                          color: def.accentColor,
                          boxShadow: `0 4px 14px ${def.accentColor}30`,
                          borderColor: def.accentColor,
                        }
                      : { color: def.accentColor, opacity: 0.55 }
                  }
                >
                  <StampBadgeIcon iconType={def.iconType} className="w-6 h-6" />
                </div>

                {/* Title & Requirement Text */}
                <div className="w-full space-y-1">
                  <p className="text-xs font-extrabold text-ink leading-tight line-clamp-1">
                    {ar ? def.titleAr : def.title}
                  </p>
                  <p className="text-[10px] font-bold text-brand/90 truncate">
                    {def.area}
                  </p>
                  <p className="text-[10.5px] leading-snug text-muted line-clamp-2 min-h-[2.4em]">
                    {ar ? def.requirementTextAr : def.requirementText}
                  </p>
                </div>

                <span
                  className={`mt-auto text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    isAcquired
                      ? 'bg-success-tint text-success'
                      : 'bg-tint-strong text-muted'
                  }`}
                >
                  {isAcquired
                    ? ar
                      ? `مكتسب · ${acquired?.visitDate}`
                      : `Acquired · ${acquired?.visitDate}`
                    : ar
                    ? 'يُفتح تلقائياً عند الوصول'
                    : 'Auto-unlocks on arrival'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inner Stacked Sheet for Selected Stamp Info */}
      {selectedDef && (
        <div
          className="fixed inset-0 z-30 bg-black/45 backdrop-blur-[2px] flex items-end justify-center"
          onClick={() => setSelectedDef(null)}
        >
          <div
            className="sheet-panel max-w-[var(--mobile-w)] w-full p-5 shadow-2xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-full bg-surface-solid grid place-items-center shrink-0 ring-2 ring-brand/25 shadow-sm"
                style={{ color: selectedDef.accentColor }}
              >
                <StampBadgeIcon iconType={selectedDef.iconType} className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-ink truncate">
                    {ar ? selectedDef.titleAr : selectedDef.title}
                  </h3>
                  <span className="badge gold shrink-0">+{selectedDef.pointsReward} pts</span>
                </div>
                <p className="text-xs text-muted truncate">{selectedDef.area}</p>
              </div>
            </div>

            <div className="cream-subcard p-3 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                {ar ? 'ما يجب تحقيقه' : 'How to earn this stamp'}
              </p>
              <p className="text-xs font-semibold text-ink">
                {ar ? selectedDef.requirementTextAr : selectedDef.requirementText}
              </p>
            </div>

            {acquiredMap.has(selectedDef.id) ? (
              <div className="p-3 rounded-xl bg-success-tint text-success text-xs font-bold flex items-center justify-center gap-2">
                <Check className="w-4 h-4" />
                <span>
                  {ar
                    ? `تم جمع هذا الختم (+${selectedDef.pointsReward} نقطة)`
                    : `Already acquired (+${selectedDef.pointsReward} pts earned)`}
                </span>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-tint-strong text-ink text-xs font-semibold flex items-center justify-center gap-2 text-center">
                <MapPin className="w-4 h-4 text-brand shrink-0" />
                <span>
                  {ar
                    ? `سيُمنح الختم تلقائياً عند وصولك إلى ${selectedDef.area}.`
                    : `Automatically unlocked via GPS when you reach ${selectedDef.area}.`}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedDef(null)}
              className="btn btn-tonal btn-block"
            >
              {ar ? 'رجوع للأختام' : 'Back to Stamps'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
