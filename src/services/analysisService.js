"use strict";

const path = require("path");
const { HttpError } = require("../errors/HttpError");
const { MIN_AUDIO_BYTES } = require("../constants/limits");
const { toPercent } = require("../constants/emotions");
const { runProsodyBatchAndRank } = require("./humeProsodyService");
const { buildShortsNarration } = require("./narrationService");
const { buildVoiceover } = require("./voiceoverService");

/**
 * @param {import('express').Request} req
 * @param {import("../i18n/catalog").CATALOG[keyof import("../i18n/catalog").CATALOG]} i18n
 * @returns {{ buffer: Buffer, filename: string, mimetype: string }}
 */
function resolveUploadedAudio(req, i18n) {
  const file = req.file;
  if (!file?.buffer?.length) {
    throw new HttpError(400, i18n.errors.noAudioFile);
  }
  if (file.buffer.length < MIN_AUDIO_BYTES) {
    throw new HttpError(400, i18n.errors.shortAudio);
  }

  const ext =
    path.extname(file.originalname || "") ||
    (String(file.mimetype || "").includes("webm") ? ".webm" : ".bin");

  return {
    buffer: file.buffer,
    filename: `recording${ext}`,
    mimetype: file.mimetype || "application/octet-stream",
  };
}

/**
 * Full cycle: prosody -> top emotions -> narration -> voiceover.
 * @param {import('hume').HumeClient} humeClient
 * @param {import('express').Request} req
 * @param {import("../i18n/catalog").CATALOG[keyof import("../i18n/catalog").CATALOG]} i18n
 * @returns {Promise<{
 *   items: { nameEn: string, percent: number, display: string }[],
 *   narration: string,
 *   narrationSource: string,
 *   voiceover: { format: string, base64: string } | null,
 *   voiceoverSource: string | null
 *   locale: string
 *   ui: object
 * }>}
 */
async function runAnalysis(humeClient, req, i18n) {
  const audio = resolveUploadedAudio(req, i18n);
  const ranked = await runProsodyBatchAndRank(humeClient, audio, i18n);
  const top = ranked.slice(0, 3);

  if (!top.length) {
    throw new HttpError(422, i18n.errors.prosodyEmpty);
  }

  const items = top.map((row) => {
    const percent = toPercent(row.score);
    const localizedName = i18n.emotionLabels[row.name] || row.name;
    return {
      nameEn: row.name,
      percent,
      display: `${localizedName} — ${percent}%`,
    };
  });

  const { text: narration, source: narrationSource } = await buildShortsNarration(items, ranked, i18n);
  const { voiceover, voiceoverSource } = await buildVoiceover(humeClient, narration, i18n);

  return {
    items,
    narration,
    narrationSource,
    voiceover,
    voiceoverSource,
    locale: i18n.locale,
    ui: i18n.ui,
  };
}

module.exports = {
  runAnalysis,
};
