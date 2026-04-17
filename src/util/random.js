"use strict";

const crypto = require("crypto");

/**
 * Uniform random picker for a non-empty array.
 * @template T
 * @param {T[]} arr
 * @returns {T}
 */
function pick(arr) {
  if (!arr.length) {
    throw new Error("pick: empty array");
  }
  return arr[crypto.randomInt(arr.length)];
}

module.exports = { pick };
