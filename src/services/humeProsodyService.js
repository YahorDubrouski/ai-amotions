"use strict";

const { HttpError } = require("../errors/HttpError");
const { sleep } = require("../util/sleep");
const {
  JOB_POLL_INTERVAL_MS,
  JOB_MAX_WAIT_MS,
} = require("../constants/limits");

/**
 * Aggregate prosody scores over all prediction segments.
 * @param {unknown[]} predictions
 * @returns {{ name: string, score: number }[]}
 */
function aggregateProsodyScores(predictions) {
  const sums = {};
  const counts = {};

  for (const sourceResult of predictions || []) {
    const preds = sourceResult?.results?.predictions;
    if (!Array.isArray(preds)) continue;

    for (const pred of preds) {
      const groups = pred?.models?.prosody?.groupedPredictions;
      if (!Array.isArray(groups)) continue;

      for (const g of groups) {
        for (const seg of g?.predictions || []) {
          for (const e of seg?.emotions || []) {
            if (!e?.name) continue;
            sums[e.name] = (sums[e.name] || 0) + Number(e.score);
            counts[e.name] = (counts[e.name] || 0) + 1;
          }
        }
      }
    }
  }

  return Object.keys(sums)
    .map((name) => ({
      name,
      score: sums[name] / counts[name],
    }))
    .sort((a, b) => b.score - a.score);
}

/**
 * Upload an audio file to Hume batch API and wait for completion.
 * @param {import('hume').HumeClient} humeClient
 * @param {{ buffer: Buffer, filename: string, mimetype: string }} audio
 * @param {import("../i18n/catalog").CATALOG[keyof import("../i18n/catalog").CATALOG]} i18n
 * @returns {Promise<{ name: string, score: number }[]>}
 */
async function runProsodyBatchAndRank(humeClient, audio, i18n) {
  const { jobId } = await humeClient.expressionMeasurement.batch.startInferenceJobFromLocalFile({
    json: {
      models: {
        prosody: { granularity: "utterance" },
      },
    },
    file: [
      {
        data: audio.buffer,
        filename: audio.filename,
        contentType: audio.mimetype || "application/octet-stream",
        contentLength: audio.buffer.length,
      },
    ],
  });

  const deadline = Date.now() + JOB_MAX_WAIT_MS;
  let state;

  while (Date.now() < deadline) {
    const job = await humeClient.expressionMeasurement.batch.getJobDetails(jobId);
    state = job.state?.status;
    if (state === "COMPLETED") break;
    if (state === "FAILED") {
      const msg = job.state?.message || i18n.errors.humeAnalysisFailed;
      throw new HttpError(502, msg);
    }
    await sleep(JOB_POLL_INTERVAL_MS);
  }

  if (state !== "COMPLETED") {
    throw new HttpError(504, i18n.errors.humeAnalysisTimeout);
  }

  const predictions = await humeClient.expressionMeasurement.batch.getJobPredictions(jobId);
  return aggregateProsodyScores(predictions);
}

module.exports = {
  aggregateProsodyScores,
  runProsodyBatchAndRank,
};
