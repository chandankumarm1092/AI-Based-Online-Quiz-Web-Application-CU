const HttpError = require("../utils/httpError");

function notFoundHandler(req, res, next) {
  next(new HttpError(404, `Route not found: ${req.originalUrl}`));
}

function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";

  if (error.name === "MulterError") {
    statusCode = 400;

    if (error.code === "LIMIT_FILE_SIZE") {
      message = "Each uploaded file must be 5 MB or smaller";
    } else if (error.code === "LIMIT_FILE_COUNT") {
      message = "Upload up to 10 files at a time";
    } else {
      message = "There was a problem uploading the selected files";
    }
  }

  res.status(statusCode).json({
    message
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};