import { OgeeBottomCurve } from '../components/BrandMark';

interface LegalSection {
  heading: string;
  body: string[];
}

const LAST_UPDATED = '31 December 2026';
const CONTACT_EMAIL = 'reservations@cravewick.in';

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    heading: '1. Who we are',
    body: [
      'Cravewick Hospitality Pvt. Ltd. ("Cravewick", "we", "us") operates this website for our flagship restaurant at 14 Mehrauli Heritage Lane, Hauz Khas, New Delhi 110016, India.',
      'This policy explains what information we collect when you use this website, why we collect it, and how you can control it.',
    ],
  },
  {
    heading: '2. Information we collect',
    body: [
      'Cart and favourites: your order bag and saved dishes are stored only in your own browser (localStorage keys cravewick_cart and cravewick_favs). This data stays on your device and is not sent to us.',
      'Contact form, table requests and orders: when you send us a message, a table request or an order, we use your name, email address, phone number, address (for delivery), and message only to reply and to manage your booking or order. The form opens WhatsApp on your device with a ready message to us, and you press Send to deliver it. If email delivery is switched on, a copy is sent through Web3Forms, a form service, to our email inbox.',
      'Technical data: our hosting provider may record basic request logs (IP address, browser type, time of request) to keep the site secure and available.',
    ],
  },
  {
    heading: '3. Cookies and tracking',
    body: [
      'We do not use advertising cookies, analytics trackers, or third-party profiling tools on this website.',
      'We use your browser storage only for these functional items: cart, favourites, saved table requests, and the table number from a scanned QR code. You can clear them at any time in your browser settings.',
    ],
  },
  {
    heading: '4. Third-party services',
    body: [
      'Web fonts are loaded from Google Fonts. When your browser loads a font file, Google receives your IP address and basic request data. See the Google Fonts privacy notice for details.',
      'Messages that you send by WhatsApp go through WhatsApp (Meta), under its own privacy policy. Email copies are processed by Web3Forms and delivered to our email provider.',
      'No other third parties receive personal data from this website.',
    ],
  },
  {
    heading: '5. How we use your information',
    body: [
      'To respond to enquiries, confirm and manage reservations, handle dietary or allergy requests, and meet our legal and accounting duties.',
      'We do not sell, rent, or trade your personal information.',
    ],
  },
  {
    heading: '6. How long we keep information',
    body: [
      'Enquiry and reservation details are kept only as long as needed for your booking and for the period required by Indian law. Browser storage stays on your device until you clear it.',
    ],
  },
  {
    heading: '7. Your rights',
    body: [
      'Under the Digital Personal Data Protection Act, 2023 and other applicable law, you can ask us to access, correct, or erase your personal data, or to withdraw consent.',
      `To make a request, email us at ${CONTACT_EMAIL}. We reply within a reasonable time, usually within 30 days.`,
    ],
  },
  {
    heading: '8. Security',
    body: [
      'We use reasonable technical and organisational measures to protect the information we hold. No method of transmission over the internet is fully secure, so please do not send sensitive payment details by email.',
    ],
  },
  {
    heading: '9. Children',
    body: [
      'This website is not directed to children under 18. We do not knowingly collect personal data from children.',
    ],
  },
  {
    heading: '10. Changes to this policy',
    body: [
      'We may update this policy from time to time. The "Last updated" date shows when it last changed. Please review this page after any update.',
    ],
  },
  {
    heading: '11. Contact us',
    body: [
      `Questions about this policy or your data? Email ${CONTACT_EMAIL} or call +91 11 4820 1947.`,
    ],
  },
];

