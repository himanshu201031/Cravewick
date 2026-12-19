/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ShoppingBag } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CategoryStrip } from './components/CategoryStrip';
import { CustomerReviews } from './components/CustomerReviews';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import {
  HeritageStatsBand,
  PrivateDiningBanner,
  RoyalClubStrip,
  TastingMenuSection,
} from './components/HomeExtras';
import { ThaliBuilderSection } from './components/InteractiveShowcase';
import { LegacySection } from './components/LegacySection';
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
import {
  DishOrbitCarousel,
  type OrbitDish,
} from './components/ui/dish-orbit-carousel';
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
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { MenuPage } from './pages/MenuPage';
import { StoryPage } from './pages/StoryPage';

const VALID_ROUTES: PageRoute[] = ['home', 'menu', 'story', 'gallery', 'contact'];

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

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace('#', '') as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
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
  const [activeRoute, setActiveRoute] = useState<PageRoute>(getInitialRoute);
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

  // Sync browser back/forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash.replace('#', '') as PageRoute;
      if (VALID_ROUTES.includes(next)) {
        setActiveRoute(next);
      }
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

      <ReservationModal
        open={reserveOpen}
        onClose={() => setReserveOpen(false)}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemove={handleRemoveCartItem}
        onClear={() => setCart([])}
        onQuickAdd={(dish) => handleAddToCart(dish, 1)}
      />
    </div>
  );
}
