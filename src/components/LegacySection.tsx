import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChefHat, Crown, Flame, Sprout } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { IMAGES, LEGACY_FEATURES, type PageRoute } from '../data/menuData';
import { FloatingCutout } from './FloatingCutout';

gsap.registerPlugin(ScrollTrigger);

interface LegacySectionProps {
  onNavigate?: (route: PageRoute) => void;
}

const DUM_STAGES = [
  {
    hours: '0–4 hrs',
    label: 'Infusion',
    title: 'Spice & Kesar Infusion',
    note: 'Aged Dehradun basmati is steeped with Pampore saffron milk, rosewater, and hand-pounded cardamom while bone-in cuts marinate in hung curd.',
  },
  {
    hours: '4–10 hrs',
    label: 'Reduction',
    title: 'Slow Handi Reduction',
    note: 'Caramelised birista onions, roasted shahi jeera, and clarified ghee build the dark aromatic yakhni base over gentle wood embers.',
  },
  {
    hours: '10–14 hrs',
    label: 'Dum Seal',
    title: 'Atta-Sealed Dum',
    note: 'The hammered brass lid is locked with whole-wheat parda dough so steam circulates inside — broken only seconds before serving.',
  },
] as const;

const SPICE_LEDGER = [
  {
    id: 'star-anise',
    name: 'Star Anise & Dalchini',
    origin: 'Ceylon & Kerala',
    note: 'Sweet-woody backbone toasted whole in A2 ghee for our Awadhi yakhni and Nalli Nihari.',
    image: IMAGES.cutoutStarAnise,
    rotate: '-8deg',
  },
  {
    id: 'cardamom',
    name: 'Green Elaichi & Laung',
    origin: 'Idukki Hills',
    note: 'Sun-cured pods crushed moments before sealing each brass handi for lingering perfume.',
    image: IMAGES.cutoutCardamom,
    rotate: '10deg',
  },
  {
    id: 'mint',
    name: 'Fresh Pudina',
    origin: 'Delhi Kitchen Gardens',
    note: 'Bright, cooling torn sprigs layered between saffron basmati and charred seekh skewers.',
    image: IMAGES.cutoutMint,
    rotate: '-12deg',
  },
  {
    id: 'chilli',
    name: 'Kashmiri Mirch & Kesar',
    origin: 'Pampore Valley',
    note: 'Vibrant ruby warmth without harsh heat, giving Murgh Makhani its signature satin glow.',
    image: IMAGES.cutoutChilli,
    rotate: '14deg',
  },
  {
    id: 'bay-mace',
    name: 'Tej Patta & Javitri',
    origin: 'Meghalaya & Malabar',
    note: 'Delicate floral mace blades paired with earthy bay leaves in slow-simmered gravies.',
    image: IMAGES.cutoutBayMace,
    rotate: '-6deg',
  },
  {
    id: 'rose-pista',
    name: 'Damask Rose & Pista',
    origin: 'Kannauj Estates',
    note: 'Velvety petals and emerald pistachios crowning our warm kesar rabri and mithai.',
    image: IMAGES.cutoutRosePistachio,
    rotate: '9deg',
  },
] as const;

function FeatureIcon({ kind }: { kind: 'crown' | 'leaf' | 'chef' }) {
  const cls = 'w-5 h-5 text-[#F4B942] stroke-[1.6]';
  switch (kind) {
    case 'crown':
      return <Crown className={cls} />;
    case 'leaf':
      return <Sprout className={cls} />;
    case 'chef':
      return <ChefHat className={cls} />;
  }
}

