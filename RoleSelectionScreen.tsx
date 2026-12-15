import React from 'react';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { IMG_OASIS_PORTRAIT } from './seed';
import { AudienceSelection } from './AudienceSelection';
import { BackgroundLayer } from './BackgroundLayer';
import { BrandLogo } from './BrandLogo';
import { HeroSection } from './HeroSection';
import { LanguageSwitcher } from './LanguageSwitcher';

export function RoleSelectionScreen() {
  const { state, setRole, setLanguage } = useDhafra();
  const copy = t(state.language);
  const isRtl = state.language === 'ar';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-x-clip"
    >
      <BackgroundLayer imageUrl={IMG_OASIS_PORTRAIT} clearVeil fitToScreen />

      <div className="relative z-10 w-full max-w-[var(--mobile-w)] mx-auto min-h-[100dvh] flex flex-col justify-between gap-4 px-3.5 pt-[calc(14px+env(safe-area-inset-top))] pb-[calc(18px+env(safe-area-inset-bottom))]">
        {/* Top bar: Athar minimalist logo on left + language switcher on right */}
        <div dir="ltr" className="w-full flex items-center justify-between gap-3">
          <div className="drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)]">
            <BrandLogo compact tone="light" />
          </div>
          <LanguageSwitcher language={state.language} onChange={setLanguage} />
        </div>

        <HeroSection
          line1={copy.welcomeLine1}
          line2={copy.welcomeLine2}
        />

        <div className="w-full flex flex-col gap-3 mt-auto pb-1">
          <AudienceSelection
            onSelectRole={setRole}
            isRtl={isRtl}
            copy={{
              visitorHeading1: copy.visitorHeading1,
              visitorHeading2: copy.visitorHeading2,
              visitorBullets: copy.visitorBullets,
              localHeading1: copy.localHeading1,
              localHeading2: copy.localHeading2,
              localBullets: copy.localBullets,
              businessHeading1: copy.businessHeading1,
              businessHeading2: copy.businessHeading2,
              businessBullets: copy.businessBullets,
            }}
          />
        </div>
      </div>
    </div>
  );
}
