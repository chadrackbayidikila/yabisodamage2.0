# Project memory

## Product intent & audience

- YA BISO DAMAGE : livraison express de repas (pizzas, plats/grillades, yaourts artisanaux, boissons) à Brazzaville, Congo.
- Cible : étudiants, travailleurs de bureau, familles, soirées entre amis.
- Conversion principale via WhatsApp (+242 06 686 9256) ; paiement en ligne SasPay en cours d'intégration. Client envoie lui-même le message prérempli WhatsApp.
- Projet en 3 parties : site public préservé, backend sécurisé (Supabase), nouvel espace admin privé `/admin`.

## Brand personality & voice

- Chaleureux, énergique, fierté locale congolaise ; fondée par Chadrack BAYIDIKILA (Fondateur & CEO), storytelling jeunesse/artisans locaux.

## Visual design & UX direction

- Design public validé par le client — ne jamais refondre couleurs, structure ni fonctionnalités existantes.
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
- **SasPay** : clé sandbox `sk_test_...` à ajouter par le client dans les secrets d'environnement de l'hébergement — jamais dans la conversation ni le code. Session anti-doublons (réutilisation si commande en attente, pas d'Idempotency-Key chez SasPay). Webhook HMAC sur corps brut, timestamps > 5 min rejetés, statut PAYÉE seulement après vérification montant/devise/session/référence. SasPay ne redirige qu'après succès → page de retour affiche « vérification en cours », statut réel via webhook ou vérification admin `GET /checkout-sessions/{id}/status/`. SasPay : 5 tentatives webhook, sinon renvoi manuel.
- **Contrainte e-mail (option B)** : ne pas rendre l'e-mail client obligatoire, ne pas le contourner, n'inventer aucune adresse, ne pas bloquer le reste. Création de sessions Checkout codée mais désactivée jusqu'à la dérogation du support SasPay. Clients identifiés par téléphone.
- **Architecture validée en attente d'approbation client** (aucun fichier modifié, ne pas développer avant validation) : Supabase gratuit (DB + Edge Functions + Auth admin, secrets dans Edge Functions, total 0/mois). Tables prévues : `products`, `customers`, `orders` (statuts EN ATTENTE DE PAIEMENT/PAYÉE/ÉCHEC/ANNULÉE/EN PRÉPARATION/EN LIVRAISON/LIVRÉE), `order_items`, `payment_sessions`, `webhook_events`, `payment_anomalies`. Serveur revérifie produits/prix (jamais le navigateur). Phases : B (tables) → C (fonctions serveur) → D (bouton paiement + page retour) → E (admin) → F (tests sandbox).
- **Admin** : connexion privée Supabase Auth, premier compte via fonction serveur à usage unique avec code d'amorçage, puis verrouillée ; pas d'identifiants publics par défaut, mots de passe jamais en clair. Dashboard : uniquement des données réelles (commandes, statuts, CA encaissé, transactions réussies/échouées), zéro donnée de démonstration. Statuts logistiques modifiables manuellement ; statuts de paiement dépendent de SasPay. Aucun e-mail imposé aux clients.

## Open questions & assumptions

- Dérogation SasPay pour clients sans e-mail : réponse du support attendue — bloque la mise en service des sessions Checkout uniquement.
- Confirmation client de l'architecture et des coûts requise avant tout développement.
- Commissions SasPay sur transactions à vérifier côté client (« Mes tarifs »).
- Réseaux MTN/Airtel Congo et code pays CG à confirmer au premier test sandbox (doc SasPay montre des exemples Bénin).
- Pas de gestion de stock ; catalogue statique jusqu'à la migration Supabase.
- Montant réel des frais de livraison payants calculé manuellement par l'équipe selon le quartier.
- Vody (1 000 FCFA) supposé être une eau ; confirmation souhaitée.