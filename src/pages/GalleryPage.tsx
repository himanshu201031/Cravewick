import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { OgeeBottomCurve } from '../components/BrandMark';
import { GALLERY_ITEMS, IMAGES, type GalleryItem } from '../data/menuData';
import { useModalBehavior } from '../hooks/useModalBehavior';

type GalleryFilter = 'all' | GalleryItem['category'];

export function GalleryPage() {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const visibleItems = useMemo(() => {
    if (filter === 'all') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === filter);
  }, [filter]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gallery-hero-el', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !gridRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gallery-card', {
        x: -24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.055,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, gridRef);

    return () => ctx.revert();
  }, [filter]);

  const lightboxRef = useModalBehavior<HTMLDivElement>(activeIndex !== null, () =>
    setActiveIndex(null)
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, visibleItems.length]);

  const activeItem =
    activeIndex !== null ? visibleItems[activeIndex] ?? null : null;

  return (
    <div ref={pageRef}>
      {/* Header */}
      <section className="relative pt-28 sm:pt-32 bg-[#1B0C0A] text-[#FCF4EA] overflow-hidden">
        <img
          src={IMAGES.royalDessert}
          alt="Shahi desserts plated in antique brass"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#160806]/90 via-[#24110E]/80 to-[#1B0C0A]/94"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[960px] mx-auto px-5 sm:px-8 pb-11 text-center">
          <p className="gallery-hero-el text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#EBB956]">
            Visual Archive
          </p>
          <h1 className="gallery-hero-el mt-2 font-serif text-[38px] sm:text-[52px] font-bold leading-tight">
            Inside <span className="text-[#F4B942]">Cravewick</span>
          </h1>
          <p className="gallery-hero-el mt-3 text-sm sm:text-base text-[#EFE2D4]/85 max-w-xl mx-auto">
            A glimpse into our glowing dining hall, blistering clay tandoor, and
            hand-finished brass platters.
          </p>
        </div>
        <OgeeBottomCurve fill="#FDF5EC" />
      </section>

      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-8 pb-16">
        {/* Category Filter Segmented Control */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-lg bg-[#FAF0E2] border border-[#DEC9B0] p-1">
            {(
              [
                { id: 'all', label: 'All Moments' },
                { id: 'dishes', label: 'Signature Dishes' },
                { id: 'ambience', label: 'Ambience' },
                { id: 'craft', label: 'Craft & Kitchen' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => {
                  setFilter(tab.id);
                  setActiveIndex(null);
                }}
                className={`px-4 sm:px-5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#4D0E12] text-[#FCF4EA] shadow-sm'
                    : 'text-[#4C352F] hover:text-[#1D0C0A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bento Gallery Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 auto-rows-[250px] sm:auto-rows-[280px]"
        >
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`gallery-card group relative rounded-2xl overflow-hidden bg-[#24110E] border border-[#D7A65B]/20 hover:border-[#EBB956]/55 text-left shadow-[0_14px_30px_rgba(36,17,14,0.16)] transition-all duration-300 hover:-translate-y-1 ${
                filter === 'all' && item.spanClass ? item.spanClass : ''
              }`}
            >
              <img
                src={item.image}
                alt={item.title}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] ${
                  item.imageClassName ?? 'object-center'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#180A08]/90 via-[#180A08]/18 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />
              {/* Subtle engraved gold inner frame reveal matching DishCard */}
              <span
                className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#F4B942]/0 group-hover:border-[#F4B942]/45 transition-colors duration-300"
                aria-hidden="true"
              />
              <span className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#180A08]/72 backdrop-blur-sm border border-[#F4B942]/30 text-[#F4B942] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4" />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5 text-[#FCF4EA]">
                <h2 className="font-serif text-lg sm:text-xl font-bold leading-snug group-hover:text-[#F4B942] transition-colors">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs text-[#EFE0D0]/85 line-clamp-2">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/88 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
        >
          <div
            ref={lightboxRef}
            tabIndex={-1}
            className="relative max-w-4xl w-full outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute -top-12 right-0 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative rounded-2xl overflow-hidden bg-[#180A08] border border-[#EBB956]/35 shadow-2xl">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                decoding="async"
                className="w-full max-h-[72vh] object-contain mx-auto"
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + visibleItems.length) %
                          visibleItems.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-[#6B0F1A] text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % visibleItems.length)
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-[#6B0F1A] text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-[#FCF4EA] px-1">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#F4B942]">
                  {activeItem.title}
                </h3>
                <p className="text-sm text-[#EFE2D4]/85 mt-0.5">
                  {activeItem.caption}
                </p>
              </div>
              <span className="text-xs text-[#E6C78E]/75 tabular-nums shrink-0">
                {activeIndex + 1} / {visibleItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
