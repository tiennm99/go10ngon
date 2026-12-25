/** Reads and writes JSON in localStorage. A blocked, full or corrupt storage never throws. */

const PREFIX = 'go10ngon:';

/**
 * @param {string} name the entry
 * @returns {unknown} the parsed value, or null when it is missing or unreadable
 */
export function readJson(name) {
  try {
    return JSON.parse(globalThis.localStorage.getItem(PREFIX + name) ?? 'null');
  } catch {
    return null;
  }
}

/**
 * @param {string} name the entry
 * @param {unknown} value a JSON value
 * @returns {boolean} whether it was saved
 */
export function writeJson(name, value) {
  try {
    globalThis.localStorage.setItem(PREFIX + name, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * @param {unknown} value any value
 * @returns {value is Record<string, unknown>} whether it is a plain object
 */
export function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
