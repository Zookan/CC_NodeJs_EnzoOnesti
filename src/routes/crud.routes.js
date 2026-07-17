const express = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");

function createCrudRouter(controller) {
  const router = express.Router();

  router.post("/", requireAuth, controller.create);
  router.get("/", controller.getAll);
  router.get("/:id", controller.getById);
  router.put("/:id", requireAuth, controller.updateById);
  router.delete("/:id", requireAuth, controller.deleteById);

  return router;
}

module.exports = { createCrudRouter };
