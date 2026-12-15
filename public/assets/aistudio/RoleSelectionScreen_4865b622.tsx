import React from 'react';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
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
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-x-clip"
    >
      <BackgroundLayer />

      <div className="relative z-10 w-full max-w-[34rem] mx-auto min-h-[100svh] flex flex-col justify-between gap-6 px-4 pt-[calc(16px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))]">
        <header className="w-full flex items-center justify-between gap-3">
          <BrandLogo />
          <LanguageSwitcher language={state.language} onChange={setLanguage} />
        </header>

        <HeroSection
          line1={copy.welcomeLine1}
          line2={copy.welcomeLine2}
          subtitle={copy.tagline}
        />

        <div className="w-full flex flex-col gap-4">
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
