import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Menu,
  Search,
  Star,
  ThumbsDown,
  ThumbsUp,
  UtensilsCrossed,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

gsap.registerPlugin(ScrollTrigger);

/*
 * Dish Orbit Carousel adapted for Cravewick:
 * Plated dish sits on the left; changing dish swings it out over the top on a wide
 * circular orbit while the next plate swings in from the far side. The two-weight
 * title wipes out and back in (thin line from the right, heavy line from the left),
 * the chef card & coloured rating badge cross-fade, and a pastel SVG arc behind the
 * scene stretches and morphs to each dish's accent colour.
 */

export type OrbitDish = {
  id: string;
  /** The thin first title line, e.g. "Shahi". */
  title: string;
  /** The heavy second title line, e.g. "Biryani". */
  subtitle: string;
  /** Plate photo (local image path). */
  image: string;
  /** Optional CSS transform for centering/cropping inside the round plate. */
  imageTransform?: string;
  /** Optional outer glazed ceramic plate rim colour. */
  rimColor?: string;
  alt?: string;
  /** Small line above the title. Defaults to "#n Most loved dish". */
  eyebrow?: string;
  /** Two-line label under the thumbnail. Defaults to title + subtitle. */
  label?: string;
  rating: number;
  chef: string;
  /** Kitchen or restaurant, under the chef's name. */
  kitchen?: string;
  description: string;
  likes: number;
  price?: number;
  ingredients?: string[];
  /** Badge and band colour: hex or rgb(), so the band can morph between dishes. */
  accent: string;
};

export type DishOrbitCarouselProps = {
  dishes: OrbitDish[];
  /** Root height. A definite length: percentages collapse on a host page. */
  height?: string;
  /** Optional photo behind the display. Washed by the theme background. */
  backdrop?: string;
  /** Scroll on forever: set false when embedded mid-page so users can scroll past. */
  loop?: boolean;
  onInspect?: (dish: OrbitDish, index: number) => void;
  onOrder?: (dish: OrbitDish, index: number) => void;
  onSearchClick?: () => void;
  onMenuClick?: () => void;
  onChange?: (index: number) => void;
  className?: string;
};

export function wrapIndex(i: number, n: number): number {
  if (n <= 0) return 0;
  return ((Math.round(i) % n) + n) % n;
}

export function stepDirection(from: number, to: number, n: number): 1 | -1 {
  if (n <= 0) return 1;
  const fwd = (((to - from) % n) + n) % n;
  return fwd <= n - fwd ? 1 : -1;
}

export function scrollSteps(n: number, loop: boolean): number {
  return Math.max(0, loop ? n : n - 1);
}

export function segmentFor(
  i: number,
  current: number,
  n: number,
  loop: boolean
): number {
  return loop && i === 0 && current > n / 2 ? n : i;
}

export function stripStart(index: number, n: number, visible: number): number {
  if (n <= visible) return 0;
  return Math.max(0, Math.min(index - 1, n - visible));
}

export function fitSize(
  chars: number,
  max: number,
  width: number,
  em: number
): number {
  return Math.min(max, width / (Math.max(1, chars) * em));
}

export function arcPath(
  a0: number,
  a1: number,
  cx: number,
  cy: number,
  r: number,
  w: number,
  steps = 48
): string {
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const h = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.45);
    const c = Math.cos(a);
    const s = Math.sin(a);
    outer.push(
      (cx + c * (r + h)).toFixed(1) + ' ' + (cy + s * (r + h)).toFixed(1)
    );
    inner.push(
      (cx + c * (r - h)).toFixed(1) + ' ' + (cy + s * (r - h)).toFixed(1)
    );
  }
  return 'M' + outer.join('L') + 'L' + inner.reverse().join('L') + 'Z';
}

export const ARC_REST = [
  [50, 98],
  [46, 124],
  [60, 126],
  [40, 100],
  [54, 118],
];

export function arcRest(index: number): number[] {
  return ARC_REST[((index % ARC_REST.length) + ARC_REST.length) % ARC_REST.length];
}

export const ARC_SWEEP = [38, 146];

const ORBIT_X = 299;
const ORBIT_Y = -450;
const ORBIT_R = 650;
const SCROLL_PER_DISH = 0.58;
const SWING = 50;
const ITEM = 118;
const VISIBLE = 4;

