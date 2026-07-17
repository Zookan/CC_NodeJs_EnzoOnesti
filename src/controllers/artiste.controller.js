const artisteService = require("../services/artiste.service");
const filmService = require("../services/film.service");
const { createCrudController } = require("./crud.controller");
const { createCrudService } = require("../services/crud.service");
const { Artiste } = require("../models/model.export");
const { asyncHandler } = require("../utils/asyncHandler");

const crudService = createCrudService(Artiste, "artiste");
const crudController = createCrudController(crudService, "artiste");

module.exports = {
  ...crudController,

  getById: asyncHandler(async (req, res) => {
    const detail = await artisteService.getDetailById(req.params.id);
    return res.status(200).json(detail);
  }),

  getAll: asyncHandler(async (req, res) => {
    const result = await artisteService.getAllPaginated(req.query);
    return res.status(200).json(result);
  }),

  getFilmsRealises: asyncHandler(async (req, res) => {
    await crudService.getById(req.params.id);
    const result = await filmService.getByRealisateurPaginated(
      req.params.id,
      req.query
    );
    return res.status(200).json(result);
  }),
};
