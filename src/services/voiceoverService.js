"use strict";

const { pick } = require("../util/random");

/**
 * @param {string} text
 * @returns {Promise<{ format: string, base64: string } | null>}
 */
async function synthesizeVoiceoverOpenAI(text) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_TTS_MODEL || "tts-1-hd";
  const voice = process.env.OPENAI_TTS_VOICE || "nova";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 55_000);
  try {
    const resp = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        voice,
        input: text,
        response_format: "mp3",
        speed: Number(process.env.OPENAI_TTS_SPEED) || 0.94,
      }),
      signal: controller.signal,
    });
    if (!resp.ok) {
      const errBody = await resp.text().catch(() => "");
      console.warn("OpenAI TTS HTTP", resp.status, errBody.slice(0, 200));
      return null;
    }
    const buf = Buffer.from(await resp.arrayBuffer());
    if (!buf.length) return null;
    return { format: "mp3", base64: buf.toString("base64") };
  } catch (e) {
    console.warn("OpenAI TTS failed:", e?.message || e);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * @param {import('hume').HumeClient} humeClient
 * @param {string} text
 * @param {import("../i18n/catalog").CATALOG[keyof import("../i18n/catalog").CATALOG]} i18n
 * @returns {Promise<{ format: string, base64: string } | null>}
 */
async function synthesizeVoiceoverHume(humeClient, text, i18n) {
  const tts = await humeClient.tts.synthesizeJson({
    format: { type: "mp3" },
    numGenerations: 1,
    splitUtterances: false,
    utterances: [
      {
        text,
        description: pick(i18n.tts.humeDirectors),
      },
    ],
  });
  const audio = tts.generations?.[0]?.audio;
  if (!audio) return null;
  return { format: "mp3", base64: audio };
}

/**
 * Use OpenAI TTS if available, otherwise fallback to Hume.
 * @param {import('hume').HumeClient} humeClient
 * @param {string} narration
 * @param {import("../i18n/catalog").CATALOG[keyof import("../i18n/catalog").CATALOG]} i18n
 * @returns {Promise<{ voiceover: object | null, voiceoverSource: 'openai' | 'hume' | null }>}
 */
async function buildVoiceover(humeClient, narration, i18n) {
  let voiceover = null;
  let voiceoverSource = null;

  if (process.env.OPENAI_API_KEY) {
    voiceover = await synthesizeVoiceoverOpenAI(narration);
    if (voiceover) voiceoverSource = "openai";
  }
  if (!voiceover) {
    try {
      voiceover = await synthesizeVoiceoverHume(humeClient, narration, i18n);
      if (voiceover) voiceoverSource = "hume";
    } catch (ttsErr) {
      console.warn("Hume TTS failed:", ttsErr?.message || ttsErr);
    }
  }

  return { voiceover, voiceoverSource };
}

module.exports = {
  synthesizeVoiceoverOpenAI,
  synthesizeVoiceoverHume,
  buildVoiceover,
};
