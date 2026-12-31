import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Pause, Play, Star } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DISHES, IMAGES, formatINR, type DishItem, type PageRoute } from '../data/menuData';

interface CarouselFlavour {
  dishId: string;
  line1: string;
  line2: string;
  displayTitle: string;
  courseTag: string;
  tastingNote: string;
  aromatics: string;
  bg: string;
  ink: string;
  image: string;
  imgScale: string;
  outerRing?: string;
}

const FLAVOURS: CarouselFlavour[] = [
  {
    dishId: 'shahi-dum-biryani',
    line1: 'AWADHI /',
    line2: 'BIRYANI',
    displayTitle: 'Awadhi Biryani',
    courseTag: 'DUM PUKHT · HANDI',
    tastingNote: 'Atta-sealed aged basmati steeped overnight with Pampore saffron & kewra.',
    aromatics: 'Kesar · Green Elaichi · Rosewater',
    bg: '#EED3B1', // warm sandstone saffron
    ink: '#2E120A', // deep roasted clove
    image: IMAGES.topViewBiryani,
    imgScale: 'scale-[1.095]',
  },
  {
    dishId: 'murgh-makhani',
    line1: 'MURGH /',
    line2: 'MAKHANI',
    displayTitle: 'Murgh Makhani',
    courseTag: 'OLD DELHI · MAKKHAN',
    tastingNote: 'Clay-oven roasted chicken folded into velvety tomato reduction & white butter.',
    aromatics: 'Kasuri Methi · Desi Tamatar · Malai',
    bg: '#E1AFA2', // muted terracotta blush
    ink: '#380E0C', // deep royal maroon
    image: IMAGES.topViewMakhani,
    imgScale: 'scale-[1.095]',
  },
  {
    dishId: 'nizam-seekh-kebab',
    line1: 'LUCKNOWI /',
    line2: 'SEEKH',
    displayTitle: 'Lucknowi Seekh',
    courseTag: 'BABOOL · SIGRI',
    tastingNote: 'Hand-minced spiced gosht skewers blistered over live charcoal with mint chutney.',
    aromatics: 'Smoked Laung · Mace · Black Pepper',
    bg: '#C0CEB9', // celadon pistachio sage
    ink: '#182B16', // deep cardamom leaf
    image: IMAGES.topViewSeekh,
    imgScale: 'scale-[1.095]',
  },
  {
    dishId: 'shahi-gulab-jamun',
    line1: 'SHAHI /',
    line2: 'MITHAI',
    displayTitle: 'Shahi Mithai',
    courseTag: 'KESAR · RABRI',
    tastingNote: 'Warm khoya gulab jamun & ghee brioche steeped in saffron rabri and rose petals.',
    aromatics: 'Pampore Kesar · Pista · Chandi Warq',
    bg: '#CDA9AA', // smoked rose-clay
    ink: '#241F36', // deep royal indigo
    image: IMAGES.topViewMithai,
    imgScale: 'scale-[1.095]',
  },
  {
    dishId: 'jeera-chawal',
    line1: 'SHAHI /',
    line2: 'PULAO',
    displayTitle: 'Shahi Pulao',
    courseTag: 'ROYAL · ACCOMPANIMENT',
    tastingNote: 'Fluffy Dehradun basmati crackled with roasted shahi jeera & clarified ghee.',
    aromatics: 'Kala Jeera · Tej Patta · Star Anise',
    bg: '#E9DAA8', // antique parchment cream
    ink: '#2E120A', // deep roasted clove
    image: IMAGES.topViewPulao,
    imgScale: 'scale-[1.2]',
  },
];

const COUNT = FLAVOURS.length;
const STEP_DEG = 360 / COUNT; // 72°
const BAND = (462.5 + 354) / 2 / 462.5; // 0.8827
const INNER_RATIO = 354 / 462.5;
const COUPE_FILL = 0.985;

// Parse #RRGGBB into [r, g, b]
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

const BG_RGB = FLAVOURS.map((f) => hexToRgb(f.bg));
const INK_RGB = FLAVOURS.map((f) => hexToRgb(f.ink));

