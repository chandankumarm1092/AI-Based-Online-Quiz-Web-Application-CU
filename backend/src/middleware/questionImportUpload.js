const path = require("path");
const multer = require("multer");
const HttpError = require("../utils/httpError");

const allowedExtensions = new Set([".docx", ".txt"]);

const questionImportUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 10,
    fileSize: 5 * 1024 * 1024
  },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname || "").toLowerCase();

    if (!allowedExtensions.has(extension)) {
      callback(new HttpError(400, "Upload Word .docx files or plain .txt files only"));
      return;
    }

    callback(null, true);
  }
});

module.exports = questionImportUpload;