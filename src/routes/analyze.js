"use strict";

const express = require("express");
const { HumeError } = require("hume");
const { HttpError } = require("../errors/HttpError");
const { uploadAudio } = require("../middleware/upload");
const { runAnalysis } = require("../services/analysisService");
const { getActiveLocalePack } = require("../i18n");

/**
 * @param {{ hume: import('hume').HumeClient }} deps
 */
function createAnalyzeRouter({ hume }) {
  const router = express.Router();

  router.get("/config", (_req, res) => {
    const i18n = getActiveLocalePack();
    return res.json({
      locale: i18n.locale,
      htmlLang: i18n.htmlLang,
      app: i18n.app,
      ui: i18n.ui,
    });
  });

  router.post("/analyze", uploadAudio, async (req, res, next) => {
    try {
      const i18n = getActiveLocalePack();
      if (!hume) {
        return res.status(500).json({ error: i18n.errors.serverMissingHumeKey });
      }
      const payload = await runAnalysis(hume, req, i18n);
      return res.json(payload);
    } catch (err) {
      const i18n = getActiveLocalePack();
      if (err instanceof HumeError) {
        const msg =
          typeof err.body === "string"
            ? err.body
            : err.body && typeof err.body === "object" && "message" in err.body
              ? String(err.body.message)
              : err.message || i18n.errors.humeApiErrorFallback;
        return res.status(err.statusCode && err.statusCode < 600 ? err.statusCode : 502).json({
          error: msg,
        });
      }
      if (err instanceof HttpError) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return next(err);
    }
  });

  return router;
}

module.exports = { createAnalyzeRouter };
