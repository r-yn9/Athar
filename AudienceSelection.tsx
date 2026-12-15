import React from 'react';
import { Home, Luggage, Store } from 'lucide-react';
import { UserRole } from './dhafra';
import { AudienceCard } from './AudienceCard';

interface AudienceSelectionProps {
  onSelectRole: (role: UserRole) => void;
  isRtl: boolean;
  copy: {
    visitorHeading1: string;
    visitorHeading2: string;
    visitorBullets: readonly string[];
    localHeading1: string;
    localHeading2: string;
    localBullets: readonly string[];
    businessHeading1: string;
    businessHeading2: string;
    businessBullets: readonly string[];
  };
}

export function AudienceSelection({
  onSelectRole,
  isRtl,
  copy,
}: AudienceSelectionProps) {
  return (
    <div className="w-full flex flex-col gap-2.5">
      <AudienceCard
        headingLine1={copy.visitorHeading1}
        headingLine2={copy.visitorHeading2}
        bullets={copy.visitorBullets}
        onClick={() => onSelectRole('visitor')}
        isRtl={isRtl}
        icon={<Luggage className="w-7 h-7" strokeWidth={1.75} />}
      />

      <AudienceCard
        headingLine1={copy.localHeading1}
        headingLine2={copy.localHeading2}
        bullets={copy.localBullets}
        onClick={() => onSelectRole('local')}
        isRtl={isRtl}
        icon={<Home className="w-7 h-7" strokeWidth={1.75} />}
      />

      <AudienceCard
        headingLine1={copy.businessHeading1}
        headingLine2={copy.businessHeading2}
        bullets={copy.businessBullets}
        onClick={() => onSelectRole('business')}
        isRtl={isRtl}
        icon={<Store className="w-7 h-7" strokeWidth={1.75} />}
      />
    </div>
  );
}
