import React, { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
  message?: string;
}

const SPLASH_DURATION_MS = 3000;
const FADE_START_MS = 2780;
const BG_IMAGE_SRC = '/assets/aistudio/image_7da4b4f9.png';
const LOGO_IMAGE_SRC = '/assets/aistudio/image_1458d3a7.png';
const BG_NATURAL_W = 852;
const BG_NATURAL_H = 1846;

export function computeSplashFrame(elapsedMs: number) {
  const clamped = Math.max(0, Math.min(SPLASH_DURATION_MS, elapsedMs));
  const sec = clamped / 1000;

  // Very subtle, smooth vertical float on the large centered logo (±4.5px)
  const logoOffsetY = Math.sin(sec * Math.PI * 0.9) * 4.5;

  // Continuous turning circle rotation
  const spinnerDeg = sec * 320;

  // Smooth short fade out at the end of the 3s loading window
  const screenOpacity =
    clamped >= FADE_START_MS
      ? Math.max(0, 1 - (clamped - FADE_START_MS) / (SPLASH_DURATION_MS - FADE_START_MS))
      : 1;

  return {
    logoOffsetY,
    spinnerDeg,
    screenOpacity,
  };
}

function getInitialStageBox() {
  if (typeof window === 'undefined') {
    return { width: 432, height: 936, left: 0 };
  }
  const w = window.innerWidth >= 500 ? 432 : window.innerWidth;
  const h = window.innerHeight;
  const scale = Math.max(w / BG_NATURAL_W, h / BG_NATURAL_H);
  const stageW = BG_NATURAL_W * scale;
  const stageH = BG_NATURAL_H * scale;
  return {
    width: stageW,
    height: stageH,
    left: (w - stageW) / 2,
  };
}

export function SplashScreen({ onComplete, message }: SplashScreenProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const logoRef = useRef<HTMLDivElement | null>(null);
  const spinnerRef = useRef<SVGSVGElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [stageBox, setStageBox] = useState(getInitialStageBox);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const updateStageSize = () => {
      const rect = el.getBoundingClientRect();
      const w = rect.width || window.innerWidth;
      const h = rect.height || window.innerHeight;
      const scale = Math.max(w / BG_NATURAL_W, h / BG_NATURAL_H);
      const stageW = BG_NATURAL_W * scale;
      const stageH = BG_NATURAL_H * scale;
      setStageBox({
        width: stageW,
        height: stageH,
        left: (w - stageW) / 2,
      });
    };

    updateStageSize();
    const ro = new ResizeObserver(updateStageSize);
    ro.observe(el);
    window.addEventListener('resize', updateStageSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateStageSize);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let finished = false;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const frame = computeSplashFrame(elapsed);

      if (logoRef.current) {
        logoRef.current.style.transform = `translate3d(0, ${frame.logoOffsetY.toFixed(2)}px, 0)`;
      }

      if (spinnerRef.current) {
        spinnerRef.current.style.transform = `rotate(${frame.spinnerDeg.toFixed(1)}deg)`;
      }

      if (rootRef.current) {
        rootRef.current.style.opacity = frame.screenOpacity.toFixed(3);
      }

      if (elapsed >= SPLASH_DURATION_MS) {
        if (!finished) {
          finished = true;
          onCompleteRef.current();
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading Athar"
      className="mobile-fixed-inset z-[100] overflow-hidden select-none bg-[#070B19]"
    >
      <div
        className="absolute bottom-0 pointer-events-none"
        style={{
          width: `${stageBox.width}px`,
          height: `${stageBox.height}px`,
          left: `${stageBox.left}px`,
        }}
      >
        <img
          src={BG_IMAGE_SRC}
          alt=""
          className="absolute inset-0 w-full h-full object-fill pointer-events-none"
          draggable={false}
        />

        {/* Large Centralized Athar Emblem */}
        <div
          ref={logoRef}
          className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none"
          style={{ top: '34.5%', willChange: 'transform' }}
        >
          <img
            src={LOGO_IMAGE_SRC}
            alt="Athar"
            className="w-52 h-52 object-contain drop-shadow-[0_14px_30px_rgba(0,0,0,0.62)]"
            draggable={false}
          />
        </div>

        {/* Turning Circular Golden Loading Ring */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{ top: '73.5%' }}
        >
          <svg
            ref={spinnerRef}
            viewBox="0 0 48 48"
            className="w-11 h-11 drop-shadow-[0_0_8px_rgba(255,204,112,0.55)]"
            style={{ willChange: 'transform' }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="atharSpinArc" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255, 226, 154, 0)" />
                <stop offset="55%" stopColor="rgba(255, 206, 118, 0.85)" />
                <stop offset="100%" stopColor="rgba(255, 248, 224, 1)" />
              </linearGradient>
            </defs>
            <circle
              cx="24"
              cy="24"
              r="19"
              fill="none"
              stroke="rgba(255, 210, 145, 0.16)"
              strokeWidth="2.2"
            />
            <path
              d="M 24 5 A 19 19 0 0 1 42.2 18.6"
              fill="none"
              stroke="url(#atharSpinArc)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          {message && (
            <p className="absolute top-full left-1/2 -translate-x-1/2 mt-3.5 whitespace-nowrap text-center text-sm font-semibold tracking-wide text-[#F9E8C9] drop-shadow-[0_2px_10px_rgba(0,0,0,0.72)]">
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
