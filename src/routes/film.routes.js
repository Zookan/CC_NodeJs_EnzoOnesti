const express = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");
const { requireAdmin } = require("../middlewares/authorize.middleware");
const { handleUpload } = require("../middlewares/upload.middleware");
const filmController = require("../controllers/film.controller");

const router = express.Router();

router.post("/", requireAuth, requireAdmin, filmController.create);
router.get("/", filmController.getAll);
router.get("/:id/notes", filmController.getNotes);
router.post(
  "/:id/document",
  requireAuth,
  requireAdmin,
  handleUpload,
  filmController.uploadDocument
);
router.delete("/:id/document", requireAuth, requireAdmin, filmController.deleteDocument);
router.get("/:id", filmController.getById);
router.put("/:id", requireAuth, requireAdmin, filmController.updateById);
router.delete("/:id", requireAuth, requireAdmin, filmController.deleteById);

module.exports = router;
