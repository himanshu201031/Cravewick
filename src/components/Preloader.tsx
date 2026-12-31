import { useCallback, useEffect, useRef, useState } from 'react';
import { IMAGES } from '../data/menuData';
import { BurnTransition } from './ui/burn-transition';

interface PreloaderProps {
  onComplete: () => void;
}

const RITUAL_STEPS = [
  'Kindling babool coal embers',
  'Hand-pounding single-origin masalas',
  'Steeping Pampore kesar in warm milk',
  'Breaking the atta parda seal',
  'Dastarkhwan is ready',
] as const;

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'ready' | 'burning'>('loading');
  const [veilHandedOff, setVeilHandedOff] = useState(false);
  const [burnDuration, setBurnDuration] = useState(1650);
  const [burnOrigin, setBurnOrigin] = useState<{ x: number; y: number } | null>(null);
  const crestRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);
  const prevOverflowRef = useRef('');

  const measureCrestOrigin = useCallback(() => {
    const el = crestRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return null;
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }, []);

  const finalize = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    document.body.style.overflow = prevOverflowRef.current;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reducedMotion) {
      onComplete();
      return;
    }

    prevOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Only wait for the hero dishes; waiting for every image stalls first paint on slow networks.
    const assetUrls = [
      IMAGES.topViewBiryani,
      IMAGES.topViewMakhani,
      IMAGES.topViewSeekh,
      IMAGES.topViewMithai,
      IMAGES.topViewPulao,
    ];
    const totalTasks = assetUrls.length + 2; // images + fonts + window load
    let finishedTasks = 0;
    let allAssetsLoaded = false;

    const markTaskDone = () => {
      finishedTasks = Math.min(totalTasks, finishedTasks + 1);
      if (finishedTasks >= totalTasks) {
        allAssetsLoaded = true;
      }
    };

    // 1. Track window load (full page ready)
    const onWinLoad = () => markTaskDone();
    if (document.readyState === 'complete') {
      markTaskDone();
    } else {
      window.addEventListener('load', onWinLoad, { once: true });
    }

    // 2. Track web fonts ready
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(markTaskDone).catch(markTaskDone);
    } else {
      markTaskDone();
    }

    // 3. Track critical site image assets
    const preloaders = assetUrls.map((src) => {
      const img = new Image();
      img.decoding = 'async';
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        markTaskDone();
      };
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(done).catch(done);
        } else {
          done();
        }
      };
      img.onerror = done;
      img.src = src;
      if (img.complete) done();
      return img;
    });

    // Safety ceiling so a stalled network image never traps the visitor
    const safetyTimeout = window.setTimeout(() => {
      allAssetsLoaded = true;
      finishedTasks = totalTasks;
    }, 4200);

    const minDisplayMs = 1150;
    const startTime = performance.now();
    let displayed = 0;
    let rafId = 0;
    let readyTimer = 0;
    let triggeredExit = false;

    const finishSequence = () => {
      if (triggeredExit || completedRef.current) return;
      triggeredExit = true;
      setProgress(100);
      setPhase('ready');

      readyTimer = window.setTimeout(() => {
        if (completedRef.current) return;
        setBurnOrigin(measureCrestOrigin());
        setBurnDuration(1650);
        setPhase('burning');
      }, 260);
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const realRatio = finishedTasks / totalTasks;
      const timeRatio = Math.min(1, elapsed / minDisplayMs);

      // Hold gently under 96% until the full page, fonts & images are actually loaded
      const target =
        allAssetsLoaded && timeRatio >= 1
          ? 100
          : Math.min(95, Math.max(realRatio * 92, timeRatio * 86));

      displayed += (target - displayed) * 0.14;
      if (allAssetsLoaded && timeRatio >= 1 && displayed > 99.1) {
        displayed = 100;
      }

      setProgress(Math.min(100, Math.round(displayed)));

      if (displayed >= 100 && allAssetsLoaded && timeRatio >= 1) {
        finishSequence();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('load', onWinLoad);
      window.clearTimeout(safetyTimeout);
      window.clearTimeout(readyTimer);
      window.cancelAnimationFrame(rafId);
      preloaders.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      document.body.style.overflow = prevOverflowRef.current;
    };
  }, [measureCrestOrigin, onComplete]);

  const handleSkip = () => {
    if (completedRef.current) return;
    if (phase === 'burning') {
      finalize();
      return;
    }
    setProgress(100);
    setBurnOrigin(measureCrestOrigin());
    setBurnDuration(880);
    setPhase('burning');
  };

  const stepIndex =
    progress >= 100
      ? 4
      : progress < 28
        ? 0
        : progress < 56
          ? 1
          : progress < 82
            ? 2
            : 3;

  const isBurning = phase === 'burning';
  const isReady = phase === 'ready';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Cravewick Royal Mughlai Kitchen"
      className={`fixed inset-0 z-[100] select-none overflow-hidden ${
        isBurning ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Solid dark preloader veil — stays mounted until WebGL BurnTransition paints its first frame */}
      {!veilHandedOff && (
        <div className="absolute inset-0 bg-[#140705]">
          <div
            className="lazy-jali absolute inset-0 opacity-[0.2] pointer-events-none"
            style={{ filter: 'invert(1) sepia(0.45) saturate(1.1)' }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(244, 185, 66, 0.16) 0%, rgba(107, 15, 26, 0.28) 38%, rgba(16, 6, 4, 0.85) 78%)',
            }}
            aria-hidden="true"
          />
        </div>
      )}

      {/* WebGL fire-burn reveal expanding outward from the brass handi crest */}
      <BurnTransition
        active={isBurning}
        durationMs={burnDuration}
        origin={burnOrigin}
        colors={['#5A0B10', '#DF551B', '#F4B942', '#FFF7DF']}
        glow="#B84214"
        veilColor="#140705"
        hearthTint="#2A0F0A"
        onFirstFrame={() => setVeilHandedOff(true)}
        onComplete={finalize}
        className="z-10"
      />

      {/* Fine brass perimeter frame */}
      <div
        className={`pointer-events-none absolute inset-4 sm:inset-8 z-20 border border-[#D7A65B]/20 transition-all duration-300 ${
          isBurning ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
        }`}
        aria-hidden="true"
      />

      {/* Discreet Skip button */}
      <button
        type="button"
        onClick={handleSkip}
        className={`pointer-events-auto absolute top-6 right-6 sm:top-10 sm:right-12 z-30 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#E6C78E]/70 hover:text-[#F4B942] transition-opacity duration-250 px-2.5 py-1.5 ${
          isBurning ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        Skip
      </button>

      {/* Center Emblem, Wordmark & Live Asset Counter */}
      <div
        className={`relative z-20 h-full flex flex-col items-center justify-center text-center px-6 text-[#FCF4EA] transition-all duration-300 ease-out ${
          isBurning
            ? 'opacity-0 scale-[1.07] blur-[1px]'
            : isReady
              ? 'opacity-100 scale-[1.03]'
              : 'opacity-100 scale-100'
        }`}
      >
        {/* Circular Progress Ring + Brass Handi Crest */}
        <div
          ref={crestRef}
          className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center"
        >
          {/* Warm ember bloom when hitting 100% just before ignition */}
          <div
            className={`pointer-events-none absolute -inset-4 rounded-full transition-opacity duration-300 ${
              isReady ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(255,244,210,0.45) 0%, rgba(244,185,66,0.28) 40%, rgba(223,85,27,0) 72%)',
            }}
            aria-hidden="true"
          />

          {/* SVG live circular progress track */}
          <svg
            viewBox="0 0 180 180"
            fill="none"
            className="absolute inset-0 w-full h-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="90"
              cy="90"
              r="84"
              stroke="#D7A65B"
              strokeWidth="1"
              strokeOpacity="0.22"
            />
            <circle
              cx="90"
              cy="90"
              r="84"
              stroke="#F4B942"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 84}
              strokeDashoffset={2 * Math.PI * 84 * (1 - progress / 100)}
              style={{ transition: 'stroke-dashoffset 120ms linear' }}
            />
          </svg>

          {/* Slow rotating dashed inner brass compass */}
          <svg
            viewBox="0 0 180 180"
            fill="none"
            className="absolute inset-2.5 w-[calc(100%-20px)] h-[calc(100%-20px)] animate-spin-slow"
            aria-hidden="true"
          >
            <circle
              cx="90"
              cy="90"
              r="76"
              stroke="#EBB956"
              strokeWidth="0.9"
              strokeDasharray="2 8"
              strokeOpacity="0.6"
            />
            {[0, 90, 180, 270].map((deg) => (
              <path
                key={deg}
                d="M90 10L93 13.5L90 17L87 13.5Z"
                fill="#F4B942"
                transform={`rotate(${deg} 90 90)`}
              />
            ))}
          </svg>

          {/* Engraved Mughal Brass Handi Crest with Rising Saffron Steam */}
          <svg
            viewBox="0 0 96 96"
            fill="none"
            className="relative w-18 h-18 sm:w-20 sm:h-20"
            aria-hidden="true"
          >
            <path
              d="M39 34C36 27 42 23 39 16"
              stroke="#F4B942"
              strokeWidth="1.4"
              strokeLinecap="round"
              className="steam-wisp"
            />
            <path
              d="M48 31C45 23 51 18 48 10"
              stroke="#FFF0B8"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="steam-wisp"
              style={{ animationDelay: '0.45s' }}
            />
            <path
              d="M57 34C54 27 60 23 57 16"
              stroke="#F4B942"
              strokeWidth="1.4"
              strokeLinecap="round"
              className="steam-wisp"
              style={{ animationDelay: '0.9s' }}
            />

            {/* Lid finial */}
            <path d="M48 32.5L51 37L48 40.5L45 37Z" fill="#F4B942" />
            {/* Ogee handi dome lid */}
            <path
              d="M23 50C25 41.5 35.5 38.5 48 38.5C60.5 38.5 71 41.5 73 50H23Z"
              stroke="#F4B942"
              strokeWidth="1.8"
              strokeLinejoin="round"
              fill="#F4B942"
              fillOpacity="0.14"
              className="crest-draw"
            />
            {/* Handi body */}
            <path
              d="M26 50H70L66.5 64.5C64.5 71.5 57.5 75.5 48 75.5C38.5 75.5 31.5 71.5 29.5 64.5L26 50Z"
              stroke="#F0BC56"
              strokeWidth="1.8"
              strokeLinejoin="round"
              fill="#6B0F1A"
              fillOpacity="0.62"
              className="crest-draw"
            />
            <path
              d="M29 56.5H67"
              stroke="#FFF0BC"
              strokeWidth="1"
              strokeDasharray="2 3.2"
            />
            <path
              d="M35 79H61"
              stroke="#D7A65B"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Oversized Editorial Percentage & Brand Wordmark */}
        <p className="mt-5 text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.42em] text-[#EBB956]/90">
          Est. 1998 · Hauz Khas, New Delhi
        </p>

        <p className="mt-2 font-serif font-bold text-[36px] sm:text-[48px] tracking-[0.16em] text-[#FCF4EA] leading-none">
          CRAVEWICK
        </p>

        <p className="mt-2 text-[11px] uppercase tracking-[0.28em] text-[#E6D6C7]/62">
          Royal Mughlai Kitchen
        </p>

        {/* Silk Progress Hairline + Real Counter */}
        <div className="mt-7 w-60 sm:w-72">
          <div className="h-[2px] w-full bg-[#D7A65B]/18 overflow-hidden rounded-full">
            <div
              className="h-full bg-gradient-to-r from-[#DF7B1D] via-[#F4B942] to-[#FFF2C2] transition-[width] duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[11.5px] text-[#E6C78E]/85">
            <span className="italic font-serif truncate pr-3">
              {RITUAL_STEPS[stepIndex]}
            </span>
            <span className="font-serif text-[15px] font-bold tabular-nums text-[#F4B942] shrink-0">
              {String(progress).padStart(2, '0')}%
            </span>
          </div>
        </div>
      </div>

      {/* Bottom subtle corner provenance metadata */}
      <div
        className={`pointer-events-none absolute bottom-6 sm:bottom-9 inset-x-8 sm:inset-x-12 z-20 flex items-center justify-between text-[9.5px] uppercase tracking-[0.24em] text-[#D7A65B]/55 transition-opacity duration-250 ${
          isBurning ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden="true"
      >
        <span className="hidden sm:inline">Purani Dilli Dum Pukht</span>
        <span className="mx-auto sm:mx-0">14-Hour Sealed Brass Handi</span>
        <span className="hidden sm:inline">Pure A2 Desi Ghee</span>
      </div>
    </div>
  );
}
