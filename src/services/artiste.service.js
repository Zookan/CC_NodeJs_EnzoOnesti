const { Artiste, Film } = require("../models/model.export");
const { NotFoundError } = require("../exceptions/AppError");

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function buildFilter({ search, nom, prenom }) {
  if (search?.trim()) {
    const term = search.trim();
    return {
      $or: [
        { nom: { $regex: term, $options: "i" } },
        { prenom: { $regex: term, $options: "i" } },
      ],
    };
  }

  const filter = {};

  if (nom?.trim()) {
    filter.nom = { $regex: nom.trim(), $options: "i" };
  }
  if (prenom?.trim()) {
    filter.prenom = { $regex: prenom.trim(), $options: "i" };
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
    Artiste.find(filter).skip(skip).limit(limit),
    Artiste.countDocuments(filter),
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

function mapFilmJoue(film, artisteId) {
  const filmObj = film.toObject();
  const castingEntry = filmObj.casting.find((c) => c.artiste === artisteId);
  const { casting, ...filmSansCasting } = filmObj;

  return {
    ...filmSansCasting,
    role: castingEntry?.role ?? null,
  };
}

async function getDetailById(id) {
  const artiste = await Artiste.findById(id);

  if (!artiste) {
    throw new NotFoundError("Artiste introuvable.");
  }

  const [filmsRealises, filmsJoues] = await Promise.all([
    Film.find({ realisateur: id }).sort({ annee: -1 }),
    Film.find({ "casting.artiste": id }).sort({ annee: -1 }),
  ]);

  return {
    ...artiste.toObject(),
    filmsRealises,
    filmsJoues: filmsJoues.map((film) => mapFilmJoue(film, id)),
  };
}

module.exports = { getAllPaginated, getDetailById };
