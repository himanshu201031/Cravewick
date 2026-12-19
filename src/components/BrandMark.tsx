import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useId, useRef } from 'react';
import { formatINR, type CategoryId } from '../data/menuData';

gsap.registerPlugin(ScrollTrigger);

interface BrandMarkProps {
  compact?: boolean;
  tone?: 'light' | 'dark';
  onClick?: () => void;
}

/**
 * Bespoke Cravewick Editorial Wordmark & Crest:
 * Unboxed double-line Mughal ogee arch framing a tapered candle-wick flame,
 * paired with Playfair Display wordmark and tracked sub-label.
 */
export function BrandMark({
  compact = false,
  tone = 'light',
  onClick,
}: BrandMarkProps) {
  const gradId = useId();
  const isDarkInk = tone === 'dark';

  const archColor = isDarkInk ? '#4A1811' : '#E7BC63';
  const innerArchColor = isDarkInk ? 'rgba(74,24,17,0.38)' : 'rgba(231,188,99,0.42)';
  const baseColor = isDarkInk ? '#21100D' : '#FCF4EA';
  const coreColor = isDarkInk ? '#FFF4D4' : '#FFF9E8';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 select-none"
      aria-label="Cravewick Home"
    >
      <svg
        viewBox="0 0 40 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`shrink-0 transition-transform duration-300 group-hover:scale-[1.04] ${
          compact ? 'w-7 h-7' : 'w-8 h-8 sm:w-9 sm:h-9'
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="20"
            y1="13"
            x2="20"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isDarkInk ? '#E38A2B' : '#FFE8A3'} />
            <stop offset="52%" stopColor={isDarkInk ? '#B84A18' : '#F2B844'} />
            <stop offset="100%" stopColor={isDarkInk ? '#6B1218' : '#D2601A'} />
          </linearGradient>
        </defs>

        {/* Crown finial diamond */}
        <path
          d="M20 1.8L21.9 4L20 6.2L18.1 4L20 1.8Z"
          fill={archColor}
        />

        {/* Outer carved Mughal ogee arch */}
        <path
          d="M7.5 34.5V23.2C7.5 16.4 13.4 13.1 17.2 9.4C18.7 8 19.5 6.8 20 6C20.5 6.8 21.3 8 22.8 9.4C26.6 13.1 32.5 16.4 32.5 23.2V34.5"
          stroke={archColor}
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Delicate inner engraving arch */}
        <path
          d="M10.5 34.5V23.8C10.5 18.2 15.2 15.4 18.2 12.2C19.1 11.2 19.7 10.4 20 9.8C20.3 10.4 20.9 11.2 21.8 12.2C24.8 15.4 29.5 18.2 29.5 23.8V34.5"
          stroke={innerArchColor}
          strokeWidth="0.9"
          strokeLinecap="round"
        />

        {/* Plinth / saucer line with stepped terminals */}
        <path
          d="M4.5 34.5H35.5"
          stroke={baseColor}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M9 37.5H31"
          stroke={archColor}
          strokeWidth="0.95"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />

        {/* Tapered candle flame */}
        <path
          d="M20 13.6C20 13.6 24.7 18.6 24.7 23.1C24.7 26.2 22.6 28.4 20 28.4C17.4 28.4 15.3 26.2 15.3 23.1C15.3 18.6 20 13.6 20 13.6Z"
          fill={`url(#${gradId})`}
        />
        {/* Inner glowing filament */}
        <path
          d="M20 19.2C20 19.2 22 21.6 22 23.7C22 25.1 21.1 26.1 20 26.1C18.9 26.1 18 25.1 18 23.7C18 21.6 20 19.2 20 19.2Z"
          fill={coreColor}
        />
        {/* Fine brass wick stem */}
        <path
          d="M20 28.4V34.2"
          stroke={archColor}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-serif font-extrabold tracking-[0.025em] transition-colors duration-200 ${
            compact ? 'text-[19px] sm:text-[20px]' : 'text-[22px] sm:text-[24px]'
          } ${isDarkInk ? 'text-[#21100D]' : 'text-[#FCF4EA]'}`}
        >
          Crave
          <span className={isDarkInk ? 'text-[#7A1B16]' : 'text-[#F0BC56]'}>
            wick
          </span>
        </span>
        <span
          className={`mt-1 font-sans font-medium uppercase leading-none whitespace-nowrap transition-colors duration-200 ${
            compact
              ? 'text-[9.5px] sm:text-[10px] tracking-[0.22em]'
              : 'text-[10px] sm:text-[10.5px] tracking-[0.24em]'
          } ${isDarkInk ? 'text-[#4E2A20]/85' : 'text-[#E6C78E]/88'}`}
        >
          EST. 1998 · MUGHLAI
        </span>
      </span>
    </button>
  );
}

function HeadingFinial({ light }: { light: boolean }) {
  const color = light ? '#EBB956' : '#B85A18';
  return (
    <svg
      viewBox="0 0 28 14"
      className="w-6 h-3 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 7H8.5M19.5 7H26"
        stroke={color}
        strokeWidth="0.9"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M14 1.5L18.8 7L14 12.5L9.2 7L14 1.5Z"
        stroke={color}
        strokeWidth="1.1"
      />
      <circle cx="14" cy="7" r="1.6" fill={color} />
    </svg>
  );
}

interface SectionHeadingProps {
  lead: string;
  accent: string;
  trail?: string;
  subtitle?: string;
  light?: boolean;
}

export function SectionHeading({
  lead,
  accent,
  trail,
  subtitle,
  light = false,
}: SectionHeadingProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !wrapRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      tl.from('.sh-title', {
        yPercent: 105,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
        .from(
          '.sh-rule-left',
          {
            scaleX: 0,
            transformOrigin: 'right center',
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform',
          },
          '-=0.48'
        )
        .from(
          '.sh-rule-right',
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform',
          },
          '<'
        )
        .from(
          '.sh-finial',
          {
            scale: 0.4,
            opacity: 0,
            duration: 0.45,
            ease: 'back.out(1.7)',
            clearProps: 'transform,opacity',
          },
          '-=0.52'
        );

      if (subtitle) {
        tl.from(
          '.sh-subtitle',
          {
            y: 16,
            opacity: 0,
            duration: 0.58,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          '-=0.38'
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, [subtitle]);

  return (
    <div ref={wrapRef} className="text-center mb-10 md:mb-12">
      <div className="flex items-center justify-center gap-3 md:gap-5 px-4">
        <div className="hidden sm:flex items-center gap-1.5 flex-1 max-w-[148px]">
          <span
            className={`sh-rule-left h-[1px] flex-1 bg-gradient-to-r from-transparent ${
              light ? 'to-[#EBB956]/55' : 'to-[#B85A18]/45'
            }`}
          />
          <span className="sh-finial inline-flex">
            <HeadingFinial light={light} />
          </span>
        </div>
        <div className="overflow-hidden py-0.5">
          <h2
            className={`sh-title font-serif text-[28px] sm:text-[36px] md:text-[42px] font-bold tracking-[-0.018em] leading-[1.12] text-balance ${
              light ? 'text-[#FCF4EA]' : 'text-[#1D0C0A]'
            }`}
          >
            {lead}{' '}
            <span className={light ? 'text-[#F0BC56]' : 'text-[#C96416]'}>
              {accent}
            </span>
            {trail ? ` ${trail}` : ''}
          </h2>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 flex-1 max-w-[148px]">
          <span className="sh-finial inline-flex">
            <HeadingFinial light={light} />
          </span>
          <span
            className={`sh-rule-right h-[1px] flex-1 bg-gradient-to-l from-transparent ${
              light ? 'to-[#EBB956]/55' : 'to-[#B85A18]/45'
            }`}
          />
        </div>
      </div>
      {subtitle && (
        <p
          className={`sh-subtitle mt-3 text-sm md:text-[15.5px] max-w-xl mx-auto px-4 leading-relaxed ${
            light ? 'text-[#E7D8C9]/82' : 'text-[#523932]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

interface ScallopPriceBadgeProps {
  price: number;
  originalPrice: number;
}

export function ScallopPriceBadge({
  price,
  originalPrice,
}: ScallopPriceBadgeProps) {
  return (
    <div className="relative w-[78px] h-[78px] sm:w-[84px] sm:h-[84px] flex items-center justify-center shrink-0 drop-shadow-[0_8px_16px_rgba(0,0,0,0.34)]">
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M50 3C54 3 56.5 7 60.2 8C63.9 9 68 6.5 71.5 8.5C75 10.5 75.5 15.2 78.4 17.9C81.3 20.6 86 20.2 88.2 23.6C90.4 27 88.4 31.3 89.7 35.1C91 38.9 95.3 41 95.6 45C95.9 49 92.1 52 91.5 56C90.9 60 93.8 63.8 92.2 67.5C90.6 71.2 85.9 72.1 83.5 75.3C81.1 78.5 81.9 83.2 78.8 85.7C75.7 88.2 71.2 86.7 67.6 88.3C64 89.9 62.3 94.4 58.3 95.1C54.3 95.8 51 92.3 47 92.2C43 92.1 39.5 95.4 35.6 94.4C31.7 93.4 30.3 88.8 26.8 87C23.3 85.2 18.7 86.4 15.8 83.7C12.9 81 14 76.3 11.8 73C9.6 69.7 5 68.5 3.6 64.7C2.2 60.9 5.4 57.3 5 53.3C4.6 49.3 1 46.1 1.6 42.1C2.2 38.1 6.7 36.3 8.2 32.6C9.7 28.9 8 24.4 10.4 21.1C12.8 17.8 17.5 18.5 20.6 16C23.7 13.5 24.5 8.8 28.1 7C31.7 5.2 35.6 7.9 39.4 7.1C43.2 6.3 46 3 50 3Z"
          fill="#FBF0DC"
          stroke="#C79B52"
          strokeWidth="1.2"
        />
        <circle
          cx="49.5"
          cy="49.5"
          r="35.5"
          stroke="#B5843A"
          strokeWidth="0.8"
          strokeDasharray="2.2 2.6"
          strokeOpacity="0.65"
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center leading-none text-[#1F0D0A]">
        <span className="text-[7.5px] font-semibold tracking-[0.14em] text-[#6B4431] uppercase">
          Price
        </span>
        <span className="mt-0.5 text-[15.5px] sm:text-[16.5px] font-extrabold tabular-nums tracking-tight">
          {formatINR(price)}
        </span>
        <span className="mt-0.5 text-[9.5px] font-medium text-[#826052] line-through tabular-nums">
          {formatINR(originalPrice)}
        </span>
      </div>
    </div>
  );
}

/**
 * Refined dual-tone fine-dining engraved line icons for menu categories.
 */
export function CategoryIcon({
  id,
  active,
}: {
  id: CategoryId;
  active: boolean;
}) {
  const stroke = active ? '#FCF4EA' : '#3E1411';
  const accent = active ? '#F4C562' : '#C96A1B';
  const wash = active ? 'rgba(244,197,98,0.14)' : 'rgba(193,106,30,0.08)';

  switch (id) {
    case 'all':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          {/* Cloche finial */}
          <circle cx="24" cy="11.5" r="2.2" fill={wash} stroke={accent} strokeWidth="1.4" />
          <path d="M24 13.7V15.6" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          {/* Dome */}
          <path
            d="M9.5 31.5C9.5 22.8 16 15.8 24 15.8C32 15.8 38.5 22.8 38.5 31.5"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Subtle inner contour & shine */}
          <path
            d="M14.2 26.8C15.5 22.8 18.4 20.1 21.8 19.2"
            stroke={accent}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path d="M10.8 29H37.2" stroke={stroke} strokeWidth="0.85" strokeOpacity="0.45" />
          {/* Salver tray */}
          <path d="M6 31.5H42" stroke={stroke} strokeWidth="1.65" strokeLinecap="round" />
          <path d="M10.5 35.2H37.5" stroke={accent} strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'biryani':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          {/* Aroma wisps */}
          <path d="M20 11.5C19.5 9.5 21 8.8 20.6 7" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M24 10.5C23.5 8.5 25 7.5 24.6 5.5" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M28 11.5C27.5 9.5 29 8.8 28.6 7" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          {/* Dum dough-sealed dome lid */}
          <path
            d="M14 20.5C14.8 15.8 18.8 13.2 24 13.2C29.2 13.2 33.2 15.8 34 20.5"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.45"
            strokeLinecap="round"
          />
          {/* Handi rim */}
          <path d="M10.5 20.5H37.5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M12 22.8H36" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
          {/* Copper handi belly */}
          <path
            d="M12.2 22.8C10.5 29.8 14.8 36 24 36C33.2 36 37.5 29.8 35.8 22.8"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Hammered decorative band */}
          <path d="M13.2 28.2C17.5 29.6 30.5 29.6 34.8 28.2" stroke={accent} strokeWidth="1.1" strokeDasharray="2 2.2" />
          {/* Foot ring */}
          <path d="M16.5 36L15 39H33L31.5 36" stroke={stroke} strokeWidth="1.35" strokeLinejoin="round" />
        </svg>
      );
    case 'kebabs':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          {/* Skewer rod */}
          <path d="M9.5 38.5L36.5 11.5" stroke={accent} strokeWidth="1.45" strokeLinecap="round" />
          <circle cx="38.2" cy="9.8" r="2.1" stroke={accent} strokeWidth="1.35" />
          {/* Spiced seekh morsels with char marks */}
          <rect
            x="13.2"
            y="24.2"
            width="8.4"
            height="11.5"
            rx="4.2"
            transform="rotate(-45 13.2 24.2)"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path d="M17.2 26.8L20.8 30.4" stroke={accent} strokeWidth="1.1" strokeLinecap="round" />
          <rect
            x="22.8"
            y="14.6"
            width="8.4"
            height="11.5"
            rx="4.2"
            transform="rotate(-45 22.8 14.6)"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <path d="M26.8 17.2L30.4 20.8" stroke={accent} strokeWidth="1.1" strokeLinecap="round" />
          {/* Flame ember spark */}
          <path d="M31 35C32.5 33 34.5 32.5 36 33.5" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.55" strokeLinecap="round" />
        </svg>
      );
    case 'curries':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          {/* Gentle steam */}
          <path d="M19 15.5C18.5 13.2 20.2 12.2 19.6 9.8" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M24 14.2C23.5 11.8 25.2 10.6 24.6 8.2" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M29 15.5C28.5 13.2 30.2 12.2 29.6 9.8" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          {/* Side kadhai handles */}
          <path d="M10.5 22.5C7.6 22.5 6.8 24.8 8.8 26.2" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M37.5 22.5C40.4 22.5 41.2 24.8 39.2 26.2" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          {/* Kadhai bowl */}
          <path
            d="M10.2 21.8H37.8C37.5 30.2 31.6 35.8 24 35.8C16.4 35.8 10.5 30.2 10.2 21.8Z"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Velvety curry swirl rim */}
          <path d="M13 21.8C16.2 19.2 20.2 19.4 24 20.9C27.8 19.4 31.8 19.2 35 21.8" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
          {/* Base plate */}
          <path d="M15.5 38.2H32.5" stroke={stroke} strokeWidth="1.45" strokeLinecap="round" />
        </svg>
      );
    case 'breads':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          {/* Teardrop tandoor naan */}
          <path
            d="M11.5 34.5C8.5 30.2 11.2 20.5 18.8 14.5C26.4 8.5 34.6 9.6 37 14.4C39.4 19.2 37.2 28.4 29.2 33.8C21.2 39.2 14.5 38.8 11.5 34.5Z"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Inner crust contour */}
          <path
            d="M15.5 31.2C14.2 27.6 16.5 21.2 21.5 17.2C26.5 13.2 31.5 13.8 33 17"
            stroke={accent}
            strokeWidth="1"
            strokeOpacity="0.7"
            strokeLinecap="round"
          />
          {/* Charred blisters & herb flecks */}
          <ellipse cx="21" cy="24" rx="2.1" ry="1.3" transform="rotate(-28 21 24)" fill={accent} fillOpacity="0.6" />
          <ellipse cx="28" cy="20.5" rx="1.8" ry="1.1" transform="rotate(18 28 20.5)" fill={accent} fillOpacity="0.6" />
          <ellipse cx="27.2" cy="27.5" rx="2" ry="1.2" transform="rotate(-14 27.2 27.5)" fill={stroke} fillOpacity="0.45" />
          <circle cx="19" cy="30" r="1.1" fill={stroke} />
          <circle cx="31.5" cy="24.2" r="0.95" fill={stroke} />
        </svg>
      );
    case 'starters':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          {/* Back samosa */}
          <path
            d="M27.5 16.5L39.5 34.2H27"
            fill={wash}
            stroke={accent}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Front crisp samosa */}
          <path
            d="M21 11.8L8.8 34.2H32.2L21 11.8Z"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Folded pastry seam */}
          <path d="M12.2 31.2H29.4" stroke={accent} strokeWidth="1" strokeDasharray="2 2" />
          <path d="M21 14.8L18.2 24.5" stroke={stroke} strokeWidth="0.95" strokeOpacity="0.45" strokeLinecap="round" />
          <circle cx="22.8" cy="24.8" r="1.05" fill={accent} />
          <circle cx="17.5" cy="27.8" r="0.95" fill={stroke} />
        </svg>
      );
    case 'desserts':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          {/* Pedestal katori bowl */}
          <path
            d="M10.5 23.2H37.5C37 30.2 31.4 35.2 24 35.2C16.6 35.2 11 30.2 10.5 23.2Z"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Nested gulab jamun spheres */}
          <path d="M14.8 23.2C15 18.8 18.2 16 21.8 16.5" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M33.2 23.2C33 18.8 29.8 16 26.2 16.5" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M19.2 23.2C19.2 18.2 21.3 14.8 24 14.8C26.7 14.8 28.8 18.2 28.8 23.2" fill={wash} stroke={stroke} strokeWidth="1.4" />
          {/* Saffron threads / rose garnish */}
          <path d="M24 14.8L26.2 10.2M22.2 15.4L19.4 11.4" stroke={accent} strokeWidth="1.25" strokeLinecap="round" />
          <circle cx="24" cy="19.6" r="1.2" fill={accent} />
          {/* Base stem */}
          <path d="M20 35.2L17 38.8H31L28 35.2" stroke={accent} strokeWidth="1.35" strokeLinejoin="round" />
        </svg>
      );
    case 'drinks':
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden="true">
          {/* Tall brass/glass lassi tumbler */}
          <path d="M26.5 16.2L30.2 8.8H34.5" stroke={accent} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M15.2 16.8H32.8L29.6 38.2H18.4L15.2 16.8Z"
            fill={wash}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Frothy saffron crema line */}
          <path
            d="M16.4 22.8C19.5 21.2 22.8 24.4 26 22.8C28.2 21.8 30 22 31.6 22.8"
            stroke={accent}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          {/* Pistachio sliver garnish & base ring */}
          <path d="M21 20L23.5 19.2M26 20.3L28 19.4" stroke={stroke} strokeWidth="1" strokeLinecap="round" />
          <path d="M17.2 38.2H30.8" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
  }
}

