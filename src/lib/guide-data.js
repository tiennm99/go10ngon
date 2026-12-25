/** Tables of the guide. The key sequences are checked against the engine by a test. */

/** Marks in teaching order: the VNI key, the Telex key, and one word typed both ways. */
export const MARKS = [
  { name: 'Dấu sắc', letters: 'á', vni: '1', telex: 'S', word: 'cá', vniKeys: 'ca1', telexKeys: 'cas' },
  { name: 'Dấu huyền', letters: 'à', vni: '2', telex: 'F', word: 'nhà', vniKeys: 'nha2', telexKeys: 'nhaf' },
  { name: 'Dấu hỏi', letters: 'ả', vni: '3', telex: 'R', word: 'cỏ', vniKeys: 'co3', telexKeys: 'cor' },
  { name: 'Dấu ngã', letters: 'ã', vni: '4', telex: 'X', word: 'vẽ', vniKeys: 've4', telexKeys: 'vex' },
  { name: 'Dấu nặng', letters: 'ạ', vni: '5', telex: 'J', word: 'mẹ', vniKeys: 'me5', telexKeys: 'mej' },
  { name: 'Dấu mũ', letters: 'â ê ô', vni: '6', telex: 'AA EE OO', word: 'cô', vniKeys: 'co6', telexKeys: 'coo' },
  { name: 'Dấu móc', letters: 'ơ ư', vni: '7', telex: 'OW UW', word: 'thư', vniKeys: 'thu7', telexKeys: 'thuw' },
  { name: 'Dấu trăng', letters: 'ă', vni: '8', telex: 'AW', word: 'ăn', vniKeys: 'an8', telexKeys: 'awn' },
  { name: 'Chữ đ', letters: 'đ', vni: '9', telex: 'DD', word: 'đi', vniKeys: 'di9', telexKeys: 'ddi' },
];

/** A tone typed and then cleared. */
export const CLEAR_TONE = { word: 'ca', vniKeys: 'ca10', telexKeys: 'casz' };

/** The same words with the marks inline and at the end of the word. */
export const PLACEMENTS = [
  { word: 'tiếng', method: 'vni', inline: 'tie61ng', end: 'tieng61' },
  { word: 'đường', method: 'vni', inline: 'd9u7o72ng', end: 'duong972' },
  { word: 'tiếng', method: 'telex', inline: 'tieesng', end: 'tieengs' },
  { word: 'đường', method: 'telex', inline: 'dduwowfng', end: 'dduowngf' },
];
