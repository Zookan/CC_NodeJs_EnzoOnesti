const { randomUUID } = require("crypto");

function toPublicNote(note) {
  if (!note) {
    return null;
  }
  const plain = note.toObject ? note.toObject() : { ...note };
  return {
    _id: plain._id,
    internaute: plain.internaute,
    film: plain.film,
    note: plain.note,
  };
}

function toPublicNoteList(notes) {
  return notes.map((item) => toPublicNote(item));
}

function parseCreateInput(body, { userId, isAdmin }) {
  const errors = [];
  const noteValue = body?.note;
  const film = body?.film?.trim();
  let internaute = body?.internaute?.trim();
  let _id = body?._id?.trim();

  if (!film) errors.push("Le film est obligatoire.");
  if (noteValue === undefined || noteValue === null) {
    errors.push("La note est obligatoire.");
  }
  const note = Number(noteValue);
  if (!Number.isFinite(note) || note < 0 || note > 10) {
    errors.push("La note doit etre comprise entre 0 et 10.");
  }

  if (isAdmin) {
    if (!internaute) errors.push("L'internaute est obligatoire.");
    if (!_id) errors.push("L'identifiant (_id) est obligatoire.");
  } else {
    if (!userId) {
      errors.push("Utilisateur non identifie.");
    } else {
      internaute = userId;
      if (!_id) {
        _id = randomUUID().slice(0, 12);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data: { _id, internaute, film, note },
  };
}

function parseUpdateInput(body) {
  const update = {};
  if (body.note !== undefined) {
    const note = Number(body.note);
    if (!Number.isFinite(note) || note < 0 || note > 10) {
      return {
        valid: false,
        errors: ["La note doit etre comprise entre 0 et 10."],
      };
    }
    update.note = note;
  }

  if (Object.keys(update).length === 0) {
    return { valid: false, errors: ["Aucun champ a mettre a jour."] };
  }

  return { valid: true, errors: [], data: update };
}

module.exports = {
  toPublicNote,
  toPublicNoteList,
  parseCreateInput,
  parseUpdateInput,
};
