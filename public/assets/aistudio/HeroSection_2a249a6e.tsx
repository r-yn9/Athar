import React from 'react';

interface HeroSectionProps {
  line1: string;
  line2: string;
  subtitle: string;
}

export function HeroSection({ line1, line2, subtitle }: HeroSectionProps) {
  return (
    <section className="flex flex-col items-start text-start gap-3 py-4">
      <h1 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight sm:text-4xl leading-tight [text-wrap:balance]">
        <span className="block text-[1.5rem] font-bold tracking-tight text-[#173A30]/75">{line1}</span>
        <span className="block">{line2}</span>
      </h1>

      <p className="font-sans text-brand font-medium text-sm sm:text-base leading-snug max-w-md">
        {subtitle}
      </p>

      <div aria-hidden="true" className="w-16 h-[2px] rounded-full bg-gold" />
    </section>
  );
}
