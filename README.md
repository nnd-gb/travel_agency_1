# Terre & Mer — Application web d'agence de voyages (Vue 3 + Vite)

Portail client (catalogue, recherche, détail, réservation sans paiement) et console admin
(réservations, catalogue, clients). Design repris des maquettes HTML (Tailwind, Playfair / Raleway).

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173
```

`npm run build` puis `npm run preview` fonctionnent aussi (la sauvegarde fichier est active dans les deux modes).

## Comptes de démonstration (définis dans data/db.json)

| Rôle   | Email                     | Mot de passe |
|--------|---------------------------|--------------|
| Admin  | admin@terremer.fr         | admin123     |
| Client | camille.laurent@mail.fr   | client123    |

## Persistance : data/db.json <-> localStorage

1. **Au lancement**, l'app appelle `GET /api/db`, lit `data/db.json` et **l'écrit dans le localStorage** (le fichier fait foi).
2. **À chaque modification importante** (réservation, annulation, confirmation, création/édition/suppression de forfait,
   inscription, favoris), l'app met à jour le localStorage puis appelle `POST /api/db`, qui **réécrit data/db.json**.
3. Les routes `/api/db` sont fournies par `vite-plugin-db-sync.js` (serveur de dev / preview Vite).
4. Si l'API n'est pas disponible (hébergement statique), l'app continue avec le localStorage seul (indiqué dans la console admin).

Pour repartir de zéro : bouton « Réinitialiser » de la console admin, ou copier `data/db.seed.json` sur `data/db.json`.

> Les mots de passe sont stockés en clair dans le JSON : acceptable pour un projet pédagogique,
> à remplacer par un vrai back-end (hash + sessions) en production.

## Structure

```
data/db.json            base vivante (lue/écrite)
data/db.seed.json       jeu de démonstration d'origine
vite-plugin-db-sync.js  GET/POST /api/db
src/store/index.js      état global + toutes les actions (réservations, forfaits, auth…)
src/router.js           routes + gardes (admin / client)
src/views/              pages client ; src/views/admin/ : console admin
src/components/         PackageCard, BookingDrawer, PackageFormModal, StatusBadge
```