const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: '1. Acceptance of terms',
    body: [
      'By using this website or placing a table request or order with Cravewick, you agree to these terms. If you do not agree, please do not use the site.',
    ],
  },
  {
    heading: '2. Menu, prices, and availability',
    body: [
      'All prices are shown in Indian Rupees (INR) and include applicable taxes unless stated otherwise. Dishes, prices, and offers can change without notice, and items are subject to daily availability.',
      'Menu photos are for illustration. Actual plating and serving may vary.',
    ],
  },
  {
    heading: '3. Allergies and dietary needs',
    body: [
      'Our kitchen handles nuts, dairy, gluten, and other allergens in a shared space. Please tell our team about any allergy or dietary need before you order. We cannot guarantee a completely allergen-free preparation.',
    ],
  },
  {
    heading: '4. Reservations and orders',
    body: [
      'A table request sent through this website is a request, not a confirmed booking, until our team confirms it by phone or email.',
      'Orders placed through the cart are collected from or delivered by the restaurant as agreed with our team. Please check your order before you pay.',
    ],
  },
  {
    heading: '5. Cancellations',
    body: [
      'Please tell us at least 24 hours before your booking if your plans change. Large group bookings and private events may have separate cancellation terms shared at the time of booking.',
    ],
  },
  {
    heading: '6. Acceptable use',
    body: [
      'Do not misuse this website, try to gain unauthorised access, submit false bookings, or copy its content for commercial use without written permission.',
    ],
  },
  {
    heading: '7. Intellectual property',
    body: [
      'The Cravewick name, logo, text, photos, and design on this website belong to Cravewick Hospitality Pvt. Ltd. and may not be reproduced without permission.',
    ],
  },
  {
    heading: '8. Limitation of liability',
    body: [
      'We try to keep the website accurate and available, but we provide it "as is" without warranties. To the extent permitted by law, Cravewick is not liable for indirect or consequential loss arising from use of this website.',
    ],
  },
  {
    heading: '9. Governing law',
    body: [
      'These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts of New Delhi.',
    ],
  },
  {
    heading: '10. Contact',
    body: [
      `Questions about these terms? Email ${CONTACT_EMAIL} or call +91 11 4820 1947.`,
    ],
  },
];

interface LegalPageProps {
  kind: 'privacy' | 'terms';
}

const PAGE_META: Record<
  LegalPageProps['kind'],
  { eyebrow: string; title: string; accent: string; intro: string; sections: LegalSection[] }
> = {
  privacy: {
    eyebrow: 'Legal · Your Data',
    title: 'Privacy',
    accent: 'Policy',
    intro:
      'How Cravewick collects, uses, and protects your information when you use this website.',
    sections: PRIVACY_SECTIONS,
  },
  terms: {
    eyebrow: 'Legal · Using Our Site',
    title: 'Terms of',
    accent: 'Service',
    intro:
      'The rules that apply when you browse this website, request a table, or place an order with Cravewick.',
    sections: TERMS_SECTIONS,
  },
};

export function LegalPage({ kind }: LegalPageProps) {
  const meta = PAGE_META[kind];

  return (
    <div className="overflow-x-clip">
      <section className="relative pt-28 sm:pt-32 bg-[#1B0C0A] text-[#FCF4EA] overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#160806]/95 via-[#24110E]/85 to-[#1B0C0A]/96"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[960px] mx-auto px-5 sm:px-8 pb-11 text-center">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#EBB956]">
            {meta.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-[38px] sm:text-[52px] font-bold leading-tight">
            {meta.title} <span className="text-[#F4B942]">{meta.accent}</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#EFE2D4]/85 max-w-xl mx-auto">
            {meta.intro}
          </p>
          <p className="mt-4 text-xs text-[#E6C78E]/80">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
        <OgeeBottomCurve fill="#FDF5EC" />
      </section>

      <article className="max-w-[820px] mx-auto px-5 sm:px-8 py-10 pb-16">
        <div className="rounded-2xl bg-[#FBF3E8] border border-[#E3CFBA] p-6 sm:p-10 space-y-7">
          {meta.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-xl sm:text-[22px] font-bold text-[#1D0C0A]">
                {section.heading}
              </h2>
              {section.body.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-2.5 text-[14.5px] leading-[1.7] text-[#3F2822]"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-[#6E4F43]">
          Cravewick Hospitality Pvt. Ltd. · 14 Mehrauli Heritage Lane, Hauz Khas,
          New Delhi 110016 ·{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-[#9A4914] font-semibold hover:underline"
          >
            {CONTACT_EMAIL}
          </a>
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return <LegalPage kind="privacy" />;
}

export function TermsPage() {
  return <LegalPage kind="terms" />;
}
