import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Star } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { IMAGES } from '../data/menuData';
import { QuoteSunburst, SectionHeading } from './BrandMark';
import { FloatingCutout } from './FloatingCutout';

gsap.registerPlugin(ScrollTrigger);

function FiveStars() {
  return (
    <div className="inline-flex items-center gap-1" aria-label="5 out of 5 stars">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className="w-4 h-4 fill-[#F4B942] text-[#F4B942]" />
      ))}
    </div>
  );
}

function QuoteGlyph() {
  return (
    <span
      className="font-serif font-extrabold text-[44px] leading-[0.65] text-[#F4A52E] select-none block"
      aria-hidden="true"
    >
      &ldquo;
    </span>
  );
}

export function CustomerReviews() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !ref.current) return;

    const ctx = gsap.context(() => {
      // Row 1 sweeps in sequentially Left -> Right (reversible fade in/out)
      gsap.fromTo(
        '.review-row-1 .review-tile',
        { x: -42, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.65,
          stagger: { each: 0.09, from: 'start' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.review-row-1',
            start: 'top 86%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );

      // Row 2 sweeps in sequentially Right -> Left (reversible fade in/out)
      gsap.fromTo(
        '.review-row-2 .review-tile',
        { x: 42, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.65,
          stagger: { each: 0.09, from: 'end' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.review-row-2',
            start: 'top 88%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      id="gallery"
      className="relative max-w-[1120px] mx-auto px-5 sm:px-8 pt-12 pb-16 md:pb-20 scroll-mt-24 overflow-x-clip"
    >
      <FloatingCutout
        src={IMAGES.cutoutRosePistachio}
        scrollY={-54}
        scrollRotate={16}
        cursorDepth={24}
        baseRotate={-12}
        className="hidden xl:block absolute top-8 -left-20 w-28 z-0 opacity-95"
      />
      <FloatingCutout
        src={IMAGES.cutoutBayMace}
        scrollY={48}
        scrollRotate={-18}
        cursorDepth={-22}
        baseRotate={14}
        className="hidden xl:block absolute bottom-12 -right-20 w-28 z-0 opacity-95"
      />
      <div className="relative z-10">
      <SectionHeading
        lead="Customer"
        accent="Reviews"
        subtitle="What our guests say about their candlelit evening at Cravewick."
      />

      {/* Row 1: 4-card asymmetric bento row */}
      <div className="review-row-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 items-stretch">
        {/* 1. Biryani close-up photo */}
        <div className="review-tile sm:min-h-[205px] lg:col-span-3 rounded-xl overflow-hidden bg-[#2C1310] aspect-[4/3] lg:aspect-auto border border-[#24110E]/10">
          <img
            src={IMAGES.heroFeast}
            alt="Close-up of royal saffron chicken dum biryani in an antique brass handi"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-[42%_54%] scale-[1.85] transition-transform duration-500 hover:scale-[1.94]"
          />
        </div>

        {/* 2. Dark maroon quote card */}
        <figure className="review-tile lg:col-span-3 rounded-xl bg-[#3D0E0D] text-[#FCF4EA] px-6 py-6 flex flex-col justify-between border border-[#D7A65B]/18 transition-all duration-300 hover:-translate-y-1 hover:border-[#EBB956]/45 hover:shadow-[0_16px_30px_rgba(36,17,14,0.22)]">
          <div>
            <QuoteGlyph />
            <blockquote className="mt-3 text-[15px] leading-[1.52] font-medium text-[#FBF2E6]">
              Authentic flavours and rich taste. A true Mughlai experience!
            </blockquote>
          </div>
          <figcaption className="mt-5 pt-3 border-t border-[#FCF4EA]/10 flex items-center justify-between gap-2">
            <FiveStars />
            <span className="text-[11.5px] text-[#E6C78E]/85 font-medium">Aarav M.</span>
          </figcaption>
        </figure>

        {/* 3. Moody seekh kebabs photo */}
        <div className="review-tile lg:col-span-3 rounded-xl overflow-hidden bg-[#2C1310] aspect-[4/3] lg:aspect-auto border border-[#24110E]/10">
          <img
            src={IMAGES.seekhKebabs}
            alt="Freshly grilled seekh kebabs on an antique hammered brass plate with red onions and lemon"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-[52%_58%] scale-[1.12] transition-transform duration-500 hover:scale-[1.18]"
          />
        </div>

        {/* 4. Warm cream quote card with engraved corner fleuron */}
        <figure className="review-tile relative lg:col-span-3 rounded-xl bg-[#FAF0E2] text-[#21100D] px-6 py-6 flex flex-col justify-between border border-[#E2CEB7] transition-all duration-300 hover:-translate-y-1 hover:border-[#C79A4E]/80 hover:shadow-[0_14px_26px_rgba(36,17,14,0.09)]">
          <div className="absolute top-2.5 right-2.5 pointer-events-none">
            <QuoteSunburst />
          </div>
          <div>
            <QuoteGlyph />
            <blockquote className="mt-3 text-[15px] leading-[1.52] font-medium text-[#23100D]">
              The kebabs were perfectly cooked and full of smoky flavour.
            </blockquote>
          </div>
          <figcaption className="mt-5 pt-3 border-t border-[#24110E]/8 flex items-center justify-between gap-2">
            <FiveStars />
            <span className="text-[11.5px] text-[#6E4F43] font-medium">Priya K.</span>
          </figcaption>
        </figure>
      </div>

      {/* Row 2: 3 wider centered bento cards */}
      <div className="review-row-2 mt-5 max-w-[960px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* 5. Warm cream quote card with engraved corner fleuron */}
        <figure className="review-tile relative md:col-span-4 rounded-xl bg-[#FAF0E2] text-[#21100D] px-6 py-6 flex flex-col justify-between border border-[#E2CEB7] transition-all duration-300 hover:-translate-y-1 hover:border-[#C79A4E]/80 hover:shadow-[0_14px_26px_rgba(36,17,14,0.09)]">
          <div className="absolute top-2.5 right-2.5 pointer-events-none">
            <QuoteSunburst />
          </div>
          <div>
            <QuoteGlyph />
            <blockquote className="mt-3 text-[15px] leading-[1.52] font-medium text-[#23100D] pr-4">
              Candlelit ambience, attentive hosts, and unforgettable naan!
            </blockquote>
          </div>
          <figcaption className="mt-5 pt-3 border-t border-[#24110E]/8 flex items-center justify-between gap-2">
            <FiveStars />
            <span className="text-[11.5px] text-[#6E4F43] font-medium">Rohan D.</span>
          </figcaption>
        </figure>

        {/* 6. Rich butter chicken copper bowl photo */}
        <div className="review-tile md:col-span-4 rounded-xl overflow-hidden bg-[#2C1310] min-h-[195px] aspect-[16/10] md:aspect-auto border border-[#24110E]/10">
          <img
            src={IMAGES.heroFeast}
            alt="Rich orange Mughlai butter chicken curry in a hammered copper bowl garnished with cream swirl and coriander"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-[66%_8%] scale-[2.4] transition-transform duration-500 hover:scale-[2.5]"
          />
        </div>

        {/* 7. Dark maroon quote card */}
        <figure className="review-tile md:col-span-4 rounded-xl bg-[#3D0E0D] text-[#FCF4EA] px-6 py-6 flex flex-col justify-between border border-[#D7A65B]/18 transition-all duration-300 hover:-translate-y-1 hover:border-[#EBB956]/45 hover:shadow-[0_16px_30px_rgba(36,17,14,0.22)]">
          <div>
            <QuoteGlyph />
            <blockquote className="mt-3 text-[15px] leading-[1.52] font-medium text-[#FBF2E6]">
              Loved the dum biryani! Cravewick is a must visit for food lovers.
            </blockquote>
          </div>
          <figcaption className="mt-5 pt-3 border-t border-[#FCF4EA]/10 flex items-center justify-between gap-2">
            <FiveStars />
            <span className="text-[11.5px] text-[#E6C78E]/85 font-medium">Zoya S.</span>
          </figcaption>
        </figure>
      </div>
      </div>
    </section>
  );
}
