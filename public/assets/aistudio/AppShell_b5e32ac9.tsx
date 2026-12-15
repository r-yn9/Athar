import React, { useEffect, useState } from 'react';
import { ArrowLeft, Briefcase, Check, Compass, Languages, Luggage, Moon, Search, Store, Sun, SunMoon, UserRound } from 'lucide-react';
import { IMG_OWNER_PORTRAIT } from './seed';
import { t } from './translations';
import { useDhafra } from './DhafraContext';
import { UserRole } from './dhafra';
import { Atmosphere, IconButton, Row, RowList, Segmented, Sheet, ThemePref, useScrollVars, useTheme } from './ui';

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
  onSearchAction?: () => void;
  hideChrome?: boolean;
  children: React.ReactNode;
}

/** Account / settings sheet opened from the avatar: switch experience, language, theme. */
function AccountSheet({ open, onClose, onOpenProfile }: { open: boolean; onClose: () => void; onOpenProfile: () => void }) {
  const { state, setRole, setLanguage } = useDhafra();
  const [theme, setTheme] = useTheme();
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

        <div className="flex flex-col gap-2">
          <p className="px-1 text-[length:var(--fs-label)] font-bold text-muted">{ar ? 'المظهر' : 'Appearance'}</p>
          <Segmented<ThemePref>
            label="Appearance"
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'auto', label: <span className="inline-flex items-center gap-1.5"><SunMoon className="w-4 h-4" />{ar ? 'تلقائي' : 'Auto'}</span> },
              { value: 'light', label: <span className="inline-flex items-center gap-1.5"><Sun className="w-4 h-4" />{ar ? 'فاتح' : 'Light'}</span> },
              { value: 'dark', label: <span className="inline-flex items-center gap-1.5"><Moon className="w-4 h-4" />{ar ? 'داكن' : 'Dark'}</span> },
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
  pageSubtitle,
  onBack,
  onSearchAction,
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

  if (hideChrome) {
    return (
      <div data-mood={activeTab} className="relative min-h-[100svh]">
        <Atmosphere />
        <div className="relative z-10">{children}</div>
      </div>
    );
  }

  return (
    <div data-mood={activeTab} className="relative min-h-[100svh]">
      <Atmosphere />

      {/* Top app bar: transparent at rest, frosted glass once you scroll */}
      <header className="app-bar">
        <div className="relative h-14 mx-auto w-full max-w-[34rem] px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {onBack && (
              <IconButton
                icon={<ArrowLeft className={state.language === 'ar' ? 'rotate-180' : ''} />}
                label={copy.back}
                onClick={onBack}
              />
            )}
            <span className="app-bar-title text-[length:var(--fs-title)] font-extrabold tracking-tight truncate" aria-hidden="true">
              {pageTitle || copy.brand}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onSearchAction && <IconButton icon={<Search />} label="Search" onClick={onSearchAction} />}
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label={state.language === 'ar' ? 'الحساب' : 'Account'}
              className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-white/80 shadow-[0_2px_10px_rgba(80,50,10,.18)] active:scale-95 transition-transform shrink-0 cursor-pointer"
            >
              <img src={IMG_OWNER_PORTRAIT} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[34rem] px-4 pt-[calc(3.5rem+env(safe-area-inset-top))] pb-[calc(var(--h-nav)+2.5rem+env(safe-area-inset-bottom))]">
        <div className="large-title px-1 pt-1 pb-4">
          <h1 className="text-[length:var(--fs-large)] leading-[1.1] font-extrabold tracking-[-0.03em] text-ink">
            {pageTitle || copy.brand}
          </h1>
          {pageSubtitle && <p className="mt-1 text-[length:var(--fs-body)] text-muted font-medium">{pageSubtitle}</p>}
        </div>
        <div key={activeTab} className="page-enter flex flex-col gap-4">
          {children}
        </div>
      </main>

      {/* Floating bottom navigation */}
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

      <AccountSheet open={accountOpen} onClose={() => setAccountOpen(false)} onOpenProfile={() => onTabChange('profile')} />
    </div>
  );
}
