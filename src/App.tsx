/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ShoppingBag } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CategoryStrip } from './components/CategoryStrip';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MarqueeBand } from './components/MarqueeBand';
import { Navbar } from './components/Navbar';
import {
  CartDrawer,
  DishQuickViewModal,
  ReservationModal,
} from './components/Overlays';
import { PageTransition, ScrollProgressBar } from './components/PageTransition';
import { Preloader } from './components/Preloader';
import { SignatureDishes } from './components/SignatureDishes';
import type { OrbitDish } from './components/ui/dish-orbit-carousel';
import {
  DISHES,
  IMAGES,
  formatINR,
  type CartEntry,
  type CategoryId,
  type DishItem,
  type PageRoute,
  type SpiceLevel,
} from './data/menuData';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { findQrTable, parseTableFromSearch, type QrTable } from './lib/tables';

// Route pages are split into separate chunks and loaded on demand.
const MenuPage = lazy(() =>
  import('./pages/MenuPage').then((m) => ({ default: m.MenuPage }))
);
const StoryPage = lazy(() =>
  import('./pages/StoryPage').then((m) => ({ default: m.StoryPage }))
);
const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const QrPage = lazy(() =>
  import('./pages/QrPage').then((m) => ({ default: m.QrPage }))
);

// Below-the-fold home sections are split into their own chunks too.
const DishOrbitCarousel = lazy(() =>
  import('./components/ui/dish-orbit-carousel').then((m) => ({
    default: m.DishOrbitCarousel,
  }))
);
const ThaliBuilderSection = lazy(() =>
  import('./components/InteractiveShowcase').then((m) => ({
    default: m.ThaliBuilderSection,
  }))
);
const LegacySection = lazy(() =>
  import('./components/LegacySection').then((m) => ({ default: m.LegacySection }))
);
const CustomerReviews = lazy(() =>
  import('./components/CustomerReviews').then((m) => ({
    default: m.CustomerReviews,
  }))
);
const HeritageStatsBand = lazy(() =>
  import('./components/HomeExtras').then((m) => ({
    default: m.HeritageStatsBand,
  }))
);
const TastingMenuSection = lazy(() =>
  import('./components/HomeExtras').then((m) => ({
    default: m.TastingMenuSection,
  }))
);
const PrivateDiningBanner = lazy(() =>
  import('./components/HomeExtras').then((m) => ({
    default: m.PrivateDiningBanner,
  }))
);
const RoyalClubStrip = lazy(() =>
  import('./components/HomeExtras').then((m) => ({
    default: m.RoyalClubStrip,
  }))
);

const VALID_ROUTES: PageRoute[] = [
  'home',
  'menu',
  'story',
  'gallery',
  'contact',
  'privacy',
  'terms',
  'qr',
];

type RouteState = PageRoute | 'not-found';

const ROUTE_META: Record<RouteState, { title: string; description: string }> = {
  home: {
    title: 'Cravewick — Royal Mughlai Kitchen & Candlelit Dining',
    description:
      'Cravewick brings slow-cooked royal biryanis, charcoal seekh kebabs, and timeless Mughlai curries to an intimate candlelit dining room in Hauz Khas, New Delhi.',
  },
  menu: {
    title: 'Menu — Cravewick Royal Mughlai Kitchen',
    description:
      'Explore the Cravewick menu: Awadhi dum biryanis, charcoal kebabs, Shahi curries, tandoor breads, and saffron desserts.',
  },
  story: {
    title: 'Our Story — Cravewick',
    description:
      'The heritage of Cravewick: Purani Dilli spice ledgers, sealed brass handis, and slow Mughlai cooking since 1984.',
  },
  gallery: {
    title: 'Gallery — Cravewick',
    description:
      'Inside Cravewick: the candlelit dining hall, clay tandoor, and hand-finished royal Mughlai platters.',
  },
  contact: {
    title: 'Contact & Visit — Cravewick',
    description:
      'Visit Cravewick in Hauz Khas, New Delhi. Address, opening hours, phone number, and table reservations.',
  },
  privacy: {
    title: 'Privacy Policy — Cravewick',
    description:
      'How Cravewick collects, uses, and protects your information when you use this website.',
  },
  terms: {
    title: 'Terms of Service — Cravewick',
    description:
      'Terms that apply when you use the Cravewick website, request a table, or place an order.',
  },
  qr: {
    title: 'Table QR Codes — Cravewick',
    description:
      'Printable QR codes for each Cravewick table and room. Scan to open the digital menu and order with the table number.',
  },
  'not-found': {
    title: 'Page Not Found — Cravewick',
    description: 'The page you asked for does not exist on the Cravewick website.',
  },
};

