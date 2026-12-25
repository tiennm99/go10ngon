/** Spelling checks for Vietnamese syllables, used to catch typos in the curriculum. */

const TONES = /[\u0300\u0301\u0303\u0309\u0323]/g;
const ACUTE_OR_DOT = /[\u0301\u0323]/;

const ONSETS = [
  ...['', 'b', 'c', 'ch', 'd', 'đ', 'g', 'gh', 'gi', 'h', 'k', 'kh', 'l', 'm', 'n', 'ng', 'ngh', 'nh'],
  ...['p', 'ph', 'qu', 'r', 's', 't', 'th', 'tr', 'v', 'x'],
];

const RIMES = new Set(
  `a ac ach ai am an ang anh ao ap at au ay ă ăc ăm ăn ăng ăp ăt â âc âm ân âng âp ât âu ây
  e ec em en eng eo ep et ê êch êm ên ênh êp êt êu i ia ich iêc iêm iên iêng iêp iêt iêu im in inh ip it iu
  o oa oac oach oai oan oang oanh oat oay oăc oăn oăng oăt oc oe oen oeo oet oi om on ong op ot
  ô ôc ôi ôm ôn ông ôp ôt ơ ơi ơm ơn ơp ơt
  u ua uân uâng uât uây uc uê uêch uênh ui um un ung uôc uôi uôm uôn uông uôt up ut uơ uy uya uych uyên uyêt uynh
  uyt uyu ư ưa ưc ưi ưng ưt ươc ươi ươm ươn ương ươp ươt ươu ưu y yêm yên yêng yêt yêu ynh yt`.split(/\s+/),
);

/**
 * @param {string} word One word, in any case.
 * @returns {boolean} Whether it is a well-formed syllable with the old tone placement (hòa, thủy).
 */
export function isVietnameseSyllable(word) {
  const lower = word.toLowerCase();
  const decomposed = lower.normalize('NFD');
  if ((decomposed.match(TONES) ?? []).length > 1) return false;
  if (/(o[àáảãạèéẻẽẹ]|(?<!q)u[ỳýỷỹỵ])$/.test(lower)) return false;
  const plain = decomposed.replace(TONES, '').normalize('NFC');
  if (/(c|ch|p|t)$/.test(plain) && plain.length > 2 && !ACUTE_OR_DOT.test(decomposed)) return false;
  return ONSETS.some((onset) => plain.startsWith(onset) && RIMES.has(plain.slice(onset.length)));
}
