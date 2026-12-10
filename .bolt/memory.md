# Project memory

## Product intent & audience

- YA BISO DAMAGE : plateforme de livraison express de repas (pizzas, plats, yaourts artisanaux, boissons LOCO) à Brazzaville, Congo.
- Cible : étudiants, travailleurs de bureau, familles, soirées entre amis — livraison gratuite partout en ville.
- Conversion via WhatsApp (+242 06 686 9256) avec récap structuré, GPS et choix du quartier/paiement.

## Brand personality & voice

- Chaleureux, énergique, fierté locale congolaise ; ton dynamique et accessible.
- Fondée par Chadrack BAYIDIKILA (Fondateur & CEO) — storytelling valorisant la jeunesse et les artisans locaux.

## Visual design & UX direction

- Dark luxueux : fonds #070b09 / #0f1713, cartes glassmorphism, dégradé signature Vert Émeraude (#15803d) → Orange Vif (#ea580c), accents dorés (#f59e0b). Polices : Sora + Inter.
- Animations Framer Motion : scroll reveal, parallaxe subtile, 3D tilt + hover glow sur cartes, badge panier animé, onglets de filtrage à pilule glissante, marquee promo en haut.
- Sections : navbar sticky glass, hero avec titre en dégradé animé et badges flottants, catalogue (8 produits, filtres Tout/Pizzas/Yaourts/Plats & Grillades/Boissons LOCO), 3 étapes "Comment ça marche", section histoire avec carte signature, footer.
- Panier : drawer latéral, quantités, total FCFA, livraison 0 FCFA ; formulaire avec nom, quartier (9 quartiers prédéfinis), GPS via navigator.geolocation → lien Google Maps, paiement (Espèces, MTN MoMo, Airtel Money), envoi wa.me.
- Logo : image fournie par le client (`IMG_1528.jpeg`), affichée en carré arrondi avec zoom au survol, dans la navbar et le footer. Ne pas recréer d'icône de logo par défaut — utiliser l'image client.
- Mobile-first, parfait sur iPhone ; build/typecheck sans erreur.

## Decisions, constraints & rationale

- Stack : Vite + React, Tailwind, Framer Motion (installé pour ce projet), lucide-react pour icônes.
- Panier via React Context ; filtrage par state React plutôt qu'approche DOM classique.
- Client a demandé le remplacement du logo icône (couverts en X) par son image de marque ; seule l'image logo a changé, les icônes d'action (panier, boutons) restent en lucide-react.
- Visuels produits : photos réelles récupérées en externe (imports d'images).
- Prix en FCFA codés en dur dans les données produits.

## Open questions & assumptions

- Catalogue statique pré-rempli ; pas de backend ni de gestion de stock réelle pour l'instant.
- Prix et numéros de contact supposés stables ; confirmation souhaitée si le menu évolue.
- Zone de livraison : les 9 quartiers listés ; hypothèse que la livraison reste 100 % gratuite sur tout Brazzaville.
- Utilisation éventuelle du logo image dans d'autres contextes (favicon, partages) non encore demandée.