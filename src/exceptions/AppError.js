class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    if (details) {
      this.details = details;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}

class BadRequestError extends AppError {
  constructor(message = "Requete invalide.", details = null) {
    super(message, 400, details);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = "Non autorise.") {
    super(message, 401);
  }
}

class ForbiddenError extends AppError {
  constructor(message = "Acces refuse.") {
    super(message, 403);
  }
}

class NotFoundError extends AppError {
  constructor(message = "Ressource introuvable.") {
    super(message, 404);
  }
}

class ConflictError extends AppError {
  constructor(message = "Conflit.") {
    super(message, 409);
  }
}

class InternalServerError extends AppError {
  constructor(message = "Erreur serveur.") {
    super(message, 500);
  }
}

function normalizeError(err) {
  if (err instanceof AppError) {
    return err;
  }

  if (err?.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => e.message);
    return new BadRequestError("Donnees invalides.", details);
  }

  if (err?.name === "CastError") {
    return new BadRequestError("Identifiant invalide.");
  }

  if (err?.code === 11000) {
    return new ConflictError("Enregistrement deja existant.");
  }

  return err;
}

module.exports = {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  InternalServerError,
  normalizeError,
};
