/** What each method key does to a letter, as a short sample to print on the key. */

/** @type {Record<'vni' | 'telex', Record<string, string>>} */
export const MARK_HINTS = {
  vni: {
    Digit1: 'á',
    Digit2: 'à',
    Digit3: 'ả',
    Digit4: 'ã',
    Digit5: 'ạ',
    Digit6: 'â',
    Digit7: 'ơ',
    Digit8: 'ă',
    Digit9: 'đ',
    Digit0: 'xóa',
  },
  telex: {
    KeyS: 'á',
    KeyF: 'à',
    KeyR: 'ả',
    KeyX: 'ã',
    KeyJ: 'ạ',
    KeyA: 'â',
    KeyE: 'ê',
    KeyO: 'ô',
    KeyW: 'ơă',
    KeyD: 'đ',
    KeyZ: 'xóa',
  },
};
