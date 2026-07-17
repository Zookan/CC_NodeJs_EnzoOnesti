const authService = require("../services/auth.service");
const { toLoginResponse, parseLoginInput } = require("../dto/auth.dto");
const { asyncHandler } = require("../utils/asyncHandler");
const { BadRequestError } = require("../exceptions/AppError");

const login = asyncHandler(async (req, res) => {
  const parsed = parseLoginInput(req.body);
  if (!parsed.valid) {
    throw new BadRequestError(parsed.errors.join(" "), parsed.errors);
  }

  const { token, internaute } = await authService.login(
    parsed.data.email,
    parsed.data.password
  );

  return res.status(200).json(toLoginResponse({ token, internaute }));
});

const register = asyncHandler(async (req, res) => {
  const { token, internaute } = await authService.register(req.body);
  return res.status(201).json(toLoginResponse({ token, internaute }));
});

module.exports = { login, register };
