import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { subscribeCursorParallax } from '../hooks/useParallaxCursor';

gsap.registerPlugin(ScrollTrigger);

interface FloatingCutoutProps {
  src: string;
  alt?: string;
  /** Tailwind/CSS positioning & sizing classes (e.g. "top-12 -left-10 w-36") */
  className?: string;
  /** Vertical scroll drift in px (negative moves upward faster than page) */
  scrollY?: number;
  /** Subtle rotation sweep in degrees during scroll */
  scrollRotate?: number;
  /** Cursor follow strength in px (negative moves away from cursor for depth) */
  cursorDepth?: number;
  /** Resting base rotation in degrees */
  baseRotate?: number;
  /** Elevation tone matching section surface */
  tone?: 'light' | 'dark';
  /** Load eagerly (use true inside Hero above the fold) */
  eager?: boolean;
  /** Slight depth blur for background-plane elements */
  softBlur?: boolean;
  /** Optional subtle ambient float class */
  floatClass?: string;
}

/**
 * Photorealistic zero-background transparent cutout with layered
 * scroll-linked GSAP parallax and smooth lerped cursor depth tracking.
 */
export function FloatingCutout({
  src,
  alt = '',
  className = '',
  scrollY = -48,
  scrollRotate = 12,
  cursorDepth = 22,
  baseRotate = 0,
  tone = 'light',
  eager = false,
  softBlur = false,
  floatClass = '',
}: FloatingCutoutProps) {
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const cursorWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const scrollEl = scrollWrapRef.current;
    const cursorEl = cursorWrapRef.current;

    const ctx = gsap.context(() => {
      if (scrollEl && (scrollY !== 0 || scrollRotate !== 0)) {
        gsap.fromTo(
          scrollEl,
          { y: -scrollY * 0.45, rotate: baseRotate - scrollRotate * 0.5 },
          {
            y: scrollY * 0.55,
            rotate: baseRotate + scrollRotate * 0.5,
            ease: 'none',
            scrollTrigger: {
              trigger: scrollEl.parentElement ?? scrollEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.75,
            },
          }
        );
      }
    });

    const unsubCursor =
      cursorEl && cursorDepth !== 0
        ? subscribeCursorParallax((nx, ny) => {
            const tx = (nx * cursorDepth).toFixed(2);
            const ty = (ny * cursorDepth * 0.78).toFixed(2);
            const rot = (nx * (cursorDepth > 0 ? 4.2 : -4.2)).toFixed(2);
            cursorEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg)`;
          })
        : () => {};

    return () => {
      unsubCursor();
      ctx.revert();
    };
  }, [scrollY, scrollRotate, cursorDepth, baseRotate]);

  const shadowClass =
    tone === 'dark'
      ? 'drop-shadow-[0_24px_30px_rgba(0,0,0,0.58)]'
      : 'drop-shadow-[0_18px_22px_rgba(36,15,10,0.24)]';

  return (
    <div
      ref={scrollWrapRef}
      aria-hidden="true"
      className={`pointer-events-none select-none will-change-transform ${className}`}
      style={{ transform: `rotate(${baseRotate}deg)` }}
    >
      <div
        ref={cursorWrapRef}
        className={`w-full h-full will-change-transform ${floatClass}`}
      >
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          className={`w-full h-full object-contain ${shadowClass} ${
            softBlur ? 'blur-[0.6px]' : ''
          }`}
        />
      </div>
    </div>
  );
}
