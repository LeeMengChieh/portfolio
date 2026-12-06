// Convert every .jpg / .jpeg / .png under public/imgs to a .webp copy next to it.
// Originals are kept. Already-converted (and up-to-date) files are skipped.
// Usage: npm run webp
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const ROOT = 'public/imgs';
const QUALITY = 80;

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });

let converted = 0, skipped = 0, before = 0, after = 0;

for (const file of walk(ROOT)) {
  if (!/\.(jpe?g|png)$/i.test(file)) continue;
  const out = file.replace(/\.(jpe?g|png)$/i, '.webp');
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(file).mtimeMs) {
    skipped++;
    continue;
  }
  await sharp(file).webp({ quality: QUALITY }).toFile(out);
  before += fs.statSync(file).size;
  after += fs.statSync(out).size;
  converted++;
}

const mb = (n) => (n / 1024 / 1024).toFixed(2) + ' MB';
console.log(`converted ${converted}, skipped ${skipped}`);
if (converted) console.log(`${mb(before)} -> ${mb(after)} (-${Math.round((1 - after / before) * 100)}%)`);
