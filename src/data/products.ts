export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: CategoryId;
  badge?: string;
  partner?: string;
  srcSet?: string;
};

export type CategoryId = 'pizzas' | 'plats' | 'boissons' | 'patisserie';

export type DeliveryInfo = {
  isFree: boolean;
  label: 'Livraison : GRATUITE' | 'Livraison : À calculer selon le quartier';
  helper: 'Livraison incluse' | 'Frais de livraison à calculer selon votre quartier.';
};

export const CATEGORIES: { id: 'all' | CategoryId; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'pizzas', label: 'Pizzas' },
  { id: 'plats', label: 'Plats & Grillades' },
  { id: 'boissons', label: 'Boissons' },
  { id: 'patisserie', label: 'Pâtisserie' },
];

const CANDY = 'Les gourmandises de Candy';
const EIFFEL = 'Eiffel_K service';
const JOLVIE = 'Les délices de Jolvie';

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Pizza Margherita',
    description: 'Sauce tomate maison, mozzarella fondante & herbes',
    price: 2599,
    image:
      'https://images.pexels.com/photos/6223177/pexels-photo-6223177.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'pizzas',
    partner: CANDY,
    badge: 'Best-seller',
  },
  {
    id: 2,
    name: 'Pizza Poulet & Poivron',
    description: 'Émincé de poulet mariné, poivrons croquants & double fromage',
    price: 3099,
    image:
      'https://images.pexels.com/photos/5175516/pexels-photo-5175516.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'pizzas',
    partner: CANDY,
  },
  {
    id: 3,
    name: 'Pizza Viande Hachée & Oignons',
    description: 'Viande hachée épicée, oignons fondants & mozzarella',
    price: 3099,
    image:
      'https://images.pexels.com/photos/11710526/pexels-photo-11710526.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'pizzas',
    partner: CANDY,
  },
  {
    id: 4,
    name: 'Pizza Thon & Oignon',
    description: 'Thon savoureux, rondelles d’oignons frais & fromage gratiné',
    price: 3099,
    image:
      'https://images.pexels.com/photos/5639961/pexels-photo-5639961.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'pizzas',
    partner: CANDY,
  },
  {
    id: 5,
    name: 'Yaourt Maison au Chocolat',
    description: 'Onctueux, riche en cacao, servi bien frais',
    price: 1000,
    image:
      'https://images.pexels.com/photos/7828569/pexels-photo-7828569.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    badge: 'Fait maison',
    partner: EIFFEL,
  },
  {
    id: 6,
    name: 'Yaourt Maison au Couscous (Thiakry)',
    description: 'Douceur traditionnelle crémeuse et vanillée',
    price: 1000,
    image:
      'https://images.pexels.com/photos/15794012/pexels-photo-15794012.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: EIFFEL,
  },
  {
    id: 7,
    name: 'Spaghettis viande',
    description: 'Spaghettis généreux, viande mijotée et sauce maison',
    price: 1599,
    image:
      'https://images.pexels.com/photos/34382330/pexels-photo-34382330.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'plats',
    partner: EIFFEL,
  },
  {
    id: 8,
    name: 'Riz viande',
    description: 'Riz parfumé accompagné de viande tendre et assaisonnée',
    price: 1599,
    image: '/images/riz-viande-800.webp',
    srcSet: '/images/riz-viande-480.webp 480w, /images/riz-viande-800.webp 800w',
    category: 'plats',
    partner: EIFFEL,
  },
  {
    id: 9,
    name: 'Couscous viande',
    description: 'Couscous moelleux, viande savoureuse et légumes fondants',
    price: 2099,
    image: '/images/couscous-viande-800.webp',
    srcSet: '/images/couscous-viande-480.webp 480w, /images/couscous-viande-800.webp 800w',
    category: 'plats',
    partner: EIFFEL,
  },
  {
    id: 10,
    name: 'Banane viande',
    description: 'Bananes plantain dorées et viande généreusement assaisonnée',
    price: 2099,
    image: '/images/banane-viande-800.webp',
    srcSet: '/images/banane-viande-480.webp 480w, /images/banane-viande-800.webp 800w',
    category: 'plats',
    badge: 'Spécialité',
    partner: EIFFEL,
  },
  {
    id: 11,
    name: 'Atiéké – petite portion',
    description: 'Atiéké frais servi avec une portion généreuse de poulet',
    price: 1599,
    image: '/images/atieke-petite-800.webp',
    srcSet: '/images/atieke-petite-480.webp 480w, /images/atieke-petite-800.webp 800w',
    category: 'plats',
    partner: EIFFEL,
  },
  {
    id: 12,
    name: 'Atiéké – grande portion',
    description: 'Grande portion d’atiéké frais et poulet savoureux',
    price: 2099,
    image: '/images/atieke-grande-800.webp',
    srcSet: '/images/atieke-grande-480.webp 480w, /images/atieke-grande-800.webp 800w',
    category: 'plats',
    partner: EIFFEL,
  },
  {
    id: 13,
    name: 'Jus de gingembre',
    description: 'Jus maison frais et relevé, servi bien frais',
    price: 100,
    image:
      'https://images.pexels.com/photos/15267076/pexels-photo-15267076.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: EIFFEL,
  },
  {
    id: 14,
    name: 'Jus de bissap',
    description: 'Bissap frais, parfumé et légèrement sucré',
    price: 100,
    image:
      'https://images.pexels.com/photos/15267076/pexels-photo-15267076.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: EIFFEL,
  },
  {
    id: 15,
    name: 'Fanta',
    description: 'Canette pétillante à l’orange, servie fraîche',
    price: 500,
    image:
      'https://images.pexels.com/photos/37172752/pexels-photo-37172752.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: EIFFEL,
  },
  {
    id: 16,
    name: 'Coca-Cola',
    description: 'Boisson pétillante iconique, servie bien fraîche',
    price: 500,
    image:
      'https://images.pexels.com/photos/4113660/pexels-photo-4113660.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: EIFFEL,
  },
  {
    id: 17,
    name: 'Reaktor',
    description: 'Boisson énergisante servie glacée',
    price: 500,
    image:
      'https://images.pexels.com/photos/15267076/pexels-photo-15267076.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: EIFFEL,
  },
  {
    id: 18,
    name: 'Orangina',
    description: 'Boisson pétillante à l’orange avec pulpe',
    price: 500,
    image:
      'https://images.pexels.com/photos/37172752/pexels-photo-37172752.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: EIFFEL,
  },
  {
    id: 19,
    name: 'Vody',
    description: 'Boisson fraîche à déguster bien glacée',
    price: 1000,
    image:
      'https://images.pexels.com/photos/15267076/pexels-photo-15267076.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: EIFFEL,
  },
  {
    id: 20,
    name: 'Gâteaux événementiels',
    description: 'Dès 5 000 FCFA. Sur commande et personnalisé selon vos envies.',
    price: 5000,
    image: 'https://images.unsplash.com/photo-1545696563-af8f6ec2295a?auto=format&fit=crop&w=1200&q=85',
    category: 'patisserie',
    partner: CANDY,
    badge: 'Sur commande',
  },
  {
    id: 21,
    name: 'Entremets chocolat',
    description: 'Entremets gourmand au chocolat',
    price: 500,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85',
    category: 'patisserie',
    partner: CANDY,
  },
  {
    id: 22,
    name: 'Entremets fraise',
    description: 'Entremets gourmand à la fraise',
    price: 500,
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1200&q=85',
    category: 'patisserie',
    partner: CANDY,
  },
  {
    id: 23,
    name: 'Entremets banane',
    description: 'Entremets gourmand à la banane',
    price: 500,
    image: 'https://static.wixstatic.com/media/446aef_c197532ed1404867847efb53fbfd2da8~mv2.jpg/v1/fill/w_980%2Ch_1307%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/446aef_c197532ed1404867847efb53fbfd2da8~mv2.jpg',
    category: 'patisserie',
    partner: CANDY,
  },
  {
    id: 24,
    name: 'Bûche',
    description: 'Dès 3 000 FCFA',
    price: 3000,
    image: 'https://fr-chatelaine.mblycdn.com/uploads/frch/2024/12/Buche-noel-chocolat_800.jpg',
    category: 'patisserie',
    partner: CANDY,
  },
  {
    id: 25,
    name: 'Donuts',
    description: 'Dès 1 000 FCFA',
    price: 1000,
    image: 'https://images.unsplash.com/photo-1618411640018-972400a01458?auto=format&fit=crop&w=1200&q=85',
    category: 'patisserie',
    partner: CANDY,
  },
  {
    id: 26,
    name: 'Glace à tige',
    description: 'Dès 150 FCFA',
    price: 150,
    image: 'https://images.unsplash.com/photo-1560008581-09826d1de69e?auto=format&fit=crop&w=1200&q=85',
    category: 'patisserie',
    partner: CANDY,
  },
  {
    id: 27,
    name: 'Brioches',
    description: 'Dès 1 000 FCFA',
    price: 1000,
    image: 'https://uploads.lebonbon.fr/source/2025/april/2076398/shutterstock-2478652623_2_1200.jpg',
    category: 'patisserie',
    partner: CANDY,
  },
  {
    id: 28,
    name: 'Petits pains et brioche tressée',
    description: 'Dès 1 000 FCFA',
    price: 1000,
    image: 'https://images.unsplash.com/photo-1552302094-91d111d7aad0?auto=format&fit=crop&fm=jpg&q=85&w=1200',
    category: 'patisserie',
    partner: CANDY,
  },
  {
    id: 29,
    name: 'Madeleines',
    description: 'Dès 1 000 FCFA',
    price: 1000,
    image: 'https://static.showit.co/400/luquD2gMQ2SIghSd2G2jbg/242160/french-madeleines-french-vanilla-photography.jpg',
    category: 'patisserie',
    partner: CANDY,
  },
  {
    id: 30,
    name: 'Brioches – lot de 50',
    description: 'Commande en gros uniquement',
    price: 2250,
    image: 'https://uploads.lebonbon.fr/source/2025/april/2076398/shutterstock-2478652623_2_1200.jpg',
    category: 'patisserie',
    partner: CANDY,
    badge: 'En gros',
  },
  {
    id: 31,
    name: 'Cornets gaufrés – lot de 50',
    description: 'Commande en gros uniquement',
    price: 5000,
    image: 'https://images.pexels.com/photos/4916688/pexels-photo-4916688.jpeg?auto=compress&cs=tinysrgb&w=1200',
    category: 'patisserie',
    partner: CANDY,
    badge: 'En gros',
  },
  {
    id: 32,
    name: 'Cuisse de poulet, bananes et riz',
    description: 'Préparé par Les délices de Jolvie',
    price: 2099,
    image: '/images/jolvie-bananes.webp',
    category: 'plats',
    partner: JOLVIE,
  },
  {
    id: 33,
    name: 'Cuisse de poulet et bananes',
    description: 'Préparé par Les délices de Jolvie',
    price: 2099,
    image: '/images/jolvie-bananes.webp',
    category: 'plats',
    partner: JOLVIE,
  },
  {
    id: 34,
    name: 'Cuisse de poulet et riz',
    description: 'Préparé par Les délices de Jolvie',
    price: 2099,
    image: '/images/jolvie-poulet.webp',
    category: 'plats',
    partner: JOLVIE,
  },
  {
    id: 35,
    name: 'Cuisse de poulet et manioc',
    description: 'Préparé par Les délices de Jolvie',
    price: 2099,
    image: '/images/jolvie-poulet.webp',
    category: 'plats',
    partner: JOLVIE,
  },
  {
    id: 36,
    name: 'Spaghettis, viande ou poulet',
    description: 'Préparé par Les délices de Jolvie',
    price: 2099,
    image: 'https://images.pexels.com/photos/34382330/pexels-photo-34382330.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'plats',
    partner: JOLVIE,
  },
  {
    id: 37,
    name: 'Poulet mayo',
    description: 'Préparé par Les délices de Jolvie',
    price: 3099,
    image: '/images/jolvie-mayo.webp',
    category: 'plats',
    partner: JOLVIE,
  },
  {
    id: 38,
    name: 'Riz composé',
    description: 'Préparé par Les délices de Jolvie',
    price: 2599,
    image: '/images/jolvie-riz.webp',
    category: 'plats',
    partner: JOLVIE,
  },
  {
    id: 39,
    name: 'Salade composée',
    description: 'Préparé par Les délices de Jolvie',
    price: 2099,
    image: '/images/jolvie-salade.webp',
    category: 'plats',
    partner: JOLVIE,
  },
  {
    id: 40,
    name: 'Bissap – 0,5 L',
    description: 'Boisson des délices de Jolvie',
    price: 300,
    image: 'https://images.pexels.com/photos/15267076/pexels-photo-15267076.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: JOLVIE,
  },
  {
    id: 41,
    name: 'Bissap – 1,5 L',
    description: 'Boisson des délices de Jolvie',
    price: 700,
    image: 'https://images.pexels.com/photos/15267076/pexels-photo-15267076.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: JOLVIE,
  },
  {
    id: 42,
    name: 'Gingembre – 0,5 L',
    description: 'Boisson des délices de Jolvie',
    price: 300,
    image: '/images/jolvie-jus.webp',
    category: 'boissons',
    partner: JOLVIE,
  },
  {
    id: 43,
    name: 'Gingembre – 1,5 L',
    description: 'Boisson des délices de Jolvie',
    price: 700,
    image: '/images/jolvie-jus.webp',
    category: 'boissons',
    partner: JOLVIE,
  },
  {
    id: 44,
    name: 'Yaourt',
    description: 'Boisson des délices de Jolvie',
    price: 100,
    image: 'https://images.pexels.com/photos/7828569/pexels-photo-7828569.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    partner: JOLVIE,
  },
];

