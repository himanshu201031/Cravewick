import { ArrowUpRight, Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PageRoute } from '../data/menuData';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  activeRoute: PageRoute | 'not-found';
  onNavigate: (route: PageRoute) => void;
  onOpenReserve: () => void;
  cartCount?: number;
  onOpenCart?: () => void;
}

const NAV_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Menu', route: 'menu' },
  { label: 'Our Story', route: 'story' },
  { label: 'Gallery', route: 'gallery' },
  { label: 'Contact', route: 'contact' },
];

export function Navbar({
  activeRoute,
  onNavigate,
  onOpenReserve,
  cartCount = 0,
  onOpenCart,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 44);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [activeRoute]);

  const handleLinkClick = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  // On the light studio hero at top of Home, render airy dark-ink editorial header
  const useLightHeroTone = activeRoute === 'home' && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#190B09]/92 backdrop-blur-md border-b border-[#D7A65B]/20 shadow-[0_12px_32px_rgba(18,7,5,0.32)] py-2.5'
          : useLightHeroTone
            ? 'bg-gradient-to-b from-[#FAF2E6]/45 via-[#FAF2E6]/18 to-transparent border-b border-[#24110E]/10 py-3.5'
            : 'bg-gradient-to-b from-[#160806]/88 via-[#160806]/42 to-transparent py-4'
      }`}
    >
      <div className="max-w-[1220px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-6">
        {/* Zone 1: Editorial Wordmark */}
        <BrandMark
          compact={scrolled}
          tone={useLightHeroTone ? 'dark' : 'light'}
          onClick={() => handleLinkClick('home')}
        />

        {/* Zone 2: Clean Typographic Navigation */}
        <nav
          className="hidden md:flex items-center gap-8 lg:gap-10 text-[13.5px] font-medium tracking-[0.02em]"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`group/nav relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  useLightHeroTone
                    ? isActive
                      ? 'text-[#21100D] font-semibold'
                      : 'text-[#2E1611]/78 hover:text-[#21100D]'
                    : isActive
                      ? 'text-[#F0BC56] font-semibold'
                      : 'text-[#F5EBE0]/85 hover:text-[#FCF4EA]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 bottom-0 h-[1.5px] transition-transform duration-250 origin-left ${
                    useLightHeroTone ? 'bg-[#7A1B16]' : 'bg-[#F0BC56]'
                  } ${
                    isActive
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover/nav:scale-x-100'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Cart Access & Tailored Reservation CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {cartCount > 0 && onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open order bag (${cartCount} items)`}
              className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-2 rounded-md text-[13px] font-semibold tabular-nums transition-colors ${
                useLightHeroTone
                  ? 'text-[#21100D] hover:bg-[#21100D]/8'
                  : 'text-[#FCF4EA] hover:bg-white/10'
              }`}
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
              <span>{cartCount}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenReserve}
            className={`group/cta inline-flex items-center gap-1 sm:gap-1.5 rounded-md font-semibold text-[12px] sm:text-[13px] tracking-[0.03em] px-3 sm:px-5 py-2.5 transition-all duration-200 whitespace-nowrap shrink-0 active:scale-[0.98] ${
              useLightHeroTone
                ? 'bg-[#24110E] text-[#FCF4EA] hover:bg-[#5E1216] border border-[#24110E]'
                : 'bg-[#EBB956] text-[#1D0C0A] hover:bg-[#F5C96E] border border-[#F6D386]/40'
            }`}
          >
            <span className="sm:hidden">Reserve</span>
            <span className="hidden sm:inline">Reserve Table</span>
            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2] transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border transition-colors ${
              useLightHeroTone
                ? 'border-[#24110E]/25 text-[#24110E] hover:border-[#24110E]'
                : 'border-[#FCF4EA]/25 text-[#FCF4EA] hover:border-[#F0BC56]'
            }`}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          className="md:hidden mt-2.5 bg-[#190B09]/98 border-y border-[#D7A65B]/20 px-6 py-5 flex flex-col gap-1 text-[15px] font-medium"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`flex items-center justify-between text-left py-2.5 border-b border-[#FCF4EA]/8 last:border-b-0 transition-colors ${
                  isActive
                    ? 'text-[#F0BC56] font-semibold'
                    : 'text-[#F5EBE0] hover:text-[#F0BC56]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="text-[11px] tracking-[0.14em] uppercase text-[#F0BC56]/80">
                    Current
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
