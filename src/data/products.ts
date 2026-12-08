export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: CategoryId;
  badge?: string;
};

export type CategoryId = 'pizzas' | 'yaourts' | 'plats' | 'boissons';

export const CATEGORIES: { id: 'all' | CategoryId; label: string }[] = [
  { id: 'all', label: 'Tout' },
  { id: 'pizzas', label: 'Pizzas' },
  { id: 'yaourts', label: 'Yaourts Maison' },
  { id: 'plats', label: 'Plats & Grillades' },
  { id: 'boissons', label: 'Boissons LOCO' },
];

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Pizza Margherita',
    description: 'Sauce tomate maison, mozzarella fondante & herbes',
    price: 2599,
    image:
      'https://images.pexels.com/photos/6223177/pexels-photo-6223177.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'pizzas',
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
  },
  {
    id: 3,
    name: 'Pizza Viande Hachée & Oignons',
    description: 'Viande hachée épicée, oignons fondants & mozzarella',
    price: 3099,
    image:
      'https://images.pexels.com/photos/11710526/pexels-photo-11710526.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'pizzas',
  },
  {
    id: 4,
    name: 'Pizza Thon & Oignon',
    description: 'Thon savoureux, rondelles d’oignons frais & fromage gratiné',
    price: 3099,
    image:
      'https://images.pexels.com/photos/5639961/pexels-photo-5639961.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'pizzas',
  },
  {
    id: 5,
    name: 'Yaourt Maison au Chocolat',
    description: 'Onctueux, riche en cacao, servi bien frais',
    price: 1000,
    image:
      'https://images.pexels.com/photos/7828569/pexels-photo-7828569.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'yaourts',
    badge: 'Fait maison',
  },
  {
    id: 6,
    name: 'Yaourt Maison au Couscous (Thiakry)',
    description: 'Douceur traditionnelle crémeuse et vanillée',
    price: 1000,
    image:
      'https://images.pexels.com/photos/15794012/pexels-photo-15794012.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'yaourts',
  },
  {
    id: 7,
    name: 'Canette LOCO Vodka Energy (250ml)',
    description: 'Le cocktail N°1 servi glacé',
    price: 1000,
    image:
      'https://images.pexels.com/photos/17423286/pexels-photo-17423286.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'boissons',
    badge: '18+',
  },
  {
    id: 8,
    name: 'Poulet Braisé + Alloco',
    description: 'Demi-poulet épicé maison & bananes plantains dorées',
    price: 3500,
    image:
      'https://images.pexels.com/photos/27556985/pexels-photo-27556985.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'plats',
    badge: 'Spécialité',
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
  { id: 'cash', label: 'Espèces à la livraison' },
  { id: 'mtn', label: 'MTN MoMo' },
  { id: 'airtel', label: 'Airtel Money' },
];

export function formatFCFA(amount: number): string {
  return `${amount.toLocaleString('fr-FR')} FCFA`;
}
