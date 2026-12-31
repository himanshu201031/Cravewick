import { useEffect, useState } from 'react';
import { IMAGES, type PageRoute } from '../data/menuData';

const ROUTE_TITLES: Record<
  PageRoute,
  { label: string; eyebrow: string; leftSpice: string; rightSpice: string }
> = {
  home: {
    eyebrow: 'Welcome Back',
    label: 'Cravewick',
    leftSpice: IMAGES.cutoutStarAnise,
    rightSpice: IMAGES.cutoutMint,
  },
  menu: {
    eyebrow: 'Royal Dastarkhwan',
    label: 'The Full Menu',
    leftSpice: IMAGES.cutoutChilli,
    rightSpice: IMAGES.cutoutCardamom,
  },
  story: {
    eyebrow: 'Purani Dilli Lineage',
    label: 'Our Heritage',
    leftSpice: IMAGES.cutoutStarAnise,
    rightSpice: IMAGES.cutoutBayMace,
  },
  gallery: {
    eyebrow: 'Under Candlelight',
    label: 'Visual Gallery',
    leftSpice: IMAGES.cutoutRosePistachio,
    rightSpice: IMAGES.cutoutMint,
  },
  contact: {
    eyebrow: 'Hauz Khas Flagship',
    label: 'Visit & Reserve',
    leftSpice: IMAGES.cutoutCardamom,
    rightSpice: IMAGES.cutoutRosePistachio,
  },
  privacy: {
    eyebrow: 'Legal',
    label: 'Privacy Policy',
    leftSpice: IMAGES.cutoutStarAnise,
    rightSpice: IMAGES.cutoutCardamom,
  },
  terms: {
    eyebrow: 'Legal',
    label: 'Terms of Service',
    leftSpice: IMAGES.cutoutBayMace,
    rightSpice: IMAGES.cutoutMint,
  },
  qr: {
    eyebrow: 'Table Ordering',
    label: 'QR Codes',
    leftSpice: IMAGES.cutoutStarAnise,
    rightSpice: IMAGES.cutoutMint,
  },
};

interface PageTransitionProps {
  targetRoute: PageRoute | null;
  stage: 'idle' | 'entering' | 'exiting';
}

export function PageTransition({ targetRoute, stage }: PageTransitionProps) {
  if (stage === 'idle' || !targetRoute) return null;

  const meta = ROUTE_TITLES[targetRoute];

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#180907] text-[#FCF4EA] pointer-events-none will-change-transform overflow-hidden ${
        stage === 'entering' ? 'page-curtain-in' : 'page-curtain-out'
      }`}
    >
      <div
        className="lazy-jali absolute inset-0 opacity-[0.18]"
        style={{ filter: 'invert(1) sepia(0.45)' }}
      />
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#F4B942] to-transparent" />
      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#F4B942] to-transparent" />

      {/* Drifting zero-background transparent spice cutouts during page wipe */}
      <img
        src={meta.leftSpice}
        alt=""
        referrerPolicy="no-referrer"
        className={`absolute left-[8%] sm:left-[12%] top-[18%] w-28 sm:w-44 h-auto object-contain opacity-90 drop-shadow-[0_24px_32px_rgba(0,0,0,0.65)] ${
          stage === 'entering' ? 'spice-wipe-left-in' : 'spice-wipe-left-out'
        }`}
      />
      <img
        src={meta.rightSpice}
        alt=""
        referrerPolicy="no-referrer"
        className={`absolute right-[8%] sm:right-[12%] bottom-[16%] w-28 sm:w-44 h-auto object-contain opacity-90 drop-shadow-[0_24px_32px_rgba(0,0,0,0.65)] ${
          stage === 'entering' ? 'spice-wipe-right-in' : 'spice-wipe-right-out'
        }`}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <span className="w-2.5 h-2.5 rotate-45 bg-[#F4B942] mb-4" />
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.34em] text-[#EBB956]">
          {meta.eyebrow}
        </p>
        <p className="mt-1.5 font-serif text-3xl sm:text-4xl font-bold tracking-[0.06em] text-[#FCF4EA]">
          {meta.label}
        </p>
      </div>
    </div>
  );
}

/** Razor-thin GPU-composited golden reading progress line at the very top of the viewport. */
export function ScrollProgressBar() {
  const [ratio, setRatio] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setRatio(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      className="fixed top-0 inset-x-0 z-[60] h-[2px] pointer-events-none bg-transparent"
      aria-hidden="true"
    >
      <div
        className="h-full w-full origin-left bg-gradient-to-r from-[#DF7B1D] via-[#F4B942] to-[#FFF0B8] will-change-transform"
        style={{ transform: `scaleX(${ratio.toFixed(4)})` }}
      />
    </div>
  );
}
