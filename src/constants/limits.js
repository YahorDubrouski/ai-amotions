"use strict";

/** Minimum audio payload size in bytes to reject empty recordings. */
const MIN_AUDIO_BYTES = 800;

/** Multipart upload hard limit in bytes. */
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

const JOB_POLL_INTERVAL_MS = 400;
const JOB_MAX_WAIT_MS = 90_000;

module.exports = {
  MIN_AUDIO_BYTES,
  MAX_UPLOAD_BYTES,
  JOB_POLL_INTERVAL_MS,
  JOB_MAX_WAIT_MS,
};
