import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Flame } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { OgeeBottomCurve, SectionHeading } from '../components/BrandMark';
import { FloatingCutout } from '../components/FloatingCutout';
import {
  IMAGES,
  SPICE_VAULT,
  STORY_ERAS,
  type PageRoute,
} from '../data/menuData';

gsap.registerPlugin(ScrollTrigger);

interface StoryPageProps {
  onNavigate: (route: PageRoute) => void;
  onOpenReserve: () => void;
}

export function StoryPage({ onNavigate, onOpenReserve }: StoryPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.story-hero-el', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.fromTo(
        '.story-split-left',
        { x: -40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.story-split',
            start: 'top 84%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
      gsap.fromTo(
        '.story-split-right',
        { x: 40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.story-split',
            start: 'top 84%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
      gsap.fromTo(
        '.story-era',
        { x: -32, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.62,
          stagger: { each: 0.08, from: 'start' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.story-timeline',
            start: 'top 84%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
      gsap.fromTo(
        '.spice-card',
        { x: 32, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.6,
          stagger: { each: 0.08, from: 'end' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.spice-grid',
            start: 'top 84%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="overflow-x-clip">
      {/* Full-bleed dark editorial header */}
      <section className="relative pt-28 sm:pt-32 bg-[#1B0C0A] text-[#FCF4EA] overflow-hidden">
        <img
          src={IMAGES.diningHall}
          alt="Cravewick arched dining hall"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#160806]/88 via-[#24110E]/75 to-[#1B0C0A]/94"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[1000px] mx-auto px-5 sm:px-8 pb-12 text-center">
          <p className="story-hero-el text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#EBB956]">
            Our Heritage · Since 1984
          </p>
          <h1 className="story-hero-el mt-2 font-serif text-[38px] sm:text-[54px] font-bold leading-tight text-balance">
            Born of <span className="text-[#F4B942]">Flame</span> &amp; Royal Patience
          </h1>
          <p className="story-hero-el mt-3 text-sm sm:text-base text-[#EFE2D4]/88 max-w-2xl mx-auto leading-relaxed">
            Cravewick pairs the ceremonial grandeur of 17th-century Mughlai
            courts with the warmth of an intimate candlelit kitchen.
          </p>
        </div>
        <OgeeBottomCurve fill="#FDF5EC" />
      </section>

      {/* Master Chef Split Feature */}
      <section className="relative max-w-[1140px] mx-auto px-5 sm:px-8 py-12 md:py-14 overflow-x-clip">
        <FloatingCutout
          src={IMAGES.cutoutStarAnise}
          scrollY={-60}
          scrollRotate={18}
          cursorDepth={26}
          baseRotate={-12}
          className="hidden xl:block absolute top-8 -right-14 w-28 z-0"
        />
        <div className="story-split relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="story-split-left lg:col-span-6">
            <div className="rounded-2xl overflow-hidden shadow-[0_22px_48px_rgba(36,17,14,0.18)] border border-[#D7A65B]/35">
              <img
                src={IMAGES.chefPortrait}
                alt="Master Chef Vikramjit Singh in the Cravewick kitchen"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
          <div className="story-split-right lg:col-span-6">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#9A4914]">
              Executive Chef &amp; Founder
            </p>
            <h2 className="mt-2 font-serif text-[32px] sm:text-[40px] font-bold text-[#1D0C0A] leading-[1.12]">
              Master Chef Vikramjit Singh
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#3F2822]">
              Trained beside his grandfather in the spice bazaars of Old Delhi,
              Chef Vikram founded Cravewick to preserve slow <em>dum pukht</em>{' '}
              cooking—where heavy hammered brass vessels are sealed with wheat
              dough and rested over glowing embers so meat, basmati, and saffron
              breathe together.
            </p>
            <p className="mt-3.5 text-[15px] leading-[1.7] text-[#3F2822]">
              Every evening begins the same way: lighting forty brass taper
              candles across our carved teak booths and roasting whole cardamom,
              clove, and wild black cumin by hand.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenReserve}
                className="btn-shimmer relative overflow-hidden inline-flex items-center gap-2 rounded-md bg-[#4D0E12] hover:bg-[#38090C] active:scale-[0.98] text-[#FCF4EA] font-semibold text-sm px-6 py-3 transition-all"
              >
                <Flame className="w-4 h-4 text-[#EBB956]" />
                <span>Book Chef&rsquo;s Table</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="group/link inline-flex items-center gap-1.5 text-sm font-bold text-[#4D0E12] hover:text-[#DF7B1D] transition-colors"
              >
                <span>Explore Signature Menu</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Four-Era Timeline */}
      <section className="bg-[#FAF0E2] border-y border-[#DEC9B0] py-12 md:py-16">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <SectionHeading
            lead="Four Decades of"
            accent="Craft"
            subtitle="Milestones that shaped the flavour and atmosphere of Cravewick."
          />

          <div className="story-timeline grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {STORY_ERAS.map((era) => (
              <article
                key={era.year}
                className="story-era rounded-xl bg-[#FDF5EC] border border-[#DEC9B0] hover:border-[#C79A4E]/80 p-6 shadow-[0_10px_24px_rgba(36,17,14,0.06)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rotate-45 bg-[#DF7B1D]" />
                  <span className="font-serif text-2xl font-extrabold text-[#4D0E12] tabular-nums">
                    {era.year}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-lg font-bold text-[#1D0C0A] leading-snug">
                  {era.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#4C352F]">
                  {era.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The Spice Vault */}
      <section className="relative max-w-[1140px] mx-auto px-5 sm:px-8 py-12 md:py-16 overflow-x-clip">
        <FloatingCutout
          src={IMAGES.cutoutChilli}
          scrollY={-52}
          scrollRotate={-18}
          cursorDepth={-26}
          baseRotate={-14}
          className="hidden xl:block absolute top-10 -left-16 w-28 z-0"
        />
        <FloatingCutout
          src={IMAGES.cutoutCardamom}
          scrollY={56}
          scrollRotate={20}
          cursorDepth={28}
          baseRotate={10}
          className="hidden xl:block absolute bottom-10 -right-16 w-28 z-0"
        />
        <div className="relative z-10">
          <SectionHeading
            lead="Inside the"
            accent="Spice Vault"
            subtitle="We source whole, unblended botanicals harvested directly from heritage estates."
          />

          <div className="spice-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SPICE_VAULT.map((spice) => (
              <div
                key={spice.name}
                className="spice-card rounded-xl bg-gradient-to-b from-[#3A0C0B] to-[#260706] text-[#FCF4EA] p-6 border border-[#D7A65B]/25 hover:border-[#EBB956]/60 shadow-[0_14px_30px_rgba(39,6,5,0.18)] hover:-translate-y-1 transition-all duration-300"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EBB956]">
                  {spice.origin}
                </p>
                <h3 className="mt-1.5 font-serif text-xl font-bold text-white">
                  {spice.name}
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[1.55] text-[#EFE0D0]/85">
                  {spice.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
