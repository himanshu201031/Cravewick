import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CheckCircle2, Eye, Flame, Star, UtensilsCrossed } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
  DISHES,
  HERITAGE_STATS,
  IMAGES,
  TASTING_COURSES,
  formatINR,
  type DishItem,
  type PageRoute,
} from '../data/menuData';
import { SectionHeading } from './BrandMark';
import { FloatingCutout } from './FloatingCutout';

gsap.registerPlugin(ScrollTrigger);

export function HeritageStatsBand() {
  const bandRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !bandRef.current) return;

    const ctx = gsap.context(() => {
      const counters = bandRef.current?.querySelectorAll<HTMLElement>('.stat-number');
      counters?.forEach((el) => {
        const target = Number(el.dataset.target ?? '0');
        const decimals = Number(el.dataset.decimals ?? '0');
        const suffix = el.dataset.suffix ?? '';
        const obj = { val: decimals > 0 ? 1 : Math.round(target * 0.4) };

        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: bandRef.current,
            start: 'top 85%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${
              decimals > 0 ? obj.val.toFixed(decimals) : Math.round(obj.val)
            }${suffix}`;
          },
        });
      });
    }, bandRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={bandRef}
      className="my-10 md:my-14 max-w-[1160px] mx-auto px-5 sm:px-8"
      aria-label="Cravewick heritage highlights"
    >
      <div className="rounded-xl bg-[#220E0B] border border-[#D7A65B]/25 px-6 sm:px-10 py-8 sm:py-10 shadow-[0_14px_34px_rgba(36,17,14,0.14)]">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 lg:divide-x divide-[#D7A65B]/18">
          {HERITAGE_STATS.map((stat) => (
            <div
              key={stat.id}
              className="flex flex-col items-center text-center lg:px-4"
            >
              <span
                className="stat-number font-serif font-bold text-[34px] sm:text-[42px] text-[#F4B942] leading-none tabular-nums"
                data-target={stat.value}
                data-decimals={stat.decimals ?? 0}
                data-suffix={stat.suffix}
              >
                {stat.decimals ? stat.value.toFixed(stat.decimals) : stat.value}
                {stat.suffix}
              </span>
              <span className="mt-2.5 text-[12.5px] sm:text-[13.5px] text-[#EFE2D4]/85 font-medium">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface TastingMenuSectionProps {
  onOpenReserve: () => void;
  onNavigate: (route: PageRoute) => void;
  onQuickView?: (dish: DishItem) => void;
}

const CHEF_HIGHLIGHT_IDS = [
  'murgh-makhani',
  'mughlai-chicken',
  'paneer-tikka-masala',
];

export function TastingMenuSection({
  onOpenReserve,
  onNavigate,
  onQuickView,
}: TastingMenuSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const chefHighlights = CHEF_HIGHLIGHT_IDS.map((id) =>
    DISHES.find((d) => d.id === id)
  ).filter((d): d is DishItem => Boolean(d));

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !ref.current) return;

    const ctx = gsap.context(() => {
      const items = ref.current?.querySelectorAll<HTMLElement>('.tasting-reveal');
      items?.forEach((el, idx) => {
        const fromX = idx % 2 === 0 ? -42 : 42;
        gsap.fromTo(
          el,
          { x: fromX, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });
    }, ref);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      className="bg-[#24110E] text-[#FCF4EA] py-14 md:py-[72px] relative overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 30%, rgba(223, 123, 29, 0.14), transparent 50%), radial-gradient(circle at 82% 80%, rgba(107, 15, 26, 0.45), transparent 55%)',
        }}
        aria-hidden="true"
      />

      <FloatingCutout
        src={IMAGES.cutoutCardamom}
        tone="dark"
        scrollY={-72}
        scrollRotate={22}
        cursorDepth={-30}
        baseRotate={12}
        className="hidden xl:block absolute top-14 left-6 w-32 z-0 opacity-90"
      />
      <FloatingCutout
        src={IMAGES.cutoutRosePistachio}
        tone="dark"
        scrollY={68}
        scrollRotate={-18}
        cursorDepth={28}
        baseRotate={-10}
        className="hidden xl:block absolute bottom-16 right-6 w-36 z-0 opacity-90"
      />

      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8">
        <SectionHeading
          lead="Chef's"
          accent="Signature"
          trail="Selection"
          subtitle="A handpicked progression of Shahi Mughlai classics curated nightly by Executive Chef Vikramjit Singh — served in hammered brass under candlelight."
          light
        />

        {/* 3-card full-bleed Chef's Choice showcase matching DishCard polish */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-9">
          {chefHighlights.map((dish, idx) => (
            <button
              key={dish.id}
              type="button"
              onClick={() => (onQuickView ? onQuickView(dish) : onNavigate('menu'))}
              className="tasting-reveal group relative flex flex-col rounded-2xl overflow-hidden bg-gradient-to-b from-[#3A0C0B] via-[#320A09] to-[#210605] border border-[#D7A65B]/25 hover:border-[#EBB956]/60 text-center transition-all duration-300 hover:-translate-y-1 shadow-[0_18px_36px_rgba(0,0,0,0.35)]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1D0907]">
                <img
                  src={dish.image}
                  alt={`${dish.prefix} ${dish.name}`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover contrast-[1.04] saturate-[1.06] transition-transform duration-700 ease-out group-hover:scale-[1.07] ${
                    dish.imageClassName ?? 'object-center'
                  }`}
                />
                <span
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse 80% 76% at 50% 45%, transparent 48%, rgba(24,6,5,0.46) 100%)',
                  }}
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#3A0C0B] via-[#3A0C0B]/48 to-transparent"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#F4B942]/0 group-hover:border-[#F4B942]/40 transition-colors duration-300"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute bottom-2.5 left-3.5 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#F7E0A3] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-250"
                  aria-hidden="true"
                >
                  <Eye className="w-3 h-3 stroke-[2]" />
                  <span>Inspect</span>
                </span>
                {idx === 0 && (
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-md bg-[#FAF0E2] text-[#3B0C0B] px-2.5 py-1 text-[10.5px] font-bold shadow-md">
                    <Star className="w-3 h-3 fill-[#7A2A14] text-[#7A2A14]" />
                    Chef&rsquo;s Choice
                  </span>
                )}
              </div>
              <div className="px-5 pt-2 pb-5">
                <h3 className="font-serif font-bold text-[20px] text-[#FCF4EA] group-hover:text-[#F0BC56] transition-colors">
                  <span className="italic font-semibold text-[#F0BC56] mr-1">
                    {dish.prefix}
                  </span>
                  {dish.name}
                </h3>
                <p className="mt-1 text-[13px] leading-[1.48] text-[#EFE0D0]/82 line-clamp-2">
                  {dish.description}
                </p>
                <p className="mt-2.5 text-[14px] font-bold text-[#F0BC56] tabular-nums">
                  {formatINR(dish.price)}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left: Master Chef portrait */}
          <div className="tasting-reveal lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[320px] rounded-xl overflow-hidden border border-[#D7A65B]/28 shadow-[0_20px_44px_rgba(0,0,0,0.4)]">
              <img
                src={IMAGES.chefPortrait}
                alt="Executive Chef Vikramjit Singh garnishing a steaming antique brass handi of saffron biryani"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#180A08]/95 via-[#180A08]/55 to-transparent p-6">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#EBB956] font-semibold">
                  Executive Chef · Purani Dilli Lineage
                </p>
                <p className="font-serif text-xl font-bold text-white mt-0.5">
                  Vikramjit Singh
                </p>
                <p className="text-xs text-[#E7D8C9]/80 mt-1 italic font-serif">
                  &ldquo;True dum pukht rewards patience—never rush the kesar or the embers.&rdquo;
                </p>
              </div>
            </div>
          </div>

          {/* Right: 4-Course Progression */}
          <div className="tasting-reveal lg:col-span-7 flex flex-col justify-between rounded-xl bg-[#2E1310]/90 border border-[#D7A65B]/18 p-6 sm:p-9">
            <div className="flex flex-wrap items-baseline justify-between gap-3 pb-5 border-b border-[#FCF4EA]/12">
              <div className="flex items-center gap-2.5">
                <UtensilsCrossed className="w-5 h-5 text-[#F4B942]" />
                <h3 className="font-serif text-2xl font-bold text-[#FCF4EA]">
                  Shahi Dastarkhwan Menu
                </h3>
              </div>
              <p className="text-sm font-bold text-[#F4B942] tabular-nums">
                {formatINR(1850)}{' '}
                <span className="text-xs font-normal text-[#E7D8C9]/75">/ guest</span>
              </p>
            </div>

            <ol className="divide-y divide-[#FCF4EA]/10 my-2">
              {TASTING_COURSES.map((item) => (
                <li key={item.course} className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
                  <div>
                    <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4B942]">
                      {item.course}
                    </span>
                    <h4 className="font-serif text-[18px] font-semibold text-white mt-0.5">
                      {item.title}
                    </h4>
                  </div>
                  <p className="text-[13px] text-[#E6D6C7]/75 sm:text-right sm:max-w-[220px]">
                    {item.note}
                  </p>
                </li>
              ))}
            </ol>

            <div className="pt-5 border-t border-[#FCF4EA]/12 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenReserve}
                className="btn-shimmer relative overflow-hidden inline-flex items-center gap-2 rounded-md bg-[#EBB956] hover:bg-[#F5C96E] active:scale-[0.98] text-[#1D0C0A] font-semibold text-sm tracking-[0.02em] px-6 py-3 transition-all"
              >
                <Flame className="w-4 h-4 stroke-[1.75]" />
                <span>Reserve Tasting Table</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('story')}
                className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-[#F4B942] hover:text-[#FFE18C] transition-colors"
              >
                <span>Meet Our Kitchen</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface PrivateDiningBannerProps {
  onOpenReserve: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function PrivateDiningBanner({
  onOpenReserve,
  onNavigate,
}: PrivateDiningBannerProps) {
  const bannerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !bannerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.pd-reveal',
        { x: -36, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: bannerRef.current,
            start: 'top 86%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, bannerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={bannerRef}
      className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-12 md:pt-16 pb-6"
    >
      <div className="group/banner relative rounded-xl overflow-hidden min-h-[360px] sm:min-h-[400px] flex items-end sm:items-center shadow-[0_18px_44px_rgba(36,17,14,0.16)] border border-[#24110E]/10">
        <img
          src={IMAGES.diningHall}
          alt="Cravewick fine dining hall featuring carved teak Mughal arches, velvet booths, and glowing brass lanterns"
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 ease-out group-hover/banner:scale-[1.04]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(22, 9, 7, 0.92) 0%, rgba(28, 11, 8, 0.72) 48%, rgba(22, 9, 7, 0.22) 100%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 p-7 sm:p-12 max-w-[560px] text-[#FCF4EA]">
          <p className="pd-reveal text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EBB956]">
            Private Dining &amp; Celebrations
          </p>
          <h2 className="pd-reveal mt-2 font-serif font-bold text-[30px] sm:text-[40px] leading-[1.12] text-balance">
            Dine Beneath Carved Teak &amp; Brass Lanterns
          </h2>
          <p className="pd-reveal mt-3.5 text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#EFE2D4]/88">
            Host anniversary dinners, family feasts, or bespoke corporate
            evenings in our arched private alcove for up to 28 guests.
          </p>
          <div className="pd-reveal mt-6 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenReserve}
              className="group/btn btn-shimmer relative overflow-hidden inline-flex items-center gap-2 rounded-md bg-[#EBB956] hover:bg-[#F5C96E] active:scale-[0.98] text-[#1D0C0A] font-semibold text-sm tracking-[0.02em] px-6 py-3 transition-all"
            >
              <span>Inquire for an Event</span>
              <ArrowRight className="w-4 h-4 stroke-[1.8] transition-transform duration-200 group-hover/btn:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FCF4EA] underline underline-offset-4 hover:text-[#F4B942] transition-colors"
            >
              <span>Explore Gallery</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function RoyalClubStrip() {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const stripRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !stripRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.club-card',
        { x: 40, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: stripRef.current,
            start: 'top 88%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, stripRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail('');
  };

  return (
    <section
      ref={stripRef}
      className="max-w-[1120px] mx-auto px-5 sm:px-8 pb-12 md:pb-14"
    >
      <div className="club-card rounded-xl bg-[#FAF0E2] border border-[#DEC9B0] hover:border-[#C79A4E]/75 transition-colors duration-300 px-6 sm:px-10 py-8 sm:py-9 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-[0_10px_28px_rgba(36,17,14,0.05)]">
        <div className="text-center lg:text-left max-w-lg">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A4914]">
            The Cravewick Table Club
          </p>
          <h3 className="mt-1.5 font-serif text-2xl sm:text-[28px] font-bold text-[#1D0C0A]">
            Enjoy 15% Off Your First Online Feast
          </h3>
          <p className="mt-1 text-sm text-[#4C352F]">
            Join for seasonal tasting menu invites and use code{' '}
            <strong className="text-[#5E1216] font-bold tracking-wide">ROYAL15</strong> at checkout.
          </p>
        </div>

        {joined ? (
          <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#5E1216] bg-[#FDF5EC] border border-[#D8C1A6] rounded-md px-5 py-3">
            <CheckCircle2 className="w-4 h-4 text-[#B85A18]" />
            <span>Welcome! Your code ROYAL15 is ready in the cart.</span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="w-full sm:w-[270px] rounded-md bg-white border border-[#D8C1A6] px-4 py-3 text-sm text-[#21100D] placeholder:text-[#8A6D61] focus:border-[#5E1216] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              className="btn-shimmer relative overflow-hidden rounded-md bg-[#4D0E12] hover:bg-[#38090C] active:scale-[0.98] text-[#FCF4EA] font-semibold text-sm tracking-[0.02em] px-6 py-3 transition-all whitespace-nowrap"
            >
              Join Table Club
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
