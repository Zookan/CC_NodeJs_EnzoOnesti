jest.mock("../../src/models/model.export", () => ({
  Artiste: {
    find: jest.fn(),
    countDocuments: jest.fn(),
    findById: jest.fn(),
  },
  Film: {
    find: jest.fn(),
  },
}));

const { Artiste, Film } = require("../../src/models/model.export");
const artisteService = require("../../src/services/artiste.service");
const { NotFoundError } = require("../../src/exceptions/AppError");

describe("artiste.service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAllPaginated", () => {
    test("retourne les artistes pagines", async () => {
      const artistes = [{ _id: "a1", nom: "DiCaprio" }];
      Artiste.find.mockReturnValue({
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(artistes),
      });
      Artiste.countDocuments.mockResolvedValue(1);

      const result = await artisteService.getAllPaginated({});

      expect(result.data).toEqual(artistes);
      expect(result.pagination.total).toBe(1);
    });
  });

  describe("getDetailById", () => {
    test("leve NotFoundError si l'artiste est absent", async () => {
      Artiste.findById.mockResolvedValue(null);

      await expect(artisteService.getDetailById("unknown")).rejects.toThrow(
        NotFoundError
      );
    });

    test("retourne le detail avec films realises et joues", async () => {
      const artiste = {
        _id: "a1",
        nom: "Nolan",
        prenom: "Christopher",
        toObject: () => ({ _id: "a1", nom: "Nolan", prenom: "Christopher" }),
      };
      const filmsRealises = [{ _id: "f1", titre: "Inception", annee: 2010 }];
      const filmJoue = {
        _id: "f2",
        titre: "Autre",
        annee: 2005,
        casting: [{ artiste: "a1", role: "Cameo" }],
        toObject: () => ({
          _id: "f2",
          titre: "Autre",
          annee: 2005,
          casting: [{ artiste: "a1", role: "Cameo" }],
        }),
      };

      Artiste.findById.mockResolvedValue(artiste);
      Film.find
        .mockReturnValueOnce({ sort: jest.fn().mockResolvedValue(filmsRealises) })
        .mockReturnValueOnce({ sort: jest.fn().mockResolvedValue([filmJoue]) });

      const result = await artisteService.getDetailById("a1");

      expect(result.nom).toBe("Nolan");
      expect(result.filmsRealises).toEqual(filmsRealises);
      expect(result.filmsJoues[0].role).toBe("Cameo");
      expect(result.filmsJoues[0].casting).toBeUndefined();
    });
  });
});
