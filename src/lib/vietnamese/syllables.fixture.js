/**
 * Real Vietnamese syllables for the tests, built from spelling rules only, so that they do not
 * depend on the code under test.
 */

const ACUTE = '\u0301';
/** Combining tone marks by tone number. */
export const TONE_MARKS = ['', ACUTE, '\u0300', '\u0309', '\u0303', '\u0323'];

/** Onsets by the rimes they are spelled with, then the rimes written with sắc where it belongs. */
const FAMILIES = [
  [
    'b c ch d đ g h kh l m n ng nh ph r s t th tr v x',
    'á ác ách ái ám án áng ánh áo áp át áu áy ắc ắm ắn ắng ắp ắt ấc ấm ấn ấng ấp ất ấu ấy ' +
      'ó óc ói óm ón óng óp ót ố ốc ối ốm ốn ống ốp ốt ớ ới ớm ớn ớp ớt oóc oóng ' +
      'ú úa úc úi úm ún úng úp út uốc uối uốm uốn uống uốt ứ ứa ức ứng ứt ứu ước ưới ướm ướn ướng ướp ướt ướu',
  ],
  [
    'b ch d đ gh h k kh l m n ngh nh ph r s t th tr v x',
    'é éc ém én éng éo ép ét ế ếch ếm ến ếnh ếp ết ếu í ía ích ím ín ính íp ít íu iếc iếm iến iếng iếp iết iếu',
  ],
  [
    'ch d đ h kh l ng nh s t th x',
    'óa oá óe oé oác oách oái oán oáng oánh oát oáy oắc oắn oắng oắt oét oéo uấn uất uấng uấy uế ' +
      'úy uý uých uýnh uýt uýu uyến uyết',
  ],
  ['h kh th', 'uớ uýa oáo'],
  ['qu', 'á ác ách ái án áng ánh áo át áy ắn ắng ắt ấn ất ấy é én éo ét ế ến ết ớ ớt ốc ý ýt ých ýnh'],
  ['gi', 'á ác ái ám án áng áo áp át áu áy ắc ắt ấc ấm ấy ó óc ói óng ới ống ớ úp ữa ường ương iếng'],
  ['g', 'í ín íp ìn iếng iếc iết'],
  ['', 'á ác ách ái ám án áng ánh áo áp át áu ắc ắp ấm ấn ấp ấy é éo ém ép ế ếch ếm í ích ít ỉu ó óc ói óng ' +
      'oái oán oác oắt oé óe oá óa ố ốc ối ốm ống ớ ới ớm ớn ớt ú úa úc úi úp uấn uất uế uống uốn uý úy uyến uých ' +
      'ứ ức ứng ứa ứu ước ướn ướt ướp ý yếm yến yếu yết yểng'],
];

/**
 * @returns {string[]} every combination of onset, rime and tone, with stops limited to sắc and nặng
 */
function buildSyllables() {
  const syllables = new Set();
  for (const [onsets, rimes] of FAMILIES) {
    for (const onset of onsets.split(' ')) {
      for (const rime of rimes.split(' ')) {
        const pattern = rime.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, ACUTE);
        const tones = /(c|ch|p|t)$/.test(rime) ? [1, 5] : [0, 1, 2, 3, 4, 5];
        for (const tone of tones) {
          syllables.add(onset + pattern.replace(ACUTE, TONE_MARKS[tone]).normalize('NFC'));
        }
      }
    }
  }
  return [...syllables];
}

export const SYLLABLES = buildSyllables();

/** Words that are easy to get wrong, with the recommended VNI and Telex keys. */
export const TRICKY_WORDS = [
  ['đường', 'duong972', 'dduowngf'],
  ['người', 'nguoi72', 'nguowif'],
  ['tiếng', 'tieng61', 'tieengs'],
  ['việt', 'viet65', 'vieetj'],
  ['thuở', 'thuo73', 'thuowr'],
  ['quở', 'quo73', 'quowr'],
  ['huơ', 'huo7', 'huow'],
  ['quốc', 'quoc61', 'quoocs'],
  ['quý', 'quy1', 'quys'],
  ['quà', 'qua2', 'quaf'],
  ['giá', 'gia1', 'gias'],
  ['gì', 'gi2', 'gif'],
  ['gìn', 'gin2', 'ginf'],
  ['giếng', 'gieng61', 'gieengs'],
  ['giữa', 'giua74', 'giuwax'],
  ['khuya', 'khuya', 'khuya'],
  ['khuyên', 'khuyen6', 'khuyeen'],
  ['nghiêng', 'nghieng6', 'nghieeng'],
  ['hoà', 'hoa2', 'hoaf'],
  ['hòa', 'hoa2', 'hoaf'],
  ['HOÀ', 'HOA2', 'HOAF'],
  ['thuỷ', 'thuy3', 'thuyr'],
  ['thủy', 'thuy3', 'thuyr'],
  ['oái', 'oai1', 'oais'],
  ['ngoằn', 'ngoan82', 'ngoawnf'],
  ['ngoèo', 'ngoeo2', 'ngoeof'],
  ['ngoáo', 'ngoao1', 'ngoaos'],
  ['ươn', 'uon7', 'uown'],
  ['ướt', 'uot71', 'uowts'],
  ['ưu', 'uu7', 'uwu'],
  ['rượu', 'ruou75', 'ruowuj'],
  ['đặc', 'dac985', 'ddawcj'],
  ['Đà', 'Da92', 'Ddaf'],
  ['ĐƯỜNG', 'DUONG972', 'DDUOWNGF'],
  ['ớt', 'ot71', 'owts'],
  ['ý', 'y1', 'ys'],
  ['Ý', 'Y1', 'Ys'],
  ['xoong', 'xoong', 'xooong'],
  ['moóc', 'mooc1', 'mooocs'],
  ['sắc', 'sac81', 'sawcs'],
  ['rạp', 'rap5', 'rapj'],
  ['xấu', 'xau61', 'xaaus'],
  ['Đắk', 'Dak981', 'Ddawks'],
];

/** Words without accents whose letters Telex would read as marks. */
export const PLAIN_WORDS = [
  ['web', 'wweb'],
  ['www', 'wwww'],
  ['Windows', 'Wwindows'],
  ['show', 'showw'],
  ['taxi', 'taxxi'],
  ['gara', 'garra'],
  ['data', 'dataa'],
  ['bass', 'basss'],
  ['zoo', 'zooo'],
  ['jazz', 'jazz'],
  ['fax', 'faxx'],
  ['dd', 'ddd'],
  ['facebook', 'facebook'],
  ['internet', 'internet'],
];
