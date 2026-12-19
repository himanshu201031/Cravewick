import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { CATEGORIES, IMAGES, type CategoryId } from '../data/menuData';

gsap.registerPlugin(ScrollTrigger);

export const CATEGORY_MEDIA: Record<CategoryId, { src: string; scale: string; alt: string }> = {
  all: {
    src: IMAGES.catRoyalFeast,
    scale: 'scale-[1.1]',
    alt: 'Royal Mughlai sampler platter',
  },
  biryani: {
    src: IMAGES.topViewBiryani,
    scale: 'scale-[1.12]',
    alt: 'Awadhi saffron dum biryani',
  },
  kebabs: {
    src: IMAGES.topViewSeekh,
    scale: 'scale-[1.12]',
    alt: 'Lucknowi seekh kebabs',
  },
  curries: {
    src: IMAGES.topViewMakhani,
    scale: 'scale-[1.12]',
    alt: 'Velvety Murgh Makhani curry',
  },
  breads: {
    src: IMAGES.catGarlicNaan,
    scale: 'scale-[1.14]',
    alt: 'Lahsooni garlic butter naan',
  },
  starters: {
    src: IMAGES.catTandoorTikka,
    scale: 'scale-[1.12]',
    alt: 'Tandoori murgh and paneer tikka',
  },
  desserts: {
    src: IMAGES.topViewMithai,
    scale: 'scale-[1.12]',
    alt: 'Shahi kesar mithai bowl',
  },
  drinks: {
    src: IMAGES.catKesarSharbat,
    scale: 'scale-[1.28]',
    alt: 'Kesar badam lassi and rose sharbat',
  },
};

interface CategoryStripProps {
  activeCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  showAllMenu: boolean;
  onToggleViewAll: () => void;
}

export function CategoryStrip({
  activeCategory,
  onSelectCategory,
  showAllMenu,
  onToggleViewAll,
}: CategoryStripProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Reversible directional heading sweep
      gsap.fromTo(
        '.cat-heading-el',
        { x: -34, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );

      // Sequential left-to-right staggered tile fade in / fade out
      gsap.fromTo(
        '.cat-tile',
        { x: -32, opacity: 0, scale: 0.96 },
        {
          x: 0,
          opacity: 1,
          scale: 1,
          duration: 0.55,
          stagger: { each: 0.055, from: 'start' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.cat-grid',
            start: 'top 85%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="menu-categories"
      className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 md:pt-16 pb-10 md:pb-14 scroll-mt-24 overflow-x-clip"
    >
      <div className="flex items-baseline justify-between gap-4 mb-6">
        <h2 className="cat-heading-el font-serif text-[26px] sm:text-[34px] font-bold tracking-[-0.015em] text-[#1D0C0A]">
          Browse by <span className="text-[#DF7B1D]">Category</span>
        </h2>

        <button
          type="button"
          onClick={onToggleViewAll}
          className="cat-heading-el group/all inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#6B0F1A] hover:text-[#DF7B1D] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{showAllMenu ? 'Show carousel' : 'View all'}</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/all:translate-x-1" />
        </button>
      </div>

      <div
        className="cat-grid grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-3.5"
        role="tablist"
        aria-label="Menu categories"
      >
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category.id;
          const media = CATEGORY_MEDIA[category.id];
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(category.id)}
              className={`cat-tile group relative flex flex-col items-center justify-start gap-2.5 rounded-xl px-2.5 pt-3.5 pb-4 border transition-colors duration-250 active:scale-[0.97] hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#EBB956] will-change-transform ${
                isActive
                  ? 'bg-[#4D0E12] border-[#C9973E] text-[#FCF4EA] shadow-[0_14px_26px_rgba(77,14,18,0.28)]'
                  : 'bg-[#FBF3E8] border-[#E3CFBA] text-[#24110E] hover:border-[#B85A18]/65 hover:bg-[#F7ECDC] hover:shadow-[0_10px_20px_rgba(36,17,14,0.1)]'
              }`}
            >
              {/* Circular 90-degree overhead food plate thumbnail */}
              <span
                className={`relative w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full overflow-hidden shrink-0 transition-all duration-300 ${
                  isActive
                    ? 'ring-2 ring-[#F4B942] shadow-[0_8px_18px_rgba(0,0,0,0.38)]'
                    : 'ring-1 ring-[#C99A58]/55 shadow-[0_6px_14px_rgba(36,17,14,0.14)] group-hover:ring-[#B85A18]'
                }`}
              >
                <img
                  src={media.src}
                  alt={media.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className={`w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.2] ${media.scale}`}
                />
              </span>

              <span className="text-[12.5px] font-semibold tracking-[0.01em] whitespace-nowrap leading-tight">
                {category.label}
              </span>

              <span
                className={`absolute bottom-0 left-4 right-4 h-[2px] bg-[#EBB956] origin-center transition-transform duration-300 ${
                  isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
