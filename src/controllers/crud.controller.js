const { asyncHandler } = require("../utils/asyncHandler");

function createCrudController(service, entityName) {
  return {
    create: asyncHandler(async (req, res) => {
      const created = await service.create(req.body);
      return res.status(201).json(created);
    }),

    getAll: asyncHandler(async (_req, res) => {
      const items = await service.getAll();
      return res.status(200).json(items);
    }),

    getById: asyncHandler(async (req, res) => {
      const item = await service.getById(req.params.id);
      return res.status(200).json(item);
    }),

    updateById: asyncHandler(async (req, res) => {
      const updated = await service.updateById(req.params.id, req.body);
      return res.status(200).json(updated);
    }),

    deleteById: asyncHandler(async (req, res) => {
      await service.deleteById(req.params.id);
      return res.status(200).json({ message: `${entityName} supprime.` });
    }),
  };
}

module.exports = { createCrudController };
