"use strict";

const multer = require("multer");
const { HttpError } = require("../errors/HttpError");
const { getActiveLocalePack } = require("../i18n");

/**
 * @type {import('express').ErrorRequestHandler}
 */
function errorHandler(err, _req, res, _next) {
  const i18n = getActiveLocalePack();
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: i18n.errors.uploadTooLarge });
  }
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: err?.message || i18n.errors.serverErrorFallback });
}

module.exports = { errorHandler };
