"use strict";

/**
 * @param {string} text
 * @param {number} maxLen
 * @returns {string}
 */
function trimForVoice(text, maxLen) {
  let s = String(text || "")
    .replace(/\s+/g, " ")
    .replace(/^["'«]+|["'»]+$/g, "")
    .trim();
  if (s.length <= maxLen) return s;
  s = s.slice(0, maxLen);
  const cut = s.lastIndexOf(" ");
  return (cut > 40 ? s.slice(0, cut) : s) + "…";
}

module.exports = { trimForVoice };
