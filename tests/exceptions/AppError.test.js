const {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  InternalServerError,
  normalizeError,
} = require("../../src/exceptions/AppError");

describe("AppError", () => {
  test("BadRequestError a le status 400", () => {
    const err = new BadRequestError("Champ manquant.", ["Champ manquant."]);
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe("Champ manquant.");
    expect(err.details).toEqual(["Champ manquant."]);
    expect(err).toBeInstanceOf(AppError);
  });

  test("UnauthorizedError a le status 401", () => {
    const err = new UnauthorizedError();
    expect(err.statusCode).toBe(401);
  });

  test("ForbiddenError a le status 403", () => {
    const err = new ForbiddenError();
    expect(err.statusCode).toBe(403);
  });

  test("NotFoundError a le status 404", () => {
    const err = new NotFoundError("Film introuvable.");
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe("Film introuvable.");
  });

  test("ConflictError a le status 409", () => {
    const err = new ConflictError("Doublon.");
    expect(err.statusCode).toBe(409);
  });

  test("InternalServerError a le status 500", () => {
    const err = new InternalServerError();
    expect(err.statusCode).toBe(500);
  });
});

describe("normalizeError", () => {
  test("retourne une AppError telle quelle", () => {
    const err = new NotFoundError("Absent.");
    expect(normalizeError(err)).toBe(err);
  });

  test("convertit une ValidationError Mongoose", () => {
    const mongooseErr = {
      name: "ValidationError",
      errors: {
        titre: { message: "Le titre est obligatoire." },
        annee: { message: "L'annee est obligatoire." },
      },
    };

    const normalized = normalizeError(mongooseErr);
    expect(normalized).toBeInstanceOf(BadRequestError);
    expect(normalized.statusCode).toBe(400);
    expect(normalized.details).toEqual([
      "Le titre est obligatoire.",
      "L'annee est obligatoire.",
    ]);
  });

  test("convertit une CastError Mongoose", () => {
    const normalized = normalizeError({ name: "CastError" });
    expect(normalized).toBeInstanceOf(BadRequestError);
    expect(normalized.message).toBe("Identifiant invalide.");
  });

  test("convertit une erreur de doublon MongoDB", () => {
    const normalized = normalizeError({ code: 11000 });
    expect(normalized).toBeInstanceOf(ConflictError);
    expect(normalized.message).toBe("Enregistrement deja existant.");
  });

  test("retourne une erreur inconnue sans modification", () => {
    const err = new Error("Erreur inattendue.");
    expect(normalizeError(err)).toBe(err);
  });
});
