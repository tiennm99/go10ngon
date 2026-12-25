import { parseProgress, recordRun } from './progress.js';
import { parseSettings } from './settings.js';
import { isRecord, readJson, writeJson } from './storage.js';

/** @typedef {import('./settings.js').Settings} Settings */
/** @typedef {import('./progress.js').Progress} Progress */
/** @typedef {import('./progress.js').Method} Method */

/**
 * @typedef {object} Result
 * @property {string} title what was typed
 * @property {import('../typing/summary.js').Summary} summary the totals
 * @property {import('../typing/summary.js').WeakKey[]} weakKeys the keys that went wrong most
 * @property {string} retryHref link that starts the same run again
 * @property {{ href: string, title: string }} next where to go afterwards
 * @property {'best' | 'recorded' | 'skipped' | 'free'} outcome what the run did to the progress
 */

const storedText = readJson('custom-text');

/** State shared by the views. Settings, progress and the learner's text survive a reload. */
export const app = $state({
  settings: parseSettings(readJson('settings')),
  progress: parseProgress(readJson('progress')),
  customText: typeof storedText === 'string' ? storedText : '',
  result: /** @type {Result | null} */ (null),
  canSave: true,
});

/** Whether the latest value of an entry is only in memory, because the last write failed. */
const isUnsaved = { settings: false, progress: false, 'custom-text': false };

/**
 * @param {keyof typeof isUnsaved} name the entry
 * @param {unknown} value a JSON value
 */
function save(name, value) {
  app.canSave = writeJson(name, value);
  isUnsaved[name] = !app.canSave;
}

/**
 * Takes over what other tabs saved. Without it, a tab opened earlier would write its old copy over
 * their changes. What cannot be read, or was never saved, stays as it is in memory.
 */
export function syncFromStorage() {
  const settings = readJson('settings');
  if (isRecord(settings) && !isUnsaved.settings) app.settings = parseSettings(settings);
  const progress = readJson('progress');
  if (isRecord(progress) && !isUnsaved.progress) app.progress = parseProgress(progress);
}

/** @param {Partial<Settings>} change the settings to change */
export function updateSettings(change) {
  syncFromStorage();
  Object.assign(app.settings, change);
  save('settings', app.settings);
}

/** @param {string} text the learner's own text */
export function saveCustomText(text) {
  app.customText = text;
  save('custom-text', text);
}

/**
 * Remembers the lesson for the "continue" action.
 * @param {Method} method the input method used
 * @param {string} id the lesson
 */
export function openLesson(method, id) {
  syncFromStorage();
  app.progress = { ...app.progress, [method]: { ...app.progress[method], last: id } };
  save('progress', app.progress);
}

/**
 * @param {Method} method the input method used
 * @param {string} id the lesson
 * @param {{ wpm: number, accuracy: number }} summary the finished run
 * @returns {boolean} whether an earlier run was beaten
 */
export function saveRun(method, id, summary) {
  syncFromStorage();
  const { progress, isBest } = recordRun(app.progress, method, id, summary);
  app.progress = progress;
  save('progress', progress);
  return isBest;
}
