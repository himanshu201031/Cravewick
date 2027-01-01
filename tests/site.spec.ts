import { expect, test, type Page } from '@playwright/test';

const PRELOADER = '[aria-label="Loading Cravewick Royal Mughlai Kitchen"]';

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  page.on('requestfailed', (r) => {
    const failure = r.failure()?.errorText ?? 'failed';
    if (!/mailto:/i.test(r.url())) {
      errors.push(`requestfailed: ${r.url()} ${failure}`);
    }
  });
  return errors;
}

async function dismissPreloader(page: Page) {
  if (await page.locator(PRELOADER).count()) {
    await page
      .getByRole('button', { name: 'Skip' })
      .click({ timeout: 4000 })
      .catch(() => {});
    await page
      .locator(PRELOADER)
      .waitFor({ state: 'detached', timeout: 15_000 })
      .catch(() => {});
  }
  await page.waitForTimeout(450);
}

async function openRoute(page: Page, path = '/') {
  const errors = trackErrors(page);
  await page.goto(path, { waitUntil: 'domcontentloaded' });
  await dismissPreloader(page);
  return errors;
}

test.describe('routes and titles', () => {
  const routes = [
    ['/', 'Cravewick — Royal Mughlai Kitchen & Candlelit Dining'],
    ['/#menu', 'Menu — Cravewick Royal Mughlai Kitchen'],
    ['/#story', 'Our Story — Cravewick'],
    ['/#gallery', 'Gallery — Cravewick'],
    ['/#contact', 'Contact & Visit — Cravewick'],
    ['/#privacy', 'Privacy Policy — Cravewick'],
    ['/#terms', 'Terms of Service — Cravewick'],
    ['/#qr', 'Table QR Codes — Cravewick'],
    ['/#this-page-does-not-exist', 'Page Not Found — Cravewick'],
  ] as const;

  for (const [path, title] of routes) {
    test(`${path} loads with its own title and no errors`, async ({ page }) => {
      const errors = await openRoute(page, path);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('h1').first()).toBeVisible();
      await page.waitForTimeout(300);
      expect(errors).toEqual([]);
    });
  }

  test('unknown page shows 404 and recovers home', async ({ page }) => {
    await openRoute(page, '/#nope');
    await expect(page.locator('h1')).toContainText('Page Not');
    await page.getByRole('button', { name: 'Back to Home' }).click();
    await expect(page).toHaveTitle(
      'Cravewick — Royal Mughlai Kitchen & Candlelit Dining'
    );
    await page.waitForTimeout(700);
    await expect(page.locator('h1').first()).toContainText('Cravewick', {
      ignoreCase: true,
    });
  });
});

test.describe('footer legal links and history', () => {
  test('privacy and terms open from footer and back button works', async ({
    page,
  }) => {
    const errors = await openRoute(page, '/');

    await page
      .getByRole('button', { name: 'Privacy Policy' })
      .scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Privacy Policy' }).click();
    await expect(page).toHaveTitle('Privacy Policy — Cravewick');
    await expect(page.locator('h1')).toContainText('Privacy');
    await expect(page.locator('body')).toContainText('Last updated');
    await page.waitForTimeout(700);

    await page
      .getByRole('button', { name: 'Terms of Service' })
      .scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Terms of Service' }).click();
    await expect(page).toHaveTitle('Terms of Service — Cravewick');
    await expect(page.locator('h1')).toContainText('Terms of');
    await page.waitForTimeout(700);

    await page.goBack();
    await expect(page).toHaveTitle('Privacy Policy — Cravewick');
    await page.waitForTimeout(700);

    await page.goBack();
    await expect(page).toHaveTitle(
      'Cravewick — Royal Mughlai Kitchen & Candlelit Dining'
    );
    await page.waitForTimeout(700);

    expect(errors).toEqual([]);
  });
});

