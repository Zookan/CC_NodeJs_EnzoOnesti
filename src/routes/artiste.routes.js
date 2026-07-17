const express = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");
const { requireAdmin } = require("../middlewares/authorize.middleware");
const artisteController = require("../controllers/artiste.controller");

const router = express.Router();

router.post("/", requireAuth, requireAdmin, artisteController.create);
router.get("/", artisteController.getAll);
router.get("/:id/films", artisteController.getFilmsRealises);
router.get("/:id", artisteController.getById);
router.put("/:id", requireAuth, requireAdmin, artisteController.updateById);
router.delete("/:id", requireAuth, requireAdmin, artisteController.deleteById);

module.exports = router;
