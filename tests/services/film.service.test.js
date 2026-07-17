jest.mock("../../src/models/model.export", () => ({
  Film: {
    find: jest.fn(),
    countDocuments: jest.fn(),
    findById: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}));

jest.mock("../../src/utils/filmDocument", () => ({
  buildPublicPath: jest.fn((name) => `/uploads/films/${name}`),
  deleteStoredFile: jest.fn(),
}));

const { Film } = require("../../src/models/model.export");
const { deleteStoredFile } = require("../../src/utils/filmDocument");
const filmService = require("../../src/services/film.service");
const { NotFoundError } = require("../../src/exceptions/AppError");

describe("film.service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAllPaginated", () => {
    test("retourne les films pagines", async () => {
      const films = [{ _id: "f1", titre: "Matrix" }];
      Film.find.mockReturnValue({
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(films),
      });
      Film.countDocuments.mockResolvedValue(1);

      const result = await filmService.getAllPaginated({ page: 1, limit: 10 });

      expect(result.data).toEqual(films);
      expect(result.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      });
    });
  });

  describe("attachDocumentResume", () => {
    test("leve NotFoundError si le film est absent", async () => {
      Film.findById.mockResolvedValue(null);

      await expect(
        filmService.attachDocumentResume("unknown", {
          filename: "doc.pdf",
          originalname: "resume.pdf",
          mimetype: "application/pdf",
          size: 100,
        })
      ).rejects.toThrow(NotFoundError);
    });

    test("attache un document et supprime l'ancien fichier", async () => {
      const save = jest.fn().mockResolvedValue(undefined);
      const film = {
        documentResume: { nomFichier: "old.pdf" },
        save,
      };
      Film.findById.mockResolvedValue(film);

      const file = {
        filename: "new.pdf",
        originalname: "resume.pdf",
        mimetype: "application/pdf",
        size: 200,
      };

      const result = await filmService.attachDocumentResume("f1", file);

      expect(deleteStoredFile).toHaveBeenCalledWith("old.pdf");
      expect(save).toHaveBeenCalled();
      expect(result.documentResume.nomFichier).toBe("new.pdf");
      expect(result.documentResume.chemin).toBe("/uploads/films/new.pdf");
    });
  });

  describe("deleteFilmWithDocument", () => {
    test("leve NotFoundError si le film est absent", async () => {
      Film.findById.mockResolvedValue(null);

      await expect(
        filmService.deleteFilmWithDocument("unknown")
      ).rejects.toThrow(NotFoundError);
    });

    test("supprime le fichier et le film", async () => {
      const film = { documentResume: { nomFichier: "doc.pdf" } };
      Film.findById.mockResolvedValue(film);
      Film.findByIdAndDelete.mockResolvedValue(film);

      const result = await filmService.deleteFilmWithDocument("f1");

      expect(deleteStoredFile).toHaveBeenCalledWith("doc.pdf");
      expect(Film.findByIdAndDelete).toHaveBeenCalledWith("f1");
      expect(result).toEqual(film);
    });
  });
});
