# API Gestion Films

API REST Node.js / Express pour gérer une base de films, artistes, pays, internautes et leurs notes. L’API est sécurisée par JWT, des rôles (`admin` / `user`) et des DTO qui masquent les données sensibles.

## Sommaire

- [Prérequis](#prérequis)
- [Installation et démarrage](#installation-et-démarrage)
- [Variables d'environnement](#variables-denvironnement)
- [Documentation interactive](#documentation-interactive)
- [Sécurité](#sécurité)
- [Rôles et permissions](#rôles-et-permissions)
- [Authentification](#authentification)
- [Endpoints](#endpoints)
- [Données de démonstration (seed)](#données-de-démonstration-seed)
- [Structure du projet](#structure-du-projet)
- [Gestion des exceptions](#gestion-des-exceptions)
- [Tests unitaires](#tests-unitaires)
- [Exemples de requêtes](#exemples-de-requêtes)

---

## Prérequis

- **Node.js** 18+ recommandé
- **MongoDB** accessible (URI configurée dans `.env` / `.env.dev`)
- **npm** pour installer les dépendances

## Installation et démarrage

```bash
# Cloner / ouvrir le projet, puis :
npm install

# Remplir .env.dev (développement) ou .env (production)
# Voir section Variables d'environnement

# Peupler la base avec des données de test
npm run seed

# Lancer l'API en développement
npm run dev
```

| Commande        | Description                                      |
|-----------------|--------------------------------------------------|
| `npm run dev`   | Serveur en mode développement (charge `.env.dev`) |
| `npm start`     | Serveur en production (charge `.env`)           |
| `npm run seed`  | Réinitialise et remplit la base (dev)           |
| `npm run seed:prod` | Seed en production                          |
| `npm test`      | Lance les tests unitaires (Jest)                |

Une fois démarré :

- API : `http://localhost:3000`
- Swagger UI : `http://localhost:3000/api-docs`
- Spécification OpenAPI : `http://localhost:3000/api-docs.json`

---

## Variables d'environnement

Le fichier chargé dépend du mode :

| Mode            | Fichier    |
|-----------------|------------|
| `development`   | `.env.dev` |
| `production`    | `.env`     |

| Variable         | Obligatoire | Description                                      |
|------------------|-------------|--------------------------------------------------|
| `MONGODB_URI`    | Oui         | URI de connexion MongoDB                         |
| `PORT`           | Oui         | Port du serveur HTTP (ex. `3000`)              |
| `JWT_SECRET`     | Oui         | Clé secrète pour signer les tokens JWT           |
| `JWT_EXPIRES_IN` | Non         | Durée de validité du token (défaut : `1h`)       |

> Ne commitez jamais de secrets réels. Utilisez des valeurs différentes en production.

---

## Documentation interactive

Swagger UI décrit tous les schémas, paramètres de pagination et codes de réponse. Utilisez le bouton **Authorize** avec :

```http
Authorization: Bearer <votre_token_jwt>
```

---

## Sécurité

### Authentification JWT

- Connexion via `POST /auth/login` ou inscription via `POST /auth/register`
- Le token doit être envoyé sur les routes protégées :
  ```http
  Authorization: Bearer <token>
  ```
- Payload du token : `sub` (id internaute), `email`, `role`

### Mots de passe

- Hash **bcrypt** (10 rounds) à la création, mise à jour et lors du seed
- Le champ `motDePasse` n’est **jamais** renvoyé dans les réponses API (`select: false` + DTO)

### Rôles

- **`admin`** : gestion complète du catalogue et des comptes
- **`user`** : compte par défaut à l’inscription ; gestion du profil et de ses notes uniquement

### DTO (Data Transfer Objects)

Les entrées et sorties passent par des DTO dans `src/dto/` :

- Validation des champs (email, mot de passe min. 6 caractères, note entre 0 et 10, etc.)
- Suppression des champs sensibles (`motDePasse`, `password`, `__v`)
- Impossible de s’inscrire avec le rôle `admin` via `/auth/register`

### Mesures complémentaires

| Mesure                         | Détail                                                |
|--------------------------------|-------------------------------------------------------|
| Rate limiting                  | 15 requêtes / minute / IP sur `/auth/login` et `/auth/register` |
| En-têtes de sécurité           | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` |
| Limite body JSON               | 1 Mo                                                  |
| Gestion d’erreurs centralisée  | Exceptions typées + middleware `sanitizeErrorResponse` |
| Doublons MongoDB               | Réponse `409` si email ou couple internaute/film déjà utilisé |

---

## Rôles et permissions

| Ressource        | Lecture (GET) | Création (POST) | Modification (PUT) | Suppression (DELETE) |
|------------------|---------------|-----------------|--------------------|-----------------------|
| Films            | Public        | Admin           | Admin              | Admin                 |
| Document film    | —             | Admin           | —                  | Admin                 |
| Artistes         | Public        | Admin           | Admin              | Admin                 |
| Pays             | Public        | Admin           | Admin              | Admin                 |
| Internautes      | Public        | Admin           | Soi-même ou Admin  | Soi-même ou Admin     |
| Notes films      | Public        | Connecté        | Propriétaire ou Admin | Propriétaire ou Admin |
| Inscription      | —             | Public (`/auth/register`) | —          | —                     |

**Notes (utilisateur `user`)** : à la création, l’`internaute` est automatiquement l’id du compte connecté. Un user ne peut modifier ou supprimer que **ses** notes.

**Internautes** : pour créer un compte avec un rôle précis (ex. autre admin), utiliser `POST /api/internautes` en tant qu’admin, pas `/auth/register`.

---

## Authentification

### Inscription — `POST /auth/register`

Crée un compte avec le rôle **`user`** par défaut. Retourne un token JWT.

```json
{
  "email": "nouveau@mail.com",
  "nom": "Dupont",
  "prenom": "Jean",
  "motDePasse": "secret123",
  "anneeNaissance": 1998
}
```

Réponse `201` : `{ "token": "...", "internaute": { "id", "email", "nom", "prenom", "role": "user", ... } }`

### Connexion — `POST /auth/login`

```json
{
  "email": "alice@mail.com",
  "motDePasse": "alice123"
}
```

Alias acceptés : `login`, `password` à la place de `email` / `motDePasse`.

Réponse `200` : token + profil public (sans mot de passe).

---

## Endpoints

Base URL : `http://localhost:<PORT>`

### Auth (`/auth`)

| Méthode | Route            | Auth | Description                    |
|---------|------------------|------|--------------------------------|
| POST    | `/auth/register` | Non  | Inscription (rôle `user`)      |
| POST    | `/auth/login`    | Non  | Connexion, obtention du JWT    |

### Films (`/api/films`)

| Méthode | Route                      | Auth        | Description                              |
|---------|----------------------------|-------------|------------------------------------------|
| GET     | `/api/films`               | Non         | Liste paginée + filtres (`search`, `titre`, `genre`, `annee`, `page`, `limit`) |
| GET     | `/api/films/:id`           | Non         | Détail d’un film                         |
| GET     | `/api/films/:id/notes`     | Non         | Notes des internautes pour un film (paginé) |
| POST    | `/api/films`               | Admin       | Créer un film                            |
| PUT     | `/api/films/:id`           | Admin       | Modifier un film                         |
| DELETE  | `/api/films/:id`           | Admin       | Supprimer un film (+ fichier joint)      |
| POST    | `/api/films/:id/document`  | Admin       | Joindre un document au résumé (`multipart/form-data`, champ `document`) |
| DELETE  | `/api/films/:id/document`  | Admin       | Supprimer le document joint              |

Fichiers uploadés servis sous : `/uploads/films/<fichier>`

### Artistes (`/api/artistes`)

| Méthode | Route                        | Auth  | Description                    |
|---------|------------------------------|-------|--------------------------------|
| GET     | `/api/artistes`              | Non   | Liste des artistes             |
| GET     | `/api/artistes/:id`          | Non   | Détail (+ films réalisés/joués)|
| GET     | `/api/artistes/:id/films`    | Non   | Films réalisés (paginé)        |
| POST    | `/api/artistes`              | Admin | Créer un artiste               |
| PUT     | `/api/artistes/:id`          | Admin | Modifier un artiste            |
| DELETE  | `/api/artistes/:id`          | Admin | Supprimer un artiste           |

### Pays (`/api/pays`)

| Méthode | Route              | Auth  | Description      |
|---------|--------------------|-------|------------------|
| GET     | `/api/pays`        | Non   | Liste des pays   |
| GET     | `/api/pays/:id`    | Non   | Détail           |
| POST    | `/api/pays`        | Admin | Créer            |
| PUT     | `/api/pays/:id`    | Admin | Modifier         |
| DELETE  | `/api/pays/:id`    | Admin | Supprimer        |

### Internautes (`/api/internautes`)

| Méthode | Route                   | Auth              | Description                         |
|---------|-------------------------|-------------------|-------------------------------------|
| GET     | `/api/internautes`      | Non               | Liste (sans mot de passe)           |
| GET     | `/api/internautes/:id`  | Non               | Profil public                       |
| POST    | `/api/internautes`      | Admin             | Créer un internaute (choix du rôle) |
| PUT     | `/api/internautes/:id`  | Soi-même / Admin  | Modifier profil (ou tout si admin)  |
| DELETE  | `/api/internautes/:id`  | Soi-même / Admin  | Supprimer son compte ou tout compte |

### Notes films (`/api/notes-films`)

| Méthode | Route                    | Auth             | Description                                      |
|---------|--------------------------|------------------|--------------------------------------------------|
| GET     | `/api/notes-films`       | Non              | Liste des notes                                  |
| GET     | `/api/notes-films/:id`   | Non              | Détail d’une note                                |
| POST    | `/api/notes-films`       | Connecté         | Créer une note (user : liée à son compte)        |
| PUT     | `/api/notes-films/:id`   | Connecté         | Modifier (propriétaire ou admin)                 |
| DELETE  | `/api/notes-films/:id`   | Connecté         | Supprimer (propriétaire ou admin)                |

**Corps POST (user)** — `_id` et `internaute` sont optionnels (générés automatiquement) :

```json
{
  "film": "1",
  "note": 8
}
```

**Corps POST (admin)** — `_id` et `internaute` obligatoires.

> Contrainte : un internaute ne peut noter un même film qu’**une seule fois** (index unique `internaute` + `film`).

---

## Données de démonstration (seed)

Après `npm run seed`, la base contient notamment :

### Comptes internautes

| Email             | Mot de passe | Rôle   | Id  |
|-------------------|--------------|--------|-----|
| alice@mail.com    | alice123     | admin  | 1   |
| bob@mail.com      | bob123       | user   | 2   |
| chloe@mail.com    | chloe123     | user   | 3   |

### Autres données

- **Pays** : FR, US, KR
- **Artistes** : Nolan, DiCaprio, Tarantino, Gondry, Song Kang-ho
- **Films** : Inception, Eternal Sunshine…, Parasite
- **Notes** : une note par internaute sur un film

---

## Structure du projet

```
CC_Node/
├── app.js                 # Point d'entrée Express
├── seed.js                # Script de peuplement MongoDB
├── jest.config.js         # Configuration Jest
├── README.md
├── src/
│   ├── config/            # Swagger, chargement .env
│   ├── constants/         # Rôles (admin, user)
│   ├── controllers/       # Logique HTTP
│   ├── db/                # Connexion Mongoose
│   ├── dto/               # Validation & réponses publiques
│   ├── exceptions/        # Classes d'erreurs métier (AppError, etc.)
│   ├── middlewares/       # Auth, rôles, upload, sécurité, rate limit
│   ├── models/            # Schémas Mongoose
│   ├── routes/            # Définition des routes
│   ├── services/          # Logique métier
│   └── utils/             # Mot de passe, documents films, asyncHandler
├── tests/                 # Tests unitaires Jest
│   ├── exceptions/
│   ├── middlewares/
│   ├── services/
│   └── utils/
└── uploads/films/         # Fichiers joints aux résumés
```

---

## Gestion des exceptions

Les erreurs métier sont centralisées dans `src/exceptions/AppError.js`. Les services lèvent des exceptions typées ; les controllers utilisent `asyncHandler` pour les transmettre au middleware global.

### Classes disponibles

| Classe                 | Code HTTP | Usage                                      |
|------------------------|-----------|--------------------------------------------|
| `BadRequestError`      | 400       | Données invalides, validation DTO          |
| `UnauthorizedError`    | 401       | Identifiants incorrects                    |
| `ForbiddenError`       | 403       | Accès refusé (rôle ou propriété)           |
| `NotFoundError`        | 404       | Ressource introuvable                      |
| `ConflictError`        | 409       | Doublon (email, note déjà existante)       |
| `InternalServerError`  | 500       | Erreur serveur (ex. `JWT_SECRET` absent)   |

### Format de réponse

Toutes les erreurs passent par `sanitizeErrorResponse` (`src/middlewares/security.middleware.js`) :

```json
{
  "message": "Film introuvable."
}
```

Avec détails de validation :

```json
{
  "message": "L'email est obligatoire. Le mot de passe est obligatoire.",
  "details": ["L'email est obligatoire.", "Le mot de passe est obligatoire."]
}
```

### Erreurs Mongoose converties automatiquement

La fonction `normalizeError()` transforme les erreurs MongoDB/Mongoose :

| Erreur source              | Exception levée   | Code |
|----------------------------|-----------------|------|
| `ValidationError`          | `BadRequestError` | 400  |
| `CastError` (id invalide)  | `BadRequestError` | 400  |
| Code `11000` (doublon)     | `ConflictError`   | 409  |

### Exemple dans un service

```javascript
const { NotFoundError } = require("../exceptions/AppError");

async function getById(id) {
  const item = await model.findById(id);
  if (!item) {
    throw new NotFoundError("film introuvable.");
  }
  return item;
}
```

---

## Tests unitaires

Les tests sont écrits avec [Jest](https://jestjs.io/) et mockent les modèles Mongoose (pas de connexion MongoDB requise).

```bash
npm test
```

### Couverture actuelle

| Fichier de test                              | Sujet testé                          |
|----------------------------------------------|--------------------------------------|
| `tests/exceptions/AppError.test.js`          | Classes d'erreurs, `normalizeError`  |
| `tests/utils/asyncHandler.test.js`           | Wrapper async des controllers      |
| `tests/services/crud.service.test.js`        | CRUD générique + exceptions          |
| `tests/services/auth.service.test.js`        | Login, register, JWT                 |
| `tests/services/film.service.test.js`        | Pagination, documents joints         |
| `tests/services/artiste.service.test.js`     | Détail artiste + films               |
| `tests/middlewares/security.middleware.test.js` | Middleware de réponse d'erreur    |

Les tests se trouvent dans `tests/` et suivent la même arborescence que `src/`.

---

## Exemples de requêtes

### Connexion admin

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"alice@mail.com\",\"motDePasse\":\"alice123\"}"
```

### Créer un film (admin)

```bash
curl -X POST http://localhost:3000/api/films \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ADMIN>" \
  -d "{\"_id\":\"10\",\"titre\":\"Nouveau film\",\"annee\":2024,\"genre\":\"Action\",\"resume\":\"...\",\"pays\":\"FR\"}"
```

### Ajouter une note (user)

```bash
curl -X POST http://localhost:3000/api/notes-films \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_USER>" \
  -d "{\"film\":\"1\",\"note\":9}"
```

### Inscription

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@exemple.com\",\"nom\":\"Martin\",\"prenom\":\"Paul\",\"motDePasse\":\"monmdp123\",\"anneeNaissance\":1995}"
```

### Liste des films avec pagination

```bash
curl "http://localhost:3000/api/films?page=1&limit=10&search=inception"
```

---

## Codes de réponse courants

| Code | Signification                                      |
|------|----------------------------------------------------|
| 200  | Succès (lecture, mise à jour, suppression)         |
| 201  | Ressource créée                                    |
| 400  | Données invalides                                  |
| 401  | Token manquant, invalide ou expiré                 |
| 403  | Authentifié mais rôle ou droits insuffisants       |
| 404  | Ressource introuvable                              |
| 409  | Conflit (email ou note déjà existante)             |
| 429  | Trop de tentatives sur login / register            |
| 500  | Erreur serveur                                     |

---

## Modèle de données (résumé)

| Entité     | Champs principaux                                                                 |
|------------|-----------------------------------------------------------------------------------|
| **Pays**   | `_id`, `nom`, `langue`                                                            |
| **Artiste**| `_id`, `nom`, `prenom`, `anneeNaissance`                                          |
| **Film**   | `_id`, `titre`, `annee`, `genre`, `resume`, `documentResume`, `pays`, `realisateur`, `casting[]` |
| **Internaute** | `_id`, `email`, `nom`, `prenom`, `motDePasse`, `anneeNaissance`, `role`     |
| **NoteFilm**   | `_id`, `internaute`, `film`, `note` (0–10)                                   |

---

## Technologies

- [Express](https://expressjs.com/) 5
- [Mongoose](https://mongoosejs.com/) 9
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)
- [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- [Swagger UI](https://swagger.io/tools/swagger-ui/) + swagger-jsdoc
- [Multer](https://github.com/expressjs/multer) (upload de documents)
- [Jest](https://jestjs.io/) (tests unitaires)

---

## Licence

ISC
