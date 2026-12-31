// Generate QR code PNG files for every table and one general QR code.
// Usage: node scripts/generate-qr.mjs [--base https://example.com/] [--out public/qr]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/qrTables.json'), 'utf8')
);

const args = process.argv.slice(2);
function argValue(name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

let base = (argValue('--base') ?? data.siteUrl).trim();
if (!base.endsWith('/')) base += '/';
const outDir = path.resolve(root, argValue('--out') ?? 'public/qr');

fs.mkdirSync(outDir, { recursive: true });

const options = {
  errorCorrectionLevel: 'M',
  margin: 2,
  width: 720,
  color: { dark: '#24110E', light: '#FFFFFF' },
};

const targets = [
  { file: 'general.png', url: `${base}#menu`, label: 'General menu QR' },
  ...data.tables.map((t) => ({
    file: `table-${t.id}.png`,
    url: `${base}?table=${encodeURIComponent(t.id)}#menu`,
    label: `${t.label} (${t.wing})`,
  })),
];

const lines = ['url,file,label'];
for (const target of targets) {
  await QRCode.toFile(path.join(outDir, target.file), target.url, options);
  lines.push(`${target.url},${target.file},${target.label}`);
}
fs.writeFileSync(path.join(outDir, 'qr-links.csv'), lines.join('\n') + '\n');

console.log(`Base URL: ${base}`);
console.log(`Wrote ${targets.length} QR codes to ${path.relative(root, outDir)}`);
