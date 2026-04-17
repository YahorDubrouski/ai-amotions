"use strict";

const { trimForVoice } = require("../util/text");
const { pick } = require("../util/random");

/**
 * @param {string} value
 * @returns {string}
 */
function decapitalize(value) {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

/**
 * Build an offline narration line from localized templates.
 * @param {{ nameEn: string, percent: number }[]} items
 * @param {import("../i18n/catalog").CATALOG[keyof import("../i18n/catalog").CATALOG]} i18n
 * @returns {string}
 */
function buildCreativeOfflineNarration(items, i18n) {
  if (!items.length) return "";
  const e = items.map((it) => decapitalize(i18n.emotionLabels[it.nameEn] || it.nameEn));
  const templates = i18n.narration.offlineTemplates;

  if (items.length === 1) {
    return pick(templates.one).replace("{e1}", e[0]);
  }

  if (items.length === 2) {
    return pick(templates.two)
      .replace("{e1}", e[0])
      .replace("{e2}", e[1]);
  }

  return pick(templates.three)
    .replace("{e1}", e[0])
    .replace("{e2}", e[1])
    .replace("{e3}", e[2]);
}

/**
 * @param {{ nameEn: string, percent: number }[]} items
 * @param {{ name: string, score: number }[]} rankedSlice
 * @param {import("../i18n/catalog").CATALOG[keyof import("../i18n/catalog").CATALOG]} i18n
 * @returns {Promise<string|null>}
 */
async function generateNarrationOpenAI(items, rankedSlice, i18n) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const facts = {
    top3: items.map((x) => ({
      localized: i18n.emotionLabels[x.nameEn] || x.nameEn,
      en: x.nameEn,
      percent: x.percent,
    })),
    context: rankedSlice.slice(0, 8).map((r) => ({
      en: r.name,
      localized: i18n.emotionLabels[r.name] || r.name,
      score: Number(r.score.toFixed(4)),
    })),
  };
  const system = i18n.narration.openAiSystem;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 28_000);
  try {
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.45,
        max_tokens: 120,
        messages: [
          { role: "system", content: system },
          {
            role: "user",
            content: i18n.narration.openAiUserTemplate.replace("{facts}", JSON.stringify(facts)),
          },
        ],
      }),
      signal: controller.signal,
    });
    const raw = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      console.warn("OpenAI narration:", raw?.error?.message || resp.status);
      return null;
    }
    const text = raw?.choices?.[0]?.message?.content?.trim();
    return text ? trimForVoice(text, 220) : null;
  } catch (e) {
    console.warn("OpenAI narration failed:", e?.message || e);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * @param {{ nameEn: string, percent: number }[]} items
 * @param {{ name: string, score: number }[]} ranked
 * @param {import("../i18n/catalog").CATALOG[keyof import("../i18n/catalog").CATALOG]} i18n
 * @returns {Promise<{ text: string, source: 'openai' | 'creative' }>}
 */
async function buildShortsNarration(items, ranked, i18n) {
  const rankedSlice = ranked.slice(0, 10);
  const fromLlm = await generateNarrationOpenAI(items, rankedSlice, i18n);
  if (fromLlm && fromLlm.length > 8) return { text: fromLlm, source: "openai" };
  const text = trimForVoice(buildCreativeOfflineNarration(items, i18n), 220);
  return { text, source: "creative" };
}

module.exports = {
  buildCreativeOfflineNarration,
  buildShortsNarration,
};
