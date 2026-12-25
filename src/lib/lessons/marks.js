import { lesson, raw, text } from './exercises.js';

/**
 * @typedef {import('./exercises.js').LessonGroup} LessonGroup
 * @typedef {import('./exercises.js').Method} Method
 */

// Texts shared by both methods, named by the marks they add.

/** Acute and grave tones on plain vowels. */
const ACUTE_GRAVE = [
  text('á à ó ò é è ú ù í ì ý ỳ bà má cá cà lá và mà nhà bé bè chó chò túi mùi sáng làng'),
  text('bánh mì, chè, trà, áo dài, nón lá, mái nhà, con mèo già, hòa bình, tháng ba, làng xóm'),
  text('Nhà bà có cái ao, trong ao có cá. Bé hát, con mèo nghe. Má làm bánh mì, bà pha trà.'),
];

/** Hook, tilde and dot below. */
const HOOK_TILDE_DOT = [
  text('ả ã ạ ỏ õ ọ ẻ ẽ ẹ ủ ũ ụ ỉ ĩ ị cỏ quả hỏi mũ vẽ ngã mẹ bạn chị học kỹ nhỏ xã'),
  text('mạnh khỏe, sạch sẽ, vẽ tranh, học hỏi, nghỉ hè, nhỏ bé, cỏ dại, kỹ càng, mãi mãi'),
  text('Mẹ dạy em học, em nghe và nhìn kỹ. Bạn Thủy thích vẽ hoa quả. Hãy hỏi, hãy nghĩ kỹ.'),
];

/** The letters â, ê and ô. */
const CIRCUMFLEX = [
  text('â ê ô ấ ế ố ầ ề ồ cô bố ông bốn tên lên bên cây mây sân thầy trâu cầu hôm một rất'),
  text('thầy cô, cây cối, bông sen, con trâu, cầu tre, kể chuyện, nền nhà, tên tuổi, tốt bụng'),
  text('Chiều nay ông câu cá bên cầu. Bố trồng bốn cây mận và một cây mít. Có chí thì nên.'),
  text('Mùa xuân, cây cối nảy lộc, chim én bay về. Tối nay, cả nhà ngồi bên hiên uống trà.'),
];

/** The letter đ, without ă, ơ or ư. */
const STROKE = [
  text('đi đến đã đó đây đâu đèn đá đỏ đêm đông đồng đủ đúng đất đầu đều đoàn đậu đẹp'),
  text('Đèn đỏ, xe đỗ lại; đèn xanh, xe đi. Đất lành chim đậu. Đi một ngày đàng, học một sàng khôn.'),
  text('Đêm đông, bà đốt bếp than và kể chuyện cổ tích. Đám trẻ ngồi quanh bà, đôi má đỏ hồng.'),
];

/** The letters ơ and ư, without ă or đ. */
const HORN = [
  text('ơ ư ớ ứ ờ ừ mơ thơ cơm mưa thư sữa lửa cửa sư tử người nước trước vườn trường hương'),
  text('hươu, bướm, bưởi, rượu, lương, xương, gương, mượn sách, tươi cười, thương mến, thuở nhỏ'),
  text('Thuở nhỏ, tôi thường ra vườn hái bưởi. Mùa thu, sương mờ phủ trên mái trường.'),
  text('Uống nước nhớ nguồn. Thương người như thể thương thân. Mưa xuống, vườn rau xanh mướt.'),
];

/** The letters ă and đ together with everything before them. */
const BREVE = [
  text('ă ắ ằ ẳ ẵ ặ ăn năm trăng trắng mắt nắng vắng bằng tắm đi đến đường được đời đẹp đêm'),
  text('Đêm rằm, trăng sáng vằng vặc trên mặt hồ. Trời nắng to, mặt đường nóng bỏng.'),
  text('Có công mài sắt, có ngày nên kim. Ăn quả nhớ kẻ trồng cây. Gần mực thì đen, gần đèn thì sáng.'),
];

/** Word pairs with and without a tone, for the key that clears it. */
const CLEARED_PAIRS = text('má ma bà ba cá ca lá la bạn ban mẹ me cũng cung tối tôi mỗi môi lần lân hỏi han');

