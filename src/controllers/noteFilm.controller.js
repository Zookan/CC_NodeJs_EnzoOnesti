const { NoteFilm } = require("../models/model.export");
const { createCrudService } = require("../services/crud.service");
const { ROLES } = require("../constants/roles");
const {
  toPublicNote,
  toPublicNoteList,
  parseCreateInput,
  parseUpdateInput,
} = require("../dto/noteFilm.dto");
const { asyncHandler } = require("../utils/asyncHandler");
const {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} = require("../exceptions/AppError");

const service = createCrudService(NoteFilm, "note film");

async function assertNoteOwnership(noteId, user) {
  const note = await NoteFilm.findById(noteId).lean();
  if (!note) {
    return { note: null, allowed: false };
  }
  const allowed =
    user.role === ROLES.ADMIN || note.internaute === user.sub;
  return { note, allowed };
}

module.exports = {
  create: asyncHandler(async (req, res) => {
    const isAdmin = req.user?.role === ROLES.ADMIN;
    const parsed = parseCreateInput(req.body, {
      userId: req.user?.sub,
      isAdmin,
    });

    if (!parsed.valid) {
      throw new BadRequestError(parsed.errors.join(" "), parsed.errors);
    }

    const created = await service.create(parsed.data);
    return res.status(201).json(toPublicNote(created));
  }),

  getAll: asyncHandler(async (_req, res) => {
    const items = await service.getAll();
    return res.status(200).json(toPublicNoteList(items));
  }),

  getById: asyncHandler(async (req, res) => {
    const item = await service.getById(req.params.id);
    return res.status(200).json(toPublicNote(item));
  }),

  updateById: asyncHandler(async (req, res) => {
    const { note, allowed } = await assertNoteOwnership(req.params.id, req.user);
    if (!note) {
      throw new NotFoundError("note film introuvable.");
    }
    if (!allowed) {
      throw new ForbiddenError(
        "Acces refuse. Vous ne pouvez modifier que vos propres notes."
      );
    }

    const parsed = parseUpdateInput(req.body);
    if (!parsed.valid) {
      throw new BadRequestError(parsed.errors.join(" "), parsed.errors);
    }

    const updated = await service.updateById(req.params.id, parsed.data);
    return res.status(200).json(toPublicNote(updated));
  }),

  deleteById: asyncHandler(async (req, res) => {
    const { note, allowed } = await assertNoteOwnership(req.params.id, req.user);
    if (!note) {
      throw new NotFoundError("note film introuvable.");
    }
    if (!allowed) {
      throw new ForbiddenError(
        "Acces refuse. Vous ne pouvez supprimer que vos propres notes."
      );
    }

    await service.deleteById(req.params.id);
    return res.status(200).json({ message: "note film supprimee." });
  }),
};
