import { useEffect, useRef } from 'react';
import { DISHES, IMAGES, formatINR, type DishItem } from '../data/menuData';

const PRIMARY_HIGHLIGHTS: { text: string; image: string; alt: string; scale: string }[] = [
  {
    text: '14-Hour Atta-Sealed Dum',
    image: IMAGES.topViewBiryani,
    alt: 'Awadhi Dum Biryani overhead plate',
    scale: 'scale-[1.12]',
  },
  {
    text: 'Pampore Kashmiri Kesar',
    image: IMAGES.topViewPulao,
    alt: 'Shahi Jeera Pulao overhead plate',
    scale: 'scale-[1.2]',
  },
  {
    text: 'Babool Charcoal Sigri',
    image: IMAGES.topViewSeekh,
    alt: 'Lucknowi Seekh Kebab overhead plate',
    scale: 'scale-[1.12]',
  },
  {
    text: 'Old Delhi Velvet Makhani',
    image: IMAGES.topViewMakhani,
    alt: 'Murgh Makhani overhead bowl',
    scale: 'scale-[1.12]',
  },
  {
    text: 'Pure A2 Desi Ghee',
    image: IMAGES.topViewMithai,
    alt: 'Shahi Mithai overhead bowl',
    scale: 'scale-[1.12]',
  },
  {
    text: 'Hand-Pounded Masalas',
    image: IMAGES.palakPaneer,
    alt: 'Lasooni Palak Paneer overhead plate',
    scale: 'scale-[1.18]',
  },
];

const FEATURED_DISH_IDS = [
  'shahi-dum-biryani',
  'murgh-makhani',
  'jeera-chawal',
  'nizam-seekh-kebab',
  'palak-paneer',
  'dal-cravewick',
  'shahi-gulab-jamun',
] as const;

interface MarqueeBandProps {
  onQuickView?: (dish: DishItem) => void;
}