const REVIEW = [
  text('ma má mà mả mã mạ ba bá bà bả bã bạ la lá là lả lã lạ mua múa mùa đo đó đò đỏ đọ'),
  text('Buổi tối, cả nhà quây quần bên mâm cơm, kể nhau nghe chuyện trong ngày.'),
  text('Gió nhẹ đưa hương lúa chín khắp cánh đồng. Mấy đứa trẻ thả diều trên bờ đê, cười vang.'),
];

const REVIEW_INTRO =
  'Bài ôn gồm đủ năm thanh và mọi chữ có dấu. Nếu quên phím dấu, hãy nhìn gợi ý trên bàn phím trong màn hình, đừng nhìn xuống tay.';

/** @type {LessonGroup} */
const vniMarks = {
  id: 'marks',
  title: 'Gõ dấu kiểu VNI',
  description: 'Hàng số từ 1 đến 9 và 0 dùng để bỏ dấu, thường gõ ở cuối từ.',
  lessons: [
    lesson({
      id: 'vni-marks-1-2',
      title: 'Dấu sắc và dấu huyền: 1 2',
      intro:
        'Phím 1 là dấu sắc, do ngón út trái gõ; phím 2 là dấu huyền, do ngón áp út trái gõ. Gõ hết chữ rồi mới gõ số: ca1 thành cá, nha2 thành nhà.',
      newKeys: ['1', '2'],
      newMarks: ['acute', 'grave'],
      exercises: [raw('aq1 sw2 aq1 sw2 111 222 12 21 a1 a2 o1 o2 e1 e2 u1 u2 i1 i2 y1 y2'), ...ACUTE_GRAVE],
    }),
    lesson({
      id: 'vni-marks-3-4-5',
      title: 'Hỏi, ngã, nặng: 3 4 5',
      intro:
        'Phím 3 là dấu hỏi, do ngón giữa trái gõ; phím 4 là dấu ngã và phím 5 là dấu nặng, đều do ngón trỏ trái gõ. Vươn ngón lên hàng số rồi đưa về hàng cơ sở ngay.',
      newKeys: ['3', '4', '5'],
      newMarks: ['hook', 'tilde', 'dot'],
      exercises: [
        raw('de3 fr4 ft5 de3 fr4 ft5 333 444 555 34 45 53 a3 a4 a5 o3 o4 o5 e3 e4 e5 u3 u4 u5'),
        ...HOOK_TILDE_DOT,
      ],
    }),
    lesson({
      id: 'vni-marks-6',
      title: 'Dấu mũ â ê ô: 6',
      intro:
        'Phím 6 thêm dấu mũ cho a, e và o, do ngón trỏ phải vươn lên gõ. Khi từ có cả mũ lẫn thanh, gõ mũ trước rồi đến thanh: mot65 thành một.',
      newKeys: ['6'],
      newMarks: ['circumflex'],
      exercises: [raw('jy6 jy6 666 a6 e6 o6 a61 e61 o61 a62 e62 o62 a63 e64 o65 65 61 62 63 64'), ...CIRCUMFLEX],
    }),
    lesson({
      id: 'vni-marks-7',
      title: 'Dấu móc ơ ư: 7',
      intro:
        'Phím 7 thêm dấu móc cho o và u, cũng do ngón trỏ phải gõ. Với cặp ươ, chỉ cần gõ 7 một lần: nuoc71 thành nước.',
      newKeys: ['7'],
      newMarks: ['horn'],
      exercises: [raw('ju7 ju7 777 o7 u7 o71 u71 o72 u72 67 76 uo7 uo71 uo72 75 73 74 71 72'), ...HORN],
    }),
    lesson({
      id: 'vni-marks-8-9',
      title: 'Chữ ă và đ: 8 9',
      intro:
        'Phím 8 biến a thành ă, do ngón giữa phải gõ; phím 9 biến d thành đ, do ngón áp út phải gõ. Hãy gõ 9 ở cuối từ, trước các dấu khác: duong972 thành đường. Gõ 9 ngay sau d cũng được.',
      newKeys: ['8', '9'],
      newMarks: ['breve', 'stroke'],
      exercises: [raw('ki8 lo9 ki8 lo9 888 999 89 98 a8 d9 a81 a82 a83 a84 a85 di9 do91 dem96'), ...BREVE],
    }),
    lesson({
      id: 'vni-marks-0',
      title: 'Xóa thanh: 0',
      intro:
        'Phím 0 xóa thanh vừa gõ, do ngón út phải gõ: toan1 thành toán, thêm 0 thì về lại toan. Phần đầu luyện đúng chuỗi phím hiện trên màn hình; phần sau luyện các cặp từ có thanh và không thanh.',
      newKeys: ['0'],
      exercises: [
        raw(';p0 ;p0 000 10 20 30 40 50 a10 a20 o30 o40 e50 ma10 ba20 la30 ca10 toan10 lan20'),
        CLEARED_PAIRS,
      ],
    }),
    lesson({ id: 'vni-marks-review', title: 'Ôn dấu VNI', intro: REVIEW_INTRO, exercises: REVIEW }),
  ],
};

