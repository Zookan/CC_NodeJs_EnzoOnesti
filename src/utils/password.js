const bcrypt = require("bcryptjs");

const SALT_ROUNDS = 10;

function isHashed(value) {
  return typeof value === "string" && /^\$2[aby]\$\d{2}\$/.test(value);
}

async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

async function comparePassword(plainPassword, storedPassword) {
  if (!storedPassword) {
    return false;
  }
  if (isHashed(storedPassword)) {
    return bcrypt.compare(plainPassword, storedPassword);
  }
  return plainPassword === storedPassword;
}

module.exports = { hashPassword, comparePassword, isHashed };