export function MarqueeBand({ onQuickView }: MarqueeBandProps) {
  const bandRef = useRef<HTMLDivElement>(null);
  const trackOneRef = useRef<HTMLDivElement>(null);
  const trackTwoRef = useRef<HTMLDivElement>(null);
  const hoveredRowRef = useRef<1 | 2 | null>(null);

  const featuredDishes = FEATURED_DISH_IDS.map((id) =>
    DISHES.find((d) => d.id === id)
  ).filter((d): d is DishItem => Boolean(d));

  // Scroll-velocity-reactive playback speed + smooth hover deceleration
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastY = window.scrollY;
    let boost = 0;
    let rate1 = 1;
    let rate2 = 1;

    const applyPlaybackRates = (r1: number, r2: number) => {
      const a1 = trackOneRef.current?.getAnimations?.()[0];
      if (a1 && Math.abs(a1.playbackRate - r1) > 0.01) {
        a1.playbackRate = r1;
      }
      const a2 = trackTwoRef.current?.getAnimations?.()[0];
      if (a2 && Math.abs(a2.playbackRate - r2) > 0.01) {
        a2.playbackRate = r2;
      }
    };

    const tick = () => {
      const currY = window.scrollY;
      const dy = Math.abs(currY - lastY);
      lastY = currY;

      // Capture vertical scroll speed into a smooth bounded velocity boost
      const targetBoost = Math.min(2.1, dy * 0.065);
      boost += (targetBoost - boost) * 0.14;
      if (boost < 0.005) boost = 0;

      const target1 = hoveredRowRef.current === 1 ? 0.24 : 1 + boost;
      const target2 = hoveredRowRef.current === 2 ? 0.22 : 1 + boost * 1.15;

      rate1 += (target1 - rate1) * 0.12;
      rate2 += (target2 - rate2) * 0.12;

      applyPlaybackRates(rate1, rate2);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      ref={bandRef}
      className="relative z-10 w-full overflow-hidden select-none border-y border-[#D7A65B]/38 bg-gradient-to-b from-[#1F0B09] via-[#180807] to-[#230D0A] text-[#FCF4EA]"
      aria-label="Cravewick culinary highlights"
    >
      {/* Subtle warm radial brass spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 85% at 50% 50%, rgba(244, 185, 66, 0.08) 0%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      {/* Edge gradient fades */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 z-20 bg-gradient-to-r from-[#190807] via-[#190807]/80 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 z-20 bg-gradient-to-l from-[#190807] via-[#190807]/80 to-transparent"
        aria-hidden="true"
      />

      {/* Top Track: Editorial serif phrases & rotating top-view dish medallions (glides left) */}
      <div
        className="marquee-group relative flex items-center py-3 sm:py-4"
        onMouseEnter={() => {
          hoveredRowRef.current = 1;
        }}
        onMouseLeave={() => {
          hoveredRowRef.current = null;
        }}
      >
        <div ref={trackOneRef} className="marquee-track flex items-center shrink-0">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0" aria-hidden={dup === 1}>
              {PRIMARY_HIGHLIGHTS.map((item, idx) => (
                <span key={`${dup}-${idx}`} className="inline-flex items-center">
                  <span
                    className={`font-serif text-[16px] sm:text-[20px] tracking-[0.03em] px-4 sm:px-6 whitespace-nowrap transition-colors duration-300 ${
                      idx % 2 === 1
                        ? 'italic text-[#F4B942] font-medium'
                        : 'text-[#FCF4EA]/94 font-semibold'
                    }`}
                  >
                    {item.text}
                  </span>

                  <span
                    className="w-5 sm:w-7 h-[1px] bg-gradient-to-r from-transparent via-[#D7A65B]/55 to-transparent shrink-0"
                    aria-hidden="true"
                  />

                  {/* Miniature spinning overhead circular plate medallion */}
                  <span className="mx-3 sm:mx-4 w-8 h-8 sm:w-9 sm:h-9 rounded-full p-[1.5px] bg-gradient-to-br from-[#F4B942]/80 via-[#D7A65B]/45 to-[#6B0F1A]/60 shadow-[0_4px_12px_rgba(0,0,0,0.45)] shrink-0">
                    <span className="marquee-plate-spin block w-full h-full rounded-full overflow-hidden bg-[#1D0B08]">
                      <img
                        src={item.image}
                        alt={dup === 0 ? item.alt : ''}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className={`w-full h-full object-cover object-center ${item.scale}`}
                      />
                    </span>
                  </span>

                  <span
                    className="w-5 sm:w-7 h-[1px] bg-gradient-to-r from-transparent via-[#D7A65B]/55 to-transparent shrink-0"
                    aria-hidden="true"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Interactive Track: Opposite-direction Dish & Price Ribbon (glides right) */}
      <div
        className="marquee-group relative flex items-center py-2 sm:py-2.5 border-t border-[#D7A65B]/20 bg-[#250E0B]/88"
        onMouseEnter={() => {
          hoveredRowRef.current = 2;
        }}
        onMouseLeave={() => {
          hoveredRowRef.current = null;
        }}
      >
        <div ref={trackTwoRef} className="marquee-track-reverse flex items-center shrink-0">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0" aria-hidden={dup === 1}>
              {featuredDishes.map((dish, idx) => (
                <span key={`${dup}-${dish.id}-${idx}`} className="inline-flex items-center">
                  <button
                    type="button"
                    tabIndex={dup === 1 ? -1 : 0}
                    onClick={() => onQuickView?.(dish)}
                    className="group/mdish inline-flex items-center gap-2 px-4 sm:px-6 py-0.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6C78E]/82 hover:text-[#F4B942] transition-colors duration-200 whitespace-nowrap"
                  >
                    <span className="relative">
                      {dish.prefix} {dish.name}
                      <span className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[#F4B942] scale-x-0 group-hover/mdish:scale-x-100 transition-transform duration-250 origin-left" />
                    </span>
                    <span className="text-[#D7A65B]/55" aria-hidden="true">
                      ·
                    </span>
                    <span className="tabular-nums text-[#F4B942]/90">
                      {formatINR(dish.price)}
                    </span>
                  </button>
                  <span
                    className="text-[#DF7B1D]/85 text-[9px] leading-none shrink-0"
                    aria-hidden="true"
                  >
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