function parseRouteFromHash(): RouteState {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (!hash) return 'home';
  if (hash === 'home') return 'home';
  return VALID_ROUTES.includes(hash as PageRoute)
    ? (hash as PageRoute)
    : 'not-found';
}

function RouteFallback() {
  return (
    <div
      className="min-h-[60vh] flex items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9A4914]">
        Loading…
      </span>
    </div>
  );
}

function findDish(id: string): DishItem | undefined {
  return DISHES.find((d) => d.id === id);
}

const ORBIT_DISHES: OrbitDish[] = [
  {
    id: 'shahi-dum-biryani',
    title: 'Awadhi',
    subtitle: 'Biryani',
    label: 'Awadhi Dum Biryani',
    image: IMAGES.topViewBiryani,
    imageTransform: 'scale(1.1)',
    rimColor: '#FAF4E8',
    rating: 4.9,
    chef: 'Chef Vikramjit Singh',
    kitchen: 'Cravewick Brass Handi Counter',
    description:
      findDish('shahi-dum-biryani')?.longDescription ??
      'Slow-cooked saffron murgh biryani sealed in a brass handi.',
    ingredients: findDish('shahi-dum-biryani')?.ingredients ?? [
      'Dehradun Basmati',
      'Kesar Milk',
      'Birista Pyaaz',
      'Kewra Jal',
      'Pudina',
    ],
    likes: 468,
    price: 545,
    accent: '#F4B942',
  },
  {
    id: 'murgh-makhani',
    title: 'Murgh',
    subtitle: 'Makhani',
    label: 'Old Delhi Makhani',
    image: IMAGES.topViewMakhani,
    imageTransform: 'scale(1.1)',
    rimColor: '#6B1825',
    rating: 4.9,
    chef: 'Chef Vikramjit Singh',
    kitchen: 'Cravewick Kashmiri Lagan Line',
    description:
      findDish('murgh-makhani')?.longDescription ??
      'Clay-oven chicken simmered in velvety tomato butter reduction.',
    ingredients: findDish('murgh-makhani')?.ingredients ?? [
      'Tandoori Murgh',
      'Desi Tamatar',
      'White Makkhan',
      'Kasuri Methi',
      'Kaju Cream',
    ],
    likes: 412,
    price: 495,
    accent: '#F0A48C',
  },
  {
    id: 'palak-paneer',
    title: 'Lasooni',
    subtitle: 'Paneer',
    label: 'Lasooni Palak Paneer',
    image: IMAGES.palakPaneer,
    imageTransform: 'scale(1.42)',
    rimColor: '#2B4C7E',
    rating: 4.7,
    chef: 'Chef Ananya Kulkarni',
    kitchen: 'Cravewick Shakahari Kitchen',
    description:
      findDish('palak-paneer')?.longDescription ??
      'Soft house paneer in velvet baby spinach tempered with burnt garlic.',
    ingredients: findDish('palak-paneer')?.ingredients ?? [
      'Malai Paneer',
      'Baby Palak',
      'Tadka Lahsoon',
      'Kasuri Methi',
      'Desi Ghee',
    ],
    likes: 229,
    price: 395,
    accent: '#B5CE9A',
  },
  {
    id: 'nizam-seekh-kebab',
    title: 'Lucknowi',
    subtitle: 'Seekh',
    label: 'Lucknowi Seekh',
    image: IMAGES.topViewSeekh,
    imageTransform: 'scale(1.1)',
    rimColor: '#7D8F7B',
    rating: 4.8,
    chef: 'Chef Kabir Qureshi',
    kitchen: 'Cravewick Babool Charcoal Sigri',
    description:
      findDish('nizam-seekh-kebab')?.longDescription ??
      'Char-grilled spiced gosht skewers with pudina chutney & laccha pyaaz.',
    ingredients: findDish('nizam-seekh-kebab')?.ingredients ?? [
      'Keema Gosht',
      'Smoked Laung',
      'Hari Mirch',
      'Pudina Chutney',
      'Laccha Pyaaz',
    ],
    likes: 276,
    price: 485,
    accent: '#DF9EA6',
  },
  {
    id: 'shahi-gulab-jamun',
    title: 'Kesar',
    subtitle: 'Mithai',
    label: 'Shahi Mithai Bowl',
    image: IMAGES.topViewMithai,
    imageTransform: 'scale(1.1)',
    rimColor: '#1E3C72',
    rating: 4.9,
    chef: 'Chef Meera Nair',
    kitchen: 'Cravewick Shahi Mithai Table',
    description:
      findDish('shahi-gulab-jamun')?.longDescription ??
      'Warm khoya dumplings steeped in rose-elaichi & kesar rabri.',
    ingredients: findDish('shahi-gulab-jamun')?.ingredients ?? [
      'Fresh Khoya',
      'Kannauj Rose',
      'Pampore Kesar',
      'Pista',
      'Chandi Warq',
    ],
    likes: 294,
    price: 225,
    accent: '#EAD47F',
  },
];

