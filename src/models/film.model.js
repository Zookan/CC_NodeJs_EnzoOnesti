const mongoose = require("mongoose");
const { Schema } = mongoose;

const documentResumeSchema = new Schema(
  {
    nomOriginal: { type: String, required: true },
    nomFichier: { type: String, required: true },
    typeMime: { type: String, required: true },
    taille: { type: Number, required: true },
    chemin: { type: String, required: true },
  },
  { _id: false }
);

const castingSchema = new Schema(
  {
    artiste: {
      type: String,
      ref: "Artiste",
      required: true,
    },
    role: { type: String, required: true },
  },
  { _id: false }
);

/** Réalise : 0..1 réalisateur. Joue : n-n avec attribut role via casting */
const filmSchema = new Schema({
  _id: { type: String, required: true, unique: true },
  titre: { type: String, required: true },
  annee: { type: Number, required: true },
  genre: { type: String, required: true },
  resume: { type: String, required: true },
  documentResume: { type: documentResumeSchema, default: null },
  pays: {
    type: String,
    ref: "Pays",
    required: true,
  },
  realisateur: {
    type: String,
    ref: "Artiste",
    default: null,
  },
  casting: { type: [castingSchema], default: [] },
});

module.exports = mongoose.model("Film", filmSchema);
