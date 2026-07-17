const { NoteFilm } = require("../models/model.export");

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || DEFAULT_PAGE);
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, parseInt(query.limit, 10) || DEFAULT_LIMIT)
  );
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

async function getByFilmPaginated(filmId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { film: filmId };

  const [data, total] = await Promise.all([
    NoteFilm.find(filter).skip(skip).limit(limit),
    NoteFilm.countDocuments(filter),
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

module.exports = { getByFilmPaginated };
