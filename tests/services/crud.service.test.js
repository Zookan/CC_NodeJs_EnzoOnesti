const { createCrudService } = require("../../src/services/crud.service");
const {
  NotFoundError,
  BadRequestError,
  ConflictError,
} = require("../../src/exceptions/AppError");

function createMockModel() {
  return {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  };
}

describe("createCrudService", () => {
  let model;
  let service;

  beforeEach(() => {
    model = createMockModel();
    service = createCrudService(model, "film");
  });

  test("create retourne l'entite creee", async () => {
    const payload = { titre: "Inception" };
    model.create.mockResolvedValue(payload);

    await expect(service.create(payload)).resolves.toEqual(payload);
  });

  test("create convertit une ValidationError", async () => {
    model.create.mockRejectedValue({
      name: "ValidationError",
      errors: { titre: { message: "Titre requis." } },
    });

    await expect(service.create({})).rejects.toBeInstanceOf(BadRequestError);
  });

  test("getById leve NotFoundError si absent", async () => {
    model.findById.mockResolvedValue(null);

    await expect(service.getById("unknown")).rejects.toThrow(NotFoundError);
    await expect(service.getById("unknown")).rejects.toThrow(
      "film introuvable."
    );
  });

  test("getById retourne l'entite trouvee", async () => {
    const film = { _id: "f1", titre: "Matrix" };
    model.findById.mockResolvedValue(film);

    await expect(service.getById("f1")).resolves.toEqual(film);
  });

  test("updateById leve NotFoundError si absent", async () => {
    model.findByIdAndUpdate.mockResolvedValue(null);

    await expect(service.updateById("unknown", {})).rejects.toThrow(
      NotFoundError
    );
  });

  test("deleteById leve NotFoundError si absent", async () => {
    model.findByIdAndDelete.mockResolvedValue(null);

    await expect(service.deleteById("unknown")).rejects.toThrow(NotFoundError);
  });

  test("create convertit une erreur de doublon", async () => {
    model.create.mockRejectedValue({ code: 11000 });

    await expect(service.create({})).rejects.toBeInstanceOf(ConflictError);
  });
});
