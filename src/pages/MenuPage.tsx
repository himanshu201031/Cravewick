import gsap from 'gsap';
import { Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { OgeeBottomCurve } from '../components/BrandMark';
import { CATEGORY_MEDIA } from '../components/CategoryStrip';
import { DishCard } from '../components/DishCard';
import {
  CATEGORIES,
  DISHES,
  IMAGES,
  type CategoryId,
  type DishItem,
  type SpiceLevel,
} from '../data/menuData';

interface MenuPageProps {
  favourites: string[];
  onToggleFavourite: (dishId: string) => void;
  onQuickView: (dish: DishItem) => void;
  onAddToCart: (dish: DishItem, quantity: number) => void;
}

type DietaryFilter = 'all' | 'veg' | 'non-veg' | 'saved';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export function MenuPage({
  favourites,
  onToggleFavourite,
  onQuickView,
  onAddToCart,
}: MenuPageProps) {
  const [category, setCategory] = useState<CategoryId>('all');
  const [dietary, setDietary] = useState<DietaryFilter>('all');
  const [spice, setSpice] = useState<SpiceLevel | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [search, setSearch] = useState('');
  const pageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const filteredDishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = DISHES.filter((d) => {
      if (category !== 'all' && d.category !== category) return false;
      if (dietary === 'veg' && d.dietary !== 'veg') return false;
      if (dietary === 'non-veg' && d.dietary !== 'non-veg') return false;
      if (dietary === 'saved' && !favourites.includes(d.id)) return false;
      if (spice !== 'all' && d.spiceLevel !== spice) return false;
      if (q) {
        const hay = `${d.prefix} ${d.name} ${d.description} ${d.ingredients.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [category, dietary, favourites, search, sortBy, spice]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.menu-hero-el', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('.menu-cat-tile', {
        x: -24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.04,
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
      gsap.from('.dish-card', {
        y: 20,
        opacity: 0,
        duration: 0.42,
        stagger: 0.045,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, gridRef);

    return () => ctx.revert();
  }, [category, dietary, spice, sortBy, search]);

  const resetFilters = () => {
    setCategory('all');
    setDietary('all');
    setSpice('all');
    setSortBy('featured');
    setSearch('');
  };

  return (
    <div ref={pageRef}>
      {/* Full-bleed dark page header */}
      <section className="relative pt-28 sm:pt-32 bg-[#1B0C0A] text-[#FCF4EA] overflow-hidden">
        <img
          src={IMAGES.heroFeast}
          alt="Royal Mughlai dishes arranged overhead"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#160806]/90 via-[#24110E]/80 to-[#1B0C0A]/92"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 pb-11 text-center">
          <p className="menu-hero-el text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#EBB956]">
            The Cravewick Kitchen
          </p>
          <h1 className="menu-hero-el mt-2 font-serif text-[38px] sm:text-[52px] font-bold leading-tight text-balance">
            Our Royal <span className="text-[#F4B942]">Menu</span>
          </h1>
          <p className="menu-hero-el mt-3 text-sm sm:text-base text-[#EFE2D4]/85 max-w-xl mx-auto">
            Every handi, skewer, and blistered naan is cooked fresh to order
            using single-origin spices roasted each morning.
          </p>
        </div>
        <OgeeBottomCurve fill="#FDF5EC" />
      </section>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 pb-16">
        {/* Category Strip — circular overhead food photography matching Home */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-3.5 mb-7"
          role="tablist"
          aria-label="Filter menu by category"
        >
          {CATEGORIES.map((cat) => {
            const isActive = category === cat.id;
            const media = CATEGORY_MEDIA[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setCategory(cat.id)}
                className={`menu-cat-tile group relative flex flex-col items-center justify-start gap-2.5 rounded-xl px-2.5 pt-3.5 pb-4 border transition-all duration-200 active:scale-[0.97] hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#EBB956] ${
                  isActive
                    ? 'bg-[#4D0E12] border-[#C9973E] text-[#FCF4EA] shadow-[0_14px_26px_rgba(77,14,18,0.28)]'
                    : 'bg-[#FBF3E8] border-[#E3CFBA] text-[#24110E] hover:border-[#B85A18]/65 hover:bg-[#F7ECDC] hover:shadow-[0_10px_20px_rgba(36,17,14,0.1)]'
                }`}
              >
                <span
                  className={`relative w-14 h-14 sm:w-[66px] sm:h-[66px] rounded-full overflow-hidden shrink-0 transition-all duration-300 ${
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
                  {cat.label}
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

        {/* Search & Filter Toolbar */}
        <div className="rounded-xl bg-[#FAF0E2] border border-[#DEC9B0] p-3.5 sm:p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 shadow-[0_8px_22px_rgba(36,17,14,0.05)]">
          {/* Search input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#7C5A4E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes, saffron, paneer, kebab..."
              aria-label="Search menu dishes"
              className="w-full rounded-lg bg-white border border-[#D8C1A6] pl-10 pr-9 py-2.5 text-sm text-[#21100D] placeholder:text-[#8E7064] focus:border-[#4D0E12] focus:outline-none transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7C5A4E] hover:text-[#21100D]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dietary Segmented Filter */}
            <div className="inline-flex items-center rounded-lg bg-[#FDF5EC] border border-[#D8C1A6] p-1 gap-0.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'veg', label: 'Veg' },
                  { id: 'non-veg', label: 'Non-Veg' },
                  { id: 'saved', label: `Saved (${favourites.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={dietary === tab.id}
                  onClick={() => setDietary(tab.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    dietary === tab.id
                      ? 'bg-[#4D0E12] text-[#FCF4EA]'
                      : 'text-[#4C352F] hover:text-[#1D0C0A]'
                  }`}
                >
                  {tab.id === 'saved' && <Heart className="w-3 h-3" />}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Spice Select */}
            <label className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#D8C1A6] px-3.5 py-2 text-xs font-semibold text-[#3F2822]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#DF7B1D]" />
              <select
                value={spice}
                onChange={(e) => setSpice(e.target.value as SpiceLevel | 'all')}
                aria-label="Filter by spice level"
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="all">Any Spice</option>
                <option value="Mild">Mild</option>
                <option value="Medium">Medium</option>
                <option value="Royal Hot">Royal Hot</option>
              </select>
            </label>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort menu dishes"
              className="rounded-lg bg-white border border-[#D8C1A6] px-3.5 py-2 text-xs font-semibold text-[#3F2822] focus:border-[#4D0E12] focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Result summary */}
        <div className="mt-4 flex items-center justify-between text-xs text-[#5B4036]">
          <span className="tabular-nums">
            Showing <strong>{filteredDishes.length}</strong> of {DISHES.length} dishes
          </span>
          {(category !== 'all' || dietary !== 'all' || spice !== 'all' || search) && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#4D0E12] hover:text-[#DF7B1D] underline underline-offset-4"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Dish Grid */}
        {filteredDishes.length === 0 ? (
          <div className="mt-10 text-center rounded-2xl bg-[#FAF0E2] border border-[#DEC9B0] py-14 px-6">
            <p className="font-serif text-2xl font-bold text-[#1D0C0A]">
              No matching dishes found
            </p>
            <p className="mt-2 text-sm text-[#5B4036]">
              Try adjusting your spice level, dietary filter, or search phrase.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-md bg-[#4D0E12] text-[#FCF4EA] font-semibold text-sm px-6 py-2.5 hover:bg-[#38090C] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredDishes.map((dish) => (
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
        )}
      </div>
    </div>
  );
}
