"use strict";

/**
 * @param {number} score
 * @returns {number}
 */
function toPercent(score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return 0;
  if (n <= 1) return Math.round(n * 100);
  return Math.min(100, Math.round(n));
}

module.exports = {
  toPercent,
};
