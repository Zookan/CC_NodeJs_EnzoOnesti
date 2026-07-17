const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const { Internaute } = require("../models/model.export");
const { comparePassword } = require("../utils/password");
const { DEFAULT_ROLE } = require("../constants/roles");
const { parseRegisterInput } = require("../dto/internaute.dto");
const {
  BadRequestError,
  UnauthorizedError,
  ConflictError,
  InternalServerError,
} = require("../exceptions/AppError");

function signToken(internaute) {
  if (!process.env.JWT_SECRET) {
    throw new InternalServerError(
      "JWT_SECRET est manquant dans les variables d'environnement."
    );
  }

  return jwt.sign(
    {
      sub: internaute._id,
      email: internaute.email,
      role: internaute.role || DEFAULT_ROLE,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );
}

async function login(email, password) {
  const internaute = await Internaute.findOne({ email })
    .select("+motDePasse email nom prenom role")
    .lean();

  if (!internaute?.motDePasse) {
    throw new UnauthorizedError("Identifiants invalides.");
  }

  const passwordMatch = await comparePassword(password, internaute.motDePasse);
  if (!passwordMatch) {
    throw new UnauthorizedError("Identifiants invalides.");
  }

  delete internaute.motDePasse;
  const token = signToken(internaute);
  return { token, internaute };
}

async function register(body) {
  const parsed = parseRegisterInput(body);
  if (!parsed.valid) {
    throw new BadRequestError(parsed.errors.join(" "), parsed.errors);
  }

  const existing = await Internaute.findOne({ email: parsed.data.email }).lean();
  if (existing) {
    throw new ConflictError("Un compte existe deja avec cet email.");
  }

  const internaute = await Internaute.create({
    _id: randomUUID().slice(0, 12),
    ...parsed.data,
  });

  const token = signToken(internaute);
  return { token, internaute };
}

module.exports = { login, register, signToken };
