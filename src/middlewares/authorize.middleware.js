const { ROLES } = require("../constants/roles");

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user?.role || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Acces refuse. Role insuffisant." });
    }
    return next();
  };
}

function requireAdmin(req, res, next) {
  return requireRole(ROLES.ADMIN)(req, res, next);
}

function requireSelfOrAdmin(paramName = "id") {
  return (req, res, next) => {
    const resourceId = req.params[paramName];
    if (req.user?.role === ROLES.ADMIN || req.user?.sub === resourceId) {
      return next();
    }
    return res.status(403).json({
      message: "Acces refuse. Vous ne pouvez modifier que votre propre compte.",
    });
  };
}

module.exports = { requireRole, requireAdmin, requireSelfOrAdmin };
