import React from 'react';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex flex-col items-center text-center select-none shrink-0 gap-1">
      <svg
        viewBox="0 0 176 74"
        className={compact ? 'w-20 h-8' : 'w-28 h-12'}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="duneLightGrad" x1="16" y1="54" x2="148" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D7AA58" />
            <stop offset="52%" stopColor="#EBD29B" />
            <stop offset="100%" stopColor="#C99642" />
          </linearGradient>
          <linearGradient id="duneRidgeGrad" x1="70" y1="22" x2="132" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C5923F" />
            <stop offset="100%" stopColor="#9C6F26" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        <path
          d="M28 53 C56 38 78 24 102 31 C116 35 129 44 148 53"
          stroke="#C99642"
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />
        <path
          d="M6 62 C36 53 60 32 82 28 C100 25 117 45 142 54 C154 58 164 60 172 62 C136 56 108 46 84 44 C61 42 35 55 6 62 Z"
          fill="url(#duneLightGrad)"
        />
        <path
          d="M82 28 C94 31 106 43 128 54 C110 49 92 43 72 44 C78 36 80 31 82 28 Z"
          fill="url(#duneRidgeGrad)"
          fillOpacity="0.82"
        />

        <g transform="translate(115, 7)">
          <path
            d="M17 44 C17 34 17.8 24 18.5 14"
            stroke="#183B32"
            strokeWidth="2.9"
            strokeLinecap="round"
          />
          <path d="M18.5 14 C12 9 4 9 0 14 C6 12.5 12 13 18.5 14 Z" fill="#183B32" />
          <path d="M18.5 14 C11 5 4 2 2 5 C7.5 6.5 13 9.5 18.5 14 Z" fill="#183B32" />
          <path d="M18.5 14 C16 6 12 1 9 0.5 C13 3.5 16 8.5 18.5 14 Z" fill="#183B32" />
          <path d="M18.5 14 C21 6 25 2 28 1 C24.5 4.5 21.5 9 18.5 14 Z" fill="#183B32" />
          <path d="M18.5 14 C25 8 33 7 36 10.5 C30 10.5 24 11.5 18.5 14 Z" fill="#183B32" />
          <path d="M18.5 14 C26 12.5 32 15.5 34 20 C29 17 24 15.5 18.5 14 Z" fill="#183B32" />
          <path d="M18.5 14 C13 14.5 7 17.5 4 22 C9 18.5 13.5 16.5 18.5 14 Z" fill="#183B32" />
        </g>
      </svg>

      <div
        className={`font-brand uppercase text-[#183B32] leading-tight tracking-[0.14em] ${
          compact ? 'text-[10px]' : 'text-xs'
        }`}
      >
        <div className="font-semibold">DHAFRA</div>
        <div className="font-medium">CONNECT</div>
      </div>
    </div>
  );
}
