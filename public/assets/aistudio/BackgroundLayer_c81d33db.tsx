import React from 'react';

export const OASIS_BG_URL = '/dhafra_oasis_portrait_1797091294337.jpg';

interface BackgroundLayerProps {
  imageUrl?: string;
}

export function BackgroundLayer({ imageUrl = OASIS_BG_URL }: BackgroundLayerProps) {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-primary">
      <img
        src={imageUrl}
        alt=""
        className="w-full h-full object-cover object-center"
        referrerPolicy="no-referrer"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 40% at 100% 0%, rgba(255,214,130,.55), transparent 70%), linear-gradient(180deg, rgba(255, 243, 231, 0.78) 0%, rgba(255, 243, 231, 0.30) 34%, rgba(14, 40, 32, 0.45) 62%, rgba(10, 30, 24, 0.82) 100%)',
        }}
      />
    </div>
  );
}
