/** Corps JSON pour Swagger UI (schema inline, pas de $ref). */
function jsonRequestBody(schema, examples) {
  const mediaType = { schema };
  if (examples) {
    mediaType.examples = examples;
  }
  return {
    required: true,
    content: {
      "application/json": mediaType,
    },
  };
}

/** Reponse JSON documentee (schema + exemple). */
function jsonRes(description, schema, example) {
  const media = { schema };
  if (example !== undefined) {
    media.example = example;
  }
  return {
    description,
    content: { "application/json": media },
  };
}

function jsonRef(description, ref, example) {
  return jsonRes(description, { $ref: ref }, example);
}

/** Erreur API standard { message, details? }. */
function errRes(description, message, details) {
  const example = { message };
  if (details) {
    example.details = details;
  }
  return jsonRes(description, { $ref: "#/components/schemas/Error" }, example);
}

/** Confirmation de suppression { message }. */
function deleteRes(description, message) {
  return jsonRes(
    description,
    {
      type: "object",
      properties: { message: { type: "string" } },
      required: ["message"],
    },
    { message }
  );
}

const EX = {
  pagination: { page: 1, limit: 10, total: 3, totalPages: 1 },
  internauteAlice: {
    id: "1",
    _id: "1",
    email: "alice@mail.com",
    nom: "Martin",
    prenom: "Alice",
    anneeNaissance: 1996,
    role: "admin",
  },
  internauteBob: {
    id: "2",
    _id: "2",
    email: "bob@mail.com",
    nom: "Durand",
    prenom: "Bob",
    anneeNaissance: 1992,
    role: "user",
  },
  loginSuccess: {
    token:
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJhbGljZUBtYWlsLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTcxNzUwMDAwMCwiZXhwIjoxNzE3NTAzNjAwfQ.example",
    internaute: {
      id: "1",
      _id: "1",
      email: "alice@mail.com",
      nom: "Martin",
      prenom: "Alice",
      anneeNaissance: 1996,
      role: "admin",
    },
  },
  paysFR: { _id: "FR", nom: "France", langue: "Francais" },
  artiste: { _id: "1", nom: "Nolan", prenom: "Christopher", anneeNaissance: 1970 },
  film: {
    _id: "1",
    titre: "Inception",
    annee: 2010,
    genre: "Science-fiction",
    resume: "Un voleur infiltre les reves pour implanter une idee.",
    documentResume: null,
    pays: "US",
    realisateur: "1",
    casting: [{ artiste: "2", role: "Dom Cobb" }],
  },
  note: { _id: "1", internaute: "1", film: "1", note: 9 },
};

const ERR = {
  unauthorized: errRes("Non authentifie", "Token manquant."),
  unauthorizedInvalid: errRes("Non authentifie", "Token invalide ou expire."),
  forbiddenAdmin: errRes("Role admin requis", "Acces refuse. Role insuffisant."),
  forbiddenAccess: errRes("Acces refuse", "Acces refuse. Role insuffisant."),
  forbiddenSelf: errRes(
    "Acces refuse",
    "Acces refuse. Vous ne pouvez modifier que votre propre compte."
  ),
  forbiddenNote: errRes(
    "Acces refuse",
    "Acces refuse. Vous ne pouvez modifier que vos propres notes."
  ),
  tooManyRequests: errRes(
    "Trop de tentatives",
    "Trop de requetes. Reessayez dans quelques instants."
  ),
  notFound: (label, entityKey) =>
    errRes(`${label} introuvable`, `${entityKey} introuvable.`),
};

