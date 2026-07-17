const express = require("express");
const filmRoutes = require("./film.routes");
const artisteRoutes = require("./artiste.routes");
const paysRoutes = require("./pays.routes");
const internauteRoutes = require("./internaute.routes");
const noteFilmRoutes = require("./noteFilm.routes");

const router = express.Router();

router.use("/pays", paysRoutes);
router.use("/internautes", internauteRoutes);
router.use("/notes-films", noteFilmRoutes);
router.use("/films", filmRoutes);
router.use("/artistes", artisteRoutes);

module.exports = router;
