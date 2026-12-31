import { Printer, QrCode } from 'lucide-react';
import { useMemo } from 'react';
import {
  GENERAL_QR_URL,
  QR_TABLES,
  SITE_URL,
  generalQrImagePath,
  tableQrImagePath,
  tableQrUrl,
  type QrTable,
} from '../lib/tables';
import type { PageRoute } from '../data/menuData';

interface QrPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface QrCard {
  key: string;
  title: string;
  subtitle: string;
  image: string;
  url: string;
}

function QrCardView({ card }: { card: QrCard }) {
  return (
    <article className="break-inside-avoid rounded-2xl border border-[#D9C3A6] bg-white p-5 text-center shadow-sm">
      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#6B0F1A]">
        Cravewick
      </p>
      <div className="mx-auto mt-3 w-[180px] max-w-full rounded-xl border border-[#E7D5C1] bg-white p-2">
        <img
          src={card.image}
          alt={`QR code for ${card.title}`}
          width={720}
          height={720}
          className="block h-auto w-full"
        />
      </div>
      <h2 className="mt-3 font-serif text-xl font-bold text-[#1D0C0A]">
        {card.title}
      </h2>
      <p className="mt-0.5 text-xs font-semibold text-[#DF7B1D]">{card.subtitle}</p>
      <p className="mt-2 text-xs text-[#4C352F]">Scan to see the menu and order</p>
      <p className="mt-1 break-all text-[10px] text-[#7B5A4D]">{card.url}</p>
    </article>
  );
}

export function QrPage({ onNavigate }: QrPageProps) {
  const wingOrder = useMemo(() => {
    const seen: string[] = [];
    for (const t of QR_TABLES) {
      if (!seen.includes(t.wingLabel)) seen.push(t.wingLabel);
    }
    return seen;
  }, []);

  const byWing = useMemo(() => {
    const map: Record<string, QrTable[]> = {};
    for (const t of QR_TABLES) {
      (map[t.wingLabel] ??= []).push(t);
    }
    return map;
  }, []);

  const cardsByWing = useMemo(() => {
    const out: { wing: string; cards: QrCard[] }[] = wingOrder.map((wing) => ({
      wing,
      cards: (byWing[wing] ?? []).map((t) => ({
        key: t.id,
        title: t.label,
        subtitle: `${t.wingLabel} · ${t.feature}`,
        image: tableQrImagePath(t.id),
        url: tableQrUrl(t.id),
      })),
    }));
    return out;
  }, [byWing, wingOrder]);

  const generalCard: QrCard = {
    key: 'general',
    title: 'Cravewick Menu',
    subtitle: 'Entrance · Counter · Takeaway',
    image: generalQrImagePath(),
    url: GENERAL_QR_URL,
  };

  return (
    <div className="bg-[#FDF5EC] text-[#21100D]">
      <section className="no-print relative pt-28 sm:pt-32 bg-[#1B0C0A] text-[#FCF4EA] overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#160806]/95 via-[#24110E]/85 to-[#1B0C0A]/96"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[960px] mx-auto px-5 sm:px-8 pb-10 text-center">
          <p className="inline-flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#EBB956]">
            <QrCode className="w-4 h-4" /> Table QR Codes
          </p>
          <h1 className="mt-2 font-serif text-[36px] sm:text-[48px] font-bold leading-tight">
            Scan. <span className="text-[#F4B942]">Order.</span> Enjoy.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#EFE2D4]/85 max-w-2xl mx-auto">
            Print these cards and place one on each table or room. A guest scans
            the code, the menu opens, and the order goes to the kitchen on
            WhatsApp with the table number already filled in.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-md bg-[#F4B942] hover:bg-[#E5A72B] text-[#21100D] font-bold text-sm px-6 py-3 transition-colors"
            >
              <Printer className="w-4 h-4" /> Print All Cards
            </button>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="rounded-md border border-[#F4B942]/50 text-[#FCF4EA] hover:border-[#F4B942] font-semibold text-sm px-6 py-3 transition-colors"
            >
              View Digital Menu
            </button>
          </div>
          <p className="mt-3 text-[11px] text-[#EFE2D4]/65">
            QR codes point to {SITE_URL}. If the site address changes, run{' '}
            <code className="text-[#F4B942]">npm run generate:qr</code> again.
          </p>
        </div>
      </section>

      <div className="max-w-[1100px] mx-auto px-5 sm:px-8 py-10 pb-20 space-y-10">
        <section>
          <h2 className="no-print font-serif text-2xl font-bold text-[#1D0C0A]">
            General QR
          </h2>
          <p className="no-print mt-1 text-sm text-[#5B4036]">
            For the entrance, the counter, or takeaway bags. The guest picks a
            table or delivery at checkout.
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <QrCardView card={generalCard} />
          </div>
        </section>

        {cardsByWing.map(({ wing, cards }) => (
          <section key={wing}>
            <h2 className="no-print font-serif text-2xl font-bold text-[#1D0C0A]">
              {wing}
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3 gap-5">
              {cards.map((card) => (
                <QrCardView key={card.key} card={card} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
