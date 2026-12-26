import { getProductImageSources } from '@/components/Menu';
import { PRODUCTS } from '@/data/products';

// Charge les photos pendant l'écran de bienvenue, avec les mêmes tailles que le menu.
export function preloadProductImages() {
  PRODUCTS.forEach((product) => {
    const { src, srcSet } = getProductImageSources(product);
    const image = new Image();
    image.referrerPolicy = 'no-referrer';
    image.sizes = '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw';
    if (srcSet) image.srcset = srcSet;
    image.src = src;
  });
}
