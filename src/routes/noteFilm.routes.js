const express = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");
const noteFilmController = require("../controllers/noteFilm.controller");

const router = express.Router();

router.get("/", noteFilmController.getAll);
router.get("/:id", noteFilmController.getById);
router.post("/", requireAuth, noteFilmController.create);
router.put("/:id", requireAuth, noteFilmController.updateById);
router.delete("/:id", requireAuth, noteFilmController.deleteById);

module.exports = router;
