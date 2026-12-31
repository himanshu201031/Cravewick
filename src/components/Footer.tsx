import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { IMAGES, type PageRoute } from '../data/menuData';
import { BrandMark } from './BrandMark';
import { FloatingCutout } from './FloatingCutout';

gsap.registerPlugin(ScrollTrigger);

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onOpenReserve: () => void;
}

const FOOTER_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Full Menu', route: 'menu' },
  { label: 'Our Story', route: 'story' },
  { label: 'Gallery', route: 'gallery' },
  { label: 'Contact', route: 'contact' },
];

const SIGNATURE_HIGHLIGHTS = [
  'Awadhi Dum Biryani',
  'Murgh Makhani',
  'Lucknowi Seekh Kebab',
  '24-Hr Dal Cravewick',
  'Shahi Mithai Duo',
] as const;

const FLAGSHIP_ADDRESS = '14 Mehrauli Heritage Lane, Hauz Khas, New Delhi 110016';

export function Footer({ onNavigate, onOpenReserve }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || !footerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.footer-cta-el',
        { x: -32, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.footer-masthead',
            start: 'top 88%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );

      gsap.fromTo(
        '.footer-col',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: { each: 0.09, from: 'start' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.footer-dir-grid',
            start: 'top 88%',
            end: 'bottom 8%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(FLAGSHIP_ADDRESS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  return (
    <footer
      ref={footerRef}
      id="contact"
      className="relative bg-[#140705] text-[#FCF4EA] mt-4 overflow-hidden"
    >
      {/* Graceful Mughal ogee arch shoulder transition from warm cream canvas */}
      <div className="relative w-full overflow-hidden leading-none bg-[#FDF5EC]">
        <svg
          viewBox="0 0 1440 62"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="block w-full h-[38px] sm:h-[50px] md:h-[58px]"
          aria-hidden="true"
        >
          <path
            d="M0 62V42C0 22 36 16 110 16H628C676 16 702 11 720 1C738 11 764 16 812 16H1330C1404 16 1440 22 1440 42V62H0Z"
            fill="#140705"
          />
          <path
            d="M628 19C676 19 702 14 720 4C738 14 764 19 812 19"
            stroke="#EBB956"
            strokeWidth="1.25"
            strokeOpacity="0.7"
            strokeLinecap="round"
          />
        </svg>
        <span
          className="absolute left-1/2 -translate-x-1/2 bottom-[14px] sm:bottom-[19px] w-2 h-2 rotate-45 bg-[#EBB956]"
          aria-hidden="true"
        />
      </div>

      {/* Subtle architectural jali texture & warm hearth ambient glow */}
      <div
        className="lazy-jali pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{ filter: 'invert(1) sepia(0.4)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 50% at 50% 108%, rgba(212, 114, 30, 0.16) 0%, rgba(107, 15, 26, 0.16) 46%, transparent 78%)',
        }}
        aria-hidden="true"
      />

      {/* Quiet floating transparent spice accents reacting to scroll + cursor */}
      <FloatingCutout
        src={IMAGES.cutoutStarAnise}
        tone="dark"
        scrollY={-42}
        scrollRotate={16}
        cursorDepth={-18}
        baseRotate={-14}
        className="hidden lg:block absolute top-28 -left-6 w-28 opacity-45 z-0"
      />
      <FloatingCutout
        src={IMAGES.cutoutCardamom}
        tone="dark"
        scrollY={36}
        scrollRotate={-18}
        cursorDepth={20}
        baseRotate={14}
        className="hidden lg:block absolute bottom-24 -right-5 w-28 opacity-45 z-0"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-10">
        {/* Flagship Evening Invitation Masthead */}
        <div className="footer-masthead pb-12 sm:pb-14 border-b border-[#D7A65B]/20 flex flex-col lg:flex-row lg:items-end justify-between gap-7">
          <div className="max-w-2xl">
            <p className="footer-cta-el text-[11px] font-semibold uppercase tracking-[0.28em] text-[#EBB956]">
              Hauz Khas Flagship · Candlelit Service Daily
            </p>
            <h2 className="footer-cta-el mt-2.5 font-serif font-bold text-[34px] sm:text-[46px] leading-[1.08] tracking-[-0.015em] text-[#FCF4EA] text-balance">
              Reserve an Unforgettable{' '}
              <span className="italic text-[#F4B942]">Evening</span>
            </h2>
            <p className="footer-cta-el mt-3 text-[14.5px] leading-[1.62] text-[#E6D6C7]/78 max-w-lg">
              Intimate carved teak booths, live acoustic sitar on weekends, and
              atta-sealed brass handis opened warm at your table.
            </p>
          </div>

          <div className="footer-cta-el flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenReserve}
              className="group btn-shimmer relative overflow-hidden inline-flex items-center gap-2 rounded-md bg-[#EBB956] hover:bg-[#F5C96E] active:scale-[0.98] text-[#170A08] font-semibold text-[13.5px] tracking-[0.02em] px-6 py-3.5 transition-all shadow-[0_12px_28px_rgba(235,185,86,0.2)]"
            >
              <span>Reserve a Table</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <a
              href="tel:+911148201947"
              className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#FCF4EA]/90 hover:text-[#F4B942] border-b border-[#D7A65B]/40 hover:border-[#F4B942] pb-1 transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#EBB956]" />
              <span>+91 11 4820 1947</span>
            </a>
          </div>
        </div>

        {/* Balanced 4-Column Flagship Directory */}
        <div className="footer-dir-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 py-12 border-b border-[#D7A65B]/18">
          {/* Column 1: Brand Identity & Socials */}
          <div className="footer-col lg:col-span-4 flex flex-col items-start">
            <BrandMark onClick={() => onNavigate('home')} />
            <p className="mt-4 text-[13.5px] leading-[1.68] text-[#E6D6C7]/76 max-w-xs">
              Royal Mughlai fine dining rooted in Purani Dilli spice ledgers,
              slow wood-ember cooking, and unhurried Indian hospitality since
              1998.
            </p>

            {/* Refined hairline social icons */}
            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                aria-label="Cravewick on Instagram"
                className="w-9 h-9 rounded-full border border-[#D7A65B]/35 hover:border-[#F0BC56] hover:bg-[#F0BC56] text-[#FCF4EA] hover:text-[#140705] flex items-center justify-center transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                aria-label="Cravewick on Facebook"
                className="w-9 h-9 rounded-full border border-[#D7A65B]/35 hover:border-[#F0BC56] hover:bg-[#F0BC56] text-[#FCF4EA] hover:text-[#140705] flex items-center justify-center transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('story')}
                aria-label="Cravewick on YouTube"
                className="w-9 h-9 rounded-full border border-[#D7A65B]/35 hover:border-[#F0BC56] hover:bg-[#F0BC56] text-[#FCF4EA] hover:text-[#140705] flex items-center justify-center transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M10 8.5v7l6-3.5-6-3.5z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Column 2: Explore */}
          <nav className="footer-col lg:col-span-2" aria-label="Footer navigation">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EBB956] mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#EFE3D7]/86">
              {FOOTER_LINKS.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="group/f inline-flex items-center gap-1.5 hover:text-[#F4B942] transition-colors"
                  >
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: House Classics & Hours */}
          <div className="footer-col lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EBB956] mb-4">
              House Classics
            </h3>
            <ul className="space-y-2 text-[13.5px] text-[#E6D6C7]/82 mb-5">
              {SIGNATURE_HIGHLIGHTS.map((dishName) => (
                <li key={dishName}>
                  <button
                    type="button"
                    onClick={() => onNavigate('menu')}
                    className="hover:text-[#F4B942] transition-colors text-left"
                  >
                    {dishName}
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-[12px] text-[#E6C78E]/75 pt-3 border-t border-[#FCF4EA]/10">
              Live acoustic sitar · Fri – Sun, 8:00 PM
            </p>
          </div>

          {/* Column 4: Hours & Flagship Address */}
          <div className="footer-col lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EBB956] mb-4">
              Hours &amp; Visit
            </h3>
            <ul className="space-y-3 text-[13.5px] text-[#E6D6C7]/84">
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#D7A65B] mt-0.5 shrink-0 stroke-[1.6]" />
                <div className="text-[12.5px] leading-relaxed">
                  <p className="text-[#FCF4EA] font-medium">
                    Lunch · <span className="tabular-nums text-[#D8C7B8]/80 font-normal">12:30 PM – 3:30 PM</span>
                  </p>
                  <p className="text-[#FCF4EA] font-medium">
                    Dinner · <span className="tabular-nums text-[#D8C7B8]/80 font-normal">6:30 PM – 11:30 PM</span>
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D7A65B] mt-0.5 shrink-0 stroke-[1.6]" />
                <div>
                  <p>{FLAGSHIP_ADDRESS}</p>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#F0BC56] hover:text-[#FFE094] transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Address copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy address</span>
                      </>
                    )}
                  </button>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D7A65B] shrink-0 stroke-[1.6]" />
                <a
                  href="mailto:reservations@cravewick.in"
                  className="hover:text-[#F4B942] transition-colors"
                >
                  reservations@cravewick.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Quiet Legal & Back-to-Top Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#D8C7B8]/70">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-center sm:text-left">
            <p>&copy; 2026 Cravewick Hospitality Pvt. Ltd. All rights reserved.</p>
            <nav className="flex items-center justify-center gap-4" aria-label="Legal">
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="text-[#E6C78E] hover:text-[#F4B942] font-semibold transition-colors"
              >
                Privacy Policy
              </button>
              <span className="text-[#D8C7B8]/40" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="text-[#E6C78E] hover:text-[#F4B942] font-semibold transition-colors"
              >
                Terms of Service
              </button>
            </nav>
          </div>
          <div className="flex items-center gap-5">
            <span className="hidden md:inline text-[#D8C7B8]/58">
              Pure A2 Desi Ghee · Single-Origin Spices · Valet Parking
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="group/top inline-flex items-center gap-1.5 text-[#E6C78E] hover:text-[#F4B942] font-semibold transition-colors"
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover/top:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
