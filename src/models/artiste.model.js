const mongoose = require("mongoose");
const { Schema } = mongoose;

const artisteSchema = new Schema({
  _id: { type: String, required: true, unique: true },
  nom: { type: String, required: true },
  prenom: { type: String, required: true },
  anneeNaissance: { type: Number, required: true },
});

module.exports = mongoose.model("Artiste", artisteSchema);
