/**
 * Hash routes, so that a reload works on a static host.
 * @typedef {{ view: 'home' }
 *   | { view: 'lesson', id: string }
 *   | { view: 'result' }
 *   | { view: 'free' }
 *   | { view: 'passage', id: string }
 *   | { view: 'custom' }
 *   | { view: 'guide', section: string | null }
 *   | { view: 'unknown' }} Route
 */

/**
 * @param {string} hash `location.hash`
 * @returns {Route} the view to show
 */
export function parseRoute(hash) {
  const [name = '', id = '', ...rest] = hash.replace(/^#?\/?/, '').split('/');
  if (rest.length > 0) return { view: 'unknown' };
  if (name === '' && !id) return { view: 'home' };
  if (name === 'bai' && id) return { view: 'lesson', id };
  if (name === 'ket-qua' && !id) return { view: 'result' };
  if (name === 'tu-do') return id ? { view: 'passage', id } : { view: 'free' };
  if (name === 'van-ban-rieng' && !id) return { view: 'custom' };
  if (name === 'huong-dan') return { view: 'guide', section: id || null };
  return { view: 'unknown' };
}

export const links = {
  home: '#/',
  lesson: (/** @type {string} */ id) => `#/bai/${id}`,
  result: '#/ket-qua',
  free: '#/tu-do',
  passage: (/** @type {string} */ id) => `#/tu-do/${id}`,
  custom: '#/van-ban-rieng',
  guide: '#/huong-dan',
  guideSection: (/** @type {string} */ id) => `#/huong-dan/${id}`,
};