/** @type {LessonGroup} */
const telexMarks = {
  id: 'marks',
  title: 'Gõ dấu kiểu Telex',
  description: 'Dùng chính các phím chữ để bỏ dấu, tay không phải rời ba hàng chữ.',
  lessons: [
    lesson({
      id: 'telex-marks-s-f',
      title: 'Dấu sắc và dấu huyền: S F',
      intro:
        'Phím S là dấu sắc, do ngón áp út trái gõ; phím F là dấu huyền, do ngón trỏ trái gõ. Gõ hết chữ rồi mới gõ dấu: cas thành cá, nhaf thành nhà.',
      newMarks: ['acute', 'grave'],
      exercises: ACUTE_GRAVE,
    }),
    lesson({
      id: 'telex-marks-r-x-j',
      title: 'Hỏi, ngã, nặng: R X J',
      intro:
        'Phím R là dấu hỏi, do ngón trỏ trái gõ; X là dấu ngã, do ngón áp út trái gõ; J là dấu nặng, do ngón trỏ phải gõ. Ví dụ: hoir thành hỏi, vex thành vẽ, mej thành mẹ.',
      newMarks: ['hook', 'tilde', 'dot'],
      exercises: HOOK_TILDE_DOT,
    }),
    lesson({
      id: 'telex-marks-aa-ee-oo',
      title: 'Dấu mũ: AA EE OO',
      intro:
        'Gõ đôi nguyên âm để có dấu mũ: aa thành â, ee thành ê, oo thành ô. Hai lần gõ cùng một ngón nên hãy nhấc ngón dứt khoát, và để thanh ở cuối từ: mootj thành một.',
      newMarks: ['circumflex'],
      exercises: CIRCUMFLEX,
    }),
    lesson({
      id: 'telex-marks-dd',
      title: 'Chữ đ: DD',
      intro:
        'Gõ D hai lần bằng ngón giữa trái để có chữ đ: ddi thành đi. Viết hoa Đ thì chỉ cần giữ Shift phải ở chữ D đầu: Ddi thành Đi.',
      newMarks: ['stroke'],
      exercises: STROKE,
    }),
    lesson({
      id: 'telex-marks-ow-uw',
      title: 'Dấu móc: OW UW',
      intro:
        'Phím W, do ngón áp út trái gõ, thêm dấu móc cho o và u: ow thành ơ, uw thành ư. Với cặp ươ, chỉ cần một chữ w sau uo: nguowif thành người.',
      newMarks: ['horn'],
      exercises: HORN,
    }),
    lesson({
      id: 'telex-marks-aw',
      title: 'Chữ ă: AW',
      intro:
        'Vẫn là phím W, nhưng đứng sau a thì thành ă: awn thành ăn, nawngs thành nắng. A do ngón út và W do ngón áp út gõ, hai ngón nối nhau như một nhịp lăn.',
      newMarks: ['breve'],
      exercises: BREVE,
    }),
    lesson({
      id: 'telex-marks-z',
      title: 'Xóa thanh: Z',
      intro:
        'Phím Z xóa thanh vừa gõ, do ngón út trái gõ: toans thành toán, thêm z thì về lại toan. Phần đầu luyện đúng chuỗi phím hiện trên màn hình; phần sau luyện các cặp từ có thanh và không thanh.',
      exercises: [
        raw('asz afz arz axz ajz masz bafz larz caxz tojz toansz lanfz hoirz nhasz banjz vexz'),
        CLEARED_PAIRS,
      ],
    }),
    lesson({ id: 'telex-marks-review', title: 'Ôn dấu Telex', intro: REVIEW_INTRO, exercises: REVIEW }),
  ],
};

/**
 * @param {Method} method The input method.
 * @returns {LessonGroup} The group that teaches its marks.
 */
export const marksGroup = (method) => (method === 'vni' ? vniMarks : telexMarks);
