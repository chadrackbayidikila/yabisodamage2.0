import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const productsPath = path.join(root, 'src/data/products.ts');
const outputDir = path.join(root, 'public/images/products');
const generatedPath = path.join(root, 'src/data/product-images.generated.ts');

const source = await readFile(productsPath, 'utf8');
const products = [...source.matchAll(/\bid:\s*(\d+),(?:(?!\bid:)[\s\S]){0,900}?image:\s*(['"])(https?:\/\/[^'"]+)\2/g)]
  .map((match) => ({ id: Number(match[1]), url: match[3] }));

await mkdir(outputDir, { recursive: true });

const optimizedByUrl = new Map();
const imageMap = {};
let optimizedCount = 0;

async function optimize(url) {
  if (optimizedByUrl.has(url)) return optimizedByUrl.get(url);

  const task = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18000);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'image/avif,image/webp,image/*,*/*;q=0.8' },
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.startsWith('image/')) throw new Error('Réponse non-image');

      const buffer = Buffer.from(await response.arrayBuffer());
      if (!buffer.length || buffer.length > 12 * 1024 * 1024) {
        throw new Error('Taille de fichier invalide');
      }

      const key = createHash('sha256').update(buffer).digest('hex').slice(0, 14);
      const small = path.join(outputDir, `${key}-480.webp`);
      const large = path.join(outputDir, `${key}-800.webp`);

      await Promise.all([
        sharp(buffer).rotate().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 74, effort: 4 }).toFile(small),
        sharp(buffer).rotate().resize({ width: 800, withoutEnlargement: true }).webp({ quality: 78, effort: 4 }).toFile(large),
      ]);

      optimizedCount += 1;
      return {
        src: `/images/products/${key}-800.webp`,
        srcSet: `/images/products/${key}-480.webp 480w, /images/products/${key}-800.webp 800w`,
      };
    } finally {
      clearTimeout(timeout);
    }
  })().catch((error) => {
    console.warn(`[product-images] Image conservée en source externe: ${url} — ${error.message}`);
    return null;
  });

  optimizedByUrl.set(url, task);
  return task;
}

for (let index = 0; index < products.length; index += 4) {
  const batch = products.slice(index, index + 4);
  await Promise.all(batch.map(async ({ id, url }) => {
    const optimized = await optimize(url);
    if (optimized) imageMap[id] = optimized;
  }));
}

const generated = `// Généré automatiquement par scripts/optimize-product-images.mjs.
export const PRODUCT_IMAGE_SOURCES: Record<number, { src: string; srcSet: string }> = ${JSON.stringify(imageMap, null, 2)};
`;
await writeFile(generatedPath, generated, 'utf8');

console.log(`[product-images] ${optimizedCount} source(s) optimisée(s), ${Object.keys(imageMap).length}/${products.length} produit(s) servis localement.`);