export function LegacySection({ onNavigate }: LegacySectionProps) {
  const ref = useRef<HTMLElement>(null);
  const [pardaBroken, setPardaBroken] = useState(false);
  const [stageIdx, setStageIdx] = useState(2);
  const [activeSpiceIdx, setActiveSpiceIdx] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !ref.current) return;

    const ctx = gsap.context(() => {
      // Left Brass Handi enters from Left -> Right (reversible fade in/out)
      gsap.fromTo(
        '.legacy-pot',
        { x: -56, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.legacy-stage-grid',
            start: 'top 82%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );

      // Center Story glides subtly up with reversible fade
      gsap.fromTo(
        '.legacy-copy',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          delay: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.legacy-stage-grid',
            start: 'top 82%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );

      // Right 3 Pillars sweep in sequentially from Right -> Left (reversible)
      gsap.fromTo(
        '.legacy-item',
        { x: 52, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.65,
          stagger: { each: 0.12, from: 'start' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.legacy-stage-grid',
            start: 'top 80%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );

      // Spice Ledger cutouts sweep sequentially from Left -> Right (reversible)
      gsap.fromTo(
        '.spice-ledger-btn',
        { x: -28, y: 16, opacity: 0 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: { each: 0.065, from: 'start' },
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.spice-ledger-wrap',
            start: 'top 88%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, []);

  const activeStage = DUM_STAGES[stageIdx];
  const activeSpice = SPICE_LEDGER[activeSpiceIdx];
  const progressPct = ((stageIdx + 1) / DUM_STAGES.length) * 100;

  return (
    <section
      ref={ref}
      id="our-story"
      className="relative max-w-[1220px] mx-auto px-5 sm:px-8 py-16 md:py-24 scroll-mt-24 overflow-x-clip"
    >
      {/* Subtle ambient background cutouts drifting with cursor + scroll */}
      <FloatingCutout
        src={IMAGES.cutoutBayMace}
        scrollY={-60}
        scrollRotate={18}
        cursorDepth={-20}
        baseRotate={-14}
        className="hidden 2xl:block absolute top-12 -left-16 w-28 z-0 opacity-75"
      />
      <FloatingCutout
        src={IMAGES.cutoutRosePistachio}
        scrollY={56}
        scrollRotate={-16}
        cursorDepth={22}
        baseRotate={12}
        className="hidden 2xl:block absolute bottom-20 -right-14 w-28 z-0 opacity-75"
      />

      {/* Primary Editorial Split Stage */}
      <div className="legacy-stage-grid relative z-10 rounded-[26px] bg-gradient-to-br from-[#FBF3E8] via-[#F7ECDC] to-[#F2E2CC] border border-[#E0C7A8] shadow-[0_24px_60px_rgba(36,17,14,0.08)] overflow-hidden">
        {/* Fine antique-brass top accent hairline */}
        <div
          className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C98722]/75 to-transparent"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Interactive Heirloom Brass Handi Stage */}
          <div className="legacy-pot lg:col-span-5 relative p-7 sm:p-10 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_46%,rgba(223,123,29,0.16),rgba(247,236,220,0)_68%)] border-b lg:border-b-0 lg:border-r border-[#DEC7AA]/80">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#7A3516] mb-3">
              Est. 1998 · Purani Dilli Craft
            </p>

            <button
              type="button"
              onClick={() => setPardaBroken((prev) => !prev)}
              aria-expanded={pardaBroken}
              className="relative w-full max-w-[390px] group text-center focus-visible:outline-2 focus-visible:outline-[#DF7B1D] rounded-2xl"
            >
              {/* Soft rotating brass halo ring */}
              <div
                className="pointer-events-none absolute inset-[8%] rounded-full border border-dashed border-[#C79A4E]/45 animate-spin-slow"
                aria-hidden="true"
              />

              {/* Rising saffron steam wisps when parda is broken */}
              {pardaBroken && (
                <svg
                  viewBox="0 0 260 110"
                  fill="none"
                  className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-[62%] h-auto z-10"
                  aria-hidden="true"
                >
                  <path
                    d="M72 104C60 80 86 64 70 40C60 25 68 12 78 4"
                    stroke="#DF7B1D"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeOpacity="0.52"
                    className="steam-wisp"
                  />
                  <path
                    d="M128 108C114 78 148 56 128 28C119 16 124 8 134 2"
                    stroke="#C98722"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeOpacity="0.62"
                    className="steam-wisp"
                    style={{ animationDelay: '0.65s' }}
                  />
                  <path
                    d="M182 102C194 78 168 62 184 36C192 24 186 14 176 6"
                    stroke="#DF7B1D"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeOpacity="0.46"
                    className="steam-wisp"
                    style={{ animationDelay: '1.35s' }}
                  />
                </svg>
              )}

              <img
                src={IMAGES.legacyBiryani}
                alt="Ornate hammered brass handi pot filled with saffron chicken dum biryani, lid leaning beside it, brass spice pots, and cucumber mint raita"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className={`relative z-10 w-full h-auto object-contain mix-blend-multiply legacy-blend-mask select-none transition-transform duration-500 ${
                  pardaBroken ? 'scale-[1.05]' : 'group-hover:scale-[1.03]'
                }`}
              />

              <span className="relative z-10 mt-2 inline-flex items-center gap-2 rounded-full bg-[#240D0A] hover:bg-[#4D0E12] text-[#FCF4EA] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] shadow-[0_8px_20px_rgba(36,13,10,0.22)] transition-colors">
                <Flame className="w-3.5 h-3.5 text-[#F4B942]" />
                <span>
                  {pardaBroken ? 'Re-Seal the Handi' : 'Tap to Break the Parda'}
                </span>
              </span>
            </button>

            {/* 14-Hour Dum Pukht Stage Timeline */}
            <div className="mt-6 w-full max-w-[390px] pt-4 border-t border-[#DEC7AA]/85">
              <div className="relative h-1 rounded-full bg-[#E3CEB4] overflow-hidden mb-3">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#DF7B1D] to-[#6B0F1A] transition-all duration-500 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {DUM_STAGES.map((stage, i) => {
                  const active = stageIdx === i;
                  return (
                    <button
                      key={stage.hours}
                      type="button"
                      onClick={() => {
                        setStageIdx(i);
                        setPardaBroken(true);
                      }}
                      className={`rounded-lg py-1.5 px-2 text-center transition-colors ${
                        active
                          ? 'bg-[#3D0D0C] text-[#F4B942] shadow-sm'
                          : 'text-[#5A3D34] hover:bg-[#EEDDC6]'
                      }`}
                    >
                      <span className="block text-[10.5px] font-bold tabular-nums leading-none">
                        {stage.hours}
                      </span>
                      <span
                        className={`block text-[10px] mt-1 ${
                          active ? 'text-[#FCF4EA]/85' : 'text-[#7B5A4C]'
                        }`}
                      >
                        {stage.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 text-center">
                <p className="font-serif font-bold text-[15px] text-[#21100D]">
                  {activeStage.title}
                </p>
                <p className="mt-1 text-[12.5px] leading-[1.55] text-[#4C352F]">
                  {activeStage.note}
                </p>
              </div>
            </div>
          </div>

          {/* Center + Right: Editorial Narrative & Dark Heritage Pillars */}
          <div className="lg:col-span-7 flex flex-col justify-between p-7 sm:p-10 lg:p-12">
            <div className="legacy-copy max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A4914]">
                Royal Lineage · Slow-Cooked Heritage
              </p>
              <h2 className="mt-2 font-serif font-bold text-[34px] sm:text-[42px] leading-[1.1] tracking-[-0.015em] text-[#1D0C0A] text-balance">
                The Legacy of{' '}
                <span className="text-[#DF7B1D] italic">Mughlai Cuisine</span>
              </h2>
              <p className="mt-4 text-[15px] sm:text-[15.5px] leading-[1.68] text-[#3F2822]">
                Born in the imperial courts of Purani Dilli and refined across
                four generations, Cravewick honours slow <em>dum pukht</em>{' '}
                alchemy: whole spices roasted at dawn, saffron steeped in warm
                milk, and hammered brass handis sealed in wheat dough over live
                babool embers.
              </p>

              {/* Editorial key craft stats */}
              <div className="mt-6 grid grid-cols-3 gap-4 pt-5 border-t border-[#DEC7AA]/85">
                <div>
                  <p className="font-serif font-bold text-[24px] sm:text-[28px] text-[#4D0E12] leading-none tabular-nums">
                    14 hrs
                  </p>
                  <p className="text-[11.5px] text-[#6E4F43] mt-1">
                    Atta-sealed dum simmer
                  </p>
                </div>
                <div>
                  <p className="font-serif font-bold text-[24px] sm:text-[28px] text-[#4D0E12] leading-none tabular-nums">
                    22+
                  </p>
                  <p className="text-[11.5px] text-[#6E4F43] mt-1">
                    Whole estates spices
                  </p>
                </div>
                <div>
                  <p className="font-serif font-bold text-[24px] sm:text-[28px] text-[#4D0E12] leading-none tabular-nums">
                    100%
                  </p>
                  <p className="text-[11.5px] text-[#6E4F43] mt-1">
                    Pure A2 desi ghee
                  </p>
                </div>
              </div>
            </div>

            {/* 3 Craft Pillars Timeline */}
            <ul className="mt-8 space-y-3.5">
              {LEGACY_FEATURES.map((feature) => (
                <li
                  key={feature.id}
                  className="legacy-item group flex items-center gap-4 rounded-xl bg-[#240E0B] text-[#FCF4EA] border border-[#D7A65B]/25 hover:border-[#F4B942]/60 px-4 sm:px-5 py-3.5 transition-colors duration-250 shadow-[0_10px_22px_rgba(36,14,11,0.12)]"
                >
                  <div className="w-11 h-11 rounded-full bg-[#3A1612] border border-[#D7A65B]/45 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                    <FeatureIcon kind={feature.icon} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif text-[16.5px] font-bold text-[#FCF4EA] leading-snug">
                      {feature.title}
                    </h3>
                    <p className="text-[12.5px] leading-[1.45] text-[#E6D6C7]/82 mt-0.5">
                      {feature.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {onNavigate && (
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#DEC7AA]/85">
                <p className="text-[12px] italic font-serif text-[#6E4F43]">
                  &ldquo;Every spice ledger entry has been passed down uncut since 1998.&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('story')}
                  className="group/link inline-flex items-center gap-2 rounded-md bg-[#4D0E12] hover:bg-[#38090C] text-[#FCF4EA] text-[13px] font-semibold px-5 py-2.5 transition-colors whitespace-nowrap"
                >
                  <span>Read Our Full Story</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-1" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Relocated Hero Spices: Interactive Zero-Background Royal Spice Ledger */}
      <div className="spice-ledger-wrap relative z-10 mt-10 rounded-[22px] bg-[#1C0A08] text-[#FCF4EA] border border-[#D7A65B]/28 px-5 sm:px-8 py-7 sm:py-8 shadow-[0_20px_48px_rgba(24,8,6,0.22)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#D7A65B]/18">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#EBB956]">
              The Botanical Apothecary
            </p>
            <h3 className="mt-1 font-serif text-[22px] sm:text-[26px] font-bold text-[#FCF4EA]">
              Whole Spices, Ground Fresh Daily
            </h3>
          </div>
          <p className="text-[12.5px] text-[#E6D6C7]/78 max-w-sm sm:text-right">
            Select any spice below to inspect its heritage origin and role in our kitchen.
          </p>
        </div>

        {/* 6 Interactive Floating Zero-Background Spice Cutouts */}
        <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
          {SPICE_LEDGER.map((spice, idx) => {
            const isActive = activeSpiceIdx === idx;
            return (
              <button
                key={spice.id}
                type="button"
                onClick={() => setActiveSpiceIdx(idx)}
                onMouseEnter={() => setActiveSpiceIdx(idx)}
                className={`spice-ledger-btn group flex flex-col items-center gap-2 rounded-xl px-2 py-3 border transition-all duration-300 ${
                  isActive
                    ? 'bg-[#2E1310] border-[#F4B942]/75 -translate-y-1 shadow-[0_14px_26px_rgba(0,0,0,0.45)]'
                    : 'bg-transparent border-[#D7A65B]/14 hover:border-[#D7A65B]/45 hover:bg-[#27100D]'
                }`}
              >
                <span className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
                  <img
                    src={spice.image}
                    alt={spice.name}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className={`w-full h-full object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.65)] transition-transform duration-400 ease-out ${
                      isActive ? 'scale-[1.12]' : 'group-hover:scale-[1.08]'
                    }`}
                    style={{ transform: `rotate(${spice.rotate})` }}
                  />
                </span>
                <span
                  className={`text-[11px] font-semibold text-center leading-tight transition-colors ${
                    isActive ? 'text-[#F4B942]' : 'text-[#EFE0D0]/82'
                  }`}
                >
                  {spice.name.split('&')[0].trim()}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Spice Dossier Readout */}
        <div
          key={activeSpice.id}
          className="mt-5 pt-4 border-t border-[#D7A65B]/18 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-center sm:text-left"
        >
          <div>
            <span className="font-serif font-bold text-[17px] text-[#FCF4EA]">
              {activeSpice.name}
            </span>
            <span className="mx-2 text-[#D7A65B]/60" aria-hidden="true">
              ·
            </span>
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#F4B942]">
              {activeSpice.origin}
            </span>
          </div>
          <p className="text-[13px] text-[#E6D6C7]/84 max-w-xl">
            {activeSpice.note}
          </p>
        </div>
      </div>
    </section>
  );
}
