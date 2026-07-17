const express = require("express");
const authController = require("../controllers/auth.controller");
const { authRateLimiter } = require("../middlewares/rateLimit.middleware");

const router = express.Router();

router.post("/login", authRateLimiter, authController.login);
router.post("/register", authRateLimiter, authController.register);

module.exports = router;
