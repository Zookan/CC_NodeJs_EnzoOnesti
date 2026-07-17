const { Film } = require("../models/model.export");
const {
  buildPublicPath,
  deleteStoredFile,
} = require("../utils/filmDocument");
const { NotFoundError } = require("../exceptions/AppError");

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function buildFilter({ search, titre, genre, annee }) {
  if (search?.trim()) {
    const term = search.trim();
    const orConditions = [
      { titre: { $regex: term, $options: "i" } },
      { genre: { $regex: term, $options: "i" } },
    ];
    const year = Number(term);
    if (!Number.isNaN(year)) {
      orConditions.push({ annee: year });
    }
    return { $or: orConditions };
  }

  const filter = {};

  if (titre?.trim()) {
    filter.titre = { $regex: titre.trim(), $options: "i" };
  }
  if (genre?.trim()) {
    filter.genre = { $regex: genre.trim(), $options: "i" };
  }
  if (annee !== undefined && annee !== "") {
    const year = Number(annee);
    if (!Number.isNaN(year)) {
      filter.annee = year;
    }
  }

  return filter;
}

function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || DEFAULT_PAGE);
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, parseInt(query.limit, 10) || DEFAULT_LIMIT)
  );
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

async function getAllPaginated(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = buildFilter(query);

  const [data, total] = await Promise.all([
    Film.find(filter).skip(skip).limit(limit),
    Film.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

async function getByRealisateurPaginated(realisateurId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { realisateur: realisateurId };

  const [data, total] = await Promise.all([
    Film.find(filter).skip(skip).limit(limit),
    Film.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

function buildDocumentResume(file) {
  const nomFichier = file.filename;

  return {
    nomOriginal: file.originalname,
    nomFichier,
    typeMime: file.mimetype,
    taille: file.size,
    chemin: buildPublicPath(nomFichier),
  };
}

async function attachDocumentResume(filmId, file) {
  const film = await Film.findById(filmId);

  if (!film) {
    throw new NotFoundError("Film introuvable.");
  }

  if (film.documentResume?.nomFichier) {
    deleteStoredFile(film.documentResume.nomFichier);
  }

  film.documentResume = buildDocumentResume(file);
  await film.save();

  return film;
}

async function removeDocumentResume(filmId) {
  const film = await Film.findById(filmId);

  if (!film) {
    throw new NotFoundError("Film introuvable.");
  }

  if (film.documentResume?.nomFichier) {
    deleteStoredFile(film.documentResume.nomFichier);
  }

  film.documentResume = null;
  await film.save();

  return film;
}

async function deleteFilmWithDocument(filmId) {
  const film = await Film.findById(filmId);

  if (!film) {
    throw new NotFoundError("Film introuvable.");
  }

  if (film.documentResume?.nomFichier) {
    deleteStoredFile(film.documentResume.nomFichier);
  }

  await Film.findByIdAndDelete(filmId);

  return film;
}

module.exports = {
  getAllPaginated,
  getByRealisateurPaginated,
  attachDocumentResume,
  removeDocumentResume,
  deleteFilmWithDocument,
};
