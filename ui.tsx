import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, X } from 'lucide-react';
import { IMG_BASE_BACKDROP } from './seed';
import { useDhafra } from './DhafraContext';

/* ------------------------------------------------------------------ *
 * Shared UI kit. Every screen builds from these so sizes, radii,
 * spacing and press-states are identical everywhere.
 * ------------------------------------------------------------------ */

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

/** Chevron that flips automatically in RTL. */
export function Chevron({ className = '' }: { className?: string }) {
  const { state } = useDhafra();
  return (
    <ChevronRight
      className={cx('w-4 h-4 shrink-0 text-muted', state.language === 'ar' && 'rotate-180', className)}
      aria-hidden="true"
    />
  );
}

/** Icon-only action. Always needs a label (used for screen readers + tooltip). */
export function IconButton({
  icon,
  label,
  onClick,
  variant = 'glass',
  size = 'md',
  className,
  pressed,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: (e: React.MouseEvent) => void;
  variant?: 'glass' | 'plain' | 'danger';
  size?: 'md' | 'sm';
  className?: string;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cx('icon-btn', size === 'sm' && 'sm', variant === 'plain' && 'plain', variant === 'danger' && 'plain danger', className)}
    >
      {icon}
    </button>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="section-head">
      <div className="min-w-0">
        <h2 className="truncate">{title}</h2>
        {subtitle && <p className="text-[length:var(--fs-caption)] text-muted truncate">{subtitle}</p>}
      </div>
      {action && (
        <button type="button" className="section-link" onClick={onAction}>
          {action}
          <Chevron className="text-brand" />
        </button>
      )}
    </div>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: T; label: React.ReactNode }>;
  value: T;
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Horizontally scrolling chip row (filters / categories). */
export function ChipRow({
  items,
  value,
  onChange,
}: {
  items: Array<{ id: string; label: string; icon?: React.ReactNode }>;
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-3.5 px-3.5 py-0.5" role="tablist">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          role="tab"
          aria-selected={value === it.id}
          aria-pressed={value === it.id}
          onClick={() => onChange(it.id)}
          className="chip"
        >
          {it.icon}
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('skeleton', className)} aria-hidden="true" />;
}

/** Settings-style grouped list. */
export function RowList({ children }: { children: React.ReactNode }) {
  return <div className="glass row-list">{children}</div>;
}
export function Row({
  icon,
  title,
  value,
  subtitle,
  onClick,
  danger,
  trailing,
}: {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  value?: string;
  onClick?: () => void;
  danger?: boolean;
  trailing?: React.ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} className={cx('row-item press', danger && 'text-danger')}>
      {icon && <span className={cx('row-icon', danger && '!bg-danger-tint !text-danger')}>{icon}</span>}
      <span className="flex-1 min-w-0">
        <span className="block text-[length:var(--fs-body)] font-semibold truncate">{title}</span>
        {subtitle && <span className="block text-[length:var(--fs-caption)] text-muted font-medium truncate">{subtitle}</span>}
      </span>
      {value && <span className="text-[length:var(--fs-label)] text-muted truncate max-w-[40%]">{value}</span>}
      {trailing ?? (!danger && <Chevron />)}
    </button>
  );
}

/** Bottom sheet: scrim, grabber, drag-down-to-dismiss, Esc, scroll lock. */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);
  const { state } = useDhafra();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const onStart = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, dy: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !ref.current) return;
    const dy = Math.max(0, e.clientY - drag.current.y);
    drag.current.dy = dy;
    ref.current.style.transform = `translateY(${dy}px)`;
    ref.current.style.animation = 'none';
  };
  const onEnd = () => {
    if (!drag.current || !ref.current) return;
    if (drag.current.dy > 110) onClose();
    else {
      ref.current.style.transition = 'transform 200ms ease';
      ref.current.style.transform = '';
    }
    drag.current = null;
  };

  return createPortal(
    <>
      <div className="scrim" onClick={onClose} aria-hidden="true" />
      <div ref={ref} className="sheet" role="dialog" aria-modal="true" aria-label={title} dir={state.language === 'ar' ? 'rtl' : 'ltr'}>
        <div onPointerDown={onStart} onPointerMove={onMove} onPointerUp={onEnd} onPointerCancel={onEnd} className="touch-none pt-1 pb-1 cursor-grab">
          <div className="sheet-grabber" />
        </div>
        {title && (
          <div className="flex items-center justify-between gap-3 pb-3">
            <h2 className="text-[length:var(--fs-headline)] font-extrabold tracking-tight">{title}</h2>
            <IconButton icon={<X />} label={state.language === 'ar' ? 'إغلاق' : 'Close'} onClick={onClose} size="sm" />
          </div>
        )}
        {children}
      </div>
    </>,
    document.body
  );
}

/* ---- Atmosphere: unified oasis base wallpaper + gradient veil + rising sun ---- */
export function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true">
      <img
        src={IMG_BASE_BACKDROP}
        alt=""
        className="atmosphere-img-fit"
        referrerPolicy="no-referrer"
      />
      <div className="atmosphere-veil" />
      <div className="sun" />
    </div>
  );
}

/** Writes --collapse (0..1 over 48px) and --sy (0..1 over 320px) on <html>. */
export function useScrollVars() {
  useEffect(() => {
    let raf = 0;
    const root = document.documentElement;
    const update = () => {
      raf = 0;
      const y = Math.max(0, window.scrollY);
      root.style.setProperty('--collapse', String(Math.min(1, Math.max(0, (y - 6) / 42))));
      root.style.setProperty('--sy', String(Math.min(1, y / 320)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
}

/** Square company brand emblem rendered on Discover card cross-sections and profiles. */
export function CompanyLogo({
  initials,
  color,
  name,
  size = 'md',
  className = '',
}: {
  initials?: string;
  color?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClass =
    size === 'sm'
      ? 'w-8 h-8 text-[10px] rounded-md'
      : size === 'lg'
      ? 'w-12 h-12 text-sm rounded-xl'
      : 'w-10 h-10 text-xs rounded-lg';

  return (
    <div
      title={name}
      aria-label={name ? `${name} logo` : 'Company logo'}
      className={cx(
        sizeClass,
        'relative overflow-hidden border-2 border-white shadow-[0_3px_10px_rgba(12,22,16,0.28)] flex items-center justify-center font-extrabold tracking-tight text-white shrink-0 select-none',
        className
      )}
      style={{
        background: `linear-gradient(145deg, ${color || '#154C3B'} 0%, color-mix(in oklab, ${color || '#154C3B'} 72%, #000000) 100%)`,
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/15 pointer-events-none"
      />
      <span className="relative z-10 leading-none">{initials || 'AD'}</span>
    </div>
  );
}

export { cx };
