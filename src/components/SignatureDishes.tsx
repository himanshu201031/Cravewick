import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, IMAGES, type CategoryId, type DishItem } from '../data/menuData';
import { MandalaOrnament, SectionHeading } from './BrandMark';
import { DishCard } from './DishCard';
import { FloatingCutout } from './FloatingCutout';

gsap.registerPlugin(ScrollTrigger);

interface SignatureDishesProps {
  dishes: DishItem[];
  activeCategory: CategoryId;
  showAllMenu: boolean;
  favourites: string[];
  onToggleFavourite: (dishId: string) => void;
  onQuickView: (dish: DishItem) => void;
  onAddToCart: (dish: DishItem, quantity: number) => void;
  onResetCategory: () => void;
  onExploreFullMenu: () => void;
}

export function SignatureDishes({
  dishes,
  activeCategory,
  showAllMenu,
  favourites,
  onToggleFavourite,
  onQuickView,
  onAddToCart,
  onResetCategory,
  onExploreFullMenu,
}: SignatureDishesProps) {
  const [startIndex, setStartIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const visibleCount = 3;
  const maxStart = Math.max(0, dishes.length - visibleCount);
  const safeStart = Math.min(startIndex, maxStart);

  const displayedDishes = showAllMenu
    ? dishes
    : dishes.slice(safeStart, safeStart + visibleCount);

  const activeCategoryLabel =
    CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'All Menu';

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !gridRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.dish-card',
        { x: -38, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.62,
          stagger: { each: 0.1, from: 'start' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 86%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [activeCategory, safeStart, showAllMenu]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.sig-dome-parallax',
        { y: -22 },
        {
          y: 26,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
      gsap.fromTo(
        '.sig-mandala-wrap',
        { y: 18 },
        {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePrev = () => {
    setStartIndex((prev) => (prev <= 0 ? maxStart : prev - 1));
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev >= maxStart ? 0 : prev + 1));
  };

  const showCarouselArrows = !showAllMenu && dishes.length > visibleCount;

  return (
    <section ref={sectionRef} className="relative py-6 md:py-12 overflow-x-clip">
      <div className="sig-mandala-wrap pointer-events-none absolute inset-0">
        <MandalaOrnament side="left" />
        <MandalaOrnament side="right" />
      </div>

      {/* Faint Mughal palace dome silhouette matching the reference editorial framing */}
      <svg
        viewBox="0 0 360 150"
        fill="currentColor"
        className="sig-dome-parallax hidden lg:block pointer-events-none select-none absolute top-0 right-4 w-[280px] text-[#E6CEB2]/32 will-change-transform"
        aria-hidden="true"
      >
        <path d="M220 150V98C220 74 246 58 262 34C278 58 304 74 304 98V150H220ZM262 12L265 26H259L262 12ZM162 150V114C162 98 178 88 188 74C198 88 214 98 214 114V150H162ZM310 150V116C310 102 324 94 333 82C342 94 356 102 356 116V150H310ZM124 150V128H154V150H124ZM139 98C144 106 150 112 150 120V128H128V120C128 112 134 106 139 98ZM202 58H210V150H202V58ZM314 58H322V150H314V58Z" />
      </svg>

      {/* Zero-background floating spices reacting to scroll and cursor */}
      <FloatingCutout
        src={IMAGES.cutoutChilli}
        scrollY={-68}
        scrollRotate={-18}
        cursorDepth={-26}
        baseRotate={-12}
        className="hidden xl:block absolute top-14 -left-4 w-32 z-0"
      />
      <FloatingCutout
        src={IMAGES.cutoutBayMace}
        scrollY={60}
        scrollRotate={22}
        cursorDepth={30}
        baseRotate={14}
        className="hidden xl:block absolute bottom-6 -right-3 w-36 z-0"
      />

      <div className="relative z-10 max-w-[1220px] mx-auto px-5 sm:px-8">
        <SectionHeading
          lead={activeCategory === 'all' ? 'Our' : 'Explore'}
          accent={activeCategory === 'all' ? 'Signature' : activeCategoryLabel}
          trail={activeCategory === 'all' ? 'Dishes' : 'Selection'}
          subtitle={
            activeCategory === 'all'
              ? 'A handpicked selection of Cravewick’s most-loved royal Mughlai classics. Click any dish to inspect spices & pairings.'
              : `Showing ${dishes.length} authentic ${activeCategoryLabel.toLowerCase()} ${
                  dishes.length === 1 ? 'dish' : 'dishes'
                } crafted fresh to order.`
          }
        />

        {activeCategory !== 'all' && (
          <div className="flex justify-center -mt-4 mb-6">
            <button
              type="button"
              onClick={onResetCategory}
              className="text-xs font-semibold text-[#6B0F1A] underline underline-offset-4 hover:text-[#DF7B1D] transition-colors"
            >
              Back to all signature dishes
            </button>
          </div>
        )}

        <div className="relative flex items-center">
          {showCarouselArrows && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous dishes"
              className="hidden md:flex items-center justify-center w-11 h-11 rounded-full bg-[#24110E] hover:bg-[#6B0F1A] text-[#FCF4EA] shadow-[0_8px_18px_rgba(36,17,14,0.28)] transition-all duration-150 shrink-0 mr-4 lg:mr-5 active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div
            ref={gridRef}
            className={`w-full grid gap-6 ${
              displayedDishes.length === 1
                ? 'grid-cols-1 max-w-[390px] mx-auto'
                : displayedDishes.length === 2
                  ? 'grid-cols-1 md:grid-cols-2 max-w-[800px] mx-auto'
                  : 'grid-cols-1 md:grid-cols-3'
            }`}
          >
            {displayedDishes.map((dish) => (
              <DishCard
                key={dish.id}
                dish={dish}
                isFavourite={favourites.includes(dish.id)}
                onToggleFavourite={onToggleFavourite}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>

          {showCarouselArrows && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next dishes"
              className="hidden md:flex items-center justify-center w-11 h-11 rounded-full bg-[#24110E] hover:bg-[#6B0F1A] text-[#FCF4EA] shadow-[0_8px_18px_rgba(36,17,14,0.28)] transition-all duration-150 shrink-0 ml-4 lg:ml-5 active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Mobile Carousel Controls */}
        {showCarouselArrows && (
          <div className="mt-8 flex md:hidden items-center justify-center gap-4">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous dishes"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-[#24110E] text-[#FCF4EA] active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-xs font-medium text-[#5A3D34] tabular-nums">
              {safeStart + 1}–{Math.min(safeStart + visibleCount, dishes.length)} of{' '}
              {dishes.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next dishes"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-[#24110E] text-[#FCF4EA] active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Full Menu CTA */}
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={onExploreFullMenu}
            className="inline-flex items-center gap-2 rounded-md border border-[#4D0E12]/35 hover:border-[#4D0E12] hover:bg-[#4D0E12] text-[#4D0E12] hover:text-[#FCF4EA] font-semibold text-sm tracking-[0.02em] px-7 py-3 transition-colors duration-200"
          >
            <span>Open Full Menu &amp; Filters</span>
            <ArrowRight className="w-4 h-4 stroke-[1.8]" />
          </button>
        </div>
      </div>
    </section>
  );
}