const CSS = `
.dsh-trk{position:relative;width:100%}
.dsh-root{
  --dsh-bg:#FBF2E6;
  --dsh-fg:#21100D;
  --dsh-muted:#6B4D42;
  --dsh-primary:#C96416;
  position:sticky;top:0;overflow:hidden;width:100%;
  background:var(--dsh-bg);color:var(--dsh-fg);
  font-family:"Outfit","DM Sans",ui-sans-serif,system-ui,sans-serif;
  container-type:inline-size;-webkit-tap-highlight-color:transparent;
  border-top:1px solid #E3CEB6;border-bottom:1px solid #E3CEB6;
}
.dsh-root *{box-sizing:border-box}
.dsh-bd{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;pointer-events:none;opacity:.16;filter:saturate(.68) contrast(.94)}
.dsh-wash{position:absolute;inset:0;background:radial-gradient(ellipse 72% 68% at 34% 48%,rgba(255,250,242,.56) 0%,rgba(251,242,230,.88) 58%,rgba(244,230,211,.96) 100%);pointer-events:none}
.dsh-frame{position:absolute;inset:22px 28px;border:1px solid rgba(107,15,26,.09);pointer-events:none}
.dsh-root:focus-visible{outline:2px solid var(--dsh-primary);outline-offset:-4px}
.dsh-canvas{position:absolute;left:50%;top:50%;width:960px;height:520px;transform:translate(-50%,-50%) scale(var(--dsh-s,1));transform-origin:50% 50%}
.dsh-arc{position:absolute;left:0;top:0;width:960px;height:520px;overflow:visible;pointer-events:none}
.dsh-kicker{position:absolute;left:64px;top:42px;display:flex;align-items:center;gap:10px;font-size:9.5px;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:#6B0F1A;opacity:.82;pointer-events:none}
.dsh-kicker-rule{display:block;width:28px;height:1px;background:#C96416;opacity:.75}
.dsh-kicker-dot{display:block;width:5px;height:5px;transform:rotate(45deg);background:#C96416}
.dsh-btn{appearance:none;border:0;background:none;color:inherit;font:inherit;padding:0;margin:0;cursor:pointer}
.dsh-btn:focus-visible{outline:2px solid var(--dsh-primary);outline-offset:3px;border-radius:10px}
.dsh-top{position:absolute;left:832px;top:36px;display:flex;gap:10px}
.dsh-top .dsh-btn{width:34px;height:34px;display:grid;place-items:center;border-radius:8px;border:1px solid rgba(107,15,26,.16);background:rgba(255,250,242,.72);color:#38120E;transition:background .2s,border-color .2s,color .2s}
.dsh-top .dsh-btn:hover{background:#4D0E12;border-color:#4D0E12;color:#FCF4EA}
.dsh-pager{position:absolute;left:64px;top:172px;display:flex;flex-direction:column;align-items:center;gap:7px}
.dsh-dot{width:14px;height:10px;display:grid;place-items:center;transition:height .45s cubic-bezier(.3,.7,.2,1)}
.dsh-dot i{display:block;width:3px;height:3px;border-radius:3px;background:var(--dsh-fg);opacity:.34;transition:height .45s cubic-bezier(.3,.7,.2,1),opacity .3s,background .3s}
.dsh-dot[aria-current] i{height:26px;opacity:1;background:#6B0F1A}
.dsh-dot[aria-current]{height:30px}
.dsh-plates{position:absolute;left:112px;top:76px;width:262px;height:262px;touch-action:pan-y}
.dsh-plate-halo{position:absolute;inset:-18px;border-radius:9999px;border:1px dashed rgba(181,126,52,.42);pointer-events:none}
.dsh-plate-halo::after{content:"";position:absolute;inset:8px;border-radius:9999px;border:1px solid rgba(107,15,26,.1)}
.dsh-orbit{position:absolute;inset:0;transform-origin:69% -217%;visibility:hidden;will-change:transform}
.dsh-plate-ring{width:262px;height:262px;border-radius:9999px;padding:12px;display:block;box-shadow:0 26px 42px -6px rgba(33,16,13,.28),0 6px 14px rgba(33,16,13,.15),0 0 0 1.5px rgba(215,166,91,.85),inset 0 0 0 2.5px rgba(244,195,90,.92)}
.dsh-plate-inner{width:100%;height:100%;border-radius:9999px;overflow:hidden;display:block;background:#24110E;box-shadow:inset 0 8px 18px rgba(0,0,0,.4)}
.dsh-plate-inner>img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;user-select:none;-webkit-user-drag:none}
.dsh-head{position:absolute;left:402px;top:92px;width:310px;height:160px}
.dsh-hd{position:absolute;inset:0;visibility:hidden}
.dsh-eye{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#6B0F1A;margin:0 0 8px 2px}
.dsh-eye-num{font-family:"Playfair Display",Georgia,serif;font-style:italic;font-size:15px;letter-spacing:0;color:#C96416;font-weight:700}
.dsh-eye-sep{display:inline-block;width:16px;height:1px;background:rgba(107,15,26,.35)}
.dsh-t1,.dsh-t2{display:block;white-space:nowrap;line-height:1;text-transform:uppercase;margin:0}
.dsh-t1{font-weight:200;letter-spacing:-.015em;margin-top:4px;color:#381B14}
.dsh-t2{font-weight:800;letter-spacing:-.025em;margin-top:6px;color:#1D0C0A}
.dsh-acts{position:absolute;left:402px;top:270px;display:flex;gap:12px;font-size:12px;font-weight:600}
.dsh-act-primary{display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:999px;background:#4D0E12;color:#FCF4EA;box-shadow:0 10px 22px rgba(77,14,18,.28);border:1px solid rgba(244,185,66,.35);transition:background .2s,transform .15s,box-shadow .2s}
.dsh-act-primary:hover{background:#6B0F1A;transform:translateY(-1px);box-shadow:0 14px 26px rgba(77,14,18,.34)}
.dsh-act-secondary{display:inline-flex;align-items:center;gap:7px;padding:10px 16px;border-radius:999px;border:1px solid rgba(33,16,13,.22);color:var(--dsh-fg);background:rgba(255,250,242,.72);transition:border-color .2s,background .2s}
.dsh-act-secondary:hover{border-color:#C96416;background:rgba(255,255,255,.95)}
.dsh-card{position:absolute;left:722px;top:114px;width:230px;padding:18px 20px 20px;border-radius:18px;background:rgba(255,250,242,.88);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid rgba(215,166,91,.45);border-top:2.5px solid #C96416;box-shadow:0 24px 48px -20px rgba(33,16,13,.28)}
.dsh-tabs{display:flex;gap:18px;font-size:11.5px;letter-spacing:.03em;margin-bottom:16px;border-bottom:1px solid rgba(33,16,13,.1)}
.dsh-tab{position:relative;color:var(--dsh-muted);font-weight:500;padding:2px 0 9px;transition:color .2s}
.dsh-tab[aria-selected=true]{color:#4D0E12;font-weight:700}
.dsh-tab[aria-selected=true]::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:#C96416}
.dsh-bodies{display:grid}
.dsh-body{grid-area:1/1;visibility:hidden}
.dsh-rate{position:relative;height:62px;margin:0 0 14px 0}
.dsh-badge{position:absolute;left:0;top:0;width:48px;height:62px;border-radius:10px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:9px;box-shadow:inset 0 0 0 1px rgba(33,16,13,.1)}
.dsh-num{position:absolute;left:13px;top:4px;font-size:36px;font-weight:700;letter-spacing:-.04em;line-height:1;font-variant-numeric:tabular-nums;color:#1D0C0A}
.dsh-rate-lbl{position:absolute;left:78px;top:14px;font-size:9.5px;line-height:1.35;text-transform:uppercase;letter-spacing:.12em;color:var(--dsh-muted);font-weight:600}
.dsh-chef{font-family:"Playfair Display",Georgia,serif;font-size:18px;font-weight:700;letter-spacing:-.01em;margin:0;color:#1D0C0A}
.dsh-kit{font-size:10.5px;color:#8A562C;font-weight:500;margin:2px 0 11px}
.dsh-desc{font-size:11.8px;line-height:1.5;margin:0;min-height:58px;color:#3F2822}
.dsh-ing{display:flex;flex-wrap:wrap;gap:4px 5px;margin:0;padding:0;list-style:none;min-height:58px;align-content:flex-start}
.dsh-ing li{font-size:10.5px;font-weight:600;padding:2px 0;color:#3F2822}
.dsh-ing li:not(:last-child)::after{content:" ·";color:#C96416;font-weight:700}
.dsh-react{display:flex;gap:8px;margin-top:16px;padding-top:12px;border-top:1px solid rgba(33,16,13,.08)}
.dsh-like{display:flex;align-items:center;gap:7px;height:32px;padding:0 13px 0 10px;border-radius:99px;font-size:11px;font-weight:600;background:rgba(33,16,13,.06);border:1px solid rgba(33,16,13,.08);font-variant-numeric:tabular-nums;transition:background .2s,color .2s,border-color .2s}
.dsh-like:hover{border-color:rgba(107,15,26,.35)}
.dsh-like[aria-pressed=true]{background:#4D0E12;border-color:#4D0E12;color:#FCF4EA}
.dsh-meh{width:32px;height:32px;display:grid;place-items:center;border-radius:99px;background:rgba(33,16,13,.06);border:1px solid rgba(33,16,13,.08);transition:background .2s,color .2s}
.dsh-meh[aria-pressed=true]{background:#24110E;color:#F4B942}
.dsh-strip{position:absolute;left:110px;top:368px;width:576px;height:126px;display:flex;align-items:center}
.dsh-arrow{width:36px;height:36px;display:grid;place-items:center;flex:none;border-radius:999px;background:rgba(255,250,242,.85);border:1px solid rgba(107,15,26,.18);color:#24110E;transition:background .2s,color .2s,border-color .2s}
.dsh-arrow:hover{background:#4D0E12;border-color:#4D0E12;color:#FCF4EA}
.dsh-win{position:relative;width:${ITEM * VISIBLE}px;height:126px;overflow:hidden;flex:none;margin:0 8px;-webkit-mask-image:linear-gradient(90deg,#000 90%,transparent);mask-image:linear-gradient(90deg,#000 90%,transparent)}
.dsh-track{position:absolute;left:0;top:0;display:flex;transition:transform .6s cubic-bezier(.65,0,.35,1)}
.dsh-th{width:${ITEM}px;height:126px;display:flex;justify-content:center;padding-top:4px}
.dsh-th .dsh-btn{position:relative;width:88px;height:116px;border-radius:14px;display:flex;flex-direction:column;align-items:center;gap:7px;padding:10px 6px 8px;border:1px solid transparent;transition:background .35s,border-color .35s,box-shadow .35s}
.dsh-th .dsh-btn:hover{background:rgba(255,250,242,.55)}
.dsh-th .dsh-btn[aria-current]{background:rgba(255,252,247,.94);border-color:#D7A65B;box-shadow:0 12px 24px -12px rgba(33,16,13,.28)}
.dsh-th .dsh-btn[aria-current]::after{content:"";position:absolute;bottom:0;left:20px;right:20px;height:2px;background:#C96416;border-radius:2px}
.dsh-th-ring{width:56px;height:56px;border-radius:9999px;padding:3px;display:block;overflow:hidden;box-shadow:0 6px 12px rgba(33,16,13,.22),inset 0 0 0 1px rgba(244,185,66,.7);transition:transform .35s}
.dsh-th .dsh-btn[aria-current] .dsh-th-ring{transform:scale(1.07)}
.dsh-th-ring-inner{display:block;width:100%;height:100%;border-radius:9999px;overflow:hidden;background:#24110E}
.dsh-th-ring-inner>img{width:100%;height:100%;object-fit:cover;display:block}
.dsh-th span.dsh-th-lbl{font-size:9.8px;line-height:1.22;text-align:center;font-weight:600;color:rgba(33,16,13,.84);max-width:80px}
.dsh-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.dsh-scroll-hint{position:absolute;left:404px;top:328px;font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--dsh-muted);opacity:.78;pointer-events:none}
@container (max-width:639px){
  .dsh-canvas{position:relative;left:auto;top:auto;width:100%;height:auto;transform:none;display:flex;flex-direction:column;align-items:center;padding:64px 16px 20px}
  .dsh-arc{width:200%;height:auto;left:-60%;top:-10px}
  .dsh-kicker,.dsh-frame,.dsh-top,.dsh-plate-halo{display:none}
  .dsh-pager{left:12px;top:170px}
  .dsh-plates{position:relative;left:auto;top:auto;width:min(52vw,28svh);height:min(52vw,28svh);margin-top:4px}
  .dsh-plate-ring{width:100%;height:100%;padding:8px}
  .dsh-head{position:relative;left:auto;top:auto;width:100%;height:112px;margin-top:10px}
  .dsh-hd{text-align:center;transform:scale(.74);transform-origin:50% 0}
  .dsh-eye{justify-content:center}
  .dsh-acts{position:relative;left:auto;top:auto;margin-top:4px;justify-content:center}
  .dsh-scroll-hint{display:none}
  .dsh-card{position:relative;left:auto;top:auto;width:100%;max-width:390px;margin-top:14px}
  .dsh-strip{display:none}
}
@media (prefers-reduced-motion:reduce){.dsh-track,.dsh-dot,.dsh-dot i,.dsh-th .dsh-btn,.dsh-th-ring,.dsh-like{transition:none}}
`;

