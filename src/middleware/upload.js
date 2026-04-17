"use strict";

const multer = require("multer");
const { MAX_UPLOAD_BYTES } = require("../constants/limits");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

/** Multipart field name expected from client upload. */
const uploadAudio = upload.single("audio");

module.exports = {
  uploadAudio,
};
