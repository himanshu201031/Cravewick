# Cravewick

Marketing and ordering site for Cravewick, a royal Mughlai restaurant in Hauz Khas, New Delhi.

Built with React 19, TypeScript (strict), Vite, Tailwind CSS v4, GSAP + Lenis, and WebP images.

## Features

- Home page with animated dish carousel, category strip, signature dishes, thali builder, story, tasting menu, private dining, reviews and footer.
- Hash routes: `#menu`, `#story`, `#gallery`, `#contact`, `#privacy`, `#terms`. Unknown hashes show a 404 page.
- Cart and favourites saved in the browser (`localStorage`). Promo code `ROYAL15`.
- Table request modal with live floor plan. On submit, WhatsApp opens with a ready message to the restaurant (+91 70757 85440). The guest presses Send. The request is a request, not a confirmed booking.
- Cart checkout asks for name, phone, and delivery address (for delivery). On submit, WhatsApp opens with the full order. The old kitchen tracker was removed because no kitchen system sends live status.
- Digital menu and QR ordering: one QR code for each table and room plus one general QR. A table QR opens `/?table=T4#menu`, which lands on the menu and sets the cart to Dine-in with that table. The order message to WhatsApp includes the table. The general QR opens `/#menu` with no table. All QR cards are on `#qr`, with a Print button, and as PNG files in `public/qr/`.
- Email copy: set `VITE_WEB3FORMS_KEY` at build time to send a copy of each request to the restaurant's email through Web3Forms (free account at web3forms.com, key from their dashboard, email address set in their account). Sender name: `Cravewick Orders`. Without the key, only WhatsApp is used.
- Accessibility: dialogs trap focus, lock page scroll, close on Escape and return focus. Reduced motion is supported.
- Security headers and long-term caching in `public/_headers` (Netlify / Cloudflare Pages format). Includes a Content-Security-Policy with a SHA-256 hash for the JSON-LD block.
- Route pages and below-the-fold home sections are split into separate JS chunks and loaded on demand.
- Images: WebP copies in `src/assets/images` (about 3.4 MB instead of 22 MB). Originals are kept for social previews.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on `http://127.0.0.1:3000` |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the build on `http://127.0.0.1:4173` |
| `npm run lint` / `npm run typecheck` | TypeScript check |
| `npm run test:e2e` | Build the site, serve `dist/` with the headers from `public/_headers`, and run the Playwright suite |
| `npm run optimize:images` | Regenerate WebP images and `public/og-image.jpg` from the originals using sharp |
| `npm run generate:qr` | Regenerate the table QR codes in `public/qr/` (PNG files and `qr-links.csv`) from `src/data/qrTables.json` |

## Tests

`tests/site.spec.ts` covers routes and titles, the 404 page, footer legal links and browser history, lazy home sections and image decoding, reduced motion, cart and promo flow, reservation flow, menu filters, gallery lightbox, contact validation, mobile navigation, and production headers.

Install browsers once if needed: `npx playwright install chromium`.

## Structure

- `src/App.tsx` — routing, cart/favourites state, lazy page and section loading, per-route title and description.
- `src/components/` — UI sections, overlays, error boundary, brand marks.
- `src/pages/` — route pages (menu, story, gallery, contact, legal, 404).
- `src/hooks/` — smooth scroll, cursor parallax, dialog behaviour.
- `src/data/menuData.ts` — menu, gallery, story data and image paths.
- `src/data/qrTables.json` — public site URL, wings, and the table list used for QR codes. Edit the URL here when the live domain changes, then run `npm run generate:qr`.
- `src/lib/tables.ts`, `src/lib/channel.ts` — table lookup and QR links; WhatsApp and email message building.
- `src/pages/QrPage.tsx` — printable QR cards at `#qr`.
- `public/qr/` — generated QR PNG files and `qr-links.csv`.
- `scripts/` — image optimisation and the production-like test server.
- `public/` — `_headers`, robots, sitemap, favicon, social image.

## Before going live

- Contact notes, table requests and orders go out through the guest's WhatsApp (`https://wa.me/917075785440`). The WhatsApp number is set in `src/lib/channel.ts` (`WHATSAPP_NUMBER`). The email copy needs `VITE_WEB3FORMS_KEY`; the destination email is the one on the Web3Forms account, not in this repo.
- The contact form, table requests and cart orders all go out through the guest's WhatsApp (`https://wa.me/917075785440`) with the same optional email copy. The contact page still shows the `reservations@cravewick.in` address and phone as plain contact details. Table requests are still saved in browser storage only to block double booking on the same device.
- Footer social icons currently navigate to internal pages. Replace them with real Instagram, Facebook and YouTube URLs when available.
- `public/_headers` only works on hosts that support it (Netlify, Cloudflare Pages). Add the same headers on other hosts (for example Nginx or a CDN).
- Rebuild the CSP hash if the JSON-LD block in `index.html` changes:
  `node -e "const c=require('crypto'),fs=require('fs');const h=fs.readFileSync('dist/index.html','utf8').match(/<script type=\"application\/ld\+json\">([\s\S]*?)<\/script>/);console.log('sha256-'+c.createHash('sha256').update(h[1]).digest('base64'))"`
- The main JS chunk is about 170 kB gzipped (React, GSAP, Lenis). That is acceptable, but vendor chunking can reduce it further if needed.
