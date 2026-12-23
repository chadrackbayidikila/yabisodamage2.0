# Administration YA BISO DAMAGE
Interface statique mobile, indépendante du site client. Point d'entrée : /admin/ (si l'hébergeur publie ce répertoire). Aucun changement au catalogue public. Aucun jeu de données fictif ni appel réseau dans l'adaptateur livré.

## Intégration
Les types de contrat sont dans types.d.ts. Remplacer les fonctions de data.js par un adaptateur Supabase utilisant un client fourni par l'application. Les valeurs vides supabaseUrl et supabasePublicKey sont des emplacements réservés à la configuration publique de déploiement. Ne jamais placer de secret serveur dans le navigateur. Les noms de champs et statuts des commandes, paiements et statistiques sont des contrats proposés à adapter au schéma réel ; aucune table de commandes ou de paiements n'est supposée existante. Les statistiques doivent provenir de données vérifiées, avec une définition explicite des commandes et paiements comptabilisés. Les paiements sont en lecture seule dans l'interface.

## Avant toute utilisation réelle
Un développeur habilité doit intégrer et vérifier l'authentification, le rôle administrateur et les règles RLS, y compris le refus d'accès aux visiteurs et comptes non autorisés. Ne pas publier cette page comme espace confidentiel ni connecter de données réelles avant cette validation. Vérifier aussi les opérations CRUD, les transitions de statut, les erreurs et la cohérence des statistiques. Aucun contrôle d'accès n'est implémenté ici. Le déploiement et les tests sur l'hébergeur restent à effectuer.
