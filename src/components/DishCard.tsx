import { Eye, Heart, Minus, Plus, ShoppingCart, Star } from 'lucide-react';
import { useState } from 'react';
import { formatINR, type DishItem } from '../data/menuData';

interface DishCardProps {
  dish: DishItem;
  isFavourite: boolean;
  onToggleFavourite: (dishId: string) => void;
  onQuickView: (dish: DishItem) => void;
  onAddToCart: (dish: DishItem, quantity: number) => void;
}

/** Authentic Indian FSSAI-style square-and-dot Veg / Non-Veg dietary mark */
function IndianDietMark({ type }: { type: 'veg' | 'non-veg' }) {
  const color = type === 'veg' ? '#2E8B47' : '#C9382B';
  return (
    <span
      title={type === 'veg' ? 'Pure Vegetarian' : 'Non-Vegetarian'}
      aria-label={type === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
      className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[2px] border bg-[#FCF4EA]/95 shrink-0"
      style={{ borderColor: color }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

export function DishCard({
  dish,
  isFavourite,
  onToggleFavourite,
  onQuickView,
  onAddToCart,
}: DishCardProps) {
  const [qty, setQty] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  const badgeLabel = dish.isChefSpecial
    ? "Chef's Choice"
    : dish.isBestSeller
      ? 'Best Seller'
      : null;

  return (
    <article className="dish-card group relative flex flex-col rounded-2xl overflow-hidden bg-gradient-to-b from-[#3A0C0B] via-[#320A09] to-[#210605] text-[#FCF4EA] border border-[#D7A65B]/20 hover:border-[#EBB956]/48 shadow-[0_18px_38px_rgba(33,6,5,0.22)] hover:shadow-[0_24px_48px_rgba(33,6,5,0.34)] transition-all duration-300 hover:-translate-y-1">
      {/* Full-bleed edge-to-edge food photography with gallery vignette & hover frame */}
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#1D0907]">
        <button
          type="button"
          onClick={() => onQuickView(dish)}
          aria-label={`Inspect ${dish.prefix} ${dish.name}`}
          className="block w-full h-full text-left focus-visible:outline-none"
        >
          {imgFailed ? (
            <div className="w-full h-full flex items-center justify-center text-sm font-serif text-[#EBB956] px-4 text-center">
              {dish.prefix} {dish.name}
            </div>
          ) : (
            <img
              src={dish.image}
              alt={`${dish.prefix} ${dish.name}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover contrast-[1.04] saturate-[1.06] transition-transform duration-700 ease-out group-hover:scale-[1.07] ${
                dish.imageClassName ?? 'object-center'
              }`}
            />
          )}

          {/* Warm studio radial corner vignette for depth */}
          <span
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 80% 76% at 50% 45%, transparent 48%, rgba(24,6,5,0.46) 100%)',
            }}
            aria-hidden="true"
          />

          {/* Seamless dark maroon bottom vignette blending photo into card body */}
          <span
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#3A0C0B] via-[#3A0C0B]/55 to-transparent"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/40 to-transparent"
            aria-hidden="true"
          />

          {/* Subtle engraved gold inner frame reveal on hover */}
          <span
            className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#F4B942]/0 group-hover:border-[#F4B942]/40 transition-colors duration-300"
            aria-hidden="true"
          />

          {/* Discreet hover inspect cue */}
          <span
            className="pointer-events-none absolute bottom-2.5 left-3.5 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#F7E0A3] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-250"
            aria-hidden="true"
          >
            <Eye className="w-3 h-3 stroke-[2]" />
            <span>Inspect</span>
          </span>
        </button>

        {/* Top-left favourite heart (comfortable touch target) */}
        <button
          type="button"
          onClick={() => onToggleFavourite(dish.id)}
          aria-label={
            isFavourite
              ? `Remove ${dish.prefix} ${dish.name} from favourites`
              : `Save ${dish.prefix} ${dish.name} to favourites`
          }
          aria-pressed={isFavourite}
          className={`absolute top-3 left-3 z-10 w-9 h-9 rounded-full backdrop-blur-sm border border-[#FCF4EA]/12 flex items-center justify-center transition-colors duration-150 ${
            isFavourite
              ? 'bg-[#210605]/88 text-[#F4B942] border-[#F4B942]/45'
              : 'bg-[#210605]/62 text-[#FCF4EA]/90 hover:text-[#F4B942] hover:bg-[#210605]/88'
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-transform duration-150 ${
              isFavourite ? 'fill-[#F4B942] scale-110' : ''
            }`}
          />
        </button>

        {/* Top-right ivory Chef's Choice / Best Seller tag (matching reference layout) */}
        {badgeLabel && (
          <div className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-md bg-[#FAF0E2]/96 text-[#3A0C0B] px-2.5 py-1 text-[10.5px] font-bold tracking-[0.02em] shadow-[0_4px_12px_rgba(0,0,0,0.28)]">
            <Star className="w-3 h-3 fill-[#7A2A14] text-[#7A2A14] shrink-0" />
            <span>{badgeLabel}</span>
          </div>
        )}
      </div>

      {/* Card Body — centered editorial hierarchy matching the reference image */}
      <div className="flex-1 flex flex-col justify-between px-5 sm:px-6 pt-2 pb-5 text-center">
        <div>
          <button
            type="button"
            onClick={() => onQuickView(dish)}
            className="group/title inline-flex flex-col items-center w-full"
          >
            <h3 className="font-serif font-bold text-[20px] sm:text-[22px] leading-snug text-[#FCF4EA] group-hover/title:text-[#F0BC56] transition-colors">
              <span className="italic font-semibold text-[#F0BC56] mr-1">
                {dish.prefix}
              </span>
              {dish.name}
            </h3>
          </button>

          <p className="mt-1.5 text-[13px] leading-[1.5] text-[#EFE0D0]/84 line-clamp-2 min-h-[39px]">
            {dish.description}
          </p>

          {/* Quiet unboxed metadata line: Veg/Non-Veg mark · Rating · Spice · Prep */}
          <div className="mt-3 flex items-center justify-center gap-2 text-[11.5px] text-[#E6C78E]/85">
            <IndianDietMark type={dish.dietary} />
            <span className="inline-flex items-center gap-0.5 font-semibold text-[#FCF4EA] tabular-nums">
              <Star className="w-3 h-3 fill-[#F0BC56] text-[#F0BC56]" />
              {dish.rating.toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{dish.spiceLevel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{dish.prepMinutes} min</span>
          </div>
        </div>

        {/* Price + Quantity Stepper + Add to Cart */}
        <div className="mt-4 pt-3.5 border-t border-[#FCF4EA]/12 space-y-3">
          <div className="flex items-baseline justify-center gap-2">
            <span className="font-serif text-[21px] font-bold text-[#F0BC56] tabular-nums leading-none">
              {formatINR(dish.price)}
            </span>
            <span className="text-[12px] text-[#E6D2BE]/55 line-through tabular-nums">
              {formatINR(dish.originalPrice)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center justify-between rounded-full bg-[#FCEFD9] p-1 gap-2 min-w-[92px]">
              <button
                type="button"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label={`Decrease quantity for ${dish.prefix} ${dish.name}`}
                className="w-6 h-6 rounded-full bg-[#F4B942] hover:bg-[#E5A72B] text-[#21100D] flex items-center justify-center transition-colors"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
              <span className="text-[13px] font-bold text-[#21100D] tabular-nums select-none">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((prev) => Math.min(12, prev + 1))}
                aria-label={`Increase quantity for ${dish.prefix} ${dish.name}`}
                className="w-6 h-6 rounded-full bg-[#F4B942] hover:bg-[#E5A72B] text-[#21100D] flex items-center justify-center transition-colors"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(dish, qty);
                setQty(1);
              }}
              className="btn-shimmer relative overflow-hidden flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F4B942] hover:bg-[#E5A72B] active:scale-[0.97] text-[#21100D] font-bold text-[12.5px] sm:text-[13px] py-2 px-3.5 shadow-[0_4px_14px_rgba(244,185,66,0.28)] transition-all duration-150 whitespace-nowrap"
            >
              <ShoppingCart className="w-3.5 h-3.5 stroke-[2.3] shrink-0" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
