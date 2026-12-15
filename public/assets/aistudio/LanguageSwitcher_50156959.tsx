import React from 'react';
import { Globe } from 'lucide-react';
import { Language } from './dhafra';

interface LanguageSwitcherProps {
  language: Language;
  onChange: (lang: Language) => void;
}

export function LanguageSwitcher({ language, onChange }: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="lang-switcher-surface inline-flex items-center h-10 px-3 gap-1 text-white select-none shrink-0"
    >
      <Globe className="w-4 h-4 text-gold shrink-0" />

      <button
        type="button"
        onClick={() => onChange('en')}
        className={`min-h-[40px] px-2 text-xs tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
          language === 'en' ? 'font-bold text-white' : 'font-medium text-white/75 hover:text-white'
        }`}
      >
        EN
      </button>

      <span aria-hidden="true" className="w-[1px] h-4 bg-white/35 shrink-0" />

      <button
        type="button"
        onClick={() => onChange('ar')}
        className={`min-h-[40px] px-2 text-xs transition-colors cursor-pointer whitespace-nowrap ${
          language === 'ar' ? 'font-bold text-white' : 'font-medium text-white/75 hover:text-white'
        }`}
      >
        عربي
      </button>
    </div>
  );
}
