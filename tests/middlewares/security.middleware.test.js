const { sanitizeErrorResponse } = require("../../src/middlewares/security.middleware");
const { NotFoundError, BadRequestError } = require("../../src/exceptions/AppError");

function createMockResponse() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe("sanitizeErrorResponse", () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  test("repond avec le statusCode de NotFoundError", () => {
    const res = createMockResponse();
    const err = new NotFoundError("Film introuvable.");
    const next = jest.fn();

    sanitizeErrorResponse(err, {}, res, next);

    expect(res.statusCode).toBe(404);
    expect(res.body).toEqual({ message: "Film introuvable." });
  });

  test("inclut les details pour BadRequestError", () => {
    const res = createMockResponse();
    const err = new BadRequestError("Donnees invalides.", ["Email requis."]);
    const next = jest.fn();

    sanitizeErrorResponse(err, {}, res, next);

    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({
      message: "Donnees invalides.",
      details: ["Email requis."],
    });
  });

  test("convertit une erreur MongoDB de doublon", () => {
    const res = createMockResponse();
    const next = jest.fn();

    sanitizeErrorResponse({ code: 11000 }, {}, res, next);

    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe("Enregistrement deja existant.");
  });

  test("repond 500 pour une erreur inconnue", () => {
    process.env.NODE_ENV = "production";
    const res = createMockResponse();
    const next = jest.fn();

    sanitizeErrorResponse(new Error("Crash."), {}, res, next);

    expect(res.statusCode).toBe(500);
    expect(res.body.message).toBe("Crash.");
  });
});
