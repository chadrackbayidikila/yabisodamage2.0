# Project memory

## Product intent & audience

- YA BISO DAMAGE : plateforme de livraison express de repas (pizzas, plats, yaourts artisanaux, boissons) à Brazzaville, Congo.
- Cible : étudiants, travailleurs de bureau, familles, soirées entre amis.
- Conversion via WhatsApp (+242 06 686 9256) avec récap structuré, GPS et choix du quartier/paiement ; le client envoie lui-même le message prérempli.

## Brand personality & voice

- Chaleureux, énergique, fierté locale congolaise ; ton dynamique et accessible.
- Fondée par Chadrack BAYIDIKILA (Fondateur & CEO) — storytelling valorisant la jeunesse et les artisans locaux.

## Visual design & UX direction

- Design validé par le client — aucune refonte demandée ; préserver couleurs, structure, présentation et fonctionnalités existantes lors des mises à jour (règle réaffirmée pour le footer).
- Dark luxueux : fonds #070b09 / #0f1713, cartes glassmorphism, dégradé signature Vert Émeraude (#15803d) → Orange Vif (#ea580c), accents dorés (#f59e0b). Polices : Sora + Inter.
- Animations Framer Motion : scroll reveal, parallaxe subtile, 3D tilt + hover glow sur cartes, badge panier animé, filtres à pilule glissante, marquee promo.
- Sections : navbar sticky glass, hero avec titre en dégradé animé, catalogue filtré, « Comment ça marche », histoire, footer.
- Panier : drawer latéral, quantités, totaux FCFA, quartier (9 prédéfinis), GPS → lien Google Maps, paiement (Espèces, MTN MoMo, Airtel Money).
- Footer : trois icônes réseaux sociaux (disposition inchangée) — Instagram, Facebook, TikTok (SVG intégré ; lucide n'a pas de TikTok). Liens avec `target="_blank"` + `rel="noopener noreferrer"`. Logo : image client (`IMG_1528.jpeg`) en carré arrondi dans navbar/footer.
- Mobile-first, parfait sur iPhone ; typecheck et build sans erreur.

## Decisions, constraints & rationale

- Stack : Vite + React, Tailwind, Framer Motion, lucide-react. Panier via React Context ; catalogues et prix en FCFA codés en dur dans `src/data/products.ts` avec photos réelles importées.
- Fichiers clés : `src/data/products.ts`, `src/components/CartDrawer.tsx`, `Menu.tsx`, `Hero.tsx`, `HowItWorks.tsx`, `Marquee.tsx`, `Footer.tsx`.
- Liens réseaux sociaux officiels (footer) : Instagram `https://www.instagram.com/yabisodamage242/`, Facebook `https://www.facebook.com/share/1ZNwb896N7/`, TikTok `https://www.tiktok.com/@yabisodamage242`. Twitter supprimé au profit de TikTok.
- Image récemment ajoutée = logo YA BISO DAMAGE (pas un asset TikTok).
- Catalogue actuel : « Plats et Grillades » = exactement 6 plats (Spaghettis viande 2599, Riz viande 2599, Couscous viande 3099, Banane viande 3099, Atiéké petite 2599 / grande 3099). « Boissons » (renommée depuis « Boissons LOCO ») = exactement 7 (Jus de gingembre 100, Jus de bissap 100, Fanta 500, Coca-Cola 500, Reaktor 500, Orangina 500, Vody 1000). Pizzas et autres catégories conservées intactes.
- Règles de livraison implémentées dans une fonction dédiée : gratuite ssi le panier contient un produit « Plats et Grillades » ET aucune pizza ; sinon payante (pizza = priorité payante même avec un plat ; boissons seules = payante). Ne jamais afficher un montant fixe pour la livraison payante.
- Mentions obligatoires, identiques dans le panier et le message WhatsApp : « Livraison : GRATUITE » / « Livraison : À calculer selon le quartier » ; panier : « Frais de livraison à calculer selon votre quartier ».
- Les anciennes promesses générales de gratuité dans les textes marketing ont été remplacées pour rester cohérentes avec les nouvelles règles.
- Quartier toujours requis quand la livraison est payante, pour calcul des frais par l'équipe.

## Open questions & assumptions

- Pas de backend ni gestion de stock ; catalogue statique.
- Montant réel des frais de livraison payants non défini — dépend du quartier, calculé manuellement par l'équipe.
- Vody (1 000 FCFA) supposé être une eau ; confirmation du client souhaitée.
- Usage du logo image en favicon/partages non encore demandé.