const mongoose = require("mongoose");
const { Schema } = mongoose;

/** Pays : clé métier = code (ex. ISO), stocké comme _id pour les refs depuis Film */
const paysSchema = new Schema({
  _id: { type: String, required: true, unique: true },
  nom: { type: String, required: true },
  langue: { type: String, required: true },
});

paysSchema.virtual("code").get(function getCode() {
  return this._id;
});

module.exports = mongoose.model("Pays", paysSchema);
