import {
  Calendar,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Snowflake,
  Star,
  Tag,
  Trash2,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import {
  DISHES,
  formatINR,
  type CartEntry,
  type DishItem,
  type SpiceLevel,
} from '../data/menuData';
import { useModalBehavior } from '../hooks/useModalBehavior';
import {
  buildOrderMessage,
  buildReservationMessage,
  buildWhatsAppUrl,
  isValidPhone,
  RESTAURANT_PHONE_DISPLAY,
  sendEmailCopy,
} from '../lib/channel';
import type { QrTable } from '../lib/tables';

type SeatingWing = 'main' | 'ac' | 'courtyard';

interface DiningUnit {
  id: string;
  label: string;
  shortCode: string;
  wing: SeatingWing;
  capacity: number;
  minGuests: number;
  feature: string;
  isAC?: boolean;
  /** Time slots where this unit is already held */
  busySlots: string[];
  /** Floor plan coordinates inside 420×176 SVG */
  x: number;
  y: number;
  w: number;
  h: number;
  shape?: 'rect' | 'round';
}

const WING_META: {
  id: SeatingWing;
  label: string;
  subtitle: string;
  badge?: string;
}[] = [
  {
    id: 'main',
    label: 'Main Hall',
    subtitle: 'Tables 1–8 · Chandeliers & sitar view',
  },
  {
    id: 'ac',
    label: 'AC Rooms',
    subtitle: 'AC Suites 1–4 · Climate-controlled private rooms',
    badge: 'AC',
  },
  {
    id: 'courtyard',
    label: 'Courtyard',
    subtitle: 'Tables C1–C4 · Candlelit jasmine terrace',
  },
];

const DINING_TABLES: DiningUnit[] = [
  // Main Hall — Tables 1 to 8
  { id: 'T1', label: 'Table 1', shortCode: 'T1', wing: 'main', capacity: 2, minGuests: 1, feature: 'Window Seat', busySlots: ['20:30'], x: 24, y: 30, w: 40, h: 32, shape: 'rect' },
  { id: 'T2', label: 'Table 2', shortCode: 'T2', wing: 'main', capacity: 2, minGuests: 1, feature: 'Teak Booth', busySlots: [], x: 74, y: 30, w: 40, h: 32, shape: 'rect' },
  { id: 'T3', label: 'Table 3', shortCode: 'T3', wing: 'main', capacity: 4, minGuests: 2, feature: 'Near Sitar Stage', busySlots: ['19:30'], x: 132, y: 30, w: 48, h: 32, shape: 'round' },
  { id: 'T4', label: 'Table 4', shortCode: 'T4', wing: 'main', capacity: 4, minGuests: 2, feature: 'Center Hall', busySlots: [], x: 192, y: 30, w: 48, h: 32, shape: 'round' },
  { id: 'T5', label: 'Table 5', shortCode: 'T5', wing: 'main', capacity: 6, minGuests: 3, feature: 'Family Booth', busySlots: [], x: 24, y: 80, w: 56, h: 36, shape: 'rect' },
  { id: 'T6', label: 'Table 6', shortCode: 'T6', wing: 'main', capacity: 4, minGuests: 2, feature: 'Archway Corner', busySlots: ['13:30'], x: 92, y: 80, w: 46, h: 36, shape: 'round' },
  { id: 'T7', label: 'Table 7', shortCode: 'T7', wing: 'main', capacity: 6, minGuests: 3, feature: 'Brass Lanterns', busySlots: [], x: 150, y: 80, w: 52, h: 36, shape: 'rect' },
  { id: 'T8', label: 'Table 8', shortCode: 'T8', wing: 'main', capacity: 8, minGuests: 4, feature: 'Grand Round Table', busySlots: ['21:30'], x: 212, y: 80, w: 38, h: 36, shape: 'round' },

  // AC Private Rooms — AC-1 to AC-4
  { id: 'AC1', label: 'AC Room 1', shortCode: 'AC-1', wing: 'ac', capacity: 4, minGuests: 2, feature: 'Jharokha AC Suite', isAC: true, busySlots: [], x: 268, y: 26, w: 64, h: 42, shape: 'rect' },
  { id: 'AC2', label: 'AC Room 2', shortCode: 'AC-2', wing: 'ac', capacity: 6, minGuests: 3, feature: 'Nizam AC Chamber', isAC: true, busySlots: ['20:30'], x: 340, y: 26, w: 64, h: 42, shape: 'rect' },
  { id: 'AC3', label: 'AC Room 3', shortCode: 'AC-3', wing: 'ac', capacity: 10, minGuests: 4, feature: 'Diwan-e-Khas AC', isAC: true, busySlots: [], x: 268, y: 78, w: 64, h: 42, shape: 'rect' },
  { id: 'AC4', label: 'AC Room 4', shortCode: 'AC-4', wing: 'ac', capacity: 28, minGuests: 8, feature: 'Royal Mehfil AC Hall', isAC: true, busySlots: [], x: 340, y: 78, w: 64, h: 42, shape: 'rect' },

  // Courtyard Terrace — C1 to C4
  { id: 'C1', label: 'Table C1', shortCode: 'C1', wing: 'courtyard', capacity: 2, minGuests: 1, feature: 'Jasmine Trellis', busySlots: [], x: 28, y: 132, w: 54, h: 30, shape: 'rect' },
  { id: 'C2', label: 'Table C2', shortCode: 'C2', wing: 'courtyard', capacity: 4, minGuests: 2, feature: 'Lantern Pergola', busySlots: [], x: 96, y: 132, w: 54, h: 30, shape: 'rect' },
  { id: 'C3', label: 'Table C3', shortCode: 'C3', wing: 'courtyard', capacity: 4, minGuests: 2, feature: 'Fountain Side', busySlots: ['19:30'], x: 164, y: 132, w: 54, h: 30, shape: 'rect' },
  { id: 'C4', label: 'Table C4', shortCode: 'C4', wing: 'courtyard', capacity: 6, minGuests: 3, feature: 'Terrace Corner', busySlots: [], x: 232, y: 132, w: 54, h: 30, shape: 'rect' },
];

const PAIRING_PRIORITY = [
  'garlic-butter-naan',
  'kesar-badam-lassi',
  'shahi-gulab-jamun',
  'jeera-chawal',
  'shahi-kheer',
];

const SPICE_OPTIONS: SpiceLevel[] = ['Mild', 'Medium', 'Royal Hot'];

interface DishQuickViewModalProps {
  dish: DishItem | null;
  isFavourite: boolean;
  onToggleFavourite: (dishId: string) => void;
  onClose: () => void;
  onAddToCart: (dish: DishItem, quantity: number, spicePreference: SpiceLevel) => void;
}

export function DishQuickViewModal({
  dish,
  isFavourite,
  onToggleFavourite,
  onClose,
  onAddToCart,
}: DishQuickViewModalProps) {
  const [qty, setQty] = useState(1);
  const [spice, setSpice] = useState<SpiceLevel>('Medium');

  useEffect(() => {
    if (!dish) return;
    setQty(1);
    setSpice(dish.spiceLevel);
  }, [dish]);

  const dialogRef = useModalBehavior<HTMLDivElement>(Boolean(dish), onClose);

  if (!dish) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="document"
        className="w-full max-w-2xl rounded-[28px] bg-[#FDF5EC] text-[#21100D] shadow-2xl border border-[#E7D5C1] overflow-hidden grid grid-cols-1 md:grid-cols-12 outline-none"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        {/* Left Image */}
        <div className="md:col-span-5 relative min-h-[220px] md:min-h-full bg-[#24110E] overflow-hidden">
          <img
            src={dish.image}
            alt={`${dish.prefix} ${dish.name}`}
            referrerPolicy="no-referrer"
            decoding="async"
            className={`w-full h-full object-cover ${dish.imageClassName ?? 'object-center scale-110'}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#180A08]/75 via-transparent to-transparent" />
          <button
            type="button"
            onClick={() => onToggleFavourite(dish.id)}
            aria-label={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
            className="absolute top-4 left-4 w-9 h-9 rounded-full bg-[#180A08]/70 backdrop-blur-sm text-[#F4B942] flex items-center justify-center hover:bg-[#180A08]"
          >
            <Heart className={`w-4 h-4 ${isFavourite ? 'fill-[#F4B942]' : ''}`} />
          </button>
          <div className="absolute bottom-4 left-4 right-4 text-[#FCF4EA] text-xs flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#F4B942]" />
            <span className="tabular-nums">Ready in ~{dish.prepMinutes} mins</span>
          </div>
        </div>

        {/* Right Details */}
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between max-h-[82vh] overflow-y-auto">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DF7B1D]">
                  {dish.dietary === 'veg' ? 'Vegetarian' : 'Non-Veg'} · {dish.servingNote}
                </p>
                <h2
                  id="quick-view-title"
                  className="mt-1 font-serif text-[26px] sm:text-[30px] font-bold leading-tight text-[#1D0C0A]"
                >
                  <span className="italic text-[#6B0F1A]">{dish.prefix}</span>{' '}
                  {dish.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dish preview"
                className="w-8 h-8 rounded-full bg-[#EFE2D2] hover:bg-[#E5D2BE] text-[#21100D] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-2.5 flex items-center gap-3">
              <span className="text-xl font-extrabold text-[#1D0C0A] tabular-nums">
                {formatINR(dish.price)}
              </span>
              <span className="text-sm text-[#7B5A4D] line-through tabular-nums">
                {formatINR(dish.originalPrice)}
              </span>
              <span className="text-[#CBB59F]" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F2822] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#F4B942] text-[#F4B942]" />
                {dish.rating.toFixed(1)} ({dish.reviewCount})
              </span>
            </div>

            <p className="mt-4 text-sm leading-[1.6] text-[#3F2822]">
              {dish.longDescription}
            </p>

            {/* Key Ingredients (clean inline text) */}
            <div className="mt-4 pt-3.5 border-t border-[#E7D5C1]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E4F43]">
                Key Ingredients
              </p>
              <p className="mt-1 text-xs text-[#3F2822] leading-relaxed">
                {dish.ingredients.join(' · ')}
              </p>
            </div>

            {/* Suggested Pairing */}
            <div className="mt-3 flex items-center gap-2 text-xs text-[#4C352F]">
              <Utensils className="w-3.5 h-3.5 text-[#DF7B1D] shrink-0" />
              <span>
                <strong>Best paired with:</strong> {dish.pairing}
              </span>
            </div>

            {/* Spice Customizer */}
            <div className="mt-5">
              <p className="text-xs font-semibold text-[#3F2822] mb-2 inline-flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#DF7B1D]" />
                Spice Preference
              </p>
              <div className="grid grid-cols-3 gap-2">
                {SPICE_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSpice(option)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors ${
                      spice === option
                        ? 'bg-[#6B0F1A] border-[#6B0F1A] text-white'
                        : 'bg-white border-[#DFCBB5] text-[#3F2822] hover:border-[#DF7B1D]'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Add to Cart Bar */}
          <div className="mt-6 pt-4 border-t border-[#E7D5C1] flex items-center gap-3">
            <div className="inline-flex items-center justify-between rounded-full bg-[#FAF0E2] border border-[#E2CEB9] p-1 gap-3 min-w-[104px]">
              <button
                type="button"
                onClick={() => setQty((p) => Math.max(1, p - 1))}
                aria-label="Decrease quantity"
                className="w-7 h-7 rounded-full bg-[#F4B942] hover:bg-[#E5A72B] text-[#21100D] flex items-center justify-center"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
              <span className="text-sm font-bold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((p) => Math.min(12, p + 1))}
                aria-label="Increase quantity"
                className="w-7 h-7 rounded-full bg-[#F4B942] hover:bg-[#E5A72B] text-[#21100D] flex items-center justify-center"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(dish, qty, spice);
                onClose();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#F4B942] hover:bg-[#E5A72B] active:scale-[0.98] text-[#21100D] font-bold text-sm py-3 px-5 shadow-md transition-all"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="tabular-nums">
                Add · {formatINR(dish.price * qty)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SavedReservation {
  code: string;
  tableId: string;
  date: string;
  time: string;
  guests: number;
  tableCount: number;
  name: string;
}

const RESERVATIONS_STORAGE_KEY = 'cravewick_reservations';

function loadSavedReservations(): SavedReservation[] {
  try {
    const raw = window.localStorage.getItem(RESERVATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedReservation[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface ReservationModalProps {
  open: boolean;
  onClose: () => void;
}

function getTodayISO(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

export function ReservationModal({ open, onClose }: ReservationModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(getTodayISO);
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState('4');
  const [activeWing, setActiveWing] = useState<SeatingWing>('main');
  const [selectedTableId, setSelectedTableId] = useState<string>('T4');
  const [customTableCount, setCustomTableCount] = useState<number>(1);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [confCode, setConfCode] = useState<string | null>(null);
  const [confWaUrl, setConfWaUrl] = useState('');
  const [savedBookings, setSavedBookings] = useState<SavedReservation[]>(
    loadSavedReservations
  );

  const dialogRef = useModalBehavior<HTMLDivElement>(open, () => {
    setConfCode(null);
    setConfWaUrl('');
    setFormError('');
    onClose();
  });

  if (!open) return null;

  const isUnitBusy = (unit: DiningUnit, targetDate: string, targetTime: string) =>
    unit.busySlots.includes(targetTime) ||
    savedBookings.some(
      (b) => b.tableId === unit.id && b.date === targetDate && b.time === targetTime
    );

  const guestCount = Number(guests) || 2;
  const wingTables = DINING_TABLES.filter((t) => t.wing === activeWing);
  const selectedUnit =
    DINING_TABLES.find((t) => t.id === selectedTableId) ?? DINING_TABLES[0];
  const isSelectedBusy = isUnitBusy(selectedUnit, date, time);

  const handleSelectTable = (unit: DiningUnit) => {
    if (isUnitBusy(unit, date, time)) return;
    setActiveWing(unit.wing);
    setSelectedTableId(unit.id);
    if (guestCount > unit.capacity) {
      setCustomTableCount(Math.ceil(guestCount / unit.capacity));
    } else {
      setCustomTableCount(1);
    }
  };

  const handleTimeChange = (nextTime: string) => {
    setTime(nextTime);
    if (isUnitBusy(selectedUnit, date, nextTime)) {
      const nextFree = DINING_TABLES.find(
        (t) => t.wing === activeWing && !isUnitBusy(t, date, nextTime)
      );
      if (nextFree) setSelectedTableId(nextFree.id);
    }
  };

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    if (isUnitBusy(selectedUnit, nextDate, time)) {
      const nextFree = DINING_TABLES.find(
        (t) => t.wing === activeWing && !isUnitBusy(t, nextDate, time)
      );
      if (nextFree) setSelectedTableId(nextFree.id);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSelectedBusy) return;
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (!cleanName || !cleanPhone) {
      setFormError('Please enter your name and phone number.');
      return;
    }
    if (!isValidPhone(cleanPhone)) {
      setFormError('Please enter a valid phone number (7 to 18 digits).');
      return;
    }
    setFormError('');
    const code = `CW-${Math.floor(1000 + Math.random() * 9000)}`;
    const nextEntry: SavedReservation = {
      code,
      tableId: selectedUnit.id,
      date,
      time,
      guests: guestCount,
      tableCount: customTableCount,
      name: cleanName,
    };
    const nextBookings = [nextEntry, ...savedBookings].slice(0, 40);
    setSavedBookings(nextBookings);
    try {
      window.localStorage.setItem(
        RESERVATIONS_STORAGE_KEY,
        JSON.stringify(nextBookings)
      );
    } catch {
      // Ignore storage quota errors
    }

    const message = buildReservationMessage({
      code,
      name: cleanName,
      phone: cleanPhone,
      date,
      time,
      guests: guestCount,
      area: WING_META.find((w) => w.id === selectedUnit.wing)?.label ?? selectedUnit.wing,
      unitLabel: selectedUnit.label,
      unitFeature: selectedUnit.feature,
      tableCount: customTableCount,
      notes,
    });
    const waUrl = buildWhatsAppUrl(message);
    // Open WhatsApp in a new tab. If the browser blocks it, the confirmation
    // screen shows a button with the same link.
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    void sendEmailCopy(`Table request ${code} — ${cleanName}`, message);
    setConfWaUrl(waUrl);
    setConfCode(code);
  };

  const resetAndClose = () => {
    setConfCode(null);
    setConfWaUrl('');
    setFormError('');
    setName('');
    setPhone('');
    setNotes('');
    setCustomTableCount(1);
    onClose();
  };

  const totalSeatsSelected = selectedUnit.capacity * customTableCount;
  const needsMoreTables = guestCount > totalSeatsSelected;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 backdrop-blur-[2px] p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-modal-title"
      onClick={resetAndClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-2xl rounded-3xl bg-[#FDF5EC] text-[#21100D] shadow-2xl border border-[#E7D5C1] overflow-hidden flex flex-col max-h-[94vh] outline-none"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <div className="bg-[#24110E] text-[#FCF4EA] px-6 py-4.5 flex items-center justify-between shrink-0">
          <div>
            <h2 id="reserve-modal-title" className="font-serif text-2xl font-bold">
              Reserve a <span className="text-[#F4B942]">Table</span> or{' '}
              <span className="text-[#F4B942]">AC Room</span>
            </h2>
            <p className="text-xs text-[#E6D5C3]/80 mt-0.5">
              Choose exact tables (1–8, C1–C4) or private climate-controlled AC suites (1–4)
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close reservation dialog"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto">
          {confCode ? (
            <div className="text-center py-4">
              <CheckCircle2 className="w-12 h-12 text-[#6B0F1A] mx-auto" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#DF7B1D] tabular-nums">
                Booking Ref · {confCode}
              </p>
              <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#1D0C0A]">
                Your Request Is Ready to Send
              </h3>

              <div className="mt-5 mx-auto max-w-md rounded-2xl bg-[#FAF0E2] border border-[#E0C8AC] p-4 text-left space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#6E4F43]">Guest Name</span>
                  <span className="font-bold text-[#1D0C0A]">{name}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#6E4F43]">Date &amp; Time</span>
                  <span className="font-semibold text-[#1D0C0A] tabular-nums">
                    {date} · {time}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#6E4F43]">Party Size</span>
                  <span className="font-semibold text-[#1D0C0A] tabular-nums">
                    {guests} {guestCount === 1 ? 'Guest' : 'Guests'}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E0C8AC] flex justify-between gap-3">
                  <span className="text-[#6E4F43]">Assigned Space</span>
                  <span className="font-bold text-[#6B0F1A] text-right">
                    {selectedUnit.label}
                    {customTableCount > 1 ? ` (×${customTableCount} tables)` : ''} ·{' '}
                    {selectedUnit.feature}
                  </span>
                </div>
              </div>

              <p className="mt-4 mx-auto max-w-md text-xs leading-relaxed text-[#5B4036]">
                WhatsApp is open with your request to our team. Press{' '}
                <strong className="text-[#1D0C0A]">Send</strong> in WhatsApp to
                complete it. If WhatsApp did not open, tap the button below. Our
                team will call <strong className="text-[#1D0C0A]">{phone}</strong>{' '}
                to confirm availability. For an immediate booking, call{' '}
                {RESTAURANT_PHONE_DISPLAY}.
              </p>

              <div className="mt-6 mx-auto max-w-md space-y-2.5">
                <a
                  href={confWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full rounded-full bg-[#25D366] hover:bg-[#1EBE5A] text-[#0B2E1A] font-bold py-3 text-sm transition-colors"
                >
                  Open WhatsApp and Send Request
                </a>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="w-full rounded-full bg-[#6B0F1A] hover:bg-[#520A13] text-white font-semibold py-3 text-sm transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Guest Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block">
                  <span className="text-xs font-semibold text-[#4C352F]">Full Name</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Meera Sharma"
                    className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-3.5 py-2.5 text-sm text-[#21100D] focus:border-[#6B0F1A] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-[#4C352F]">Phone</span>
                  <input
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={18}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98100 12345"
                    className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-3.5 py-2.5 text-sm text-[#21100D] focus:border-[#6B0F1A] focus:outline-none"
                  />
                </label>
              </div>

              {/* Date, Time & Guest Count */}
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4C352F]">
                    <Calendar className="w-3.5 h-3.5 text-[#DF7B1D]" /> Date
                  </span>
                  <input
                    type="date"
                    required
                    min={getTodayISO()}
                    value={date}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-2.5 py-2.5 text-xs sm:text-sm text-[#21100D] tabular-nums focus:border-[#6B0F1A] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4C352F]">
                    <Clock className="w-3.5 h-3.5 text-[#DF7B1D]" /> Time
                  </span>
                  <select
                    value={time}
                    onChange={(e) => handleTimeChange(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-2.5 py-2.5 text-xs sm:text-sm text-[#21100D] tabular-nums focus:border-[#6B0F1A] focus:outline-none"
                  >
                    <option value="12:30">12:30 PM</option>
                    <option value="13:30">1:30 PM</option>
                    <option value="18:30">6:30 PM</option>
                    <option value="19:30">7:30 PM</option>
                    <option value="20:30">8:30 PM</option>
                    <option value="21:30">9:30 PM</option>
                  </select>
                </label>
                <label className="block">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4C352F]">
                    <Users className="w-3.5 h-3.5 text-[#DF7B1D]" /> Guests
                  </span>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-2.5 py-2.5 text-xs sm:text-sm text-[#21100D] tabular-nums focus:border-[#6B0F1A] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 28].map((n) => (
                      <option key={n} value={String(n)}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Wing Selector Tabs: Main Hall | AC Rooms | Courtyard */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-[#4C352F]">
                    1. Choose Dining Area
                  </span>
                  <span className="text-[11px] font-semibold text-[#6B0F1A] inline-flex items-center gap-1">
                    {selectedUnit.isAC && <Snowflake className="w-3 h-3 text-[#2B7A9E]" />}
                    {selectedUnit.label} · {selectedUnit.feature}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#F2E4D1] border border-[#E0C8AC]">
                  {WING_META.map((wing) => {
                    const active = activeWing === wing.id;
                    return (
                      <button
                        key={wing.id}
                        type="button"
                        onClick={() => {
                          setActiveWing(wing.id);
                          const firstOpen = DINING_TABLES.find(
                            (t) => t.wing === wing.id && !isUnitBusy(t, date, time)
                          );
                          if (firstOpen) setSelectedTableId(firstOpen.id);
                        }}
                        className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs font-bold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-[#24110E] text-[#F4B942] shadow-sm'
                            : 'text-[#4C352F] hover:text-[#1D0C0A]'
                        }`}
                      >
                        {wing.id === 'ac' && (
                          <Snowflake
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-[#7DD3FC]' : 'text-[#2B7A9E]'
                            }`}
                          />
                        )}
                        <span>{wing.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Interactive Numbered Table & AC Room Picker */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-[#4C352F]">
                    2. Pick Table Number ({WING_META.find((w) => w.id === activeWing)?.subtitle})
                  </span>
                  <span className="text-[10.5px] text-[#6E4F43] flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-white border border-[#C9B093]" /> Open
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#4D0E12] border border-[#F4B942]" /> Selected
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#E7DCD0] border border-[#CEBFB0]" /> Booked
                    </span>
                  </span>
                </div>

                <div
                  className={`grid gap-2.5 ${
                    activeWing === 'main'
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-2 sm:grid-cols-4'
                  }`}
                >
                  {wingTables.map((unit) => {
                    const busy = isUnitBusy(unit, date, time);
                    const selected = selectedTableId === unit.id;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        disabled={busy}
                        onClick={() => handleSelectTable(unit)}
                        aria-pressed={selected}
                        className={`relative flex flex-col items-start rounded-xl px-3 py-2.5 border text-left transition-all ${
                          busy
                            ? 'bg-[#EFE5D8] border-[#D8CABB] text-[#9A8577] cursor-not-allowed opacity-70'
                            : selected
                              ? 'bg-[#4D0E12] border-[#F4B942] text-[#FCF4EA] shadow-[0_8px_18px_rgba(77,14,18,0.28)] ring-1 ring-[#F4B942]/70'
                              : 'bg-white border-[#DECAB2] text-[#21100D] hover:border-[#B85A18] hover:bg-[#FFFBF6]'
                        }`}
                      >
                        <div className="w-full flex items-center justify-between gap-1">
                          <span
                            className={`text-[13px] font-bold tabular-nums ${
                              busy ? 'line-through' : ''
                            }`}
                          >
                            {unit.label}
                          </span>
                          {selected ? (
                            <Check className="w-3.5 h-3.5 text-[#F4B942] shrink-0" />
                          ) : unit.isAC ? (
                            <Snowflake
                              className={`w-3.5 h-3.5 shrink-0 ${
                                busy ? 'text-[#9A8577]' : 'text-[#2B7A9E]'
                              }`}
                            />
                          ) : null}
                        </div>
                        <span
                          className={`text-[10.5px] font-medium mt-0.5 tabular-nums ${
                            selected ? 'text-[#F4B942]' : 'text-[#6E4F43]'
                          }`}
                        >
                          {busy ? 'Booked' : `Up to ${unit.capacity} seats`}
                        </span>
                        <span
                          className={`text-[10px] truncate w-full mt-0.5 ${
                            selected ? 'text-[#EFE0D0]/85' : 'text-[#8C6D5E]'
                          }`}
                        >
                          {unit.feature}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Number of Tables Counter (Combine Tables for Larger Groups) */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF0E2] border border-[#E2CCB0] px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-[#21100D]">
                      Number of {selectedUnit.isAC ? 'AC Rooms' : 'Tables'} Reserved
                    </p>
                    <p className="text-[11px] text-[#6E4F43] tabular-nums">
                      Capacity: <strong>{totalSeatsSelected} seats</strong>
                      {needsMoreTables && (
                        <span className="ml-1.5 text-[#9A3412] font-semibold">
                          · Add a table for {guestCount} guests
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#DECAB2] p-0.5">
                    <button
                      type="button"
                      onClick={() => setCustomTableCount((c) => Math.max(1, c - 1))}
                      aria-label="Decrease number of tables"
                      className="w-7 h-7 rounded-full bg-[#F4B942] hover:bg-[#E5A72B] text-[#21100D] flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold tabular-nums">
                      {customTableCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomTableCount((c) => Math.min(6, c + 1))}
                      aria-label="Increase number of tables"
                      className="w-7 h-7 rounded-full bg-[#F4B942] hover:bg-[#E5A72B] text-[#21100D] flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Interactive Live Architectural Floor Plan (T1-T8, AC-1..AC-4, C1-C4) */}
              <div className="rounded-xl bg-[#1F0D0A] border border-[#D7A65B]/35 p-2.5">
                <div className="flex items-center justify-between px-1 mb-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#EBB956]">
                    Live Floor Plan · Tap Any Table or AC Room
                  </span>
                  <span className="text-[10px] text-[#E6D6C7]/75 tabular-nums">
                    Slot {time}
                  </span>
                </div>
                <svg
                  viewBox="0 0 420 176"
                  className="w-full h-auto block select-none"
                  role="group"
                  aria-label="Cravewick numbered tables and AC rooms floor plan"
                >
                  <rect
                    x="4"
                    y="4"
                    width="412"
                    height="168"
                    rx="8"
                    fill="#160907"
                    stroke="#D7A65B"
                    strokeOpacity="0.3"
                  />

                  {/* Zone labels */}
                  <text x="134" y="20" textAnchor="middle" fill="#E6C78E" fontSize="7.5" fontWeight="700" letterSpacing="1.2">
                    MAIN HALL (TABLES 1–8)
                  </text>
                  <text x="336" y="18" textAnchor="middle" fill="#7DD3FC" fontSize="7.5" fontWeight="700" letterSpacing="1.2">
                    AC PRIVATE ROOMS (1–4)
                  </text>
                  <rect x="260" y="22" width="150" height="104" rx="6" fill="#0F2834" fillOpacity="0.3" stroke="#7DD3FC" strokeOpacity="0.28" strokeDasharray="3 2" />
                  <text x="352" y="151" textAnchor="middle" fill="#E6C78E" fontSize="7" opacity="0.7">
                    SITAR STAGE →
                  </text>

                  {/* Clickable Table & AC Room Markers */}
                  {DINING_TABLES.map((unit) => {
                    const busy = isUnitBusy(unit, date, time);
                    const selected = selectedTableId === unit.id;
                    const fill = busy
                      ? '#2A211F'
                      : selected
                        ? '#6B0F1A'
                        : unit.isAC
                          ? '#163544'
                          : '#2E1612';
                    const stroke = busy
                      ? '#6B5A53'
                      : selected
                        ? '#F4B942'
                        : unit.isAC
                          ? '#7DD3FC'
                          : '#D7A65B';

                    return (
                      <g
                        key={unit.id}
                        role="button"
                        tabIndex={busy ? -1 : 0}
                        aria-label={`${unit.label}, ${unit.capacity} seats${busy ? ', booked' : ''}`}
                        onClick={() => handleSelectTable(unit)}
                        onKeyDown={(e) => {
                          if (!busy && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            handleSelectTable(unit);
                          }
                        }}
                        className={busy ? 'cursor-not-allowed' : 'cursor-pointer'}
                      >
                        <rect
                          x={unit.x}
                          y={unit.y}
                          width={unit.w}
                          height={unit.h}
                          rx={unit.shape === 'round' ? unit.h / 2 : 5}
                          fill={fill}
                          stroke={stroke}
                          strokeOpacity={selected ? 1 : 0.55}
                          strokeWidth={selected ? 1.8 : 1}
                        />
                        <text
                          x={unit.x + unit.w / 2}
                          y={unit.y + unit.h / 2 - 1}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={busy ? '#7A6B64' : selected ? '#F4B942' : '#FCF4EA'}
                          fontSize="8.5"
                          fontWeight="700"
                        >
                          {unit.shortCode}
                        </text>
                        <text
                          x={unit.x + unit.w / 2}
                          y={unit.y + unit.h / 2 + 8}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={busy ? '#6A5B54' : unit.isAC ? '#BAE6FD' : '#E6C78E'}
                          fontSize="6"
                          opacity="0.9"
                        >
                          {busy ? 'Booked' : `${unit.capacity}p`}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[#4C352F]">
                  Special Requests (optional)
                </span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Anniversary candle, extra chairs, preferred AC temperature, dietary notes..."
                  className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-3.5 py-2 text-sm text-[#21100D] focus:border-[#6B0F1A] focus:outline-none resize-none"
                />
              </label>

              {formError && (
                <p role="alert" className="text-xs font-semibold text-[#9A1B1B]">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSelectedBusy}
                className="w-full rounded-full bg-[#F4B942] hover:bg-[#E5A72B] disabled:opacity-50 active:scale-[0.99] text-[#21100D] font-bold py-3 text-sm shadow-md transition-all"
              >
                Confirm {selectedUnit.label}
                {customTableCount > 1 ? ` (×${customTableCount})` : ''} · {guests}{' '}
                {guestCount === 1 ? 'Guest' : 'Guests'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

interface CartDrawerProps {
  open: boolean;
  items: CartEntry[];
  /** Table from a scanned QR code, or null for the general menu link. */
  table?: QrTable | null;
  onClose: () => void;
  onUpdateQty: (entryKey: string, delta: number) => void;
  onRemove: (entryKey: string) => void;
  onClear: () => void;
  onQuickAdd?: (dish: DishItem) => void;
}

export function CartDrawer({
  open,
  items,
  table = null,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onQuickAdd,
}: CartDrawerProps) {
  const [fulfillment, setFulfillment] = useState<
    'dinein' | 'pickup' | 'delivery'
  >(table ? 'dinein' : 'pickup');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [orderWaUrl, setOrderWaUrl] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [detailsError, setDetailsError] = useState('');

  const closeAll = () => {
    setOrderRef(null);
    setOrderWaUrl('');
    setShowDetails(false);
    setDetailsError('');
    onClose();
  };

  const drawerRef = useModalBehavior<HTMLDivElement>(open, closeAll);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.dish.price * entry.quantity,
    0
  );
  const discount = promoApplied ? subtotal * 0.15 : 0;
  const deliveryFee = fulfillment === 'delivery' && subtotal > 0 ? 60 : 0;
  const tax = (subtotal - discount) * 0.05;
  const total = Math.max(0, subtotal - discount + deliveryFee + tax);

  const inCartIds = new Set(items.map((entry) => entry.dish.id));
  const pairingSuggestions = PAIRING_PRIORITY.map((id) =>
    DISHES.find((d) => d.id === id)
  )
    .filter((d): d is DishItem => d !== undefined && !inCartIds.has(d.id))
    .slice(0, 2);

  const applyPromo = (e: FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'ROYAL15') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('Try code ROYAL15 for 15% off.');
    }
  };

  const handleCheckout = () => {
    setDetailsError('');
    setShowDetails(true);
  };

  const handleSendOrder = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = guestName.trim();
    const cleanPhone = guestPhone.trim();
    const cleanAddress = address.trim();
    if (!cleanName || !cleanPhone) {
      setDetailsError('Please enter your name and phone number.');
      return;
    }
    if (!isValidPhone(cleanPhone)) {
      setDetailsError('Please enter a valid phone number (7 to 18 digits).');
      return;
    }
    if (fulfillment === 'delivery' && cleanAddress.length < 10) {
      setDetailsError('Please enter your full delivery address.');
      return;
    }
    setDetailsError('');

    const ref = `CW-${Math.floor(10000 + Math.random() * 89999)}`;
    const message = buildOrderMessage({
      ref,
      name: cleanName,
      phone: cleanPhone,
      fulfillment,
      tableLabel: table?.label,
      tableArea: table?.wingLabel,
      tableFeature: table?.feature,
      address: cleanAddress,
      notes: orderNotes,
      items: items.map(({ dish, quantity, spicePreference }) => ({
        name: `${dish.prefix} ${dish.name}`,
        quantity,
        spice: spicePreference,
        lineTotal: formatINR(dish.price * quantity),
      })),
      subtotal: formatINR(subtotal),
      discount: formatINR(discount),
      promoApplied,
      deliveryFee: formatINR(deliveryFee),
      tax: formatINR(tax),
      total: formatINR(total),
    });
    const waUrl = buildWhatsAppUrl(message);
    // Open WhatsApp in a new tab. If the browser blocks it, the confirmation
    // screen shows a button with the same link.
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    void sendEmailCopy(`Order ${ref} — ${cleanName}`, message);

    setOrderWaUrl(waUrl);
    setOrderRef(ref);
    setShowDetails(false);
    setPromoApplied(false);
    setPromoInput('');
    onClear();
  };

  const handleClose = () => {
    closeAll();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/58 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={handleClose}
    >
      <div
        ref={drawerRef}
        tabIndex={-1}
        className="w-full max-w-md h-full bg-[#FDF5EC] text-[#21100D] shadow-2xl flex flex-col outline-none"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <div className="bg-[#24110E] text-[#FCF4EA] px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F4B942]" />
            <h2 id="cart-drawer-title" className="font-serif text-xl font-bold">
              Your Cravewick Order
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close order drawer"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Table from QR, then Dine-in / Pickup / Delivery Toggle */}
        {items.length > 0 && !orderRef && (
          <div className="px-6 pt-4 pb-2 space-y-2">
            {table && (
              <p className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF0E2] border border-[#E0C8AC] px-3.5 py-2 text-xs">
                <span className="font-bold text-[#6B0F1A]">
                  You are at {table.label} · {table.wingLabel}
                </span>
                <span className="text-[#6E4F43]">{table.feature}</span>
              </p>
            )}
            <div
              className={`grid ${
                table ? 'grid-cols-3' : 'grid-cols-2'
              } rounded-full bg-[#FAF0E2] border border-[#E7D5C1] p-1`}
            >
              {table && (
                <button
                  type="button"
                  onClick={() => setFulfillment('dinein')}
                  className={`py-2 rounded-full text-[11px] sm:text-xs font-semibold transition-colors ${
                    fulfillment === 'dinein'
                      ? 'bg-[#6B0F1A] text-white'
                      : 'text-[#4C352F]'
                  }`}
                >
                  Dine-in ({table.shortCode})
                </button>
              )}
              <button
                type="button"
                onClick={() => setFulfillment('pickup')}
                className={`py-2 rounded-full text-[11px] sm:text-xs font-semibold transition-colors ${
                  fulfillment === 'pickup'
                    ? 'bg-[#6B0F1A] text-white'
                    : 'text-[#4C352F]'
                }`}
              >
                Pickup (25 min)
              </button>
              <button
                type="button"
                onClick={() => setFulfillment('delivery')}
                className={`py-2 rounded-full text-[11px] sm:text-xs font-semibold transition-colors ${
                  fulfillment === 'delivery'
                    ? 'bg-[#6B0F1A] text-white'
                    : 'text-[#4C352F]'
                }`}
              >
                Delivery (+₹60)
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-3">
          {orderRef ? (
            <div className="h-full flex flex-col justify-center py-6">
              <div className="w-12 h-12 rounded-full bg-[#460F0D] text-[#F4B942] mx-auto flex items-center justify-center">
                <ChefHat className="w-6 h-6 stroke-[1.75]" />
              </div>
              <p className="mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DF7B1D] tabular-nums">
                Order #{orderRef}
              </p>
              <h3 className="mt-1 text-center font-serif text-2xl font-bold text-[#1D0C0A]">
                Your Order Is Ready to Send
              </h3>
              <p className="mt-2 text-xs text-[#4C352F] max-w-xs mx-auto text-center leading-relaxed">
                WhatsApp is open with your order to our team. Press{' '}
                <strong className="text-[#1D0C0A]">Send</strong> in WhatsApp to
                complete it. If WhatsApp did not open, tap the button below. The
                restaurant will confirm your order and payment on WhatsApp.
              </p>
              <a
                href={orderWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 block w-full rounded-full bg-[#25D366] hover:bg-[#1EBE5A] text-center text-[#0B2E1A] font-bold py-3 text-sm transition-colors"
              >
                Open WhatsApp and Send Order
              </a>
              <p className="mt-3 text-[11px] text-center text-[#6E4F43]">
                For help, call {RESTAURANT_PHONE_DISPLAY}.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-4 w-full rounded-full bg-[#6B0F1A] hover:bg-[#520A13] text-white font-semibold py-2.5 text-sm transition-colors"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-[#5B4036]">
              <ShoppingBag className="w-10 h-10 text-[#DF7B1D]/50 mb-3" />
              <p className="font-serif text-lg font-semibold text-[#21100D]">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm max-w-[240px]">
                Add your favourite biryanis, kebabs, or royal curries to begin.
              </p>
            </div>
          ) : showDetails ? (
            <form
              id="cart-details-form"
              onSubmit={handleSendOrder}
              className="space-y-3.5 py-3"
            >
              <div>
                <h3 className="font-serif text-lg font-bold text-[#1D0C0A]">
                  Your Details
                </h3>
                <p className="mt-1 text-xs text-[#5B4036] leading-relaxed">
                  {fulfillment === 'dinein' && table
                    ? `This order goes to the kitchen for ${table.label} (${table.wingLabel}) on WhatsApp. Pay at the table after the restaurant confirms your order.`
                    : `We send this order to the restaurant on WhatsApp (${RESTAURANT_PHONE_DISPLAY}). The restaurant confirms your order and payment on WhatsApp.`}
                </p>
              </div>
              <label className="block">
                <span className="text-xs font-semibold text-[#4C352F]">Full Name</span>
                <input
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Meera Sharma"
                  className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-3.5 py-2.5 text-sm text-[#21100D] focus:border-[#6B0F1A] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-[#4C352F]">Phone</span>
                <input
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={18}
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+91 98100 12345"
                  className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-3.5 py-2.5 text-sm text-[#21100D] focus:border-[#6B0F1A] focus:outline-none"
                />
              </label>
              {fulfillment === 'delivery' && (
                <label className="block">
                  <span className="text-xs font-semibold text-[#4C352F]">
                    Delivery Address
                  </span>
                  <textarea
                    required
                    rows={3}
                    maxLength={300}
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House or flat, street, area, landmark, PIN code"
                    className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-3.5 py-2.5 text-sm text-[#21100D] focus:border-[#6B0F1A] focus:outline-none resize-none"
                  />
                </label>
              )}
              <label className="block">
                <span className="text-xs font-semibold text-[#4C352F]">
                  Notes (optional)
                </span>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Less spice for a child, no onion, etc."
                  className="mt-1 w-full rounded-xl border border-[#DFCBB5] bg-white px-3.5 py-2.5 text-sm text-[#21100D] focus:border-[#6B0F1A] focus:outline-none resize-none"
                />
              </label>
              {detailsError && (
                <p role="alert" className="text-xs font-medium text-[#6B0F1A]">
                  {detailsError}
                </p>
              )}
            </form>
          ) : (
            <>
            <ul className="divide-y divide-[#E7D5C1]">

              {items.map(({ key, dish, quantity, spicePreference }) => (
                <li key={key} className="py-4 flex items-center gap-4">
                  <div className="w-16 h-14 rounded-xl overflow-hidden bg-[#24110E] shrink-0 border border-[#DFCBB5]">
                    <img
                      src={dish.image}
                      alt={`${dish.prefix} ${dish.name}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover ${dish.imageClassName ?? 'object-center scale-125'}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif font-bold text-[15px] text-[#1D0C0A] truncate">
                      <span className="italic text-[#DF7B1D]">{dish.prefix}</span>{' '}
                      {dish.name}
                    </h3>
                    <p className="text-[11.5px] text-[#6E4F43] mt-0.5">
                      Spice: {spicePreference} ·{' '}
                      <span className="font-semibold text-[#3F2822] tabular-nums">
                        {formatINR(dish.price * quantity)}
                      </span>
                    </p>
                    <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#FAF0E2] border border-[#E7D5C1] p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(key, -1)}
                        aria-label={`Remove one ${dish.prefix} ${dish.name}`}
                        className="w-6 h-6 rounded-full bg-[#F4B942] text-[#21100D] flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3 stroke-[2.5]" />
                      </button>
                      <span className="text-xs font-bold tabular-nums w-4 text-center">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(key, 1)}
                        aria-label={`Add one ${dish.prefix} ${dish.name}`}
                        className="w-6 h-6 rounded-full bg-[#F4B942] text-[#21100D] flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(key)}
                    aria-label={`Remove ${dish.prefix} ${dish.name} from cart`}
                    className="p-2 text-[#7C5A4E] hover:text-[#6B0F1A] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>

            {onQuickAdd && pairingSuggestions.length > 0 && (
              <div className="mt-3 pt-4 border-t border-dashed border-[#D7BFA5]">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#6B0F1A] mb-2.5">
                  Complete Your Dastarkhwan
                </p>
                <div className="space-y-2">
                  {pairingSuggestions.map((dish) => (
                    <div
                      key={dish.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF0E2] border border-[#E7D5C1] p-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={dish.image}
                          alt={`${dish.prefix} ${dish.name}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="w-10 h-10 rounded-lg object-cover shrink-0 bg-[#24110E]"
                        />
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold text-[#1D0C0A] truncate">
                            {dish.prefix} {dish.name}
                          </p>
                          <p className="text-[11px] text-[#6E4F43] truncate">
                            {dish.servingNote}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(dish)}
                        className="shrink-0 rounded-full bg-[#F4B942] hover:bg-[#E5A72B] text-[#21100D] text-[11.5px] font-bold px-3 py-1.5 tabular-nums transition-colors"
                      >
                        + {formatINR(dish.price)}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </>
          )}
        </div>

        {items.length > 0 && !orderRef && (
          <div className="border-t border-[#E7D5C1] bg-[#FAF0E2] px-6 py-5 space-y-2.5">
            {/* Promo Code Input */}
            <form onSubmit={applyPromo} className="flex items-center gap-2 pb-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#DF7B1D] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (ROYAL15)"
                  aria-label="Promo code"
                  className="w-full rounded-full bg-white border border-[#DFCBB5] pl-8 pr-3 py-1.5 text-xs text-[#21100D] uppercase placeholder:normal-case focus:border-[#6B0F1A] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#24110E] hover:bg-[#6B0F1A] text-white text-xs font-semibold px-3.5 py-1.5 transition-colors"
              >
                {promoApplied ? 'Applied' : 'Apply'}
              </button>
            </form>
            {promoError && (
              <p className="text-[11px] text-[#6B0F1A] -mt-1">{promoError}</p>
            )}

            <div className="flex justify-between text-sm text-[#4C352F]">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium">{formatINR(subtotal)}</span>
            </div>
            {promoApplied && (
              <div className="flex justify-between text-sm text-[#6B0F1A] font-medium">
                <span>ROYAL15 (15% off)</span>
                <span className="tabular-nums">−{formatINR(discount)}</span>
              </div>
            )}
            {fulfillment === 'dinein' && table && (
              <div className="flex justify-between text-sm text-[#4C352F]">
                <span>Dine-in · {table.label}</span>
                <span className="font-medium">{table.wingLabel}</span>
              </div>
            )}
            {deliveryFee > 0 && (
              <div className="flex justify-between text-sm text-[#4C352F]">
                <span>Delivery Fee</span>
                <span className="tabular-nums font-medium">{formatINR(deliveryFee)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-[#4C352F]">
              <span>GST (5%)</span>
              <span className="tabular-nums font-medium">{formatINR(tax)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#1D0C0A] pt-2 border-t border-[#E7D5C1]">
              <span>Total</span>
              <span className="tabular-nums">{formatINR(total)}</span>
            </div>
            {showDetails ? (
              <div className="mt-3 space-y-2">
                <button
                  type="submit"
                  form="cart-details-form"
                  className="w-full rounded-md bg-[#25D366] hover:bg-[#1EBE5A] active:scale-[0.99] text-[#0B2E1A] font-bold py-3 text-sm transition-colors"
                >
                  Send Order on WhatsApp · {formatINR(total)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDetails(false);
                    setDetailsError('');
                  }}
                  className="w-full rounded-md border border-[#DFCBB5] bg-white text-[#4C352F] font-semibold py-2 text-xs transition-colors hover:border-[#6B0F1A]"
                >
                  Back to Cart
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCheckout}
                className="mt-3 w-full rounded-md bg-[#EBB956] hover:bg-[#F5C96E] active:scale-[0.99] text-[#1D0C0A] font-bold py-3 text-sm transition-colors"
              >
                Place Order · {formatINR(total)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