export function MandalaOrnament({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 220 440"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`hidden xl:block pointer-events-none select-none absolute top-1/2 -translate-y-1/2 w-[170px] h-[340px] text-[#CEAE89]/45 ${
        side === 'left' ? 'left-0' : 'right-0 scale-x-[-1]'
      }`}
      aria-hidden="true"
    >
      <circle cx="0" cy="220" r="202" stroke="currentColor" strokeWidth="0.75" />
      <circle cx="0" cy="220" r="194" stroke="currentColor" strokeWidth="1" />
      <circle cx="0" cy="220" r="158" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 5" />
      <circle cx="0" cy="220" r="118" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="0" cy="220" r="76" stroke="currentColor" strokeWidth="0.8" />
      {[-75, -50, -25, 0, 25, 50, 75].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 0 220)`}>
          <path
            d="M76 220C106 198 138 198 158 220C138 242 106 242 76 220Z"
            stroke="currentColor"
            strokeWidth="0.85"
          />
          <path
            d="M158 220C172 208 184 208 194 220C184 232 172 232 158 220Z"
            stroke="currentColor"
            strokeWidth="0.8"
          />
          <circle cx="118" cy="220" r="2" fill="currentColor" fillOpacity="0.65" />
        </g>
      ))}
    </svg>
  );
}

