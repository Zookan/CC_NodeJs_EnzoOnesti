const { ROLES, DEFAULT_ROLE } = require("../constants/roles");

const SENSITIVE_FIELDS = ["motDePasse", "password", "__v"];

function stripSensitive(doc) {
  if (!doc || typeof doc !== "object") {
    return doc;
  }
  const plain = doc.toObject ? doc.toObject() : { ...doc };
  for (const field of SENSITIVE_FIELDS) {
    delete plain[field];
  }
  return plain;
}

function toPublicInternaute(internaute) {
  const plain = stripSensitive(internaute);
  if (!plain) {
    return null;
  }
  return {
    id: plain._id,
    _id: plain._id,
    email: plain.email,
    nom: plain.nom,
    prenom: plain.prenom,
    anneeNaissance: plain.anneeNaissance,
    role: plain.role || DEFAULT_ROLE,
  };
}

function toPublicInternauteList(internautes) {
  return internautes.map((item) => toPublicInternaute(item));
}

function parseRegisterInput(body) {
  const email = body?.email?.trim()?.toLowerCase();
  const nom = body?.nom?.trim();
  const prenom = body?.prenom?.trim();
  const motDePasse = body?.motDePasse || body?.password;
  const anneeNaissance = body?.anneeNaissance;

  const errors = [];
  if (!email) errors.push("L'email est obligatoire.");
  if (!nom) errors.push("Le nom est obligatoire.");
  if (!prenom) errors.push("Le prenom est obligatoire.");
  if (!motDePasse) errors.push("Le mot de passe est obligatoire.");
  if (anneeNaissance === undefined || anneeNaissance === null) {
    errors.push("L'annee de naissance est obligatoire.");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Format d'email invalide.");
  }
  if (motDePasse && String(motDePasse).length < 6) {
    errors.push("Le mot de passe doit contenir au moins 6 caracteres.");
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      email,
      nom,
      prenom,
      motDePasse,
      anneeNaissance: Number(anneeNaissance),
      role: DEFAULT_ROLE,
    },
  };
}

function parseAdminCreateInput(body) {
  const parsed = parseRegisterInput(body);
  if (!parsed.valid) {
    return parsed;
  }

  const _id = body?._id?.trim();
  if (!_id) {
    return { valid: false, errors: ["L'identifiant (_id) est obligatoire."] };
  }

  const role = body?.role === ROLES.ADMIN ? ROLES.ADMIN : DEFAULT_ROLE;

  return {
    valid: true,
    errors: [],
    data: {
      _id,
      ...parsed.data,
      role,
    },
  };
}

function parseUpdateInput(body, { isAdmin, isSelf }) {
  if (!isAdmin && !isSelf) {
    return { valid: false, errors: ["Acces refuse."] };
  }

  const update = {};
  if (body.nom !== undefined) update.nom = String(body.nom).trim();
  if (body.prenom !== undefined) update.prenom = String(body.prenom).trim();
  if (body.anneeNaissance !== undefined) {
    update.anneeNaissance = Number(body.anneeNaissance);
  }
  if (body.email !== undefined) {
    update.email = String(body.email).trim().toLowerCase();
  }
  if (body.motDePasse || body.password) {
    update.motDePasse = body.motDePasse || body.password;
  }

  if (isAdmin) {
    if (body.role === ROLES.ADMIN || body.role === ROLES.USER) {
      update.role = body.role;
    }
    if (body._id !== undefined) update._id = body._id;
  }

  if (Object.keys(update).length === 0) {
    return { valid: false, errors: ["Aucun champ a mettre a jour."] };
  }

  return { valid: true, errors: [], data: update };
}

module.exports = {
  toPublicInternaute,
  toPublicInternauteList,
  parseRegisterInput,
  parseAdminCreateInput,
  parseUpdateInput,
  stripSensitive,
};
