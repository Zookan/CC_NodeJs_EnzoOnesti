const { NotFoundError, normalizeError } = require("../exceptions/AppError");

function createCrudService(model, entityName = "Ressource") {
  const notFoundMessage = () => `${entityName} introuvable.`;

  return {
    async create(payload) {
      try {
        return await model.create(payload);
      } catch (err) {
        throw normalizeError(err);
      }
    },

    async getAll() {
      return model.find();
    },

    async getById(id) {
      const item = await model.findById(id);
      if (!item) {
        throw new NotFoundError(notFoundMessage());
      }
      return item;
    },

    async updateById(id, payload) {
      try {
        const updated = await model.findByIdAndUpdate(id, payload, {
          new: true,
          runValidators: true,
        });
        if (!updated) {
          throw new NotFoundError(notFoundMessage());
        }
        return updated;
      } catch (err) {
        throw normalizeError(err);
      }
    },

    async deleteById(id) {
      const deleted = await model.findByIdAndDelete(id);
      if (!deleted) {
        throw new NotFoundError(notFoundMessage());
      }
      return deleted;
    },
  };
}

module.exports = { createCrudService };