const swaggerSpec = {
    openapi: "3.0.0",
    info: {
      title: "API Gestion Films",
      version: "1.0.0",
      description:
        "API REST securisee (JWT, roles admin/user) pour films, artistes, internautes et notes.",
    },
    servers: [
      {
        url: "http://localhost:{port}",
        variables: {
          port: { default: "3000" },
        },
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        Error: {
          type: "object",
          properties: {
            message: { type: "string" },
            error: { type: "string" },
          },
        },
        Pagination: {
          type: "object",
          properties: {
            page: { type: "integer", example: 1 },
            limit: { type: "integer", example: 10 },
            total: { type: "integer", example: 25 },
            totalPages: { type: "integer", example: 3 },
          },
        },
        LoginRequest: {
          type: "object",
          properties: {
            email: { type: "string", example: "alice@mail.com" },
            motDePasse: { type: "string", example: "alice123" },
          },
          required: ["email", "motDePasse"],
        },
        LoginResponse: {
          type: "object",
          properties: {
            token: { type: "string" },
            internaute: { $ref: "#/components/schemas/InternautePublic" },
          },
        },
        RegisterRequest: {
          type: "object",
          properties: {
            email: { type: "string", example: "nouveau@mail.com" },
            nom: { type: "string", example: "Dupont" },
            prenom: { type: "string", example: "Jean" },
            motDePasse: { type: "string", example: "secret123" },
            anneeNaissance: { type: "integer", example: 1998 },
          },
          required: ["email", "nom", "prenom", "motDePasse", "anneeNaissance"],
        },
        InternautePublic: {
          type: "object",
          properties: {
            id: { type: "string" },
            _id: { type: "string" },
            email: { type: "string" },
            nom: { type: "string" },
            prenom: { type: "string" },
            anneeNaissance: { type: "integer" },
            role: { type: "string", enum: ["admin", "user"], example: "user" },
          },
        },
        Pays: {
          type: "object",
          properties: {
            _id: { type: "string", example: "FR" },
            nom: { type: "string" },
            langue: { type: "string" },
          },
        },
        Artiste: {
          type: "object",
          properties: {
            _id: { type: "string" },
            nom: { type: "string" },
            prenom: { type: "string" },
            anneeNaissance: { type: "integer" },
          },
        },
        FilmJoue: {
          allOf: [
            { $ref: "#/components/schemas/Film" },
            {
              type: "object",
              properties: {
                role: { type: "string", description: "Role joue par l'artiste" },
              },
            },
          ],
        },
        ArtisteDetail: {
          allOf: [
            { $ref: "#/components/schemas/Artiste" },
            {
              type: "object",
              properties: {
                filmsRealises: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Film" },
                },
                filmsJoues: {
                  type: "array",
                  items: { $ref: "#/components/schemas/FilmJoue" },
                },
              },
            },
          ],
        },
        Internaute: {
          type: "object",
          properties: {
            _id: { type: "string" },
            email: { type: "string" },
            nom: { type: "string" },
            prenom: { type: "string" },
            motDePasse: { type: "string", writeOnly: true },
            anneeNaissance: { type: "integer" },
            role: { type: "string", enum: ["admin", "user"] },
          },
        },
        NoteFilm: {
          type: "object",
          properties: {
            _id: { type: "string" },
            internaute: { type: "string" },
            film: { type: "string" },
            note: { type: "integer", minimum: 0, maximum: 10 },
          },
        },
        CastingEntry: {
          type: "object",
          properties: {
            artiste: { type: "string" },
            role: { type: "string" },
          },
        },
        DocumentResume: {
          type: "object",
          properties: {
            nomOriginal: { type: "string" },
            nomFichier: { type: "string" },
            typeMime: { type: "string" },
            taille: { type: "integer" },
            chemin: {
              type: "string",
              description: "URL relative pour telecharger le fichier joint",
              example: "/uploads/films/1-1717500000000-resume.pdf",
            },
          },
        },
        Film: {
          type: "object",
          properties: {
            _id: { type: "string" },
            titre: { type: "string" },
            annee: { type: "integer" },
            genre: { type: "string" },
            resume: { type: "string" },
            documentResume: {
              nullable: true,
              allOf: [{ $ref: "#/components/schemas/DocumentResume" }],
            },
            pays: { type: "string" },
            realisateur: { type: "string", nullable: true },
            casting: {
              type: "array",
              items: { $ref: "#/components/schemas/CastingEntry" },
            },
          },
        },
        PaginatedFilms: {
          type: "object",
          properties: {
            data: { type: "array", items: { $ref: "#/components/schemas/Film" } },
            pagination: { $ref: "#/components/schemas/Pagination" },
          },
        },
        PaginatedArtistes: {
          type: "object",
          properties: {
            data: { type: "array", items: { $ref: "#/components/schemas/Artiste" } },
            pagination: { $ref: "#/components/schemas/Pagination" },
          },
        },
        PaginatedNotes: {
          type: "object",
          properties: {
            data: { type: "array", items: { $ref: "#/components/schemas/NoteFilm" } },
            pagination: { $ref: "#/components/schemas/Pagination" },
          },
        },
        FilmInput: {
          type: "object",
          required: ["_id", "titre", "annee", "genre", "resume", "pays"],
          properties: {
            _id: { type: "string", example: "10" },
            titre: { type: "string", example: "Nouveau film" },
            annee: { type: "integer", example: 2024 },
            genre: { type: "string", example: "Action" },
            resume: { type: "string", example: "Resume du film." },
            pays: {
              type: "string",
              description: "Code pays (identifiant Pays, ex. FR, US)",
              example: "FR",
            },
            realisateur: {
              type: "string",
              nullable: true,
              description: "Identifiant de l'artiste realisateur",
            },
            casting: {
              type: "array",
              items: { $ref: "#/components/schemas/CastingEntry" },
            },
          },
        },
        FilmUpdate: {
          type: "object",
          properties: {
            titre: { type: "string" },
            annee: { type: "integer" },
            genre: { type: "string" },
            resume: { type: "string" },
            pays: { type: "string" },
            realisateur: { type: "string", nullable: true },
            casting: {
              type: "array",
              items: { $ref: "#/components/schemas/CastingEntry" },
            },
          },
        },
        ArtisteInput: {
          type: "object",
          required: ["_id", "nom", "prenom", "anneeNaissance"],
          properties: {
            _id: { type: "string", example: "6" },
            nom: { type: "string", example: "Dupont" },
            prenom: { type: "string", example: "Marie" },
            anneeNaissance: { type: "integer", example: 1985 },
          },
        },
        ArtisteUpdate: {
          type: "object",
          properties: {
            nom: { type: "string" },
            prenom: { type: "string" },
            anneeNaissance: { type: "integer" },
          },
        },
        PaysInput: {
          type: "object",
          required: ["_id", "nom", "langue"],
          properties: {
            _id: { type: "string", example: "DE", description: "Code pays (cle metier)" },
            nom: { type: "string", example: "Allemagne" },
            langue: { type: "string", example: "Allemand" },
          },
        },
        PaysUpdate: {
          type: "object",
          properties: {
            nom: { type: "string" },
            langue: { type: "string" },
          },
        },
        InternauteCreate: {
          type: "object",
          required: ["_id", "email", "nom", "prenom", "motDePasse", "anneeNaissance"],
          properties: {
            _id: { type: "string", example: "4" },
            email: { type: "string", example: "admin2@mail.com" },
            nom: { type: "string", example: "Martin" },
            prenom: { type: "string", example: "Paul" },
            motDePasse: { type: "string", example: "secret123" },
            anneeNaissance: { type: "integer", example: 1990 },
            role: { type: "string", enum: ["admin", "user"], example: "user" },
          },
        },
        InternauteUpdate: {
          type: "object",
          properties: {
            email: { type: "string" },
            nom: { type: "string" },
            prenom: { type: "string" },
            motDePasse: { type: "string", description: "Nouveau mot de passe (min. 6 caracteres)" },
            anneeNaissance: { type: "integer" },
            role: {
              type: "string",
              enum: ["admin", "user"],
              description: "Modifiable par un admin uniquement",
            },
            _id: {
              type: "string",
              description: "Modifiable par un admin uniquement",
            },
          },
        },
        NoteFilmCreate: {
          type: "object",
          required: ["film", "note"],
          properties: {
            _id: {
              type: "string",
              description: "Obligatoire pour un admin ; genere automatiquement pour un user",
              example: "note-abc123",
            },
            internaute: {
              type: "string",
              description: "Obligatoire pour un admin ; id du compte connecte pour un user",
              example: "2",
            },
            film: { type: "string", example: "1" },
            note: { type: "integer", minimum: 0, maximum: 10, example: 8 },
          },
        },
        NoteFilmUpdate: {
          type: "object",
          required: ["note"],
          properties: {
            note: { type: "integer", minimum: 0, maximum: 10, example: 9 },
          },
        },
      },
      parameters: {
        page: {
          in: "query",
          name: "page",
          schema: { type: "integer", default: 1, minimum: 1 },
        },
        limit: {
          in: "query",
          name: "limit",
          schema: { type: "integer", default: 10, minimum: 1, maximum: 100 },
        },
        id: {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "string" },
        },
      },
    },
    paths: {
      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Connexion internaute",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginRequest" },
              },
            },
          },
          responses: {
            200: jsonRef(
              "Token JWT (role inclus dans le payload)",
              "#/components/schemas/LoginResponse",
              EX.loginSuccess
            ),
            400: errRes("Champs manquants", "Le login/email et le mot de passe sont obligatoires.", [
              "Le login/email et le mot de passe sont obligatoires.",
            ]),
            401: errRes("Identifiants invalides", "Identifiants invalides."),
            429: ERR.tooManyRequests,
          },
        },
      },
      "/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Inscription (role user par defaut)",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RegisterRequest" },
              },
            },
          },
          responses: {
            201: jsonRef(
              "Compte cree et token JWT",
              "#/components/schemas/LoginResponse",
              {
                token:
                  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhYmMxMjMiLCJlbWFpbCI6Im5vdXZlYXVAbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTcxNzUwMDAwMCwiZXhwIjoxNzE3NTAzNjAwfQ.example",
                internaute: {
                  id: "abc123",
                  _id: "abc123",
                  email: "nouveau@mail.com",
                  nom: "Dupont",
                  prenom: "Jean",
                  anneeNaissance: 1998,
                  role: "user",
                },
              }
            ),
            400: errRes("Donnees invalides", "L'email est obligatoire.", ["L'email est obligatoire."]),
            409: errRes("Email deja utilise", "Un compte existe deja avec cet email."),
            429: ERR.tooManyRequests,
          },
        },
      },
      "/api/films": {
        get: {
          tags: ["Films"],
          summary: "Lister les films (pagination et recherche)",
          parameters: [
            { $ref: "#/components/parameters/page" },
            { $ref: "#/components/parameters/limit" },
            {
              in: "query",
              name: "search",
              schema: { type: "string" },
              description: "Recherche sur titre, genre ou annee",
            },
            { in: "query", name: "titre", schema: { type: "string" } },
            { in: "query", name: "genre", schema: { type: "string" } },
            { in: "query", name: "annee", schema: { type: "integer" } },
          ],
          responses: {
            200: jsonRef("Liste paginee", "#/components/schemas/PaginatedFilms", {
              data: [EX.film],
              pagination: EX.pagination,
            }),
          },
        },
        post: {
          tags: ["Films"],
          summary: "Creer un film",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/FilmInput" },
              },
            },
          },
          responses: {
            201: jsonRef("Film cree", "#/components/schemas/Film", EX.film),
            400: errRes("Erreur de validation", "Donnees invalides.", [
              "Path `_id` is required.",
            ]),
            401: ERR.unauthorized,
            403: ERR.forbiddenAdmin,
          },
        },
      },
      "/api/films/{id}": {
        get: {
          tags: ["Films"],
          summary: "Detail d'un film",
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: jsonRef("Detail du film", "#/components/schemas/Film", EX.film),
            404: ERR.notFound("Film", "film"),
          },
        },
        put: {
          tags: ["Films"],
          summary: "Modifier un film",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/FilmUpdate" },
              },
            },
          },
          responses: {
            200: jsonRef("Film mis a jour", "#/components/schemas/Film", {
              ...EX.film,
              titre: "Inception (Director's Cut)",
            }),
            401: ERR.unauthorized,
            404: ERR.notFound("Film", "film"),
          },
        },
        delete: {
          tags: ["Films"],
          summary: "Supprimer un film",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: deleteRes("Film supprime", "film supprime."),
            401: ERR.unauthorized,
            404: ERR.notFound("Film", "film"),
          },
        },
      },
      "/api/films/{id}/document": {
        post: {
          tags: ["Films"],
          summary: "Joindre un document au resume du film",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["document"],
                  properties: {
                    document: {
                      type: "string",
                      format: "binary",
                      description: "PDF, TXT, DOC ou DOCX (max 5 Mo)",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: jsonRef("Document joint au film", "#/components/schemas/Film", {
              ...EX.film,
              documentResume: {
                nomOriginal: "resume-inception.pdf",
                nomFichier: "1-1717500000000-resume-inception.pdf",
                typeMime: "application/pdf",
                taille: 245760,
                chemin: "/uploads/films/1-1717500000000-resume-inception.pdf",
              },
            }),
            400: errRes(
              "Fichier invalide ou manquant",
              "Aucun fichier fourni. Utilisez le champ 'document'."
            ),
            401: ERR.unauthorized,
            404: ERR.notFound("Film", "film"),
          },
        },
        delete: {
          tags: ["Films"],
          summary: "Supprimer le document joint au resume",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: jsonRef(
              "Document supprime, film mis a jour",
              "#/components/schemas/Film",
              EX.film
            ),
            401: ERR.unauthorized,
            404: ERR.notFound("Film", "film"),
          },
        },
      },
      "/api/films/{id}/notes": {
        get: {
          tags: ["Films"],
          summary: "Notes des internautes pour un film",
          parameters: [
            { $ref: "#/components/parameters/id" },
            { $ref: "#/components/parameters/page" },
            { $ref: "#/components/parameters/limit" },
          ],
          responses: {
            200: jsonRef("Notes paginees du film", "#/components/schemas/PaginatedNotes", {
              data: [EX.note],
              pagination: EX.pagination,
            }),
            404: ERR.notFound("Film", "film"),
          },
        },
      },
      "/api/artistes": {
        get: {
          tags: ["Artistes"],
          summary: "Lister les artistes (pagination et recherche)",
          parameters: [
            { $ref: "#/components/parameters/page" },
            { $ref: "#/components/parameters/limit" },
            {
              in: "query",
              name: "search",
              schema: { type: "string" },
              description: "Recherche sur nom ou prenom",
            },
            { in: "query", name: "nom", schema: { type: "string" } },
            { in: "query", name: "prenom", schema: { type: "string" } },
          ],
          responses: {
            200: jsonRef("Liste paginee", "#/components/schemas/PaginatedArtistes", {
              data: [EX.artiste],
              pagination: EX.pagination,
            }),
          },
        },
        post: {
          tags: ["Artistes"],
          summary: "Creer un artiste",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ArtisteInput" },
              },
            },
          },
          responses: {
            201: jsonRef("Artiste cree", "#/components/schemas/Artiste", EX.artiste),
            401: ERR.unauthorized,
          },
        },
      },
      "/api/artistes/{id}": {
        get: {
          tags: ["Artistes"],
          summary: "Detail d'un artiste (infos, films realises, films joues)",
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: jsonRef("Detail de l'artiste", "#/components/schemas/ArtisteDetail", {
              ...EX.artiste,
              filmsRealises: [EX.film],
              filmsJoues: [],
            }),
            404: ERR.notFound("Artiste", "artiste"),
          },
        },
        put: {
          tags: ["Artistes"],
          summary: "Modifier un artiste",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ArtisteUpdate" },
              },
            },
          },
          responses: {
            200: jsonRef("Artiste mis a jour", "#/components/schemas/Artiste", {
              ...EX.artiste,
              prenom: "Chris",
            }),
            400: errRes("Donnees invalides", "Donnees invalides.", [
              "anneeNaissance must be a number",
            ]),
            401: ERR.unauthorized,
            404: ERR.notFound("Artiste", "artiste"),
          },
        },
        delete: {
          tags: ["Artistes"],
          summary: "Supprimer un artiste",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: deleteRes("Artiste supprime", "artiste supprime."),
            401: ERR.unauthorized,
            404: ERR.notFound("Artiste", "artiste"),
          },
        },
      },
      "/api/artistes/{id}/films": {
        get: {
          tags: ["Artistes"],
          summary: "Films realises par un artiste",
          parameters: [
            { $ref: "#/components/parameters/id" },
            { $ref: "#/components/parameters/page" },
            { $ref: "#/components/parameters/limit" },
          ],
          responses: {
            200: jsonRef("Films realises pagines", "#/components/schemas/PaginatedFilms", {
              data: [EX.film],
              pagination: EX.pagination,
            }),
            404: ERR.notFound("Artiste", "artiste"),
          },
        },
      },
      "/api/pays": {
        get: {
          tags: ["Pays"],
          summary: "Lister les pays",
          responses: {
            200: jsonRes("Liste des pays", {
              type: "array",
              items: { $ref: "#/components/schemas/Pays" },
            }, [
              EX.paysFR,
              { _id: "US", nom: "Etats-Unis", langue: "Anglais" },
            ]),
          },
        },
        post: {
          tags: ["Pays"],
          summary: "Creer un pays",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PaysInput" },
              },
            },
          },
          responses: {
            201: jsonRef("Pays cree", "#/components/schemas/Pays", {
              _id: "DE",
              nom: "Allemagne",
              langue: "Allemand",
            }),
            400: errRes("Donnees invalides", "Donnees invalides.", [
              "Path `_id` is required.",
            ]),
            401: ERR.unauthorized,
            403: ERR.forbiddenAdmin,
          },
        },
      },
      "/api/pays/{id}": {
        get: {
          tags: ["Pays"],
          summary: "Detail d'un pays",
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: jsonRef("Detail du pays", "#/components/schemas/Pays", EX.paysFR),
            404: ERR.notFound("Pays", "pays"),
          },
        },
        put: {
          tags: ["Pays"],
          summary: "Modifier un pays",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PaysUpdate" },
              },
            },
          },
          responses: {
            200: jsonRef("Pays mis a jour", "#/components/schemas/Pays", {
              _id: "FR",
              nom: "France",
              langue: "Francais (France)",
            }),
            400: errRes("Donnees invalides", "Donnees invalides.", ["langue is required"]),
            401: ERR.unauthorized,
            404: ERR.notFound("Pays", "pays"),
          },
        },
        delete: {
          tags: ["Pays"],
          summary: "Supprimer un pays",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: deleteRes("Pays supprime", "pays supprime."),
            401: ERR.unauthorized,
          },
        },
      },
      "/api/internautes": {
        get: {
          tags: ["Internautes"],
          summary: "Lister les internautes",
          responses: {
            200: jsonRes("Liste des internautes", {
              type: "array",
              items: { $ref: "#/components/schemas/InternautePublic" },
            }, [EX.internauteAlice, EX.internauteBob]),
          },
        },
        post: {
          tags: ["Internautes"],
          summary: "Creer un internaute (admin uniquement, utiliser /auth/register pour s'inscrire)",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/InternauteCreate" },
              },
            },
          },
          responses: {
            201: jsonRef(
              "Internaute cree",
              "#/components/schemas/InternautePublic",
              {
                id: "4",
                _id: "4",
                email: "admin2@mail.com",
                nom: "Martin",
                prenom: "Paul",
                anneeNaissance: 1990,
                role: "user",
              }
            ),
            400: errRes("Donnees invalides", "L'identifiant (_id) est obligatoire.", [
              "L'identifiant (_id) est obligatoire.",
            ]),
            401: ERR.unauthorized,
            403: ERR.forbiddenAdmin,
            409: errRes("Email deja utilise", "Enregistrement deja existant."),
          },
        },
      },
      "/api/internautes/{id}": {
        get: {
          tags: ["Internautes"],
          summary: "Detail d'un internaute",
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: jsonRef("Detail de l'internaute", "#/components/schemas/InternautePublic", EX.internauteBob),
            404: ERR.notFound("Internaute", "internaute"),
          },
        },
        put: {
          tags: ["Internautes"],
          summary: "Modifier son profil (user) ou tout internaute (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/InternauteUpdate" },
              },
            },
          },
          responses: {
            200: jsonRef("Internaute mis a jour", "#/components/schemas/InternautePublic", {
              ...EX.internauteBob,
              prenom: "Robert",
            }),
            400: errRes("Donnees invalides", "Aucun champ a mettre a jour.", [
              "Aucun champ a mettre a jour.",
            ]),
            401: ERR.unauthorized,
            403: ERR.forbiddenSelf,
            404: ERR.notFound("Internaute", "internaute"),
          },
        },
        delete: {
          tags: ["Internautes"],
          summary: "Supprimer son compte (user) ou tout internaute (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: deleteRes("Internaute supprime", "internaute supprime."),
            401: ERR.unauthorized,
            403: ERR.forbiddenSelf,
          },
        },
      },
      "/api/notes-films": {
        get: {
          tags: ["Notes"],
          summary: "Lister les notes",
          responses: {
            200: jsonRes("Liste des notes", {
              type: "array",
              items: { $ref: "#/components/schemas/NoteFilm" },
            }, [EX.note, { _id: "2", internaute: "2", film: "2", note: 8 }]),
          },
        },
        post: {
          tags: ["Notes"],
          summary: "Creer une note (user: sa note uniquement, admin: toute note)",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/NoteFilmCreate" },
              },
            },
          },
          responses: {
            201: jsonRef("Note creee", "#/components/schemas/NoteFilm", {
              _id: "a1b2c3d4e5f6",
              internaute: "2",
              film: "1",
              note: 8,
            }),
            400: errRes("Donnees invalides", "Le film est obligatoire.", ["Le film est obligatoire."]),
            401: ERR.unauthorized,
            403: ERR.forbiddenAccess,
            409: errRes("Note deja existante pour ce film", "Enregistrement deja existant."),
          },
        },
      },
      "/api/notes-films/{id}": {
        get: {
          tags: ["Notes"],
          summary: "Detail d'une note",
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: jsonRef("Detail de la note", "#/components/schemas/NoteFilm", EX.note),
            404: ERR.notFound("Note", "note film"),
          },
        },
        put: {
          tags: ["Notes"],
          summary: "Modifier sa note (user) ou toute note (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/NoteFilmUpdate" },
              },
            },
          },
          responses: {
            200: jsonRef("Note mise a jour", "#/components/schemas/NoteFilm", {
              ...EX.note,
              note: 9,
            }),
            400: errRes("Donnees invalides", "La note doit etre comprise entre 0 et 10.", [
              "La note doit etre comprise entre 0 et 10.",
            ]),
            401: ERR.unauthorized,
            403: ERR.forbiddenNote,
            404: ERR.notFound("Note", "note film"),
          },
        },
        delete: {
          tags: ["Notes"],
          summary: "Supprimer sa note (user) ou toute note (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: "#/components/parameters/id" }],
          responses: {
            200: deleteRes("Note supprimee", "note film supprimee."),
            401: ERR.unauthorized,
            403: ERR.forbiddenNote,
          },
        },
      },
    },
};

module.exports = { swaggerSpec };
