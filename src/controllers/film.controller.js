const filmService = require("../services/film.service");
const noteFilmService = require("../services/noteFilm.service");
const { createCrudController } = require("./crud.controller");
const { createCrudService } = require("../services/crud.service");
const { Film } = require("../models/model.export");
const { asyncHandler } = require("../utils/asyncHandler");
const { BadRequestError } = require("../exceptions/AppError");

const crudService = createCrudService(Film, "film");
const crudController = createCrudController(crudService, "film");

module.exports = {
  ...crudController,

  getAll: asyncHandler(async (req, res) => {
    const result = await filmService.getAllPaginated(req.query);
    return res.status(200).json(result);
  }),

  uploadDocument: asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new BadRequestError(
        "Aucun fichier fourni. Utilisez le champ 'document'."
      );
    }

    const film = await filmService.attachDocumentResume(
      req.params.id,
      req.file
    );
    return res.status(200).json(film);
  }),

  deleteDocument: asyncHandler(async (req, res) => {
    const film = await filmService.removeDocumentResume(req.params.id);
    return res.status(200).json(film);
  }),

  deleteById: asyncHandler(async (req, res) => {
    await filmService.deleteFilmWithDocument(req.params.id);
    return res.status(200).json({ message: "film supprime." });
  }),

  getNotes: asyncHandler(async (req, res) => {
    await crudService.getById(req.params.id);
    const result = await noteFilmService.getByFilmPaginated(
      req.params.id,
      req.query
    );
    return res.status(200).json(result);
  }),
};