const HIDE_1 = 'inset(0% 0% 0% 100%)';
const HIDE_2 = 'inset(0% 100% 0% 0%)';
const SHOW = 'inset(0% 0% 0% 0%)';

export function DishOrbitCarousel({
  dishes,
  height = '100svh',
  backdrop,
  loop = false,
  onInspect,
  onOrder,
  onSearchClick,
  onMenuClick,
  onChange,
  className,
}: DishOrbitCarouselProps) {
  const n = dishes.length;
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<'overview' | 'ingredients'>('overview');
  const [liked, setLiked] = useState<Record<number, boolean>>({});
  const [disliked, setDisliked] = useState<Record<number, boolean>>({});

  const trackRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const segRef = useRef(0);
  const indexRef = useRef(0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const orbits = useRef<(HTMLDivElement | null)[]>([]);
  const heads = useRef<(HTMLDivElement | null)[]>([]);
  const bodies = useRef<(HTMLDivElement | null)[]>([]);
  const arcRef = useRef<SVGPathElement | null>(null);
  const arc = useRef({ a0: 0, a1: 0 });
  const shown = useRef(-1);
  const dirRef = useRef<1 | -1>(1);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const reducedRef = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  // Fit the 960 x 520 design canvas to the sticky root container
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      el.style.setProperty('--dsh-s', String(Math.min(w / 980, h / 560, 1.38)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => {
      reducedRef.current = mq.matches;
    };
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // GSAP orbit, title wipe, chef card crossfade, and SVG arc morph
  useLayoutEffect(() => {
    const from = shown.current;
    const to = index;
    const parts = (i: number) => {
      const head = heads.current[i];
      return {
        orbit: orbits.current[i],
        head,
        eye: head ? head.querySelector('.dsh-eye') : null,
        t1: head ? head.querySelector('.dsh-t1') : null,
        t2: head ? head.querySelector('.dsh-t2') : null,
        body: bodies.current[i],
      };
    };

    const drawArc = () =>
      arcRef.current?.setAttribute(
        'd',
        arcPath(arc.current.a0, arc.current.a1, ORBIT_X, ORBIT_Y, ORBIT_R, 118)
      );
    const rest = arcRest(to);
    const tint = dishes[to] ? dishes[to].accent : 'transparent';

    if (tlRef.current) tlRef.current.progress(1).kill();
    const b = parts(to);

    if (from === -1 || from === to || reducedRef.current) {
      for (let i = 0; i < n; i++) {
        if (i !== to) {
          const p = parts(i);
          gsap.set([p.orbit, p.head, p.body], { autoAlpha: 0 });
        }
      }
      gsap.set([b.orbit, b.head, b.body, b.eye], {
        autoAlpha: 1,
        rotation: 0,
        y: 0,
      });
      gsap.set(b.t1, { clipPath: SHOW });
      gsap.set(b.t2, { clipPath: SHOW });
      arc.current.a0 = rest[0];
      arc.current.a1 = rest[1];
      drawArc();
      if (arcRef.current) gsap.set(arcRef.current, { fill: tint });
      shown.current = to;
      return;
    }

    const a = parts(from);
    const d = dirRef.current;
    const tl = gsap.timeline({
      onComplete: () => {
        tlRef.current = null;
      },
    });
    tlRef.current = tl;

    // Plate swings out over the top on the orbit, next plate swings in from far side
    tl.to(a.orbit, { rotation: SWING * d, duration: 0.62, ease: 'power2.in' }, 0)
      .set(a.orbit, { autoAlpha: 0, rotation: 0 }, 0.62)
      .fromTo(
        b.orbit,
        { autoAlpha: 1, rotation: -SWING * d },
        { rotation: 0, duration: 0.95, ease: 'power3.out' },
        0.3
      );

    // Title lines wipe oppositely
    tl.to(a.t1, { clipPath: HIDE_1, duration: 0.42, ease: 'power2.in' }, 0)
      .to(a.t2, { clipPath: HIDE_2, duration: 0.42, ease: 'power2.in' }, 0.06)
      .to(a.eye, { autoAlpha: 0, duration: 0.25 }, 0)
      .set(a.head, { autoAlpha: 0 }, 0.5)
      .set(b.head, { autoAlpha: 1 }, 0.5)
      .fromTo(
        b.eye,
        { autoAlpha: 0, y: 6 },
        { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' },
        0.55
      )
      .fromTo(
        b.t1,
        { clipPath: HIDE_1 },
        { clipPath: SHOW, duration: 0.7, ease: 'power3.out' },
        0.55
      )
      .fromTo(
        b.t2,
        { clipPath: HIDE_2 },
        { clipPath: SHOW, duration: 0.7, ease: 'power3.out' },
        0.62
      );

    // Card cross-fade with staggered rows
    tl.to(a.body, { autoAlpha: 0, y: -6, duration: 0.3, ease: 'power1.in' }, 0.05)
      .set(b.body, { autoAlpha: 1, y: 0 }, 0.4);
    if (b.body) {
      tl.fromTo(
        b.body.children,
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.06,
          ease: 'power2.out',
        },
        0.4
      );
    }

    // Arc stretches along the orbit and morphs tint colour
    tl.to(
      arc.current,
      {
        a0: ARC_SWEEP[0],
        a1: ARC_SWEEP[1],
        duration: 0.6,
        ease: 'power2.inOut',
        onUpdate: drawArc,
      },
      0
    ).to(
      arc.current,
      {
        a0: rest[0],
        a1: rest[1],
        duration: 0.85,
        ease: 'power3.out',
        onUpdate: drawArc,
      },
      0.6
    );
    if (arcRef.current) {
      tl.to(
        arcRef.current,
        { fill: tint, duration: 1.1, ease: 'power1.inOut' },
        0.1
      );
    }
    shown.current = to;
  }, [index, n, dishes]);

  useEffect(() => () => { tlRef.current?.kill(); }, []);

  const select = (next: number, dir: 1 | -1) => {
    if (next === indexRef.current) return;
    dirRef.current = dir;
    indexRef.current = next;
    setIndex(next);
    onChangeRef.current?.(next);
  };

  // Sticky scroll-driven progression synced with ScrollTrigger
  const steps = scrollSteps(n, loop);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || steps < 1) return;

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (loop && self.progress >= 1 && self.direction > 0) {
          segRef.current = 0;
          self.scroll(self.start + 1);
          select(0, 1);
          return;
        }
        const seg = Math.min(steps, Math.max(0, Math.round(self.progress * steps)));
        if (seg === segRef.current) return;
        const dir: 1 | -1 = seg > segRef.current ? 1 : -1;
        segRef.current = seg;
        select(wrapIndex(seg, n), dir);
      },
    });

    stRef.current = trigger;
    return () => {
      trigger.kill();
      stRef.current = null;
    };
  }, [steps, loop, n]);

  const go = (to: number, dir?: 1 | -1) => {
    if (n < 2) return;
    const next = wrapIndex(to, n);
    if (next === index) return;
    const st = stRef.current;
    const y = st ? st.scroll() : 0;
    if (st && y >= st.start - 2 && y <= st.end + 2) {
      const seg = segmentFor(next, segRef.current, n, loop);
      segRef.current = seg;
      st.scroll(st.start + ((st.end - st.start) * seg) / steps);
    }
    select(next, dir ?? stepDirection(index, next, n));
  };

  const step = (d: 1 | -1) => go(index + d, d);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.4) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const start = stripStart(index, n, VISIBLE);
  const dish = dishes[index];

  return (
    <section
      ref={trackRef}
      className={'dsh-trk' + (className ? ' ' + className : '')}
      style={{
        height: `calc(${height} * ${1 + steps * SCROLL_PER_DISH})`,
      }}
      aria-label="Cravewick Most Loved Dishes Showcase"
    >
      <div
        ref={rootRef}
        className="dsh-root"
        style={{ height }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Chef Spotlight Dishes"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <style>{CSS}</style>

        {backdrop ? (
          <>
            <img
              className="dsh-bd"
              src={backdrop}
              alt=""
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
            />
            <div className="dsh-wash" aria-hidden="true" />
          </>
        ) : null}

        {/* Subtle architectural jali lattice & archival grain */}
        <div
          className="lazy-jali absolute inset-0 opacity-45 pointer-events-none"
          style={{
            backgroundSize: '96px 96px',
            maskImage:
              'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.75) 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.75) 100%)',
          }}
          aria-hidden="true"
        />
        <div className="lazy-grain absolute inset-0 opacity-18 pointer-events-none" aria-hidden="true" />
        <div className="dsh-frame" aria-hidden="true" />

        <div className="dsh-canvas">
          <svg className="dsh-arc" viewBox="0 0 960 520" aria-hidden="true">
            <path ref={arcRef} style={{ opacity: 0.44 }} />
          </svg>

          {/* Editorial section kicker */}
          <div className="dsh-kicker" aria-hidden="true">
            <span className="dsh-kicker-rule" />
            <span className="dsh-kicker-dot" />
            <span>Khansama Spotlight · Guest Favourites</span>
          </div>

          {/* Top-right utility buttons wired to Cravewick Menu */}
          <div className="dsh-top">
            <button
              type="button"
              className="dsh-btn"
              aria-label="Search full menu"
              onClick={onSearchClick}
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              className="dsh-btn"
              aria-label="Open full menu"
              onClick={onMenuClick}
            >
              <Menu className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* Vertical side dot pager */}
          <div className="dsh-pager" role="tablist" aria-label="Choose a dish">
            {dishes.map((d, i) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                className="dsh-btn dsh-dot"
                aria-selected={i === index}
                aria-current={i === index ? 'true' : undefined}
                aria-label={`${d.title} ${d.subtitle}`}
                onClick={() => go(i)}
              >
                <i />
              </button>
            ))}
          </div>

          {/* Orbiting round glazed dish plates */}
          <div
            className="dsh-plates"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              swipe.current = null;
            }}
          >
            <div className="dsh-plate-halo" aria-hidden="true" />
            {dishes.map((d, i) => (
              <div
                key={d.id}
                ref={(el) => {
                  orbits.current[i] = el;
                }}
                className="dsh-orbit"
                aria-hidden={i !== index}
              >
                <span
                  className="dsh-plate-ring"
                  style={{
                    background: `radial-gradient(circle at 28% 24%, #ffffff 0%, ${d.rimColor ?? '#FAF4E8'} 58%, #3B231A 100%)`,
                  }}
                >
                  <span className="dsh-plate-inner">
                    <img
                      src={d.image}
                      alt={d.alt ?? `${d.title} ${d.subtitle}`}
                      referrerPolicy="no-referrer"
                      loading={i === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                      style={{ transform: d.imageTransform ?? 'scale(1.45)' }}
                    />
                  </span>
                </span>
              </div>
            ))}
          </div>

          {/* Two-weight animated title */}
          <div className="dsh-head" aria-live="polite">
            {dishes.map((d, i) => (
              <div
                key={d.id}
                ref={(el) => {
                  heads.current[i] = el;
                }}
                className="dsh-hd"
                aria-hidden={i !== index}
              >
                <p className="dsh-eye">
                  {d.eyebrow ? (
                    d.eyebrow
                  ) : (
                    <>
                      <span className="dsh-eye-num">#{i + 1}</span>
                      <span className="dsh-eye-sep" aria-hidden="true" />
                      <span>Most loved dish</span>
                    </>
                  )}
                </p>
                <h2 style={{ margin: 0, font: 'inherit' }}>
                  <span
                    className="dsh-t1"
                    style={{
                      fontSize: `${fitSize(d.title.length, 54, 318, 0.56)}px`,
                    }}
                  >
                    {d.title}
                  </span>
                  <span
                    className="dsh-t2"
                    style={{
                      fontSize: `${fitSize(d.subtitle.length, 58, 312, 0.64)}px`,
                    }}
                  >
                    {d.subtitle}
                  </span>
                </h2>
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="dsh-acts">
            <button
              type="button"
              className="dsh-btn dsh-act-primary"
              onClick={() => dish && onOrder?.(dish, index)}
            >
              <UtensilsCrossed className="w-3.5 h-3.5 text-[#F4B942]" />
              <span>
                Order dish{dish?.price ? ` · ₹${Math.round(dish.price).toLocaleString('en-IN')}` : ''}
              </span>
            </button>
            <button
              type="button"
              className="dsh-btn dsh-act-secondary"
              onClick={() => dish && onInspect?.(dish, index)}
            >
              <Eye className="w-3.5 h-3.5 text-[#DF7B1D]" />
              <span>Quick view</span>
            </button>
          </div>

          <p className="dsh-scroll-hint">
            Scroll or select a plate below · {index + 1} / {n}
          </p>

          {/* Right glassmorphic Chef & Rating Card */}
          <div className="dsh-card">
            <div className="dsh-tabs" role="tablist" aria-label="Dish details">
              {(['overview', 'ingredients'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  className="dsh-btn dsh-tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                >
                  {t === 'overview' ? 'Overview' : 'Ingredients'}
                </button>
              ))}
            </div>
            <div className="dsh-bodies">
              {dishes.map((d, i) => (
                <div
                  key={d.id}
                  ref={(el) => {
                    bodies.current[i] = el;
                  }}
                  className="dsh-body"
                  aria-hidden={i !== index}
                >
                  <div className="dsh-rate">
                    <div
                      className="dsh-badge"
                      style={{ background: d.accent }}
                    >
                      <Star className="w-3.5 h-3.5 fill-[#21100D]/80 text-[#21100D]/80" />
                    </div>
                    <span
                      className="dsh-num"
                      aria-label={`Rated ${d.rating.toFixed(1)} out of 5`}
                    >
                      {d.rating.toFixed(1)}
                    </span>
                    <span className="dsh-rate-lbl">
                      Guest Score
                      <br />
                      Out of 5.0
                    </span>
                  </div>
                  <p className="dsh-chef">{d.chef}</p>
                  <p className="dsh-kit">{d.kitchen ?? '\u00a0'}</p>
                  {tab === 'overview' || !d.ingredients?.length ? (
                    <p className="dsh-desc">{d.description}</p>
                  ) : (
                    <ul className="dsh-ing">
                      {d.ingredients.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  )}
                  <div className="dsh-react">
                    <button
                      type="button"
                      className="dsh-btn dsh-like"
                      aria-pressed={!!liked[i]}
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => {
                        setLiked((s) => ({ ...s, [i]: !s[i] }));
                        setDisliked((s) => ({ ...s, [i]: false }));
                      }}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{d.likes + (liked[i] ? 1 : 0)} likes</span>
                    </button>
                    <button
                      type="button"
                      className="dsh-btn dsh-meh"
                      aria-pressed={!!disliked[i]}
                      aria-label="Not for me"
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => {
                        setDisliked((s) => ({ ...s, [i]: !s[i] }));
                        setLiked((s) => ({ ...s, [i]: false }));
                      }}
                    >
                      <ThumbsDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom horizontal thumbnail strip */}
          <div className="dsh-strip">
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label="Previous dish"
              onClick={() => step(-1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="dsh-win">
              <div
                className="dsh-track"
                style={{ transform: `translateX(${-start * ITEM}px)` }}
              >
                {dishes.map((d, i) => (
                  <div key={d.id} className="dsh-th">
                    <button
                      type="button"
                      className="dsh-btn"
                      aria-current={i === index ? 'true' : undefined}
                      onClick={() => go(i)}
                    >
                      <span
                        className="dsh-th-ring"
                        style={{ background: d.rimColor ?? '#FAF4E8' }}
                      >
                        <span className="dsh-th-ring-inner">
                          <img
                            src={d.image}
                            alt=""
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            style={{ transform: d.imageTransform ?? 'scale(1.35)' }}
                          />
                        </span>
                      </span>
                      <span className="dsh-th-lbl">
                        {d.label ?? `${d.title} ${d.subtitle}`}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label="Next dish"
              onClick={() => step(1)}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="dsh-sr" aria-live="polite">
          {dish
            ? `Dish ${index + 1} of ${n}: ${dish.title} ${dish.subtitle}`
            : ''}
        </p>
      </div>
    </section>
  );
}

export default DishOrbitCarousel;
