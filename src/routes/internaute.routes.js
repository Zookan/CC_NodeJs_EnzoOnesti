const express = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");
const { requireAdmin, requireSelfOrAdmin } = require("../middlewares/authorize.middleware");
const internauteController = require("../controllers/internaute.controller");

const router = express.Router();

router.get("/", internauteController.getAll);
router.get("/:id", internauteController.getById);
router.post("/", requireAuth, requireAdmin, internauteController.create);
router.put("/:id", requireAuth, requireSelfOrAdmin(), internauteController.updateById);
router.delete("/:id", requireAuth, requireSelfOrAdmin(), internauteController.deleteById);

module.exports = router;
