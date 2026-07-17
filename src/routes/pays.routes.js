const express = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");
const { requireAdmin } = require("../middlewares/authorize.middleware");
const paysController = require("../controllers/pays.controller");

const router = express.Router();

router.get("/", paysController.getAll);
router.get("/:id", paysController.getById);
router.post("/", requireAuth, requireAdmin, paysController.create);
router.put("/:id", requireAuth, requireAdmin, paysController.updateById);
router.delete("/:id", requireAuth, requireAdmin, paysController.deleteById);

module.exports = router;
