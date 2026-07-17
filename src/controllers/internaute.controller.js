const { Internaute } = require("../models/model.export");
const { createCrudService } = require("../services/crud.service");
const { ROLES } = require("../constants/roles");
const {
  toPublicInternaute,
  toPublicInternauteList,
  parseAdminCreateInput,
  parseUpdateInput,
} = require("../dto/internaute.dto");
const { asyncHandler } = require("../utils/asyncHandler");
const { BadRequestError, NotFoundError } = require("../exceptions/AppError");

const service = createCrudService(Internaute, "internaute");

module.exports = {
  create: asyncHandler(async (req, res) => {
    const parsed = parseAdminCreateInput(req.body);
    if (!parsed.valid) {
      throw new BadRequestError(parsed.errors.join(" "), parsed.errors);
    }

    const created = await service.create(parsed.data);
    return res.status(201).json(toPublicInternaute(created));
  }),

  getAll: asyncHandler(async (_req, res) => {
    const items = await Internaute.find().select("-motDePasse");
    return res.status(200).json(toPublicInternauteList(items));
  }),

  getById: asyncHandler(async (req, res) => {
    const item = await Internaute.findById(req.params.id).select("-motDePasse");
    if (!item) {
      throw new NotFoundError("internaute introuvable.");
    }
    return res.status(200).json(toPublicInternaute(item));
  }),

  updateById: asyncHandler(async (req, res) => {
    const isAdmin = req.user?.role === ROLES.ADMIN;
    const isSelf = req.user?.sub === req.params.id;
    const parsed = parseUpdateInput(req.body, { isAdmin, isSelf });

    if (!parsed.valid) {
      throw new BadRequestError(parsed.errors.join(" "), parsed.errors);
    }

    const updated = await service.updateById(req.params.id, parsed.data);
    return res.status(200).json(toPublicInternaute(updated));
  }),

  deleteById: asyncHandler(async (req, res) => {
    await service.deleteById(req.params.id);
    return res.status(200).json({ message: "internaute supprime." });
  }),
};
