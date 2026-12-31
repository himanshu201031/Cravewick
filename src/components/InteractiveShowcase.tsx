import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Check,
  Clock,
  Crown,
  Flame,
  Info,
  Plus,
  RotateCcw,
  ShoppingBag,
  Star,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DISHES, IMAGES, formatINR, type DishItem } from '../data/menuData';
import { SectionHeading } from './BrandMark';

gsap.registerPlugin(ScrollTrigger);

/* ──────────────────────────────────────────────────────────────────────────
 * Redesigned Luxury Shahi Thali / Dastarkhwan Builder
 * Supports All, Pure Vegetarian, & Royal Non-Veg modes, 6 curated thali
 * presets, 18+ authentic recipes, photorealistic hammered brass thaal,
 * and optional 5th bonus katori (24-Hr Dal Cravewick).
 * ────────────────────────────────────────────────────────────────────────── */

type SlotKey = 'starter' | 'curry' | 'base' | 'mithai';
type DietFilter = 'all' | 'veg' | 'non-veg';

interface ThaliSlot {
  key: SlotKey;
  label: string;
  hindi: string;
  dishIds: string[];
}

const THALI_SLOTS: ThaliSlot[] = [
  {
    key: 'starter',
    label: 'Tandoor Starter',
    hindi: 'Sigri',
    dishIds: [
      'nizam-seekh-kebab',
      'murgh-malai-tikka',
      'angara-kebab-platter',
      'paneer-angara-tikka',
      'hara-bhara-kebab',
    ],
  },
  {
    key: 'curry',
    label: 'Shahi Curry',
    hindi: 'Lagan',
    dishIds: [
      'murgh-makhani',
      'mughlai-chicken',
      'nalli-nihari',
      'paneer-tikka-masala',
      'dal-cravewick',
      'palak-paneer',
      'malai-kofta',
    ],
  },
  {
    key: 'base',
    label: 'Biryani & Bread',
    hindi: 'Handi & Roti',
    dishIds: [
      'shahi-dum-biryani',
      'subz-dum-biryani',
      'jeera-chawal',
      'garlic-butter-naan',
      'chilli-cheese-naan',
    ],
  },
  {
    key: 'mithai',
    label: 'Mithai & Sharbat',
    hindi: 'Meetha',
    dishIds: [
      'shahi-gulab-jamun',
      'shahi-tukda',
      'shahi-kheer',
      'kesar-badam-lassi',
    ],
  },
];

interface ThaliPreset {
  id: string;
  name: string;
  subtitle: string;
  mode: 'veg' | 'non-veg';
  includeDal?: boolean;
  picks: Record<SlotKey, string>;
}

const THALI_PRESETS: ThaliPreset[] = [
  {
    id: 'nawab-feast',
    name: "Nawab's Royal Feast",
    subtitle: 'Signature Non-Veg',
    mode: 'non-veg',
    picks: {
      starter: 'nizam-seekh-kebab',
      curry: 'murgh-makhani',
      base: 'shahi-dum-biryani',
      mithai: 'shahi-gulab-jamun',
    },
  },
  {
    id: 'maharaja-veg',
    name: 'Maharaja Shakahari Thaal',
    subtitle: '100% Pure Veg',
    mode: 'veg',
    includeDal: true,
    picks: {
      starter: 'paneer-angara-tikka',
      curry: 'paneer-tikka-masala',
      base: 'subz-dum-biryani',
      mithai: 'shahi-tukda',
    },
  },
  {
    id: 'purani-dilli',
    name: 'Purani Dilli Nihari Grand',
    subtitle: 'Heirloom Non-Veg',
    mode: 'non-veg',
    picks: {
      starter: 'murgh-malai-tikka',
      curry: 'nalli-nihari',
      base: 'garlic-butter-naan',
      mithai: 'shahi-tukda',
    },
  },
  {
    id: 'nawabi-veg',
    name: 'Subz & Malai Kofta Thaal',
    subtitle: '100% Pure Veg',
    mode: 'veg',
    picks: {
      starter: 'hara-bhara-kebab',
      curry: 'malai-kofta',
      base: 'chilli-cheese-naan',
      mithai: 'shahi-kheer',
    },
  },
  {
    id: 'kashmiri-sigri',
    name: 'Kashmiri & Sigri Grand',
    subtitle: 'Chef Special',
    mode: 'non-veg',
    includeDal: true,
    picks: {
      starter: 'angara-kebab-platter',
      curry: 'mughlai-chicken',
      base: 'chilli-cheese-naan',
      mithai: 'kesar-badam-lassi',
    },
  },
  {
    id: 'comfort-veg',
    name: 'Dilli Dal & Palak Thaal',
    subtitle: '100% Pure Veg',
    mode: 'veg',
    picks: {
      starter: 'hara-bhara-kebab',
      curry: 'palak-paneer',
      base: 'jeera-chawal',
      mithai: 'kesar-badam-lassi',
    },
  },
];