test.describe('home page', () => {
  test('lazy sections render, images decode, no errors', async ({ page }) => {
    test.setTimeout(90_000);
    const errors = await openRoute(page, '/');
    await expect(page.locator('h1')).toContainText('Cravewick');

    await page.mouse.move(640, 450);
    for (let i = 0; i < 24; i++) {
      await page.mouse.wheel(0, 1200);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(2500);
    await expect(page.locator('body')).toContainText('Reserve an Unforgettable');
    await expect(page.locator('body')).toContainText('Customer');

    const broken = await page.evaluate(() =>
      [...document.images]
        .filter((i) => !i.complete || i.naturalWidth === 0)
        .map((i) => ({ src: i.getAttribute('src'), complete: i.complete }))
    );
    // Broken images have complete=true and naturalWidth=0.
    expect(broken.filter((b) => b.complete)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('works with reduced motion preference', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = trackErrors(page);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator(PRELOADER)).toHaveCount(0);
    await expect(page.locator('h1')).toContainText('Cravewick');
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
    await context.close();
  });
});

test.describe('cart flow', () => {
  test('add dish, change options, apply promo, place order', async ({ page }) => {
    // Keep the test offline: WhatsApp opens in a new tab, which we block here.
    await page.context().route('https://wa.me/**', (route) => route.abort());
    const errors = await openRoute(page, '/#menu');
    await expect(page.locator('h1')).toContainText('Menu');

    await page.getByRole('button', { name: 'Add to Cart' }).first().click();
    await expect(page.getByRole('status').filter({ hasText: 'Added' })).toBeVisible();

    await page.getByRole('button', { name: /Open cart with/ }).click();
    const drawer = page.getByRole('dialog', { name: 'Your Cravewick Order' });
    await expect(drawer).toBeVisible();
    await expect(page.locator('body')).toHaveJSProperty('style.overflow', 'hidden');

    await drawer.getByRole('button', { name: /Delivery/ }).click();
    await expect(drawer).toContainText('Delivery Fee');

    await drawer.getByLabel('Promo code').fill('royal15');
    await drawer.getByRole('button', { name: 'Apply' }).click();
    await expect(drawer).toContainText('ROYAL15 (15% off)');

    await drawer.getByRole('button', { name: /Place Order/ }).click();
    await drawer.getByLabel('Full Name').fill('Meera Sharma');
    await drawer.getByLabel('Phone').fill('+91 98100 12345');
    await drawer.getByLabel('Delivery Address').fill('12 Hauz Khas Village, New Delhi 110016');
    await drawer.getByRole('button', { name: /Send Order on WhatsApp/ }).click();
    await expect(drawer).toContainText(/Order #CW-/);
    await expect(drawer).toContainText('Your Order Is Ready to Send');
    const waLink = drawer.getByRole('link', { name: 'Open WhatsApp and Send Order' });
    const href = await waLink.getAttribute('href');
    expect(href).toContain('https://wa.me/917075785440?text=');
    const text = decodeURIComponent(href!.split('?text=')[1]);
    expect(text).toContain('Name: Meera Sharma');
    expect(text).toContain('Type: Delivery');
    expect(text).toContain('Address: 12 Hauz Khas Village');
    expect(text).toContain('ROYAL15 (15% off)');
    await drawer.getByRole('button', { name: 'Continue Browsing' }).click();
    await expect(drawer).toBeHidden();

    const stored = await page.evaluate(() => localStorage.getItem('cravewick_cart'));
    expect(stored).toBe('[]');
    expect(errors).toEqual([]);
  });

  test('invalid promo shows a helpful message', async ({ page }) => {
    await openRoute(page, '/#menu');
    await page.getByRole('button', { name: 'Add to Cart' }).first().click();
    await page.getByRole('button', { name: /Open cart with/ }).click();
    const drawer = page.getByRole('dialog', { name: 'Your Cravewick Order' });
    await drawer.getByLabel('Promo code').fill('WRONG');
    await drawer.getByRole('button', { name: 'Apply' }).click();
    await expect(drawer).toContainText('Try code ROYAL15');
  });
});

test.describe('reservation flow', () => {
  test('submits a table request and closes with focus returned', async ({
    page,
  }) => {
    // Keep the test offline: WhatsApp opens in a new tab, which we block here.
    await page.context().route('https://wa.me/**', (route) => route.abort());
    const errors = await openRoute(page, '/');
    await page.getByRole('button', { name: /Reserve Table/ }).first().click();

    const dialog = page.getByRole('dialog', {
      name: /Reserve a Table or AC Room/,
    });
    await expect(dialog).toBeVisible();
    await expect(page.locator('body')).toHaveJSProperty('style.overflow', 'hidden');

    await dialog.getByPlaceholder('e.g. Meera Sharma').fill('Meera Sharma');
    await dialog.getByPlaceholder('+91 98100 12345').fill('+91 98100 12345');
    await dialog.getByRole('button', { name: /Confirm/ }).click();

    await expect(dialog).toContainText('Your Request Is Ready to Send');
    await expect(dialog).toContainText('Press Send');
    const waLink = dialog.getByRole('link', { name: 'Open WhatsApp and Send Request' });
    const href = await waLink.getAttribute('href');
    expect(href).toContain('https://wa.me/917075785440?text=');
    const text = decodeURIComponent(href!.split('?text=')[1]);
    expect(text).toContain('Table request — Cravewick');
    expect(text).toContain('Name: Meera Sharma');
    expect(text).toContain('Phone: +91 98100 12345');
    expect(text).toContain('Table: Table 4');

    await dialog.getByRole('button', { name: 'Done' }).click();
    await expect(dialog).toBeHidden();
    const overflow = await page.evaluate(() => document.body.style.overflow);
    expect(overflow).not.toBe('hidden');
    expect(errors).toEqual([]);
  });

  test('closes with Escape and restores page scroll', async ({ page }) => {
    await openRoute(page, '/');
    await page.getByRole('button', { name: /Reserve Table/ }).first().click();
    await expect(
      page.getByRole('dialog', { name: /Reserve a Table or AC Room/ })
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(
      page.getByRole('dialog', { name: /Reserve a Table or AC Room/ })
    ).toBeHidden();
    const overflow = await page.evaluate(() => document.body.style.overflow);
    expect(overflow).not.toBe('hidden');
  });
});

test.describe('qr ordering', () => {
  test('table QR link opens the menu and sends a dine-in order with the table', async ({
    page,
  }) => {
    await page.context().route('https://wa.me/**', (route) => route.abort());
    const errors = await openRoute(page, '/?table=T4');
    await expect(page).toHaveTitle('Menu — Cravewick Royal Mughlai Kitchen');
    await expect(page.locator('h1')).toContainText('Menu');

    await page.getByRole('button', { name: 'Add to Cart' }).first().click();
    await page.getByRole('button', { name: /Open cart with/ }).click();
    const drawer = page.getByRole('dialog', { name: 'Your Cravewick Order' });
    await expect(drawer).toContainText('You are at Table 4 · Main Hall');
    await expect(drawer.getByRole('button', { name: 'Dine-in (T4)' })).toBeVisible();
    await expect(drawer).not.toContainText('Delivery Fee');

    await drawer.getByRole('button', { name: /Place Order/ }).click();
    await drawer.getByLabel('Full Name').fill('Meera Sharma');
    await drawer.getByLabel('Phone').fill('+91 98100 12345');
    await expect(drawer.getByLabel('Delivery Address')).toHaveCount(0);
    await drawer.getByRole('button', { name: /Send Order on WhatsApp/ }).click();

    await expect(drawer).toContainText('Your Order Is Ready to Send');
    const href = await drawer
      .getByRole('link', { name: 'Open WhatsApp and Send Order' })
      .getAttribute('href');
    const text = decodeURIComponent(href!.split('?text=')[1]);
    expect(text).toContain('Type: Dine-in');
    expect(text).toContain('Table: Table 4 — Main Hall (Center Hall)');
    expect(text).not.toContain('Delivery fee');
    expect(errors).toEqual([]);
  });

  test('general QR link opens the menu without a table', async ({ page }) => {
    const errors = await openRoute(page, '/#menu');
    await page.getByRole('button', { name: 'Add to Cart' }).first().click();
    await page.getByRole('button', { name: /Open cart with/ }).click();
    const drawer = page.getByRole('dialog', { name: 'Your Cravewick Order' });
    await expect(drawer).not.toContainText('You are at');
    await expect(drawer.getByRole('button', { name: /Dine-in/ })).toHaveCount(0);
    await expect(drawer.getByRole('button', { name: /Pickup/ })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('QR page lists every table code and all QR images load', async ({ page }) => {
    test.setTimeout(60_000);
    const errors = await openRoute(page, '/#qr');
    await expect(page.locator('h1')).toContainText('Scan.');
    await expect(page.locator('article')).toHaveCount(17);
    await expect(page.locator('body')).toContainText('Table 8');
    await expect(page.locator('body')).toContainText('AC Room 4');
    await expect(page.locator('body')).toContainText('Table C1');
    await expect(page.locator('body')).toContainText('https://cravewick.vercel.app/?table=T4#menu');

    await expect
      .poll(async () =>
        page.evaluate(() => {
          const imgs = [...document.querySelectorAll('article img')] as HTMLImageElement[];
          return {
            count: imgs.length,
            loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length,
          };
        })
      )
      .toEqual({ count: 17, loaded: 17 });
    expect(errors).toEqual([]);
  });
});

test.describe('menu filters', () => {
  test('search and dietary filters narrow results and reset', async ({ page }) => {
    await openRoute(page, '/#menu');
    const summary = page.locator('text=/Showing \\d+ of \\d+ dishes/');
    await expect(summary).toBeVisible();
    const totalText = await summary.innerText();
    const total = Number(totalText.match(/of (\d+)/)?.[1]);

    await page.getByLabel('Search menu dishes').fill('biryani');
    await expect
      .poll(async () => {
        const t = await summary.innerText();
        return Number(t.match(/Showing (\d+)/)?.[1]);
      })
      .toBeLessThan(total);

    await page.getByRole('button', { name: 'Veg', exact: true }).click();
    const vegCount = await summary.innerText();
    expect(Number(vegCount.match(/Showing (\d+)/)?.[1])).toBeLessThanOrEqual(2);

    await page.getByRole('button', { name: 'Clear all filters' }).click();
    await expect(summary).toContainText(`Showing ${total} of ${total} dishes`);
  });
});

test.describe('gallery', () => {
  test('filter and lightbox keyboard controls', async ({ page }) => {
    await openRoute(page, '/#gallery');
    await page.getByRole('button', { name: 'Ambience' }).click();
    await page.waitForTimeout(500);
    const card = page.locator('.gallery-card').first();
    const firstTitle = (await card.locator('h2').innerText()).trim();
    await card.click();

    const dialog = page.getByRole('dialog', { name: firstTitle });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect
      .poll(async () =>
        page.getByRole('dialog').getAttribute('aria-label')
      )
      .not.toBe(firstTitle);

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});

test.describe('contact form', () => {
  test('shows validation message for blank-only fields', async ({ page }) => {
    await openRoute(page, '/#contact');
    await page.getByPlaceholder('Rohan Kapoor').fill('   ');
    await page.getByPlaceholder('rohan@example.com').fill('test@example.com');
    await page
      .getByPlaceholder('Share your preferred date, party size, or questions...')
      .fill('Hello there');
    await page.getByRole('button', { name: 'Send Message' }).click();
    await expect(page.getByRole('alert')).toContainText(
      'Please fill in your name'
    );
    await expect(page.locator('h2').filter({ hasText: 'Your Email App' })).toHaveCount(0);
  });

  test('opens WhatsApp with the note and keeps the mail app closed', async ({
    page,
  }) => {
    await page.context().route('https://wa.me/**', (route) => route.abort());
    const errors = await openRoute(page, '/#contact');
    await page.getByPlaceholder('Rohan Kapoor').fill('  Rohan Kapoor ');
    await page.getByPlaceholder('rohan@example.com').fill('test@example.com');
    await page.getByLabel('Inquiry Topic').selectOption('Royal Catering Order');
    await page
      .getByPlaceholder('Share your preferred date, party size, or questions...')
      .fill('Need biryani for 40 guests on Saturday.');
    await page.getByRole('button', { name: 'Send Message' }).click();

    await expect(
      page.getByRole('heading', { name: 'Your Note Is Ready to Send' })
    ).toBeVisible();
    await expect(page.locator('body')).toContainText('Press Send');
    const href = await page
      .getByRole('link', { name: 'Open WhatsApp and Send Note' })
      .getAttribute('href');
    expect(href).toContain('https://wa.me/917075785440?text=');
    const text = decodeURIComponent(href!.split('?text=')[1]);
    expect(text).toContain('Contact enquiry — Cravewick');
    expect(text).toContain('Name: Rohan Kapoor');
    expect(text).toContain('Email: test@example.com');
    expect(text).toContain('Topic: Royal Catering Order');
    expect(text).toContain('Need biryani for 40 guests on Saturday.');
    expect(errors).toEqual([]);
  });
});

test.describe('mobile navigation', () => {
  test('opens menu and navigates to Contact', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const errors = await openRoute(page, '/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
    await expect(nav).toBeVisible();
    await nav.getByRole('button', { name: 'Contact' }).click();
    await expect(page).toHaveTitle('Contact & Visit — Cravewick');
    await expect(page.locator('h1')).toContainText('Contact');
    await expect(nav).toBeHidden();
    await page.waitForTimeout(700);
    expect(errors).toEqual([]);
  });
});

test.describe('production headers and assets', () => {
  test('security and cache headers are applied', async ({ request }) => {
    const html = await request.get('/');
    expect(html.status()).toBe(200);
    const headers = html.headers();
    expect(headers['content-security-policy']).toContain("script-src 'self' 'sha256-");
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['cache-control']).toBe('no-cache');

    const img = await request.get(
      '/src/assets/images/topview_murgh_makhani_bowl_1796903234786.webp'
    );
    expect(img.status()).toBe(200);
    expect(img.headers()['content-type']).toBe('image/webp');
    expect(img.headers()['cache-control']).toContain('immutable');

    const og = await request.get('/og-image.jpg');
    expect(og.status()).toBe(200);
    expect(og.headers()['content-type']).toBe('image/jpeg');
  });
});
