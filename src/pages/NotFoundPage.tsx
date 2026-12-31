import { ArrowUpRight } from 'lucide-react';
import { OgeeBottomCurve } from '../components/BrandMark';
import type { PageRoute } from '../data/menuData';

interface NotFoundPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <div className="overflow-x-clip">
      <section className="relative pt-28 sm:pt-32 bg-[#1B0C0A] text-[#FCF4EA] overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#160806]/95 via-[#24110E]/85 to-[#1B0C0A]/96"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[960px] mx-auto px-5 sm:px-8 pb-12 text-center">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#EBB956]">
            Error 404
          </p>
          <h1 className="mt-2 font-serif text-[38px] sm:text-[52px] font-bold leading-tight">
            Page Not <span className="text-[#F4B942]">Found</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#EFE2D4]/85 max-w-xl mx-auto">
            This page does not exist. The menu, our story, the gallery and table
            requests are all one click away.
          </p>
        </div>
        <OgeeBottomCurve fill="#FDF5EC" />
      </section>

      <div className="max-w-[820px] mx-auto px-5 sm:px-8 py-12 pb-20 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="group inline-flex items-center gap-2 rounded-md bg-[#6B0F1A] hover:bg-[#520A13] text-[#FCF4EA] font-semibold text-sm px-6 py-3 transition-colors"
          >
            <span>Back to Home</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="rounded-md border border-[#6B0F1A]/30 text-[#4D0E12] hover:border-[#6B0F1A] font-semibold text-sm px-6 py-3 transition-colors"
          >
            View Full Menu
          </button>
          <a
            href="tel:+911148201947"
            className="rounded-md border border-[#6B0F1A]/30 text-[#4D0E12] hover:border-[#6B0F1A] font-semibold text-sm px-6 py-3 transition-colors tabular-nums"
          >
            Call +91 11 4820 1947
          </a>
        </div>
      </div>
    </div>
  );
}
