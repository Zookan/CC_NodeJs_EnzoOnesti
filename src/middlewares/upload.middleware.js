const multer = require("multer");
const path = require("path");
const {
  UPLOAD_DIR,
  ALLOWED_MIME_TYPES,
  ensureUploadDir,
  buildStoredFilename,
} = require("../utils/filmDocument");

ensureUploadDir();

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename(req, file, cb) {
    cb(null, buildStoredFilename(req.params.id, file.originalname));
  },
});

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new Error(
        "Type de fichier non autorise. Formats acceptes : PDF, TXT, DOC, DOCX."
      )
    );
  }

  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExt = new Set([".pdf", ".txt", ".doc", ".docx"]);

  if (!allowedExt.has(ext)) {
    return cb(new Error("Extension de fichier non autorisee."));
  }

  cb(null, true);
}

const uploadFilmDocument = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
}).single("document");

function handleUpload(req, res, next) {
  uploadFilmDocument(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "Fichier trop volumineux (maximum 5 Mo).",
      });
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de l'upload du fichier.",
    });
  });
}

module.exports = { handleUpload };
