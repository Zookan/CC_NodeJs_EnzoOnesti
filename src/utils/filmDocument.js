const fs = require("fs");
const path = require("path");

const UPLOAD_DIR = path.join(process.cwd(), "uploads", "films");

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.officedocument.wordprocessingml.document",
]);

function ensureUploadDir() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function buildStoredFilename(filmId, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  const safeBase = path
    .basename(originalName, ext)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 50);
  return `${filmId}-${Date.now()}-${safeBase || "document"}${ext}`;
}

function buildPublicPath(nomFichier) {
  return `/uploads/films/${nomFichier}`;
}

function deleteStoredFile(nomFichier) {
  if (!nomFichier) {
    return;
  }

  const filePath = path.join(UPLOAD_DIR, nomFichier);

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

module.exports = {
  UPLOAD_DIR,
  ALLOWED_MIME_TYPES,
  ensureUploadDir,
  buildStoredFilename,
  buildPublicPath,
  deleteStoredFile,
};
