import React, { useEffect, useState } from 'react';
import { ArrowLeft, Briefcase, Check, Luggage, Star, Store, UserRound } from 'lucide-react';
import { BrandMark } from './BrandLogo';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { UserRole } from './dhafra';
import { Atmosphere, Row, RowList, Segmented, Sheet, useScrollVars } from './ui';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface AppShellProps {
  role: UserRole;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  navItems: NavItem[];
  desktopNavItems?: NavItem[];
  pageTitle?: string;
  pageSubtitle?: string;
  onBack?: () => void;
  hideChrome?: boolean;
  children: React.ReactNode;
}

/** Account / settings sheet opened from the avatar: switch experience, language, theme. */
function AccountSheet({ open, onClose, onOpenProfile }: { open: boolean; onClose: () => void; onOpenProfile: () => void }) {
  const { state, setRole, setLanguage } = useDhafra();
  const ar = state.language === 'ar';

  const roles: Array<{ id: UserRole; label: string; sub: string; icon: React.ReactNode }> = [
    { id: 'visitor', label: ar ? 'زائر' : 'Visitor', sub: ar ? 'خطط رحلتك واكسب النقاط' : 'Plan trips & earn rewards', icon: <Luggage /> },
    { id: 'local', label: ar ? 'مقيم' : 'Local', sub: ar ? 'فرص ومجتمع' : 'Opportunities & community', icon: <Briefcase /> },
    { id: 'business', label: ar ? 'صاحب عمل' : 'Business', sub: ar ? 'أدر نشاطك' : 'Manage your business', icon: <Store /> },
  ];

  return (
    <Sheet open={open} onClose={onClose} title={ar ? 'الحساب' : 'Account'}>
      <div className="flex flex-col gap-4">
        <div>
          <p className="px-1 pb-2 text-[length:var(--fs-label)] font-bold text-muted">{ar ? 'التجربة' : 'Experience'}</p>
          <RowList>
            {roles.map((r) => (
              <Row
                key={r.id}
                icon={r.icon}
                title={r.label}
                subtitle={r.sub}
                onClick={() => {
                  setRole(r.id);
                  onClose();
                }}
                trailing={state.activeRole === r.id ? <Check className="w-5 h-5 text-brand" /> : <span className="w-5" />}
              />
            ))}
          </RowList>
        </div>

        <div className="flex flex-col gap-2">
          <p className="px-1 text-[length:var(--fs-label)] font-bold text-muted">{ar ? 'اللغة' : 'Language'}</p>
          <Segmented
            label="Language"
            value={state.language}
            onChange={setLanguage}
            options={[
              { value: 'en', label: 'English' },
              { value: 'ar', label: 'العربية' },
            ]}
          />
        </div>

        <RowList>
          <Row icon={<UserRound />} title={ar ? 'ملفي الشخصي' : 'My profile'} onClick={() => { onClose(); onOpenProfile(); }} />
        </RowList>
      </div>
    </Sheet>
  );
}

export function AppShell({
  role,
  activeTab,
  onTabChange,
  navItems,
  pageTitle,
  onBack,
  hideChrome = false,
  children,
}: AppShellProps) {
  const { state } = useDhafra();
  const copy = t(state.language);
  const [accountOpen, setAccountOpen] = useState(false);
  useScrollVars();

  // New screen → start at the top, like a native app.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab, role]);

  return (
    <div data-mood={activeTab} className="relative min-h-[100svh]">
      <Atmosphere />

      {/* Permanent green top app bar: edge-to-edge sharp bar with brand/back, points, and profile */}
      {!hideChrome && (
        <header className="app-bar !rounded-none">
          <div className="relative h-[var(--h-bar)] w-full px-3.5 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label={state.language === 'ar' ? 'رجوع' : 'Back'}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center text-white active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-[1.05rem] h-[1.05rem] rtl:rotate-180" strokeWidth={2.2} />
                </button>
              )}
              <button
                type="button"
                onClick={() => (onBack ? onBack() : onTabChange('home'))}
                className="flex items-center gap-2.5 min-w-0 text-start cursor-pointer active:opacity-80 transition-opacity"
              >
                {!onBack && <BrandMark className="w-8 h-8 shrink-0" variant="onDark" />}
                <span className="text-[1.02rem] font-bold tracking-tight text-white truncate">
                  {onBack && pageTitle ? pageTitle : copy.brand}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {role === 'visitor' && (
                <button
                  type="button"
                  onClick={() => onTabChange('pass')}
                  aria-label={`${state.pointsBalance} ${copy.pts}`}
                  className="h-9 px-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] inline-flex items-center gap-1.5 text-white text-xs font-extrabold tabular-nums active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <Star className="w-3.5 h-3.5 fill-gold text-gold shrink-0" />
                  <span>{state.pointsBalance}</span>
                  <span className="text-[10px] font-bold text-white/85 uppercase">{copy.pts}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                aria-label={state.language === 'ar' ? 'الحساب' : 'Account'}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] flex items-center justify-center text-white active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <UserRound className="w-[1.125rem] h-[1.125rem]" strokeWidth={2} />
              </button>
            </div>
          </div>
        </header>
      )}

      <main
        className={
          hideChrome
            ? 'relative z-10'
            : 'relative z-10 mx-auto w-full max-w-[var(--mobile-w)] px-3.5 pt-[calc(var(--h-bar)+0.625rem+env(safe-area-inset-top))] pb-[calc(var(--h-nav)+1.75rem+env(safe-area-inset-bottom))]'
        }
      >
        <div key={activeTab} className={hideChrome ? '' : 'page-enter flex flex-col gap-3'}>
          {children}
        </div>
      </main>

      {/* Floating bottom navigation */}
      {!hideChrome && (
        <nav
          className="bottom-nav"
          aria-label="Primary"
          style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
        >
          {navItems.map((item) => {
            const active = activeTab === item.id || (item.id === 'discover' && activeTab === 'offers');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={active ? 'page' : undefined}
                className="nav-item"
              >
                <span className="pill">{item.icon}</span>
                <span className="leading-none truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <AccountSheet open={accountOpen} onClose={() => setAccountOpen(false)} onOpenProfile={() => onTabChange('profile')} />
    </div>
  );
}
