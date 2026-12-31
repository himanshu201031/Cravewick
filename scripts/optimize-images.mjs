/**
 * Generates optimised WebP copies of every site image.
 * Originals stay untouched (used for social previews).
 *
 * Usage: npm run optimize:images
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const imagesDir = path.join(root, 'src/assets/images');
const publicDir = path.join(root, 'public');

const MAX_WIDTH = 1600;
const QUALITY = 78;

async function run() {
  const files = fs
    .readdirSync(imagesDir)
    .filter((f) => /\.(jpe?g|png)$/i.test(f));

  let before = 0;
  let after = 0;

  for (const file of files) {
    const input = path.join(imagesDir, file);
    const output = path.join(imagesDir, file.replace(/\.(jpe?g|png)$/i, '.webp'));
    const isPng = /\.png$/i.test(file);

    const meta = await sharp(input).metadata();
    let pipeline = sharp(input);
    if (!isPng && meta.width && meta.width > MAX_WIDTH) {
      pipeline = pipeline.resize({ width: MAX_WIDTH, withoutEnlargement: true });
    }
    if (isPng) {
      pipeline = pipeline.webp({ quality: 86, alphaQuality: 90, effort: 5 });
    } else {
      pipeline = pipeline.webp({ quality: QUALITY, effort: 5 });
    }
    await pipeline.toFile(output);

    const inSize = fs.statSync(input).size;
    const outSize = fs.statSync(output).size;
    before += inSize;
    after += outSize;
    console.log(
      `${file} ${(inSize / 1024).toFixed(0)}KB -> ${(outSize / 1024).toFixed(0)}KB`
    );
  }

  // Social share card (1200x630 JPEG) from the hero image
  const ogSource = path.join(imagesDir, 'cravewick_hero_bg_1796477435018.jpg');
  if (fs.existsSync(ogSource)) {
    await sharp(ogSource)
      .resize(1200, 630, { fit: 'cover', position: 'centre' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(publicDir, 'og-image.jpg'));
    console.log('public/og-image.jpg generated');
  }

  console.log(
    `Total: ${(before / 1024 / 1024).toFixed(1)}MB -> ${(after / 1024 / 1024).toFixed(1)}MB`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
