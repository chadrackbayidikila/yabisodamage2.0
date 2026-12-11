# Project memory

## Product intent & audience

- YA BISO DAMAGE : livraison express de repas (pizzas, plats/grillades, yaourts artisanaux, boissons) à Brazzaville, Congo.
- Cible : étudiants, travailleurs de bureau, familles, soirées entre amis.
- Conversion principale via WhatsApp (+242 06 686 9256) ; paiement en ligne SasPay en cours d'intégration. Le client envoie lui-même le message prérempli WhatsApp.
- Projet en 3 parties : site public préservé, backend sécurisé (Supabase), espace admin privé `/admin`.

## Brand personality & voice

- Chaleureux, énergique, fierté locale congolaise ; fondée par Chadrack BAYIDIKILA (Fondateur & CEO), storytelling jeunesse/artisans locaux.

## Visual design & UX direction

- Design public validé par le client — ne jamais refondre couleurs, structure ni fonctionnalités existantes sans nécessité technique et information préalable au client.
- Dark luxueux : fonds #070b09 / #0f1713, cartes glassmorphism, dégradé Vert Émeraude (#15803d) → Orange Vif (#ea580c), accents dorés (#f59e0b). Polices Sora + Inter.
- Animations Framer Motion : scroll reveal, parallaxe subtile, 3D tilt + hover glow, badge panier animé, filtres à pilule glissante, marquee promo.
- Sections : navbar sticky glass, hero à dégradé animé, catalogue filtré, « Comment ça marche », histoire, footer.
- Panier : drawer latéral, quantités, totaux FCFA, quartier (9 prédéfinis), GPS → lien Google Maps, paiement (Espèces, MTN MoMo, Airtel Money).
- Footer : Instagram, Facebook, TikTok (SVG intégré ; lucide n'a pas de TikTok), `target="_blank"` + `rel="noopener noreferrer"`. Logo : image client `IMG_1528.jpeg` en carré arrondi (navbar/footer).
- Admin (à créer) : même identité visuelle, responsive iPhone/desktop, professionnel et simple.
- Mobile-first ; typecheck et build sans erreur.

## Decisions, constraints & rationale

- Stack : Vite + React, Tailwind, Framer Motion, lucide-react, alias `@/`. Panier via React Context ; catalogue et prix FCFA en dur dans `src/data/products.ts` (à migrer vers Supabase).
- Fichiers clés : `src/data/products.ts`, `src/components/CartDrawer.tsx`, `Menu.tsx`, `Hero.tsx`, `HowItWorks.tsx`, `Marquee.tsx`, `Footer.tsx`.
- Réseaux sociaux : Instagram `yabisodamage242`, Facebook `share/1ZNwb896N7/`, TikTok `@yabisodamage242` ; Twitter supprimé.
- Catalogue actuel : « Plats et Grillades » = 6 plats (Spaghettis 2599, Riz 2599, Couscous 3099, Banane 3099, Atiéké 2599/3099). « Boissons » = 7 (Jus gingembre 100, bissap 100, Fanta 500, Coca 500, Reaktor 500, Orangina 500, Vody 1000). Pizzas conservées intactes.
- Règles de livraison : gratuite ssi panier contient un « Plats et Grillades » sans pizza ; sinon payante, montant jamais affiché (à calculer selon quartier). Frais de livraison jamais inclus dans le montant SasPay.
- Mentions identiques panier/WhatsApp : « Livraison : GRATUITE » / « Livraison : À calculer selon le quartier » ; quartier requis si payante.
- **SasPay** : clé sandbox à ajouter par le client dans les secrets d'environnement de l'hébergement — jamais dans la conversation ni le code. Session anti-doublons. Webhook HMAC sur corps brut, timestamps > 5 min rejetés, statut PAYÉE seulement après vérification montant/devise/session/référence. SasPay : 5 tentatives webhook, sinon renvoi manuel.
- **Contrainte e-mail** : clients identifiés par téléphone ; création de sessions Checkout codée mais désactivée (interrupteur, pas suppression) jusqu'à dérogation officielle du support SasPay. Le webhook et le reste fonctionnent indépendamment.
- **Architecture validée par le client** (attente de « je valide » explicite avant toute modification de fichiers) : Supabase gratuit (DB + Edge Functions + Auth admin, secrets dans Edge Functions, 0/mois). Tables : `products`, `customers`, `orders` (EN ATTENTE DE PAIEMENT/PAYÉE/ÉCHEC/ANNULÉE/EN PRÉPARATION/EN LIVRAISON/LIVRÉE), `order_items`, `payment_sessions`, `webhook_events`, `payment_anomalies`. Le serveur revérifie produits/prix (jamais le navigateur). Phases : B (tables + RLS + migration catalogue) → C (fonctions serveur) → D (bouton paiement + page retour) → E (admin) → F (tests sandbox).
- **Engagements client confirmés** : quotas gratuits vérifiés (500 Mo DB, 5 Go/mois, 500k invocations, 1 Go storage) ; aucun paiement automatique en cas de dépassement ; migration du catalogue strictement à l'identique depuis `src/data/products.ts` (référence : site actuel, rien d'inventé) ; sécurité deny par défaut (public ne lit rien, prix recalculés côté serveur, données personnelles réservées à l'admin authentifié, clé admin jamais côté client) ; sauvegardes gratuites via export hebdomadaire guidé + catalogue dupliqué dans le code + journalisation des webhooks avant traitement ; site public préservé (ajouts bouton paiement/page retour/téléphone+adresse présentés avant intégration).
- **Mise en veille Supabase** : projet suspendu après ~1 semaine d'inactivité — seul vrai risque du gratuit ; flux régulier de commandes/webhooks l'évite ; restauration manuelle d'un clic.
- **Admin** : connexion privée Supabase Auth. Premier compte via fonction d'amorçage à usage unique : code conservé exclusivement côté serveur (coffre de l'hébergement), verrouillage atomique après création, protection anti-tentatives répétées (délai croissant). Admins suivants créés depuis l'espace admin. Dashboard : uniquement des données réelles, zéro donnée de démo. Statuts logistiques manuels ; statuts de paiement dépendent de SasPay. Aucun e-mail imposé aux clients.

## Open questions & assumptions

- Dérogation SasPay pour clients sans e-mail : réponse du support attendue — bloque uniquement l'activation des sessions Checkout.
- Validation explicite du client (« je valide ») attendue avant de démarrer la Phase B.
- Commissions SasPay sur transactions à vérifier côté client (« Mes tarifs »).
- Réseaux MTN/Airtel Congo et code pays CG à confirmer au premier test sandbox (doc SasPay montre des exemples Bénin).
- Pas de gestion de stock ; catalogue statique jusqu'à la migration Supabase.
- Montant réel des frais de livraison payants calculé manuellement par l'équipe selon le quartier.
- Vody (1 000 FCFA) supposé être une eau ; confirmation souhaitée.