export const WHATSAPP_NUMBER = '242066869256';

export const QUARTIERS = [
  'Centre-Ville',
  'Poto-Poto',
  'Bacongo',
  'Moungali',
  'Ouenzé',
  'Talangaï',
  'Makélékélé',
  'Mfilou',
  'Djiri',
];

export const PAYMENT_METHODS = [
  { id: 'mtn', label: 'MTN MoMo' },
  { id: 'airtel', label: 'Airtel Money' },
  { id: 'cash_on_delivery', label: 'Paiement à la livraison (espèces)' },
  { id: 'orange', label: 'Orange Money' },
  { id: 'card', label: 'Carte bancaire' },
  { id: 'wave', label: 'Wave' },
  { id: 'moov', label: 'Moov Money' },
  { id: 'crypto', label: 'Crypto / Stablecoin' },
  { id: 'other', label: 'Autre moyen proposé par SasPay' },
];

// La livraison est payante pour toutes les commandes.
export function getDeliveryInfo(_products: Product[]): DeliveryInfo {
  void _products;
  return {
    isFree: false,
    label: 'Livraison : À calculer selon le quartier',
    helper: 'Frais de livraison à calculer selon votre quartier.',
  };
}

export function formatFCFA(amount: number): string {
  return `${amount.toLocaleString('fr-FR')} FCFA`;
}

// Délai annoncé au client. Le gâteau événementiel (n° 20) se commande à l’avance.
export const prepDelay = (product: Product) =>
  product.id === 20 ? 'Sur commande'
    : product.partner === JOLVIE && product.category === 'plats' ? 'Sur réservation'
    : product.category === 'patisserie' ? 'Livré en 3 h (préparation)'
    : 'Livraison en 45 min';
