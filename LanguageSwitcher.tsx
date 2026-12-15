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
      dir="ltr"
      aria-label="Language switcher"
      className="lang-switcher-surface inline-flex items-center h-9 px-3 gap-1.5 text-white select-none shrink-0"
    >
      <Globe className="w-4 h-4 text-white shrink-0" strokeWidth={1.9} />

      <button
        type="button"
        onClick={() => onChange('en')}
        className={`min-h-[36px] px-1 text-[13px] tracking-wide transition-opacity cursor-pointer whitespace-nowrap ${
          language === 'en' ? 'font-bold text-white opacity-100' : 'font-medium text-white opacity-75 hover:opacity-100'
        }`}
      >
        EN
      </button>

      <span aria-hidden="true" className="w-px h-3.5 bg-white/45 shrink-0" />

      <button
        type="button"
        onClick={() => onChange('ar')}
        className={`min-h-[36px] px-1 text-[13px] transition-opacity cursor-pointer whitespace-nowrap ${
          language === 'ar' ? 'font-bold text-white opacity-100' : 'font-medium text-white opacity-75 hover:opacity-100'
        }`}
      >
        عربي
      </button>
    </div>
  );
}
