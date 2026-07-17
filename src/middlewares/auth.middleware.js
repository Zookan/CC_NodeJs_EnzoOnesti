const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token manquant." });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "JWT_SECRET est manquant dans les variables d'environnement.",
      });
    }

    const token = authHeader.slice("Bearer ".length).trim();
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;

    return next();
  } catch (error) {
    return res.status(401).json({ message: "Token invalide ou expire." });
  }
}

module.exports = { requireAuth };