// Exact cubic-bezier(0.42, 0, 0.58, 1) solved via Newton iterations
function solveCubicBezier(x: number): number {
  const x1 = 0.42;
  const x2 = 0.58;
  const clamped = Math.max(0, Math.min(1, x));
  let u = clamped;

  for (let i = 0; i < 6; i++) {
    const inv = 1 - u;
    const bx = 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
    const dbx =
      3 * inv * inv * x1 +
      6 * inv * u * (x2 - x1) +
      3 * u * u * (1 - x2);
    if (Math.abs(dbx) < 1e-6) break;
    u = Math.max(0, Math.min(1, u - (bx - clamped) / dbx));
  }

  // y1 = 0, y2 = 1
  const inv = 1 - u;
  return 3 * inv * u * u + u * u * u;
}

interface LayoutMetrics {
  portrait: boolean;
  u: number;
  stageW: number;
  stageH: number;
  R: number;
  big: number;
  small: number;
  bowlY: number;
  cx: number;
  cy: number;
  D: number;
  copyTop: number;
  titleTop: number;
}

function computeLayout(W: number, H: number): LayoutMetrics {
  const portrait = W / H < 0.9;
  if (portrait) {
    const u = Math.min(W / 390, H / 780);
    const sh = H / u;
    const R = 228;
    const big = 250;
    const small = 148;
    const stackH = big + 18 + 158 + 18 + 48;
    const top = 84;
    const avail = sh - 80 - top;
    const bowlY = top + Math.max(4, (avail - stackH) * 0.4) + big / 2;
    const copyTop = bowlY + big / 2 + 18;
    const titleTop = copyTop + 174;
    const cx = 390 / 2;
    const cy = bowlY - R;
    return {
      portrait: true,
      u,
      stageW: 390,
      stageH: sh,
      R,
      big,
      small,
      bowlY,
      cx,
      cy,
      D: (2 * R) / BAND,
      copyTop,
      titleTop,
    };
  }

  const u = H < 560 ? Math.min(W / 1440, H / 770) : Math.min(W / 1440, H / 900);
  const R = 430;
  const big = 470;
  const small = 292;
  const bowlY = 418;
  const cx = 1440 / 2;
  const cy = bowlY - R;
  return {
    portrait: false,
    u,
    stageW: 1440,
    stageH: 900,
    R,
    big,
    small,
    bowlY,
    cx,
    cy,
    D: (2 * R) / BAND,
    copyTop: 455,
    titleTop: 632,
  };
}

interface HeroSectionProps {
  onNavigate: (route: PageRoute) => void;
  onQuickView: (dish: DishItem) => void;
}

