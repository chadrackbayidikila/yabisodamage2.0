import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

// Fork and knife app icon, centered in the maskable safe area.
// Brand gradient: emerald green through fresh green to warm orange.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<defs>
  <linearGradient id="brand" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#047857"/>
    <stop offset="48%" stop-color="#65A30D"/>
    <stop offset="100%" stop-color="#F97316"/>
  </linearGradient>
</defs>
<rect width="512" height="512" fill="url(#brand)"/>
<g fill="#fff">
<path d="M151 120h14v77h15v-77h14v77h15v-77h14v91c0 23-13 39-29 44v133a14 14 0 0 1-28 0V255c-17-5-29-21-29-44v-91z"/>
<path d="M337 120c-39 18-58 67-58 125v32h27v111a14 14 0 0 0 28 0V120z"/>
</g></svg>`;
mkdirSync('public/icons', { recursive: true });
for (const size of [180, 192, 512]) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile('public/icons/icon-' + size + '.png');
}
await sharp(Buffer.from(svg)).resize(512, 512).png().toFile('public/icons/maskable-512.png');
