const mongoose = require("mongoose");
const { Schema } = mongoose;

/** Association « donne une note » : utilisateur (rôle USER ou ADMIN) — Film avec attribut note */
const noteFilmSchema = new Schema({
  _id: { type: String, required: true, unique: true },
  internaute: {
    type: String,
    ref: "Internaute",
    required: true,
  },
  film: {
    type: String,
    ref: "Film",
    required: true,
  },
  note: { type: Number, required: true },
});

noteFilmSchema.index({ internaute: 1, film: 1 }, { unique: true });

module.exports = mongoose.model("NoteFilm", noteFilmSchema);