export function OgeeBottomCurve({ fill = '#FDF5EC' }: { fill?: string }) {
  return (
    <div className="relative z-20 w-full leading-none pointer-events-none select-none">
      <svg
        viewBox="0 0 1440 86"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="block w-full h-[50px] sm:h-[68px] md:h-[78px]"
        aria-hidden="true"
      >
        <path
          d="M0 86V56C0 30 32 22 88 22H618C672 22 700 16 720 2C740 16 768 22 822 22H1352C1408 22 1440 30 1440 56V86H0Z"
          fill={fill}
        />
        <path
          d="M618 26C672 26 701 19 720 6C739 19 768 26 822 26"
          stroke="#9B4A2B"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />
      </svg>
      <div
        className="absolute left-1/2 -translate-x-1/2 bottom-[20px] sm:bottom-[28px] md:bottom-[32px] w-2 h-2 rotate-45 bg-[#C96416]"
        aria-hidden="true"
      />
    </div>
  );
}

/**
 * Subtle engraved Mughal corner fleuron ornament for editorial review cards.
 */
export function QuoteSunburst() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-[#C47C35]/55 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M5 4H18C20.2 4 22 5.8 22 8V21"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M11 8H16.5C17.3 8 18 8.7 18 9.5V15"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path d="M18 8L21.2 4.8" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="15.2" cy="10.8" r="1.1" fill="currentColor" />
    </svg>
  );
}
