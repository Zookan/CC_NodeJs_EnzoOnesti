const { normalizeError } = require("../exceptions/AppError");

function securityHeaders(_req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.removeHeader("X-Powered-By");
  return next();
}

function sanitizeErrorResponse(err, _req, res, _next) {
  const normalized = normalizeError(err);
  const statusCode = normalized.statusCode || 500;
  const payload = {
    message: normalized.message || "Erreur serveur.",
  };

  if (normalized.details) {
    payload.details = normalized.details;
  }

  if (process.env.NODE_ENV === "development" && statusCode >= 500) {
    payload.error = normalized.message;
  }

  return res.status(statusCode).json(payload);
}

module.exports = { securityHeaders, sanitizeErrorResponse };
