import React from 'react';
import { ArrowRight } from 'lucide-react';

interface AudienceCardProps {
  headingLine1: string;
  headingLine2: string;
  bullets: readonly string[];
  icon: React.ReactNode;
  onClick: () => void;
  isRtl?: boolean;
}

export function AudienceCard({
  headingLine1,
  headingLine2,
  bullets,
  icon,
  onClick,
  isRtl = false,
}: AudienceCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-start audience-card-surface px-4 py-4 flex items-center gap-3.5 cursor-pointer"
    >
      {/* Left translucent frosted icon squircle */}
      <span className="w-[3.35rem] h-[3.35rem] rounded-[1rem] bg-white/12 border border-white/28 shadow-[inset_0_1px_1px_rgba(255,255,255,0.32)] grid place-items-center shrink-0 text-[#F4D08A]">
        {icon}
      </span>

      {/* Subtle hairline vertical divider */}
      <span
        aria-hidden="true"
        className="w-px self-stretch my-1 bg-white/26 shrink-0"
      />

      {/* 2-line title + crisp golden bullet list */}
      <span className="min-w-0 flex-1">
        <span className="block text-[1.125rem] font-bold text-white leading-[1.18] tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
          <span className="block">{headingLine1}</span>
          <span className="block">{headingLine2}</span>
        </span>

        <ul className="mt-2 space-y-0.5 text-[12.5px] font-medium text-white/90 leading-snug">
          {bullets.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[#E8B85D] mt-[0.36rem] shrink-0 shadow-[0_0_6px_rgba(232,184,93,0.45)]"
              />
              <span className="min-w-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)]">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </span>

      {/* Right frosted circular arrow button */}
      <span
        aria-hidden="true"
        className="w-9 h-9 rounded-full bg-white/18 border border-white/34 shadow-[inset_0_1px_0_rgba(255,255,255,0.42)] flex items-center justify-center text-white shrink-0"
      >
        <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} strokeWidth={2.2} />
      </span>
    </button>
  );
}
