import React from 'react';

interface HeroSectionProps {
  line1: string;
  line2: string;
}

export function HeroSection({ line1, line2 }: HeroSectionProps) {
  return (
    <section className="flex flex-col items-center justify-center text-center pt-1 pb-2 px-2 select-none">
      <h1 className="welcome-title-float flex flex-col items-center [text-wrap:balance]">
        <span className="font-brand text-[2.1rem] leading-[1.08] font-bold tracking-[-0.015em] text-white [text-shadow:0_2px_16px_rgba(12,30,22,0.68),0_1px_3px_rgba(12,30,22,0.52)]">
          {line1}
        </span>
        <span className="font-brand text-[2.5rem] leading-[1.04] font-bold tracking-[-0.02em] text-white [text-shadow:0_2px_16px_rgba(12,30,22,0.68),0_1px_3px_rgba(12,30,22,0.52)]">
          {line2}
        </span>
      </h1>
      <div
        aria-hidden="true"
        className="w-16 h-[2px] rounded-full bg-[#F2C265] shadow-[0_1px_8px_rgba(12,30,22,0.45)] mt-3"
      />
    </section>
  );
}
