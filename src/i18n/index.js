"use strict";

const { CATALOG } = require("./catalog");

const SUPPORTED_LOCALES = Object.keys(CATALOG);
const DEFAULT_LOCALE = "en";

/**
 * Resolve active locale from env.
 * Supported: ru | en.
 * @returns {string}
 */
function resolveLocale() {
  const raw = String(process.env.LANGUAGE || process.env.APP_LOCALE || DEFAULT_LOCALE).toLowerCase();
  return SUPPORTED_LOCALES.includes(raw) ? raw : DEFAULT_LOCALE;
}

/**
 * @returns {typeof CATALOG[keyof typeof CATALOG]}
 */
function getActiveLocalePack() {
  return CATALOG[resolveLocale()];
}

module.exports = {
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  resolveLocale,
  getActiveLocalePack,
};
