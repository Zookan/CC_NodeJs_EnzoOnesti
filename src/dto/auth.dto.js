const { toPublicInternaute } = require("./internaute.dto");

function toLoginResponse({ token, internaute }) {
  return {
    token,
    internaute: toPublicInternaute(internaute),
  };
}

function parseLoginInput(body) {
  const login = body?.login || body?.email;
  const password = body?.motDePasse || body?.password;

  if (!login || !password) {
    return {
      valid: false,
      errors: ["Le login/email et le mot de passe sont obligatoires."],
    };
  }

  return {
    valid: true,
    errors: [],
    data: {
      email: String(login).trim().toLowerCase(),
      password,
    },
  };
}

module.exports = { toLoginResponse, parseLoginInput };
