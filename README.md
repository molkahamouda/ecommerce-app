# E-Commerce App — TP Full-Stack Angular & Express

Gestionnaire de produits e-commerce : une **API REST Express 5** (port 3000) consommée par une **SPA Angular 22** avec Bootstrap 5 (port 4200).

**Module :** Frontend Dev — 4ème année IA, Groupe C · **Enseignant :** Yassine Miled · **Étudiante :** Molka Hamouda

## Lancer le projet

Prérequis : Node.js 22 LTS ou 24 LTS, Angular CLI 22.

```bash
# Terminal 1 — API
cd backend
npm install
npm start                 # http://localhost:3000/api/products
# npm run start:persist   # variante : données enregistrées dans data/db.json

# Terminal 2 — Angular
cd frontend
npm install
ng serve --open           # http://localhost:4200
```

Tests :

```bash
cd backend  && npm test           # 13 tests de l'API (node:test + supertest)
cd frontend && ng test --watch=false   # 4 tests du ProductService (HttpTestingController)
```

## API

| Verbe | URL | Succès | Erreurs |
|---|---|---|---|
| GET | `/api/products?search=` | 200 | |
| GET | `/api/products/:id` | 200 | 404 |
| POST | `/api/products` | 201 | 400 |
| PUT | `/api/products/:id` | 200 | 400, 404 |
| DELETE | `/api/products/:id` | 204 | 404 |
| GET / POST | `/api/categories` | 200 / 201 | 400 |
| GET / PUT / DELETE | `/api/categories/:id` | 200 / 200 / 204 | 400, 404, 409 |

Toute autre route répond `404 {"message":"Route <VERBE> <URL> not found"}`.

## Fonctionnalités et exercices réalisés

- **Partie 2 :** CRUD complet, journalisation des requêtes, recherche `?search=`, validation du prix, 404 pour les routes inconnues, persistance optionnelle dans un fichier JSON.
- **Partie 3 :** page À propos, vraie page 404, titres de page par route.
- **Partie 4 :** URL de l'API centralisée (`api.config.ts`), `retry` + `catchError`, `searchProducts()`.
- **Partie 5 :** statistiques (`computed`), recherche en direct, tri par prix, page de détail d'un produit.
- **Partie 6 :** formulaires réactifs validés, garde contre les modifications non enregistrées, champ `category` de bout en bout, formulaire partagé `ProductForm` (`input()` / `output()`), **mini-projet Catégories** (API CRUD + pages Angular + `<select>` rempli depuis l'API).

## Structure

```
ecommerce-app/
├── backend/
│   ├── server.js            API Express
│   ├── test/api.test.js     tests supertest
│   └── package.json
├── frontend/
│   └── src/app/
│       ├── app.ts / app.html / app.config.ts / app.routes.ts / api.config.ts
│       ├── models/          product.ts, category.ts
│       ├── services/        product.ts (+ spec), category.ts
│       ├── guards/          unsaved-changes-guard.ts
│       └── components/      product-list, product-add, product-edit, product-form,
│                            product-detail, category-list, category-form, about, not-found
└── versions.txt             exercice 1.1
```
