import React from 'react';

const ATHAR_LOGO_SRC = '/assets/aistudio/image_1458d3a7.png';

/** Athar (أثر) transparent logo emblem */
export function BrandMark({
  className = 'w-8 h-8',
}: {
  className?: string;
  variant?: 'onDark' | 'onLight';
}) {
  return (
    <img
      src={ATHAR_LOGO_SRC}
      alt="Athar logo"
      className={`${className} object-contain shrink-0 block drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]`}
    />
  );
}

export function BrandLogo({
  compact = false,
  tone = 'dark',
}: {
  compact?: boolean;
  tone?: 'dark' | 'light';
}) {
  const isLightText = tone === 'light';
  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <BrandMark
        className={compact ? 'w-8 h-8' : 'w-10 h-10'}
        variant={isLightText ? 'onDark' : 'onLight'}
      />
      <div className="flex flex-col leading-none text-start">
        <span
          className={`font-brand font-bold tracking-[0.14em] uppercase ${
            compact ? 'text-[12px]' : 'text-sm'
          } ${isLightText ? 'text-white' : 'text-ink'}`}
        >
          ATHAR
        </span>
        <span
          className={`font-semibold tracking-[0.06em] mt-0.5 ${
            compact ? 'text-[10px]' : 'text-[11px]'
          } ${isLightText ? 'text-gold' : 'text-brand'}`}
        >
          أثر
        </span>
      </div>
    </div>
  );
}
