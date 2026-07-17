jest.mock("../../src/models/model.export", () => ({
  Internaute: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

jest.mock("../../src/utils/password", () => ({
  comparePassword: jest.fn(),
}));

const { Internaute } = require("../../src/models/model.export");
const { comparePassword } = require("../../src/utils/password");
const authService = require("../../src/services/auth.service");
const {
  UnauthorizedError,
  BadRequestError,
  ConflictError,
  InternalServerError,
} = require("../../src/exceptions/AppError");

describe("auth.service", () => {
  const originalJwtSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret";
    jest.clearAllMocks();
  });

  afterAll(() => {
    process.env.JWT_SECRET = originalJwtSecret;
  });

  describe("login", () => {
    test("retourne un token pour des identifiants valides", async () => {
      Internaute.findOne.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue({
          _id: "u1",
          email: "user@test.com",
          nom: "Dupont",
          prenom: "Jean",
          role: "user",
          motDePasse: "hashed",
        }),
      });
      comparePassword.mockResolvedValue(true);

      const result = await authService.login("user@test.com", "secret");

      expect(result.token).toEqual(expect.any(String));
      expect(result.internaute.email).toBe("user@test.com");
      expect(result.internaute.motDePasse).toBeUndefined();
    });

    test("leve UnauthorizedError si l'utilisateur est absent", async () => {
      Internaute.findOne.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(null),
      });

      await expect(
        authService.login("unknown@test.com", "secret")
      ).rejects.toThrow(UnauthorizedError);
    });

    test("leve UnauthorizedError si le mot de passe est incorrect", async () => {
      Internaute.findOne.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue({
          _id: "u1",
          email: "user@test.com",
          motDePasse: "hashed",
        }),
      });
      comparePassword.mockResolvedValue(false);

      await expect(
        authService.login("user@test.com", "wrong")
      ).rejects.toThrow(UnauthorizedError);
    });
  });

  describe("register", () => {
    test("leve BadRequestError pour des donnees invalides", async () => {
      await expect(authService.register({})).rejects.toThrow(BadRequestError);
    });

    test("leve ConflictError si l'email existe deja", async () => {
      Internaute.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue({ _id: "existing" }),
      });

      await expect(
        authService.register({
          email: "user@test.com",
          nom: "Dupont",
          prenom: "Jean",
          motDePasse: "secret123",
          anneeNaissance: 1990,
        })
      ).rejects.toThrow(ConflictError);
    });

    test("cree un compte et retourne un token", async () => {
      Internaute.findOne.mockReturnValue({
        lean: jest.fn().mockResolvedValue(null),
      });
      Internaute.create.mockResolvedValue({
        _id: "new-user",
        email: "new@test.com",
        nom: "Martin",
        prenom: "Alice",
        role: "user",
      });

      const result = await authService.register({
        email: "new@test.com",
        nom: "Martin",
        prenom: "Alice",
        motDePasse: "secret123",
        anneeNaissance: 1995,
      });

      expect(result.token).toEqual(expect.any(String));
      expect(result.internaute.email).toBe("new@test.com");
      expect(Internaute.create).toHaveBeenCalled();
    });
  });

  describe("signToken", () => {
    test("leve InternalServerError si JWT_SECRET est absent", () => {
      delete process.env.JWT_SECRET;

      expect(() =>
        authService.signToken({ _id: "u1", email: "a@b.com", role: "user" })
      ).toThrow(InternalServerError);
    });
  });
});
