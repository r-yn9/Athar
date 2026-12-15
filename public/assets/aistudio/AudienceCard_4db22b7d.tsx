import React from 'react';
import { ChevronRight } from 'lucide-react';

interface AudienceCardProps {
  headingLine1: string;
  headingLine2: string;
  bullets: readonly string[];
  icon: React.ReactNode;
  onClick: () => void;
  isRtl?: boolean;
}

export function AudienceCard({ headingLine1, headingLine2, bullets, icon, onClick, isRtl = false }: AudienceCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-start audience-card-surface px-4 py-3.5 flex items-center gap-4 cursor-pointer min-h-[5.25rem]"
    >
      <span className="w-12 h-12 rounded-2xl bg-white/12 border border-white/15 grid place-items-center shrink-0 text-gold">
        {icon}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[length:var(--fs-title)] font-extrabold text-white leading-tight tracking-tight">
          {headingLine1} {headingLine2}
        </span>
        <span className="block mt-0.5 text-[length:var(--fs-label)] text-white/75 font-medium leading-snug">
          {bullets.join(' · ')}
        </span>
      </span>

      <ChevronRight className={`w-5 h-5 text-white/70 shrink-0 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
    </button>
  );
}
