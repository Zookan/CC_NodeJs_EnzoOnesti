const mongoose = require("mongoose");
const { Schema } = mongoose;
const { hashPassword, isHashed } = require("../utils/password");
const { ROLES, DEFAULT_ROLE } = require("../constants/roles");

const internauteSchema = new Schema({
  _id: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  nom: { type: String, required: true, trim: true },
  prenom: { type: String, required: true, trim: true },
  motDePasse: { type: String, required: true, select: false },
  anneeNaissance: { type: Number, required: true },
  role: {
    type: String,
    enum: [ROLES.ADMIN, ROLES.USER],
    default: DEFAULT_ROLE,
  },
});

internauteSchema.pre("save", async function hashMotDePasseOnSave() {
  if (!this.isModified("motDePasse") || isHashed(this.motDePasse)) {
    return;
  }
  this.motDePasse = await hashPassword(this.motDePasse);
});

internauteSchema.pre("findOneAndUpdate", async function hashMotDePasseOnUpdate() {
  const update = this.getUpdate();
  const plainPassword = update?.motDePasse ?? update?.$set?.motDePasse;

  if (!plainPassword || isHashed(plainPassword)) {
    return;
  }

  const hashedPassword = await hashPassword(plainPassword);

  if (update.$set) {
    update.$set.motDePasse = hashedPassword;
  } else {
    update.motDePasse = hashedPassword;
  }

  this.setUpdate(update);
});

module.exports = mongoose.model("Internaute", internauteSchema);