function getInitialRoute(): RouteState {
  const route = parseRouteFromHash();
  // A table QR link (/?table=T4) opens the menu directly.
  if (route === 'home' && !window.location.hash.replace(/^#\/?/, '') && parseTableFromSearch(window.location.search)) {
    return 'menu';
  }
  return route;
}

const TABLE_STORAGE_KEY = 'cravewick_table';

function getInitialTableId(): string | null {
  const fromUrl = parseTableFromSearch(window.location.search);
  if (fromUrl) return fromUrl;
  try {
    const id = window.sessionStorage.getItem(TABLE_STORAGE_KEY);
    return findQrTable(id)?.id ?? null;
  } catch {
    return null;
  }
}

function loadSavedCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem('cravewick_cart');
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartEntry[];
    if (!Array.isArray(parsed)) return [];
    // Refresh legacy USD items or stale dish details against current INR DISHES
    return parsed
      .map((entry) => {
        const fresh = DISHES.find((d) => d.id === entry.dish?.id);
        if (!fresh) return null;
        return { ...entry, dish: fresh };
      })
      .filter((e): e is CartEntry => Boolean(e));
  } catch {
    return [];
  }
}

function loadSavedFavourites(): string[] {
  try {
    const raw = window.localStorage.getItem('cravewick_favs');
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<RouteState>(getInitialRoute);
  const [tableId, setTableId] = useState<string | null>(getInitialTableId);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [showAllMenu, setShowAllMenu] = useState(false);
  const [cart, setCart] = useState<CartEntry[]>(loadSavedCart);
  const [favourites, setFavourites] = useState<string[]>(loadSavedFavourites);
  const [cartOpen, setCartOpen] = useState(false);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [quickViewDish, setQuickViewDish] = useState<DishItem | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const [showPreloader, setShowPreloader] = useState(true);
  const [transitionStage, setTransitionStage] = useState<'idle' | 'entering' | 'exiting'>('idle');
  const [pendingRoute, setPendingRoute] = useState<PageRoute | null>(null);
  const transitionTimersRef = useRef<number[]>([]);

  // Smooth Lenis scrolling synchronized with GSAP ScrollTrigger
  useSmoothScroll(activeRoute);

  // Keep the document title and description in sync with the active route
  useEffect(() => {
    const meta = ROUTE_META[activeRoute];
    document.title = meta.title;
    const tag = document.querySelector('meta[name="description"]');
    if (tag) tag.setAttribute('content', meta.description);
  }, [activeRoute]);

  // Remember the scanned table for this browser tab, and follow table links.
  const activeTable: QrTable | null = findQrTable(tableId);
  useEffect(() => {
    try {
      if (tableId) window.sessionStorage.setItem(TABLE_STORAGE_KEY, tableId);
      else window.sessionStorage.removeItem(TABLE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [tableId]);

  // Sync browser back/forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      const nextTable = parseTableFromSearch(window.location.search);
      if (nextTable) setTableId(nextTable);
      // In-page anchor links (e.g. #menu-categories) must not change the route.
      const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
      if (
        raw &&
        raw !== 'home' &&
        !VALID_ROUTES.includes(raw as PageRoute) &&
        document.getElementById(raw)
      ) {
        return;
      }
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];
      setTransitionStage('idle');
      setPendingRoute(null);
      setActiveRoute(parseRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Persist cart & favourites
  useEffect(() => {
    try {
      window.localStorage.setItem('cravewick_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem('cravewick_favs', JSON.stringify(favourites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favourites]);

  useEffect(() => {
    if (!toastText) return;
    const timer = window.setTimeout(() => setToastText(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastText]);

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];
    };
  }, []);

  const navigateTo = useCallback(
    (route: PageRoute) => {
      const targetHash = route === 'home' ? '' : `#${route}`;
      if (route === activeRoute) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
      transitionTimersRef.current = [];

      if (prefersReducedMotion) {
        setActiveRoute(route);
        if (window.location.hash !== targetHash) {
          window.history.pushState(null, '', targetHash || window.location.pathname);
        }
        window.scrollTo({ top: 0 });
        return;
      }

      setPendingRoute(route);
      setTransitionStage('entering');

      const swapTimer = window.setTimeout(() => {
        setActiveRoute(route);
        if (window.location.hash !== targetHash) {
          window.history.pushState(null, '', targetHash || window.location.pathname);
        }
        window.scrollTo({ top: 0 });
        setTransitionStage('exiting');

        const clearTimer = window.setTimeout(() => {
          setTransitionStage('idle');
          setPendingRoute(null);
        }, 320);
        transitionTimersRef.current.push(clearTimer);
      }, 260);

      transitionTimersRef.current.push(swapTimer);
    },
    [activeRoute]
  );

  const filteredHomeDishes = useMemo(() => {
    if (activeCategory === 'all') return DISHES;
    return DISHES.filter((dish) => dish.category === activeCategory);
  }, [activeCategory]);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const totalCartPrice = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.dish.price * entry.quantity, 0),
    [cart]
  );

  const handleToggleFavourite = useCallback((dishId: string) => {
    setFavourites((prev) =>
      prev.includes(dishId)
        ? prev.filter((id) => id !== dishId)
        : [...prev, dishId]
    );
  }, []);

  const handleAddToCart = useCallback(
    (dish: DishItem, quantity: number, spicePreference?: SpiceLevel) => {
      const chosenSpice = spicePreference ?? dish.spiceLevel;
      const key = `${dish.id}__${chosenSpice}`;
      setCart((prev) => {
        const existing = prev.find((e) => e.key === key);
        if (existing) {
          return prev.map((e) =>
            e.key === key ? { ...e, quantity: e.quantity + quantity } : e
          );
        }
        return [...prev, { key, dish, quantity, spicePreference: chosenSpice }];
      });
      setToastText(`Added ${quantity} × ${dish.prefix} ${dish.name} (${chosenSpice})`);
    },
    []
  );

  const handleAddThaliToCart = useCallback((dishes: DishItem[]) => {
    setCart((prev) => {
      let next = [...prev];
      for (const dish of dishes) {
        const key = `${dish.id}__${dish.spiceLevel}`;
        const existing = next.find((e) => e.key === key);
        if (existing) {
          next = next.map((e) =>
            e.key === key ? { ...e, quantity: e.quantity + 1 } : e
          );
        } else {
          next.push({
            key,
            dish,
            quantity: 1,
            spicePreference: dish.spiceLevel,
          });
        }
      }
      return next;
    });
    setToastText(`Added custom Shahi Thali (${dishes.length} courses)`);
  }, []);

  const handleUpdateCartQty = useCallback((entryKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) =>
          e.key === entryKey ? { ...e, quantity: e.quantity + delta } : e
        )
        .filter((e) => e.quantity > 0)
    );
  }, []);

  const handleRemoveCartItem = useCallback((entryKey: string) => {
    setCart((prev) => prev.filter((e) => e.key !== entryKey));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF5EC] text-[#21100D]">
      <ScrollProgressBar />

      {showPreloader && (
        <Preloader onComplete={() => setShowPreloader(false)} />
      )}

      <PageTransition targetRoute={pendingRoute} stage={transitionStage} />

      <Navbar
        activeRoute={activeRoute}
        onNavigate={navigateTo}
        onOpenReserve={() => setReserveOpen(true)}
        cartCount={totalCartItems}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>
        {activeRoute === 'home' && (
          <>
            <HeroSection
              onNavigate={navigateTo}
              onQuickView={setQuickViewDish}
            />

            <MarqueeBand onQuickView={setQuickViewDish} />

            <CategoryStrip
              activeCategory={activeCategory}
              onSelectCategory={(id) => {
                setActiveCategory(id);
                setShowAllMenu(false);
              }}
              showAllMenu={showAllMenu}
              onToggleViewAll={() => setShowAllMenu((prev) => !prev)}
            />

            <SignatureDishes
              dishes={filteredHomeDishes}
              activeCategory={activeCategory}
              showAllMenu={showAllMenu}
              favourites={favourites}
              onToggleFavourite={handleToggleFavourite}
              onQuickView={setQuickViewDish}
              onAddToCart={handleAddToCart}
              onResetCategory={() => {
                setActiveCategory('all');
                setShowAllMenu(false);
              }}
              onExploreFullMenu={() => navigateTo('menu')}
            />

            <Suspense
              fallback={
                <div
                  className="min-h-[60vh] flex items-center justify-center"
                  aria-hidden="true"
                />
              }
            >
              <DishOrbitCarousel
                dishes={ORBIT_DISHES}
                backdrop={IMAGES.diningHall}
                loop={false}
                height="100svh"
                onOrder={(orbitDish) => {
                  const match = findDish(orbitDish.id);
                  if (match) handleAddToCart(match, 1);
                }}
                onInspect={(orbitDish) => {
                  const match = findDish(orbitDish.id);
                  if (match) setQuickViewDish(match);
                }}
                onSearchClick={() => navigateTo('menu')}
                onMenuClick={() => navigateTo('menu')}
              />

              <HeritageStatsBand />

              <ThaliBuilderSection
                onAddThaliToCart={handleAddThaliToCart}
                onQuickView={setQuickViewDish}
              />

              <LegacySection onNavigate={navigateTo} />

              <TastingMenuSection
                onOpenReserve={() => setReserveOpen(true)}
                onNavigate={navigateTo}
                onQuickView={setQuickViewDish}
              />

              <PrivateDiningBanner
                onOpenReserve={() => setReserveOpen(true)}
                onNavigate={navigateTo}
              />

              <CustomerReviews />

              <RoyalClubStrip />
            </Suspense>
          </>
        )}

        {activeRoute === 'menu' && (
          <MenuPage
            favourites={favourites}
            onToggleFavourite={handleToggleFavourite}
            onQuickView={setQuickViewDish}
            onAddToCart={handleAddToCart}
          />
        )}

        {activeRoute === 'story' && (
          <StoryPage
            onNavigate={navigateTo}
            onOpenReserve={() => setReserveOpen(true)}
          />
        )}

        {activeRoute === 'gallery' && <GalleryPage />}

        {activeRoute === 'contact' && (
          <ContactPage onOpenReserve={() => setReserveOpen(true)} />
        )}

        {activeRoute === 'privacy' && <PrivacyPage />}

        {activeRoute === 'terms' && <TermsPage />}

        {activeRoute === 'qr' && <QrPage onNavigate={navigateTo} />}

        {activeRoute === 'not-found' && (
          <NotFoundPage onNavigate={navigateTo} />
        )}
        </Suspense>
      </main>

      <Footer
        onNavigate={navigateTo}
        onOpenReserve={() => setReserveOpen(true)}
      />

      {/* Floating Cart Button */}
      {totalCartItems > 0 && !cartOpen && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#6B0F1A] hover:bg-[#520A13] text-[#FCF4EA] px-5 py-3 shadow-[0_12px_28px_rgba(36,17,14,0.38)] ring-2 ring-[#F4B942]/85 transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
          aria-label={`Open cart with ${totalCartItems} items`}
        >
          <ShoppingBag className="w-4 h-4 text-[#F4B942]" />
          <span className="text-sm font-semibold tabular-nums">
            {totalCartItems} {totalCartItems === 1 ? 'item' : 'items'}
          </span>
          <span className="text-[#F4B942]/70" aria-hidden="true">
            ·
          </span>
          <span className="text-sm font-bold text-[#F4B942] tabular-nums">
            {formatINR(totalCartPrice)}
          </span>
        </button>
      )}

      {/* Brief Add-to-Cart Toast (elevated on mobile when floating cart button is visible) */}
      {toastText && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-full bg-[#24110E] text-[#FCF4EA] px-5 py-2.5 text-xs sm:text-sm shadow-xl border border-[#F4B942]/45 max-w-[92vw] transition-all ${
            totalCartItems > 0 && !cartOpen ? 'bottom-20 sm:bottom-5' : 'bottom-5'
          }`}
        >
          <span className="truncate">{toastText}</span>
          <button
            type="button"
            onClick={() => {
              setToastText(null);
              setCartOpen(true);
            }}
            className="text-[#F4B942] font-bold hover:underline whitespace-nowrap shrink-0"
          >
            View Cart
          </button>
        </div>
      )}

      <DishQuickViewModal
        dish={quickViewDish}
        isFavourite={quickViewDish ? favourites.includes(quickViewDish.id) : false}
        onToggleFavourite={handleToggleFavourite}
        onClose={() => setQuickViewDish(null)}
        onAddToCart={handleAddToCart}
      />

      <ErrorBoundary>
        <ReservationModal
          open={reserveOpen}
          onClose={() => setReserveOpen(false)}
        />
      </ErrorBoundary>

      <ErrorBoundary>
        <CartDrawer
          open={cartOpen}
          items={cart}
          table={activeTable}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateCartQty}
          onRemove={handleRemoveCartItem}
          onClear={() => setCart([])}
          onQuickAdd={(dish) => handleAddToCart(dish, 1)}
        />
      </ErrorBoundary>
    </div>
  );
}
