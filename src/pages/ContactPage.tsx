import gsap from 'gsap';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { OgeeBottomCurve } from '../components/BrandMark';
import { IMAGES } from '../data/menuData';
import {
  buildContactMessage,
  buildWhatsAppUrl,
  RESTAURANT_PHONE_DISPLAY,
  sendEmailCopy,
} from '../lib/channel';

interface ContactPageProps {
  onOpenReserve: () => void;
}

export function ContactPage({ onOpenReserve }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Private Dining & Events');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sentWaUrl, setSentWaUrl] = useState('');
  const [formError, setFormError] = useState('');
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.contact-hero-el', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('.contact-col-left', {
        x: -36,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        delay: 0.12,
        clearProps: 'transform,opacity',
      });
      gsap.from('.contact-col-right', {
        x: 36,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        delay: 0.18,
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanName || !cleanEmail || !cleanMessage) {
      setFormError('Please fill in your name, email address, and message.');
      return;
    }
    if (!emailPattern.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError('');
    const text = buildContactMessage({
      name: cleanName,
      email: cleanEmail,
      topic,
      message: cleanMessage,
    });
    const waUrl = buildWhatsAppUrl(text);
    // Open WhatsApp in a new tab. If the browser blocks it, the confirmation
    // screen shows a button with the same link.
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    void sendEmailCopy(`[${topic}] ${cleanName}`, text);
    setSentWaUrl(waUrl);
    setSent(true);
  };

  return (
    <div ref={pageRef} className="overflow-x-clip">
      {/* Header */}
      <section className="relative pt-28 sm:pt-32 bg-[#1B0C0A] text-[#FCF4EA] overflow-hidden">
        <img
          src={IMAGES.heroBg}
          alt="Cravewick candlelit table"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#160806]/90 via-[#24110E]/80 to-[#1B0C0A]/94"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[960px] mx-auto px-5 sm:px-8 pb-11 text-center">
          <p className="contact-hero-el text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#EBB956]">
            Visit &amp; Connect
          </p>
          <h1 className="contact-hero-el mt-2 font-serif text-[38px] sm:text-[52px] font-bold leading-tight">
            Contact <span className="text-[#F4B942]">Cravewick</span>
          </h1>
          <p className="contact-hero-el mt-3 text-sm sm:text-base text-[#EFE2D4]/85 max-w-xl mx-auto">
            Questions about dietary accommodations, private candlelit events, or
            royal catering? Our hospitality desk replies within the hour.
          </p>
        </div>
        <OgeeBottomCurve fill="#FDF5EC" />
      </section>

      <div className="max-w-[1140px] mx-auto px-5 sm:px-8 py-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left: Info Cards */}
          <div className="contact-col-left lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-gradient-to-b from-[#2E1310] to-[#1F0B08] text-[#FCF4EA] p-7 shadow-[0_18px_38px_rgba(36,17,14,0.2)] border border-[#D7A65B]/25">
              <h2 className="font-serif text-2xl font-bold">
                Dining Room <span className="text-[#F4B942]">Details</span>
              </h2>
              <ul className="mt-6 space-y-5 text-sm text-[#EFE0D0]/90">
                <li className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#F4B942] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-white">Flagship Address</p>
                    <p className="mt-0.5">
                      14 Mehrauli Heritage Lane, Hauz Khas, New Delhi 110016
                      <br />
                      Valet parking nightly from 6:00 PM
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#F4B942] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-white">Opening Hours</p>
                    <p className="mt-0.5 tabular-nums">
                      Lunch: 12:30 PM – 3:30 PM (Daily)
                      <br />
                      Dinner: 6:30 PM – 11:30 PM (Daily)
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#F4B942] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-white">Direct Desk</p>
                    <p className="mt-0.5 tabular-nums">+91 11 4820 1947</p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#F4B942] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-white">Email</p>
                    <p className="mt-0.5">reservations@cravewick.in</p>
                  </div>
                </li>
              </ul>

              <button
                type="button"
                onClick={onOpenReserve}
                className="btn-shimmer relative overflow-hidden mt-7 w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#EBB956] hover:bg-[#F5C96E] active:scale-[0.98] text-[#1D0C0A] font-semibold text-sm py-3 transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Reserve a Table Instantly</span>
              </button>
            </div>

            <div className="rounded-xl bg-[#FAF0E2] border border-[#DEC9B0] p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A4914]">
                Private Alcove &amp; AC Suites
              </p>
              <h3 className="mt-1 font-serif text-xl font-bold text-[#1D0C0A]">
                Host Up to 28 Guests
              </h3>
              <p className="mt-2 text-sm text-[#4C352F] leading-relaxed">
                Dedicated brass service, climate-controlled AC rooms, and
                hand-sealed dum biryani handis prepared for your celebration.
              </p>
            </div>
          </div>

          {/* Right: Inquiry Form */}
          <div className="contact-col-right lg:col-span-7 rounded-2xl bg-[#FAF0E2] border border-[#DEC9B0] p-7 sm:p-9 shadow-[0_14px_30px_rgba(36,17,14,0.07)]">
            {sent ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#4D0E12] mx-auto" />
                <h2 className="mt-3 font-serif text-3xl font-bold text-[#1D0C0A]">
                  Your Note Is Ready to Send
                </h2>
                <p className="mt-2 text-sm text-[#4C352F] max-w-md mx-auto">
                  WhatsApp is open with your note to our team. Press{' '}
                  <strong className="text-[#1D0C0A]">Send</strong> in WhatsApp to
                  complete it. If WhatsApp did not open, tap the button below. For
                  a quick answer, call {RESTAURANT_PHONE_DISPLAY}.
                </p>
                <a
                  href={sentWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-block w-full max-w-md rounded-full bg-[#25D366] hover:bg-[#1EBE5A] text-[#0B2E1A] font-bold py-3 text-sm transition-colors"
                >
                  Open WhatsApp and Send Note
                </a>
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setSentWaUrl('');
                      setFormError('');
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="w-full max-w-md rounded-md bg-[#4D0E12] text-[#FCF4EA] font-semibold text-sm px-7 py-2.5 hover:bg-[#38090C] transition-colors"
                  >
                    Send Another Note
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1D0C0A]">
                    Send Us a <span className="text-[#DF7B1D]">Note</span>
                  </h2>
                  <p className="mt-1 text-sm text-[#4C352F]">
                    We are delighted to help plan your evening at Cravewick.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#4C352F]">
                      Your Name
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Kapoor"
                      className="mt-1.5 w-full rounded-lg bg-white border border-[#D8C1A6] px-4 py-3 text-sm text-[#21100D] focus:border-[#4D0E12] focus:outline-none transition-colors"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-[#4C352F]">
                      Email Address
                    </span>
                    <input
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@example.com"
                      className="mt-1.5 w-full rounded-lg bg-white border border-[#D8C1A6] px-4 py-3 text-sm text-[#21100D] focus:border-[#4D0E12] focus:outline-none transition-colors"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-[#4C352F]">
                    Inquiry Topic
                  </span>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full rounded-lg bg-white border border-[#D8C1A6] px-4 py-3 text-sm text-[#21100D] focus:border-[#4D0E12] focus:outline-none transition-colors"
                  >
                    <option>Private Dining &amp; Events</option>
                    <option>Table Reservation Question</option>
                    <option>Royal Catering Order</option>
                    <option>Dietary &amp; Allergen Inquiry</option>
                    <option>General Feedback</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#4C352F]">
                    Message
                  </span>
                  <textarea
                    rows={5}
                    required
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your preferred date, party size, or questions..."
                    className="mt-1.5 w-full rounded-lg bg-white border border-[#D8C1A6] px-4 py-3 text-sm text-[#21100D] focus:border-[#4D0E12] focus:outline-none resize-none transition-colors"
                  />
                </label>

                {formError && (
                  <p
                    role="alert"
                    className="text-sm font-semibold text-[#9A1B1B]"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-shimmer relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-md bg-[#4D0E12] hover:bg-[#38090C] active:scale-[0.98] text-[#FCF4EA] font-semibold text-sm px-8 py-3.5 shadow-md transition-all"
                >
                  <Send className="w-4 h-4 text-[#EBB956]" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