export function HeroSection({ onNavigate, onQuickView }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const ringShadowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const flavourRef = useRef<HTMLParagraphElement>(null);
  const coupeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const layoutRef = useRef<LayoutMetrics>(
    computeLayout(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      typeof window !== 'undefined' ? window.innerHeight : 900
    )
  );

  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [isPortrait, setIsPortrait] = useState(layoutRef.current.portrait);

  const pausedRef = useRef(false);
  const stepRef = useRef(0);
  const phaseStartRef = useRef(0);
  const lastNowRef = useRef(0);
  const displayedNameIdxRef = useRef(0);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const applyFrame = useCallback((p: number) => {
    const hero = heroRef.current;
    if (!hero) return;
    const L = layoutRef.current;
    const { u, R, big, small, cx, cy, D } = L;

    const normP = ((p % COUNT) + COUNT) % COUNT;
    const currIdx = Math.floor(normP) % COUNT;
    const nextIdx = (currIdx + 1) % COUNT;
    const t = normP - Math.floor(normP);

    // Background & ink RGB crossfade
    const bgStr = lerpRgb(BG_RGB[currIdx], BG_RGB[nextIdx], t);
    const inkStr = lerpRgb(INK_RGB[currIdx], INK_RGB[nextIdx], t);
    hero.style.backgroundColor = bgStr;
    hero.style.setProperty('--bg', bgStr);
    hero.style.setProperty('--ink', inkStr);

    // Dynamic dish display title + small flavour label crossfade & vertical swap at t = 0.5
    const targetIdx = t < 0.5 ? currIdx : nextIdx;
    const titleEl = titleRef.current;
    const flavourEl = flavourRef.current;

    if (displayedNameIdxRef.current !== targetIdx) {
      displayedNameIdxRef.current = targetIdx;
      const f = FLAVOURS[targetIdx];

      if (flavourEl) {
        flavourEl.textContent = '';
        flavourEl.append(f.line1, document.createElement('br'), f.line2);
      }

      if (titleEl) {
        titleEl.textContent = f.displayTitle;
        // Dynamically fit each dish name to a balanced width & cap height
        titleEl.style.fontSize = '100px';
        const measured = titleEl.getBoundingClientRect().width;
        if (measured > 0) {
          const targetWidth = (L.portrait ? 344 : 1080) * u;
          const maxCap = (L.portrait ? 56 : 152) * u;
          const fitted = Math.min(maxCap, (100 * targetWidth) / measured);
          titleEl.style.fontSize = `${fitted.toFixed(2)}px`;
        }
      }
    }

    if (flavourEl) {
      if (t < 0.5) {
        const k = 2 * t;
        flavourEl.style.opacity = String(1 - k);
        flavourEl.style.transform = `translateY(${(-k * 8 * u).toFixed(2)}px)`;
      } else {
        const k = 2 * (1 - t);
        flavourEl.style.opacity = String(1 - k);
        flavourEl.style.transform = `translateY(${(k * 8 * u).toFixed(2)}px)`;
      }
    }

    if (titleEl) {
      if (t < 0.5) {
        const k = 2 * t;
        titleEl.style.opacity = String(1 - k);
        titleEl.style.transform = `translate(-50%, ${(k * 14 * u).toFixed(2)}px)`;
      } else {
        const k = 2 * (1 - t);
        titleEl.style.opacity = String(1 - k);
        titleEl.style.transform = `translate(-50%, ${(-k * 14 * u).toFixed(2)}px)`;
      }
    }

    // Ring rotation
    if (ringRef.current) {
      ringRef.current.style.transform = `translate(${((cx - D / 2) * u).toFixed(2)}px, ${((cy - D / 2) * u).toFixed(2)}px) rotate(${(normP * STEP_DEG).toFixed(3)}deg)`;
    }
    if (ringShadowRef.current) {
      ringShadowRef.current.style.transform = `translate(${((cx - D / 2) * u).toFixed(2)}px, ${((cy - D / 2 + 10) * u).toFixed(2)}px)`;
    }

    // Five bowls on the ring
    const coupeSize = big / COUPE_FILL;
    const shadowSize = 1.12 * big;

    for (let i = 0; i < COUNT; i++) {
      let diff = (((i - normP) % COUNT) + COUNT) % COUNT;
      if (diff >= COUNT / 2) diff -= COUNT;

      const angleRad = ((90 - diff * STEP_DEG) * Math.PI) / 180;
      const x = cx + R * Math.cos(angleRad);
      const y = cy + R * Math.sin(angleRad);
      const ad = Math.abs(diff);

      const scale =
        ad <= 1
          ? 1 + (small / big - 1) * ad
          : small / big - (ad - 1) * 0.08;
      const rotation = (normP - i) * STEP_DEG;
      const z = 4 + Math.round(100 - ad * 20);

      const coupe = coupeRefs.current[i];
      if (coupe) {
        coupe.style.zIndex = String(z);
        coupe.style.transform = `translate(${((x - coupeSize / 2) * u).toFixed(2)}px, ${((y - coupeSize / 2) * u).toFixed(2)}px) scale(${scale.toFixed(4)}) rotate(${rotation.toFixed(3)}deg)`;
      }

      const shadow = shadowRefs.current[i];
      if (shadow) {
        const offsetY = 0.05 * big * scale;
        shadow.style.zIndex = String(z - 1);
        shadow.style.transform = `translate(${((x - shadowSize / 2) * u).toFixed(2)}px, ${((y - shadowSize / 2 + offsetY) * u).toFixed(2)}px) scale(${scale.toFixed(4)})`;
      }
    }
  }, []);

  const fitTitleAndLayout = useCallback(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const W = rect.width || window.innerWidth;
    const H = rect.height || window.innerHeight;
    const L = computeLayout(W, H);
    layoutRef.current = L;
    setIsPortrait(L.portrait);

    hero.style.setProperty('--u', `${L.u}px`);
    hero.style.setProperty('--hs', `${L.stageH}`);
    hero.style.setProperty('--copy-top', `${L.copyTop}`);
    hero.style.setProperty('--title-top', `${L.titleTop}`);
    hero.style.setProperty('--bowl-y', `${L.bowlY}`);

    const ring = ringRef.current;
    const ringShadow = ringShadowRef.current;
    const dPx = L.D * L.u;
    const ro = (L.D / 2) * L.u;
    const ri = ro * INNER_RATIO;

    if (ring) {
      ring.style.width = `${dPx}px`;
      ring.style.height = `${dPx}px`;
      const maskVal = `radial-gradient(circle closest-side, transparent ${(ri - 1).toFixed(2)}px, #000 ${(ri + 0.5).toFixed(2)}px, #000 ${(ro - 1.5).toFixed(2)}px, transparent ${ro.toFixed(2)}px)`;
      ring.style.maskImage = maskVal;
      ring.style.webkitMaskImage = maskVal;
    }

    if (ringShadow) {
      ringShadow.style.width = `${dPx}px`;
      ringShadow.style.height = `${dPx}px`;
      ringShadow.style.background = `radial-gradient(circle closest-side, transparent ${Math.max(0, ri - 10 * L.u).toFixed(2)}px, rgba(25,12,45,0.16) ${(ri + 6 * L.u).toFixed(2)}px, rgba(25,12,45,0.16) ${(ro - 4 * L.u).toFixed(2)}px, transparent ${(ro + 14 * L.u).toFixed(2)}px)`;
    }

    const coupeSizePx = (L.big / COUPE_FILL) * L.u;
    const shadowSizePx = 1.12 * L.big * L.u;

    for (let i = 0; i < COUNT; i++) {
      const c = coupeRefs.current[i];
      if (c) {
        c.style.width = `${coupeSizePx}px`;
        c.style.height = `${coupeSizePx}px`;
      }
      const s = shadowRefs.current[i];
      if (s) {
        s.style.width = `${shadowSizePx}px`;
        s.style.height = `${shadowSizePx}px`;
      }
    }

    // Fit active dish display title centered beneath the big front bowl
    const titleEl = titleRef.current;
    if (titleEl) {
      const activeFlavour = FLAVOURS[displayedNameIdxRef.current] ?? FLAVOURS[0];
      titleEl.textContent = activeFlavour.displayTitle;
      titleEl.style.fontSize = '100px';
      const measured = titleEl.getBoundingClientRect().width;
      if (measured > 0) {
        const targetWidth = (L.portrait ? 344 : 1080) * L.u;
        const maxCap = (L.portrait ? 56 : 152) * L.u;
        const fitted = Math.min(maxCap, (100 * targetWidth) / measured);
        titleEl.style.fontSize = `${fitted.toFixed(2)}px`;
      }
    }

    applyFrame(stepRef.current);
  }, [applyFrame]);

  useEffect(() => {
    let rafId = 0;
    let mounted = true;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const HOLD = reducedMotion ? 3000 : 1400;
    const TURN = reducedMotion ? 1 : 500;

    const init = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // Proceed with fallback fonts if browser rejects
      }
      if (!mounted) return;

      fitTitleAndLayout();
      setReady(true);

      const startLoop = (now: number) => {
        phaseStartRef.current = now;
        lastNowRef.current = now;

        const tick = (tNow: number) => {
          if (!mounted) return;
          const gap = tNow - lastNowRef.current;
          lastNowRef.current = tNow;

          // Push phaseStart forward on background tab return or while paused
          if (gap > 250 || pausedRef.current) {
            phaseStartRef.current += gap;
          }

          const elapsed = tNow - phaseStartRef.current;
          let p = stepRef.current;

          if (elapsed < HOLD) {
            p = stepRef.current;
          } else if (elapsed < HOLD + TURN) {
            const frac = (elapsed - HOLD) / TURN;
            p = stepRef.current + (reducedMotion ? 1 : solveCubicBezier(frac));
          } else {
            stepRef.current = (stepRef.current + 1) % COUNT;
            phaseStartRef.current += HOLD + TURN;
            p = stepRef.current;
            setActiveStep(stepRef.current);
          }

          applyFrame(p);
          rafId = window.requestAnimationFrame(tick);
        };

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(startLoop);
    };

    void init();

    const onResize = () => fitTitleAndLayout();
    window.addEventListener('resize', onResize);

    return () => {
      mounted = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [applyFrame, fitTitleAndLayout]);

  const jumpToFlavour = (index: number) => {
    stepRef.current = index;
    phaseStartRef.current = performance.now();
    setActiveStep(index);
    applyFrame(index);
  };

  const openDishByIndex = (index: number) => {
    const f = FLAVOURS[index] ?? FLAVOURS[0];
    const match = DISHES.find((d) => d.id === f.dishId);
    if (match) {
      onQuickView(match);
    } else {
      onNavigate('menu');
    }
  };

  const L = layoutRef.current;
  const activeFlavour = FLAVOURS[activeStep] ?? FLAVOURS[0];
  const activeDish = DISHES.find((d) => d.id === activeFlavour.dishId);

  return (
    <section
      ref={heroRef}
      id="home"
      aria-label="Cravewick Royal Flavour Carousel"
      className={`relative isolate z-0 w-full h-[100svh] min-h-[650px] max-h-[1080px] overflow-hidden select-none transition-opacity duration-500 ease-out ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        backgroundColor: FLAVOURS[0].bg,
        ['--bg' as string]: FLAVOURS[0].bg,
        ['--ink' as string]: FLAVOURS[0].ink,
      }}
    >
      <h1 className="sr-only">
        Cravewick — Royal Mughlai Kitchen &amp; Candlelit Dining in Hauz Khas,
        New Delhi
      </h1>

      {/* Atmospheric overhead studio softbox lighting */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(255,252,245,0.48) 0%, rgba(255,248,236,0.16) 46%, rgba(36,17,14,0.08) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Subtle architectural Mughal jali lattice, softly feathered around the centre */}
      <div
        className="lazy-jali absolute inset-0 opacity-70 pointer-events-none"
        style={{
          backgroundSize: 'calc(112 * var(--u)) calc(112 * var(--u))',
          maskImage:
            'radial-gradient(ellipse 76% 72% at 50% 46%, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.65) 58%, rgba(0,0,0,0.95) 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 76% 72% at 50% 46%, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.65) 58%, rgba(0,0,0,0.95) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Archival cotton-linen paper grain */}
      <div
        className="lazy-grain absolute inset-0 opacity-25 pointer-events-none"
        aria-hidden="true"
      />

      {/* Fine decorative tabletop border frame */}
      <div
        className="hidden md:block absolute inset-x-6 lg:inset-x-10 top-[76px] bottom-5 border border-[var(--ink)]/10 pointer-events-none"
        aria-hidden="true"
      />

      {/* Scaled Design Stage (1440×900 desktop, 390×hs portrait) */}
      <div
        ref={stageRef}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          width: isPortrait ? 'calc(390 * var(--u))' : 'calc(1440 * var(--u))',
          height: isPortrait
            ? 'calc(var(--hs) * var(--u))'
            : 'calc(900 * var(--u))',
        }}
      >
        {/* Marble Ring Drop Shadow */}
        <div
          ref={ringShadowRef}
          className="absolute left-0 top-0 rounded-full pointer-events-none"
          style={{ zIndex: 1 }}
          aria-hidden="true"
        />

        {/* Pale Cream Marble Annulus Ring */}
        <div
          ref={ringRef}
          className="lazy-marble-surface absolute left-0 top-0 rounded-full pointer-events-none will-change-transform"
          style={{
            zIndex: 2,
            boxShadow: 'inset 0 0 24px rgba(110, 96, 84, 0.2)',
          }}
          aria-hidden="true"
        />

        {/* Huge Dynamic Dish Name Display Title — refined serif spotlight synced with rotating plate */}
        <div
          ref={titleRef}
          role="heading"
          aria-level={2}
          className="lazy-title-font absolute font-semibold leading-[1.06] tracking-[0.045em] whitespace-nowrap m-0 pointer-events-none text-center will-change-transform"
          style={{
            color: 'var(--ink)',
            zIndex: 3,
            left: '50%',
            top: isPortrait
              ? 'calc(var(--title-top) * var(--u))'
              : 'calc(642 * var(--u))',
            transform: 'translate(-50%, 0px)',
            textShadow: '0 2px 24px rgba(255, 248, 236, 0.26)',
          }}
        >
          {FLAVOURS[0].displayTitle}
        </div>

        {/* 5 Realistic Contact Shadows + 5 Overhead Photorealistic Plated Dish Photographs */}
        {FLAVOURS.map((flavour, i) => (
          <div key={flavour.dishId}>
            {/* Two-stage ambient-occlusion contact shadow beneath plate */}
            <div
              ref={(el) => {
                shadowRefs.current[i] = el;
              }}
              className="absolute left-0 top-0 rounded-full pointer-events-none will-change-transform"
              style={{
                background:
                  'radial-gradient(circle, rgba(16,6,4,0.52) 0%, rgba(18,7,5,0.42) 37%, rgba(22,10,8,0.22) 52%, rgba(25,12,18,0.08) 64%, transparent 74%)',
                transformOrigin: 'center center',
              }}
              aria-hidden="true"
            />

            <button
              ref={(el) => {
                coupeRefs.current[i] = el;
              }}
              type="button"
              onClick={() => {
                if (i === activeStep) {
                  openDishByIndex(i);
                } else {
                  jumpToFlavour(i);
                }
              }}
              aria-label={
                i === activeStep
                  ? `Inspect ${flavour.line1.replace('/', '')} ${flavour.line2}`
                  : `Rotate to ${flavour.line1.replace('/', '')} ${flavour.line2}`
              }
              className={`group/bowl absolute left-0 top-0 rounded-full overflow-hidden will-change-transform focus-visible:outline-2 focus-visible:outline-white shadow-[0_12px_28px_rgba(18,7,5,0.34)] ${
                flavour.outerRing ?? ''
              }`}
              style={{
                transformOrigin: 'center center',
              }}
            >
              <span className="relative block w-full h-full rounded-full overflow-hidden bg-[#1D0B08]">
                <img
                  src={flavour.image}
                  alt={`${flavour.line1.replace('/', '')} ${flavour.line2}`}
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className={`w-full h-full object-cover object-center contrast-[1.04] saturate-[1.05] pointer-events-none transition-transform duration-700 ease-out group-hover/bowl:scale-[1.13] ${flavour.imgScale}`}
                />
                {/* Soft natural studio catchlight sheen */}
                <span
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    background:
                      'radial-gradient(ellipse 46% 32% at 32% 24%, rgba(255,250,235,0.12) 0%, transparent 72%)',
                  }}
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        ))}

        {/* Left Editorial Column: Eyebrow + Flavour Name + Price/Meta + CTA */}
        <div
          className="lazy-label-font absolute font-semibold uppercase flex items-center whitespace-nowrap"
          style={{
            color: 'var(--ink)',
            zIndex: 120,
            letterSpacing: '0.38em',
            fontSize: isPortrait
              ? 'max(9px, calc(11 * var(--u)))'
              : 'max(9px, calc(13.5 * var(--u)))',
            gap: isPortrait ? 'calc(12 * var(--u))' : 'calc(16 * var(--u))',
            left: isPortrait ? '50%' : 'calc(158 * var(--u))',
            top: isPortrait
              ? 'calc(var(--copy-top) * var(--u))'
              : 'calc(422 * var(--u))',
            transform: isPortrait ? 'translateX(-50%)' : 'none',
          }}
        >
          <span
            className="block shrink-0 bg-current"
            style={{
              width: isPortrait ? 'calc(34 * var(--u))' : 'calc(48 * var(--u))',
              height: 'calc(1.5 * var(--u))',
            }}
            aria-hidden="true"
          />
          <span>ARTISAN</span>
          <span
            className="block shrink-0 bg-current"
            style={{
              width: isPortrait ? 'calc(34 * var(--u))' : 'calc(48 * var(--u))',
              height: 'calc(1.5 * var(--u))',
              marginLeft: 'calc(-5 * var(--u))',
            }}
            aria-hidden="true"
          />
        </div>

        {/* Two-line Flavour Name (swaps smoothly at t = 0.5) */}
        <p
          ref={flavourRef}
          className="lazy-label-font absolute font-bold uppercase m-0 will-change-transform"
          style={{
            color: 'var(--ink)',
            zIndex: 120,
            lineHeight: 1.24,
            letterSpacing: '0.19em',
            fontSize: isPortrait
              ? 'max(11px, calc(17 * var(--u)))'
              : 'max(12px, calc(21 * var(--u)))',
            left: isPortrait ? 0 : 'calc(190 * var(--u))',
            right: isPortrait ? 0 : 'auto',
            textAlign: isPortrait ? 'center' : 'left',
            top: isPortrait
              ? 'calc((var(--copy-top) + 28) * var(--u))'
              : 'calc(458 * var(--u))',
          }}
        >
          {FLAVOURS[0].line1}
          <br />
          {FLAVOURS[0].line2}
        </p>

        {/* Synced Active Dish Price, Spice & Prep Metadata */}
        {activeDish && (
          <div
            key={activeFlavour.dishId}
            className="lazy-label-font absolute flex items-center whitespace-nowrap transition-opacity duration-300"
            style={{
              color: 'var(--ink)',
              zIndex: 120,
              opacity: 0.85,
              gap: 'calc(8 * var(--u))',
              fontSize: isPortrait
                ? 'max(10px, calc(11.5 * var(--u)))'
                : 'max(10px, calc(13 * var(--u)))',
              left: isPortrait ? '50%' : 'calc(190 * var(--u))',
              top: isPortrait
                ? 'calc((var(--copy-top) + 80) * var(--u))'
                : 'calc(524 * var(--u))',
              transform: isPortrait ? 'translateX(-50%)' : 'none',
            }}
          >
            <span className="font-bold tabular-nums">
              {formatINR(activeDish.price)}
            </span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span className="font-medium">{activeDish.spiceLevel}</span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span className="tabular-nums font-medium">
              {activeDish.prepMinutes} min
            </span>
          </div>
        )}

        {/* Outlined ORDER NOW Button */}
        <button
          type="button"
          onClick={() => openDishByIndex(activeStep)}
          className="lazy-label-font btn-shimmer overflow-hidden absolute font-semibold uppercase tracking-[0.2em] bg-transparent transition-all duration-250 hover:bg-[var(--ink)] hover:text-[var(--bg)] active:scale-[0.97] flex items-center justify-center whitespace-nowrap"
          style={{
            color: 'var(--ink)',
            borderColor: 'var(--ink)',
            borderStyle: 'solid',
            borderWidth: 'calc(2 * var(--u))',
            borderRadius: 'calc(8 * var(--u))',
            zIndex: 120,
            fontSize: isPortrait
              ? 'max(9px, calc(12.5 * var(--u)))'
              : 'max(9px, calc(13.5 * var(--u)))',
            width: isPortrait ? 'calc(146 * var(--u))' : 'calc(162 * var(--u))',
            height: isPortrait ? 'calc(44 * var(--u))' : 'calc(48 * var(--u))',
            left: isPortrait ? '50%' : 'calc(190 * var(--u))',
            top: isPortrait
              ? 'calc((var(--copy-top) + 108) * var(--u))'
              : 'calc(562 * var(--u))',
            transform: isPortrait ? 'translateX(-50%)' : 'none',
          }}
        >
          ORDER NOW
        </button>

        {/* Right Editorial Royal Dossier (Desktop only — symmetrically balances left copy block) */}
        {!isPortrait && (
          <div
            className="absolute text-right flex flex-col items-end"
            style={{
              color: 'var(--ink)',
              zIndex: 120,
              right: 'calc(162 * var(--u))',
              top: 'calc(422 * var(--u))',
              width: 'calc(284 * var(--u))',
            }}
          >
            <div
              className="lazy-label-font font-semibold uppercase flex items-center whitespace-nowrap opacity-80"
              style={{
                letterSpacing: '0.26em',
                fontSize: 'max(8.5px, calc(11 * var(--u)))',
                gap: 'calc(10 * var(--u))',
              }}
            >
              <span
                className="block shrink-0 bg-current opacity-60"
                style={{
                  width: 'calc(30 * var(--u))',
                  height: 'calc(1.2 * var(--u))',
                }}
                aria-hidden="true"
              />
              <span>{activeFlavour.courseTag}</span>
            </div>

            <p
              key={`note-${activeFlavour.dishId}`}
              className="font-serif italic m-0 transition-opacity duration-300"
              style={{
                marginTop: 'calc(14 * var(--u))',
                fontSize: 'max(11px, calc(15.5 * var(--u)))',
                lineHeight: 1.48,
                opacity: 0.9,
              }}
            >
              &ldquo;{activeFlavour.tastingNote}&rdquo;
            </p>

            <div
              className="lazy-label-font flex items-center justify-end font-semibold uppercase tracking-[0.12em] opacity-75"
              style={{
                marginTop: 'calc(12 * var(--u))',
                fontSize: 'max(8.5px, calc(10.5 * var(--u)))',
                gap: 'calc(8 * var(--u))',
              }}
            >
              {activeDish && (
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Star className="w-3 h-3 fill-current" />
                  {activeDish.rating.toFixed(1)}
                </span>
              )}
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span className="truncate">{activeFlavour.aromatics}</span>
            </div>

            <div
              className="flex items-center justify-end"
              style={{
                marginTop: 'calc(18 * var(--u))',
                gap: 'calc(18 * var(--u))',
              }}
            >
              <a
                href="#thali-builder"
                className="group/link lazy-label-font inline-flex items-center gap-1 font-bold uppercase tracking-[0.16em] border-b border-current/45 hover:border-current pb-0.5 transition-all whitespace-nowrap"
                style={{ fontSize: 'max(9px, calc(11 * var(--u)))' }}
              >
                <span>Build Thali</span>
                <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="lazy-label-font font-semibold uppercase tracking-[0.16em] opacity-75 hover:opacity-100 transition-opacity whitespace-nowrap"
                style={{ fontSize: 'max(9px, calc(11 * var(--u)))' }}
              >
                Full Menu
              </button>
            </div>
          </div>
        )}

        {/* Quiet Top Heritage Strip (Desktop) */}
        {!isPortrait && (
          <div
            className="lazy-label-font absolute left-0 right-0 flex items-center justify-between pointer-events-none uppercase font-semibold opacity-62"
            style={{
              color: 'var(--ink)',
              zIndex: 115,
              top: 'calc(94 * var(--u))',
              paddingLeft: 'calc(68 * var(--u))',
              paddingRight: 'calc(68 * var(--u))',
              fontSize: 'max(8.5px, calc(10.5 * var(--u)))',
              letterSpacing: '0.26em',
            }}
            aria-hidden="true"
          >
            <span>Hauz Khas · New Delhi</span>
            <span>Purani Dilli Dum Pukht · Est. 1998</span>
          </div>
        )}
      </div>

      {/* Soft warm photographic vignette above the stage */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 130,
          background:
            'radial-gradient(ellipse 76% 72% at 50% 44%, transparent 52%, rgba(28,12,8,0.2) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Crisp Editorial Carousel Controls */}
      <div
        className="absolute bottom-5 sm:bottom-7 inset-x-0 flex items-center justify-center gap-2.5 sm:gap-5 px-4 sm:px-6"
        style={{ zIndex: 140, color: 'var(--ink)' }}
      >
        <span className="hidden sm:inline text-[11px] font-semibold tabular-nums tracking-[0.2em] opacity-75">
          0{activeStep + 1} / 0{COUNT}
        </span>

        <button
          type="button"
          onClick={() => jumpToFlavour((activeStep - 1 + COUNT) % COUNT)}
          aria-label="Previous dish"
          className="w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center opacity-75 hover:opacity-100 transition-opacity"
        >
          <ChevronLeft className="w-4 h-4 stroke-[1.9]" />
        </button>

        <div
          className="inline-flex items-center gap-1.5 sm:gap-2"
          role="tablist"
          aria-label="Select signature dish"
        >
          {FLAVOURS.map((f, idx) => (
            <button
              key={f.dishId}
              type="button"
              role="tab"
              aria-selected={activeStep === idx}
              aria-label={`Show ${f.line1.replace('/', '')} ${f.line2}`}
              onClick={() => jumpToFlavour(idx)}
              className="py-3 px-1 flex items-center"
            >
              <span
                className="block h-[2.5px] transition-all duration-300"
                style={{
                  width: activeStep === idx ? '26px' : '10px',
                  backgroundColor: 'var(--ink)',
                  opacity: activeStep === idx ? 0.95 : 0.3,
                }}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => jumpToFlavour((activeStep + 1) % COUNT)}
          aria-label="Next dish"
          className="w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center opacity-75 hover:opacity-100 transition-opacity"
        >
          <ChevronRight className="w-4 h-4 stroke-[1.9]" />
        </button>

        <span className="h-3.5 w-[1px] bg-current opacity-25" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume carousel rotation' : 'Pause carousel rotation'}
          className="w-10 h-10 sm:w-8 sm:h-8 rounded-sm border border-current/35 flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity"
        >
          {paused ? (
            <Play className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Pause className="w-3.5 h-3.5 fill-current" />
          )}
        </button>

        <a
          href="#menu-categories"
          className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.18em] uppercase opacity-78 hover:opacity-100 transition-opacity"
        >
          <span>Explore menu</span>
          <ChevronDown className="w-3.5 h-3.5 stroke-[1.8]" />
        </a>
      </div>
    </section>
  );
}