const KATORI_LAYOUT: {
  key: SlotKey;
  pos: string;
  tag: string;
  labelPos: string;
}[] = [
  {
    key: 'curry',
    pos: 'top-[6.5%] left-[9%] w-[42%] h-[42%]',
    tag: 'Curry',
    labelPos: '-top-2.5 left-1/2 -translate-x-1/2',
  },
  {
    key: 'starter',
    pos: 'top-[8.5%] right-[8.5%] w-[37.5%] h-[37.5%]',
    tag: 'Starter',
    labelPos: '-top-2.5 left-1/2 -translate-x-1/2',
  },
  {
    key: 'base',
    pos: 'bottom-[6.5%] left-[10%] w-[43.5%] h-[43.5%]',
    tag: 'Base',
    labelPos: '-bottom-2.5 left-1/2 -translate-x-1/2',
  },
  {
    key: 'mithai',
    pos: 'bottom-[10.5%] right-[9.5%] w-[34.5%] h-[34.5%]',
    tag: 'Meetha',
    labelPos: '-bottom-2.5 left-1/2 -translate-x-1/2',
  },
];

const COMBO_DISCOUNT_RATE = 0.15;

function DietMark({ type }: { type: 'veg' | 'non-veg' }) {
  const color = type === 'veg' ? '#2E8B47' : '#C9382B';
  return (
    <span
      title={type === 'veg' ? 'Pure Vegetarian' : 'Non-Vegetarian'}
      aria-label={type === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
      className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[2px] border bg-[#FCF4EA] shrink-0"
      style={{ borderColor: color }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

interface ThaliBuilderProps {
  onAddThaliToCart: (dishes: DishItem[]) => void;
  onQuickView: (dish: DishItem) => void;
}

export function ThaliBuilderSection({
  onAddThaliToCart,
  onQuickView,
}: ThaliBuilderProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [dietMode, setDietMode] = useState<DietFilter>('all');
  const [activeSlot, setActiveSlot] = useState<SlotKey>('curry');
  const [selected, setSelected] = useState<Record<SlotKey, string>>(
    THALI_PRESETS[0].picks
  );
  const [includeBonusDal, setIncludeBonusDal] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [poppedKey, setPoppedKey] = useState<SlotKey | 'dal' | null>(null);
  const [platterTwist, setPlatterTwist] = useState(0);

  const bonusDalDish = useMemo(
    () => DISHES.find((d) => d.id === 'dal-cravewick'),
    []
  );

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.thali-reveal', {
        y: 32,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleChangeDietMode = (mode: DietFilter) => {
    setDietMode(mode);
    if (mode === 'veg') {
      const firstVeg = THALI_PRESETS.find((p) => p.mode === 'veg');
      if (firstVeg) {
        setSelected(firstVeg.picks);
        setIncludeBonusDal(Boolean(firstVeg.includeDal));
        setPlatterTwist((prev) => prev + 28);
      }
    } else if (mode === 'non-veg') {
      const firstNonVeg = THALI_PRESETS.find((p) => p.mode === 'non-veg');
      if (firstNonVeg) {
        setSelected(firstNonVeg.picks);
        setIncludeBonusDal(Boolean(firstNonVeg.includeDal));
        setPlatterTwist((prev) => prev + 28);
      }
    }
  };

  const visiblePresets = useMemo(
    () =>
      dietMode === 'all'
        ? THALI_PRESETS
        : THALI_PRESETS.filter((p) => p.mode === dietMode),
    [dietMode]
  );

  const selectedDishes = useMemo(() => {
    const map = {} as Record<SlotKey, DishItem>;
    for (const slot of THALI_SLOTS) {
      const match =
        DISHES.find((d) => d.id === selected[slot.key]) ??
        DISHES.find((d) => d.id === slot.dishIds[0]) ??
        DISHES[0];
      map[slot.key] = match;
    }
    return map;
  }, [selected]);

  const showDalOnPlatter =
    includeBonusDal && bonusDalDish && selected.curry !== bonusDalDish.id;

  const list = useMemo(() => {
    const core = Object.values(selectedDishes);
    if (showDalOnPlatter && bonusDalDish) {
      return [...core, bonusDalDish];
    }
    return core;
  }, [selectedDishes, showDalOnPlatter, bonusDalDish]);

  const rawTotal = list.reduce((sum, d) => sum + d.price, 0);
  const savings = Math.round(rawTotal * COMBO_DISCOUNT_RATE);
  const comboTotal = rawTotal - savings;
  const maxPrep = Math.max(...list.map((d) => d.prepMinutes));
  const isAllVeg = list.every((d) => d.dietary === 'veg');

  const avgHeat = useMemo(() => {
    const score = list.reduce((acc, d) => {
      if (d.spiceLevel === 'Royal Hot') return acc + 3;
      if (d.spiceLevel === 'Medium') return acc + 2;
      return acc + 1;
    }, 0);
    return Math.max(1, Math.min(3, Math.round(score / list.length)));
  }, [list]);

  const activePresetId = THALI_PRESETS.find(
    (p) =>
      p.picks.starter === selected.starter &&
      p.picks.curry === selected.curry &&
      p.picks.base === selected.base &&
      p.picks.mithai === selected.mithai
  )?.id;

  const currentSlotObj =
    THALI_SLOTS.find((s) => s.key === activeSlot) ?? THALI_SLOTS[0];

  const currentOptions = useMemo(() => {
    const base = currentSlotObj.dishIds
      .map((id) => DISHES.find((d) => d.id === id))
      .filter((d): d is DishItem => Boolean(d));
    if (dietMode === 'veg') {
      return base.filter((d) => d.dietary === 'veg');
    }
    if (dietMode === 'non-veg') {
      // Keep veg accompaniments/breads/desserts selectable alongside non-veg mains
      const nonVegOnly = base.filter((d) => d.dietary === 'non-veg');
      return nonVegOnly.length > 0 ? base : base;
    }
    return base;
  }, [currentSlotObj, dietMode]);

  const triggerSwapFeedback = (slot: SlotKey | 'dal') => {
    setPoppedKey(slot);
    setPlatterTwist((prev) => prev + 16);
    window.setTimeout(() => setPoppedKey(null), 400);
  };

  const handleChooseDish = (slot: SlotKey, dishId: string) => {
    if (selected[slot] === dishId) return;
    setSelected((prev) => ({ ...prev, [slot]: dishId }));
    triggerSwapFeedback(slot);
  };

  const handleApplyPreset = (preset: ThaliPreset) => {
    setSelected(preset.picks);
    setIncludeBonusDal(Boolean(preset.includeDal));
    setPlatterTwist((prev) => prev + 42);
    setPoppedKey(activeSlot);
    window.setTimeout(() => setPoppedKey(null), 420);
  };

  const handleAddThali = () => {
    onAddThaliToCart(list);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2300);
  };

  return (
    <section
      ref={sectionRef}
      id="thali-builder"
      className="relative max-w-[1220px] mx-auto px-5 sm:px-8 py-16 md:py-24 scroll-mt-24"
      aria-label="Build your custom Shahi Thali"
    >
      <SectionHeading
        lead="Build Your"
        accent="Shahi Thali"
        subtitle="Switch between Pure Vegetarian & Royal Non-Veg dastarkhwans, start from a curated regional thaal, or hand-pick each hammered brass katori — with 15% combo savings."
      />

      {/* Dietary Mode Switcher (All · Pure Veg · Royal Non-Veg) */}
      <div className="thali-reveal flex justify-center mb-5">
        <div
          className="inline-flex items-center rounded-full bg-[#F4E6D2] border border-[#DEC7AA] p-1 gap-1 shadow-inner"
          role="tablist"
          aria-label="Filter thali recipes by dietary preference"
        >
          {(
            [
              { id: 'all', label: 'All Royal Thalis', dot: null },
              { id: 'veg', label: 'Pure Vegetarian', dot: '#2E8B47' },
              { id: 'non-veg', label: 'Royal Non-Veg', dot: '#C9382B' },
            ] as const
          ).map((tab) => {
            const active = dietMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleChangeDietMode(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-[12px] sm:text-[12.5px] font-bold transition-all duration-200 active:scale-[0.97] ${
                  active
                    ? 'bg-[#240D0A] text-[#F4B942] shadow-[0_6px_16px_rgba(36,13,10,0.22)]'
                    : 'text-[#4C352F] hover:text-[#1D0C0A]'
                }`}
              >
                {tab.dot && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: tab.dot }}
                  />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Curated Thali Preset Cards — bold serif titles paired with compact sans dietary pills */}
      <div className="thali-reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-7 max-w-[1060px] mx-auto">
        {visiblePresets.map((preset) => {
          const isActive = activePresetId === preset.id;
          const isVeg = preset.mode === 'veg';
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className={`group/preset flex items-start justify-between gap-3 rounded-xl px-4 py-3.5 text-left border transition-all duration-200 active:scale-[0.98] hover:-translate-y-0.5 ${
                isActive
                  ? 'bg-[#3D0D0C] border-[#D7A65B] text-[#FCF4EA] shadow-[0_12px_24px_rgba(61,13,12,0.22)]'
                  : 'bg-[#FAF0E2] border-[#E1CCB4] text-[#21100D] hover:border-[#C78A3B]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-sans text-[9.5px] font-bold uppercase tracking-[0.09em] leading-none border ${
                      isVeg
                        ? isActive
                          ? 'bg-[#2E8B47]/22 border-[#59B973]/45 text-[#9BE3AD]'
                          : 'bg-[#EAF5ED] border-[#2E8B47]/35 text-[#1E6B34]'
                        : isActive
                          ? 'bg-[#C9382B]/24 border-[#E87166]/45 text-[#FBC0B9]'
                          : 'bg-[#FCECE9] border-[#C9382B]/32 text-[#9E241A]'
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: isVeg ? '#2E8B47' : '#C9382B' }}
                    />
                    {isVeg ? 'Pure Veg' : 'Non-Veg'}
                  </span>
                  <span
                    className={`font-sans text-[10px] font-semibold tabular-nums ${
                      isActive ? 'text-[#E6C78E]/80' : 'text-[#7B5A4D]'
                    }`}
                  >
                    {preset.includeDal ? '5 Courses' : '4 Courses'}
                  </span>
                </div>
                <span
                  className={`block font-serif font-bold text-[15.5px] sm:text-[16px] leading-snug ${
                    isActive ? 'text-[#F4B942]' : 'text-[#1D0C0A]'
                  }`}
                >
                  {preset.name}
                </span>
                <p
                  className={`font-sans text-[11px] mt-0.5 truncate ${
                    isActive ? 'text-[#EFE0D0]/76' : 'text-[#6E4F43]'
                  }`}
                >
                  {preset.subtitle}
                </p>
              </div>
              <Crown
                className={`w-4 h-4 shrink-0 mt-0.5 transition-transform duration-200 group-hover/preset:scale-110 ${
                  isActive ? 'text-[#F4B942]' : 'text-[#B8843B]/65'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Main Luxury Split Builder Stage */}
      <div className="thali-reveal relative rounded-[26px] bg-gradient-to-br from-[#230C09] via-[#1B0907] to-[#120504] text-[#FCF4EA] border border-[#D7A65B]/38 overflow-hidden shadow-[0_32px_72px_rgba(24,8,6,0.3)]">
        {/* Fine top brass accent line */}
        <div
          className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#F4B942]/80 to-transparent"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Photorealistic Hammered Brass Thaal Visual Stage */}
          <div className="lg:col-span-5 relative p-7 sm:p-10 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_46%,rgba(244,185,66,0.2),rgba(107,15,26,0.16)_50%,transparent_76%)] border-b lg:border-b-0 lg:border-r border-[#D7A65B]/20 overflow-hidden">
            <div
              className="lazy-jali absolute inset-0 opacity-[0.16] pointer-events-none"
              style={{ filter: 'invert(1) sepia(0.4)' }}
              aria-hidden="true"
            />

            {/* Top compact sans dietary & 15% OFF badge bar */}
            <div className="relative z-10 w-full flex items-center justify-between gap-2 mb-5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[0.1em] border ${
                  isAllVeg
                    ? 'bg-[#2E8B47]/20 border-[#59B973]/45 text-[#9BE3AD]'
                    : 'bg-[#C9382B]/22 border-[#E87166]/45 text-[#FBC0B9]'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: isAllVeg ? '#2E8B47' : '#C9382B' }}
                />
                <span>{isAllVeg ? 'Pure Veg' : 'Non-Veg'}</span>
              </span>
              <div className="inline-flex items-center gap-1.5">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.1em] text-[#E6C78E]/80 tabular-nums">
                  {list.length} Courses
                </span>
                <span className="inline-flex items-center rounded-full bg-[#F4B942] text-[#1D0C0A] px-2 py-0.5 font-sans text-[9.5px] font-extrabold uppercase tracking-[0.08em] leading-none">
                  15% OFF
                </span>
              </div>
            </div>

            {/* Interactive Overhead Photorealistic Hammered Brass Shahi Thaal */}
            <div className="relative w-full max-w-[366px] aspect-square flex items-center justify-center my-1">
              {/* Ambient occlusion tabletop shadow beneath platter */}
              <div
                className="pointer-events-none absolute inset-[-6%] rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(0,0,0,0.82) 44%, rgba(0,0,0,0.38) 64%, transparent 76%)',
                  transform: 'translateY(12px)',
                }}
                aria-hidden="true"
              />

              {/* Circular Photorealistic Hammered Brass Platter Frame */}
              <div className="relative w-full h-full rounded-full overflow-hidden shadow-[0_24px_54px_rgba(0,0,0,0.75),0_0_0_1.5px_rgba(244,185,66,0.45)] bg-[#231406]">
                {/* Actual 90-degree overhead royal hammered brass Shahi Thali platter photo */}
                <img
                  src={IMAGES.royalThaliPlate}
                  alt="Hammered antique brass Shahi Thali platter"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out"
                  style={{ transform: `scale(1.18) rotate(${platterTwist}deg)` }}
                />

                {/* Soft warm brass overhead sheen & interior concave vignette */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    boxShadow:
                      'inset 0 18px 36px rgba(18,8,2,0.34), inset 0 -10px 24px rgba(255,236,178,0.16)',
                  }}
                  aria-hidden="true"
                />

                {/* Interior Platter Zone where 4 + 1 Top-View Katori Bowls Sit */}
                <div className="relative z-10 w-full h-full p-[12%]">
                  <div className="relative w-full h-full">
                    {/* 4 Interactive Top-View Katori Bowls */}
                    {KATORI_LAYOUT.map((katori) => {
                      const item = selectedDishes[katori.key];
                      const isFocused = activeSlot === katori.key;
                      const isPopping = poppedKey === katori.key;
                      return (
                        <button
                          key={katori.key}
                          type="button"
                          onClick={() => setActiveSlot(katori.key)}
                          aria-label={`Customize ${katori.tag}: ${item.prefix} ${item.name}`}
                          className={`group/katori absolute ${katori.pos} rounded-full p-[3px] transition-all duration-300 bg-[#2C1808] ${
                            isPopping ? 'animate-katori-pop' : ''
                          } ${
                            isFocused
                              ? 'scale-[1.1] z-20 ring-2 ring-[#FFF6D6] shadow-[0_18px_32px_rgba(0,0,0,0.72)]'
                              : 'z-10 hover:scale-[1.06] ring-1 ring-[#F4D688]/75 shadow-[0_12px_22px_rgba(0,0,0,0.58)]'
                          }`}
                        >
                          <span className="relative block w-full h-full rounded-full overflow-hidden bg-[#1D0B08]">
                            <img
                              src={item.image}
                              alt={`${item.prefix} ${item.name}`}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              decoding="async"
                              className={`w-full h-full object-cover contrast-[1.05] saturate-[1.08] transition-transform duration-500 group-hover/katori:scale-[1.08] ${
                                item.imageClassName ?? 'object-center scale-110'
                              }`}
                            />
                            <span
                              className="pointer-events-none absolute inset-0 rounded-full"
                              style={{
                                boxShadow:
                                  'inset 5px 7px 14px rgba(12,4,2,0.42), inset -3px -4px 8px rgba(255,244,215,0.12)',
                              }}
                              aria-hidden="true"
                            />
                          </span>

                          <span
                            className={`pointer-events-none absolute ${katori.labelPos} px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-[0.12em] whitespace-nowrap shadow-md transition-all duration-200 ${
                              isFocused
                                ? 'bg-[#1D0907] text-[#F4B942] border border-[#F4B942]/80 opacity-100 scale-100'
                                : 'bg-[#1D0907]/90 text-[#FCF4EA]/92 opacity-0 group-hover/katori:opacity-100 scale-95 group-hover/katori:scale-100'
                            }`}
                          >
                            {katori.tag}
                          </span>
                        </button>
                      );
                    })}

                    {/* Optional 5th Bonus Katori (24-Hr Dal Cravewick) or Mint Chutney Centerpiece */}
                    {showDalOnPlatter && bonusDalDish ? (
                      <button
                        type="button"
                        onClick={() => onQuickView(bonusDalDish)}
                        title="24-Hr Dal Cravewick (Bonus Katori)"
                        aria-label="Inspect bonus 24-Hr Dal Cravewick"
                        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[28%] h-[28%] rounded-full p-[2.5px] z-30 bg-[#2C1808] ring-2 ring-[#F4B942] shadow-[0_14px_26px_rgba(0,0,0,0.72)] transition-transform duration-300 hover:scale-110 ${
                          poppedKey === 'dal' ? 'animate-katori-pop' : ''
                        }`}
                      >
                        <span className="block w-full h-full rounded-full overflow-hidden bg-[#1D0B08]">
                          <img
                            src={bonusDalDish.image}
                            alt="24-Hr Dal Cravewick"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover scale-115"
                          />
                        </span>
                      </button>
                    ) : (
                      <div
                        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[19%] h-[19%] rounded-full p-[2px] bg-[#2C1808] ring-1 ring-[#F4D688]/80 shadow-[0_10px_18px_rgba(0,0,0,0.62)] z-30"
                        title="Complimentary Pudina Chutney"
                      >
                        <div className="w-full h-full rounded-full overflow-hidden bg-[#1B3A1E]">
                          <img
                            src={IMAGES.topViewSeekh}
                            alt="Pudina Chutney"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover object-[79%_54%] scale-[4.2]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Active Selection Caption & Spice Heat Meter */}
            <div className="relative z-10 mt-5 text-center w-full max-w-xs">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#F4B942] font-semibold">
                Now Customizing · {currentSlotObj.label}
              </p>
              <p className="font-serif text-[18px] font-bold text-[#FCF4EA] mt-0.5">
                {selectedDishes[activeSlot].prefix}{' '}
                {selectedDishes[activeSlot].name}
              </p>

              <div className="mt-3 pt-3 border-t border-[#D7A65B]/16 flex items-center justify-center gap-3.5 text-[11px] text-[#E6C78E]/86">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#F4B942]" />
                  Serves 2–3
                </span>
                <span aria-hidden="true" className="opacity-40">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="w-3 h-3 text-[#F4B942]" />~{maxPrep} min
                </span>
                <span aria-hidden="true" className="opacity-40">
                  ·
                </span>
                <span
                  className="inline-flex items-center gap-0.5"
                  title="Overall Thali spice warmth"
                >
                  {[1, 2, 3].map((lvl) => (
                    <Flame
                      key={lvl}
                      className={`w-3 h-3 ${
                        lvl <= avgHeat
                          ? 'text-[#DF7B1D] fill-[#DF7B1D]'
                          : 'text-[#E6C78E]/28'
                      }`}
                    />
                  ))}
                </span>
              </div>
              <p className="mt-1.5 text-[10.5px] text-[#E6D6C7]/56">
                Served with complimentary pudina chutney, burhani raita &amp; sirka pyaaz
              </p>
            </div>
          </div>

          {/* Right: 4-Course Stepper, Recipe Grid, Bonus Dal Toggle & Checkout */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col justify-between">
            <div>
              {/* 4 Course Selector Tabs */}
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-2 pb-5 border-b border-[#FCF4EA]/12"
                role="tablist"
                aria-label="Thali courses"
              >
                {THALI_SLOTS.map((slot, idx) => {
                  const active = activeSlot === slot.key;
                  const picked = selectedDishes[slot.key];
                  return (
                    <button
                      key={slot.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveSlot(slot.key)}
                      className={`relative text-left rounded-xl px-3 py-2.5 border transition-all duration-200 active:scale-[0.97] ${
                        active
                          ? 'bg-gradient-to-b from-[#591115] to-[#3E0B0D] border-[#F4B942] text-[#FCF4EA] shadow-[0_10px_22px_rgba(0,0,0,0.34)]'
                          : 'bg-[#150605]/75 border-[#FCF4EA]/10 text-[#E6D6C7]/78 hover:border-[#D7A65B]/50 hover:bg-[#220B08]'
                      }`}
                    >
                      <span className="flex items-center justify-between text-[9.5px] uppercase tracking-[0.14em] text-[#F4B942] font-semibold">
                        <span>
                          0{idx + 1} · {slot.hindi}
                        </span>
                        <Check className="w-3 h-3 opacity-85" />
                      </span>
                      <span className="block text-[12.5px] font-bold mt-0.5 truncate text-[#FCF4EA]">
                        {slot.label}
                      </span>
                      <span className="block text-[10.5px] text-[#E6C78E]/75 truncate mt-0.5">
                        {picked.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Recipe Selection Grid */}
              <div className="py-5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1" data-lenis-prevent>
                {currentOptions.map((dish) => {
                  const isChosen = selected[activeSlot] === dish.id;
                  return (
                    <div
                      key={dish.id}
                      className={`group flex items-center gap-3 rounded-xl p-2.5 border transition-all duration-200 hover:-translate-y-0.5 ${
                        isChosen
                          ? 'bg-gradient-to-r from-[#4A0F0E] to-[#310A09] border-[#F4B942] shadow-[0_10px_22px_rgba(0,0,0,0.36)]'
                          : 'bg-[#160705]/72 border-[#FCF4EA]/10 hover:border-[#D7A65B]/50 hover:bg-[#220B08]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleChooseDish(activeSlot, dish.id)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left active:scale-[0.98] transition-transform"
                      >
                        <span className="w-14 h-14 rounded-xl overflow-hidden bg-[#120604] shrink-0 border border-[#D7A65B]/30">
                          <img
                            src={dish.image}
                            alt={`${dish.prefix} ${dish.name}`}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.1] ${
                              dish.imageClassName ?? 'object-center scale-125'
                            }`}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <DietMark type={dish.dietary} />
                            <span className="font-serif font-bold text-[14.5px] text-[#FCF4EA] truncate">
                              {dish.prefix} {dish.name}
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5 text-[10.5px] text-[#E6D6C7]/72 mt-0.5">
                            <span className="inline-flex items-center gap-0.5 text-[#F4B942] font-semibold tabular-nums">
                              <Star className="w-2.5 h-2.5 fill-[#F4B942]" />
                              {dish.rating.toFixed(1)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{dish.spiceLevel}</span>
                          </span>
                          <span className="block text-[12.5px] font-bold text-[#F4B942] tabular-nums mt-0.5">
                            {formatINR(dish.price)}
                          </span>
                        </span>
                      </button>

                      <div className="flex flex-col items-end justify-between self-stretch py-0.5 shrink-0">
                        <span
                          className={`w-5.5 h-5.5 rounded-full flex items-center justify-center border transition-all duration-200 ${
                            isChosen
                              ? 'bg-[#F4B942] border-[#F4B942] text-[#1D0C0A] scale-105'
                              : 'border-[#FCF4EA]/25 text-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          <Check className="w-3 h-3 stroke-[2.8]" />
                        </span>
                        <button
                          type="button"
                          onClick={() => onQuickView(dish)}
                          aria-label={`Inspect ${dish.prefix} ${dish.name}`}
                          className="inline-flex items-center gap-0.5 text-[10px] text-[#E6C78E]/75 hover:text-[#F4B942] transition-colors"
                        >
                          <Info className="w-3 h-3" />
                          <span>Info</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Optional 5th Center Katori Upgrade: 24-Hr Dal Cravewick */}
              {bonusDalDish && selected.curry !== bonusDalDish.id && (
                <button
                  type="button"
                  onClick={() => {
                    setIncludeBonusDal((prev) => !prev);
                    triggerSwapFeedback('dal');
                  }}
                  aria-pressed={includeBonusDal}
                  className={`w-full mb-4 flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 border text-left transition-all duration-200 active:scale-[0.99] ${
                    includeBonusDal
                      ? 'bg-[#3A140E] border-[#F4B942]/80 text-[#FCF4EA]'
                      : 'bg-[#160705]/70 border-dashed border-[#D7A65B]/35 text-[#E6D6C7]/85 hover:border-[#F4B942]/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <DietMark type="veg" />
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-bold text-[#FCF4EA] truncate">
                        Add 5th Katori: 24-Hr Dal Cravewick
                      </p>
                      <p className="text-[10.5px] text-[#E6C78E]/72 truncate">
                        Overnight coal-simmered black urad dal placed in the center of your thaal
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tabular-nums ${
                      includeBonusDal
                        ? 'bg-[#F4B942] text-[#1D0C0A]'
                        : 'bg-[#2C110D] text-[#F4B942] border border-[#D7A65B]/35'
                    }`}
                  >
                    {includeBonusDal ? (
                      <>
                        <Check className="w-3 h-3 stroke-[2.8]" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3 stroke-[2.5]" />
                        {formatINR(bonusDalDish.price)}
                      </>
                    )}
                  </span>
                </button>
              )}

              {/* Compact Selected Lineup Bar */}
              <div className="mb-5 rounded-xl bg-[#130504]/80 border border-[#D7A65B]/16 px-4 py-2.5 flex items-center justify-between gap-3 text-[11px] text-[#E6D6C7]/82">
                <span className="truncate">
                  <strong className="text-[#F4B942] font-semibold">
                    Your Thaal:
                  </strong>{' '}
                  {list.map((d) => `${d.prefix} ${d.name}`).join(' · ')}
                </span>
                <button
                  type="button"
                  onClick={() => handleApplyPreset(visiblePresets[0] ?? THALI_PRESETS[0])}
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#E6C78E] hover:text-[#F4B942] shrink-0 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>

            {/* Bottom Price Breakdown & Celebratory CTA */}
            <div className="pt-4 border-t border-[#FCF4EA]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-[#F4B942]/18 border border-[#F4B942]/55 text-[#F4B942] px-2 py-0.5 font-sans text-[10px] font-extrabold uppercase tracking-[0.1em] leading-none">
                    15% OFF
                  </span>
                  <span className="font-sans text-[11px] font-semibold text-[#E6C78E]/88 tabular-nums">
                    {list.length}-Course Dastarkhwan · Save {formatINR(savings)}
                  </span>
                </div>
                <div className="flex items-baseline gap-2.5 mt-1.5">
                  <span className="font-serif text-[32px] font-bold text-[#F4B942] tabular-nums leading-none">
                    {formatINR(comboTotal)}
                  </span>
                  <span className="font-sans text-sm text-[#E6D6C7]/52 line-through tabular-nums">
                    {formatINR(rawTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddThali}
                className={`btn-shimmer relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-full font-bold text-sm px-7 py-3.5 shadow-[0_12px_28px_rgba(244,185,66,0.3)] transition-all duration-200 active:scale-[0.96] whitespace-nowrap ${
                  justAdded
                    ? 'bg-[#2E8B47] text-white'
                    : 'bg-[#F4B942] hover:bg-[#E5A72B] text-[#21100D]'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 stroke-[2.6]" />
                    <span>Thali Added to Bag!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 stroke-[2.2]" />
                    <span>Add Full Thali · {formatINR(comboTotal)}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
