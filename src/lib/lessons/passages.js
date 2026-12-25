import { lesson, text } from './exercises.js';

/**
 * @typedef {import('./exercises.js').LessonGroup} LessonGroup
 * @typedef {import('./exercises.js').Method} Method
 * @typedef {import('./exercises.js').TextExercise} TextExercise
 * @typedef {{ id: string, title: string, source: string, text: string }} Passage
 */

const ORIGINAL = 'Gõ 10 ngón';
const FOLK_VERSE = 'Ca dao Việt Nam';
const KIEU = 'Truyện Kiều, Nguyễn Du';

/** @type {Passage[]} */
export const PASSAGES = [
  {
    id: 'que-nha-buoi-sang',
    title: 'Buổi sáng ở quê',
    source: ORIGINAL,
    text: 'Trời vừa hửng sáng, cả làng đã thức dậy. Khói bếp bay lên từ những mái nhà, quyện vào làn sương mỏng. Ngoài đồng, mấy bác nông dân đang gặt lúa, vừa làm vừa trò chuyện rôm rả. Lũ trẻ đeo cặp đến trường, tiếng cười vang khắp con đường nhỏ.',
  },
  {
    id: 'noi-banh-chung',
    title: 'Nồi bánh chưng',
    source: ORIGINAL,
    text: 'Chiều cuối năm, cả nhà quây quần gói bánh chưng. Bà rửa lá dong, mẹ đãi đậu xanh, bố chẻ lạt, còn tôi lăng xăng chạy quanh. Đêm xuống, nồi bánh sôi lục bục trên bếp củi hồng. Tôi cố thức để chờ bánh chín, nhưng ngủ quên bên bà lúc nào không hay.',
  },
  {
    id: 'mua-thu-ha-noi',
    title: 'Mùa thu Hà Nội',
    source: ORIGINAL,
    text: 'Mùa thu Hà Nội đến rất khẽ. Buổi sớm, gió heo may lùa qua những hàng cây, mang theo mùi hoa sữa và hương cốm mới. Mặt hồ phẳng lặng, in bóng bầu trời trong xanh. Người ta đi chậm lại một chút, như sợ làm tan mất vẻ dịu dàng của phố phường.',
  },
  {
    id: 'mua-sai-gon',
    title: 'Mưa Sài Gòn',
    source: ORIGINAL,
    text: 'Mưa Sài Gòn đến nhanh mà đi cũng nhanh. Trời đang nắng chang chang, bỗng mây đen kéo tới, rồi mưa trút xuống ào ào. Người đi đường vội tấp vào mái hiên, đứng sát bên nhau, cười nói như đã quen từ lâu. Mươi phút sau, nắng lại lên, phố xá sạch bong và mát rượi.',
  },
  {
    id: 'kien-nhan-voi-ban-phim',
    title: 'Kiên nhẫn với bàn phím',
    source: ORIGINAL,
    text: 'Gõ 10 ngón không khó, nhưng cần kiên nhẫn. Những ngày đầu, bạn sẽ gõ chậm hơn thói quen cũ và đôi khi muốn nhìn xuống bàn phím. Đừng vội. Hãy giữ mắt trên màn hình, để tay trở về hàng phím cơ sở, và ưu tiên gõ đúng trước khi gõ nhanh. Khi ngón tay đã nhớ đường, tốc độ sẽ tự đến.',
  },
  {
    id: 'cong-cha-nghia-me',
    title: 'Công cha nghĩa mẹ',
    source: FOLK_VERSE,
    text: 'Công cha như núi Thái Sơn,\nNghĩa mẹ như nước trong nguồn chảy ra.\nMột lòng thờ mẹ kính cha,\nCho tròn chữ hiếu mới là đạo con.',
  },
  {
    id: 'trong-dam-gi-dep-bang-sen',
    title: 'Trong đầm gì đẹp bằng sen',
    source: FOLK_VERSE,
    text: 'Trong đầm gì đẹp bằng sen,\nLá xanh, bông trắng lại chen nhị vàng.\nNhị vàng, bông trắng, lá xanh,\nGần bùn mà chẳng hôi tanh mùi bùn.',
  },
  {
    id: 'cay-dong-dang-buoi-ban-trua',
    title: 'Cày đồng đang buổi ban trưa',
    source: FOLK_VERSE,
    text: 'Cày đồng đang buổi ban trưa,\nMồ hôi thánh thót như mưa ruộng cày.\nAi ơi bưng bát cơm đầy,\nDẻo thơm một hạt, đắng cay muôn phần.',
  },
  {
    id: 'kieu-mo-dau',
    title: 'Trăm năm trong cõi người ta',
    source: KIEU,
    text: 'Trăm năm trong cõi người ta,\nChữ tài chữ mệnh khéo là ghét nhau.\nTrải qua một cuộc bể dâu,\nNhững điều trông thấy mà đau đớn lòng.\nLạ gì bỉ sắc tư phong,\nTrời xanh quen thói má hồng đánh ghen.',
  },
  {
    id: 'kieu-canh-ngay-xuan',
    title: 'Cảnh ngày xuân',
    source: KIEU,
    text: 'Ngày xuân con én đưa thoi,\nThiều quang chín chục đã ngoài sáu mươi.\nCỏ non xanh tận chân trời,\nCành lê trắng điểm một vài bông hoa.\nThanh minh trong tiết tháng ba,\nLễ là tảo mộ, hội là đạp thanh.',
  },
  {
    id: 'kieu-buon-trong',
    title: 'Buồn trông cửa bể chiều hôm',
    source: KIEU,
    text: 'Buồn trông cửa bể chiều hôm,\nThuyền ai thấp thoáng cánh buồm xa xa?\nBuồn trông ngọn nước mới sa,\nHoa trôi man mác, biết là về đâu?\nBuồn trông nội cỏ dàu dàu,\nChân mây mặt đất một màu xanh xanh.',
  },
  {
    id: 'qua-deo-ngang',
    title: 'Qua Đèo Ngang',
    source: 'Bà Huyện Thanh Quan',
    text: 'Bước tới Đèo Ngang, bóng xế tà,\nCỏ cây chen đá, lá chen hoa.\nLom khom dưới núi, tiều vài chú,\nLác đác bên sông, chợ mấy nhà.\nNhớ nước đau lòng con quốc quốc,\nThương nhà mỏi miệng cái gia gia.\nDừng chân đứng lại trời, non, nước,\nMột mảnh tình riêng ta với ta.',
  },
];

/**
 * @param {string} id A passage id.
 * @returns {TextExercise} The passage as an exercise.
 */
const passage = (id) => {
  const found = PASSAGES.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown passage: ${id}`);
  return text(found.text);
};

/**
 * @param {string} id The id of a passage written in lines.
 * @returns {TextExercise[]} Its first and second half.
 */
const halves = (id) => {
  const lines = passage(id).text.split('\n');
  const middle = lines.length / 2;
  return [lines.slice(0, middle), lines.slice(middle)].map((half) => text(half.join('\n')));
};

/**
 * @param {Method} method The input method.
 * @returns {LessonGroup} Everyday sentences, dialogue, proverbs and folk verse.
 */
export const sentencesGroup = (method) => ({
  id: 'sentences',
  title: 'Câu',
  description: 'Câu đời thường, hội thoại, tục ngữ và ca dao.',
  lessons: [
    lesson({
      id: `${method}-sentences-everyday`,
      title: 'Câu đời thường',
      intro:
        'Các bài trong nhóm này toàn câu trọn vẹn, có chữ hoa và dấu câu. Giữ một nhịp đều từ đầu đến cuối câu, kể cả ở phím Shift và phím dấu.',
      exercises: [
        text('Hôm nay trời đẹp, chúng tôi đi dạo quanh hồ. Gió mát, nắng nhẹ, ai cũng thấy thoải mái.'),
        text('Mẹ dặn tôi mua một bó rau, hai quả trứng và ít hành lá. Tôi quên mất hành, đành quay lại chợ.'),
        text('Quán cà phê đầu ngõ mở cửa từ sáng sớm. Khách quen chỉ cần ngồi xuống là có ngay ly cà phê sữa.'),
      ],
    }),
    lesson({
      id: `${method}-sentences-dialogue`,
      title: 'Hỏi và đáp',
      intro:
        'Hội thoại có nhiều dấu hỏi, dấu chấm than và ngoặc kép. Nhớ đổi bên Shift: ngón út trái giữ Shift cho dấu hỏi và ngoặc kép, ngón út phải giữ Shift cho dấu chấm than.',
      exercises: [
        text('"Bạn ăn cơm chưa?" - Lan hỏi. "Mình ăn rồi, cảm ơn bạn!" - Minh đáp.'),
        text('Cô giáo hỏi: "Ai biết vì sao lá cây có màu xanh?" Cả lớp im lặng, rồi Hoa giơ tay.'),
        text('Ôi, đẹp quá! Bạn chụp bức ảnh này ở đâu vậy? Lần sau nhớ rủ mình đi cùng nhé!'),
      ],
    }),
    lesson({
      id: `${method}-sentences-proverbs`,
      title: 'Tục ngữ',
      intro:
        'Tục ngữ ngắn và có vần nên dễ nhớ, nhờ vậy mắt bạn được nghỉ và tay tự chạy. Hãy đọc nhẩm cả câu rồi gõ theo trí nhớ.',
      exercises: [
        text('Một con ngựa đau, cả tàu bỏ cỏ. Tốt gỗ hơn tốt nước sơn. Đói cho sạch, rách cho thơm.'),
        text('Chớ thấy sóng cả mà ngã tay chèo. Lửa thử vàng, gian nan thử sức. Tấc đất, tấc vàng.'),
        text('Nhất nước, nhì phân, tam cần, tứ giống. Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm.'),
      ],
    }),
    lesson({
      id: `${method}-sentences-folk-verse`,
      title: 'Ca dao và phím Enter',
      intro:
        'Những bài ca dao này có nhiều dòng: cuối mỗi dòng, ngón út phải vươn sang gõ Enter rồi trở về phím chấm phẩy. Giữ ngón trỏ phải trên J để bàn tay không trôi theo.',
      newKeys: ['\n'],
      exercises: [
        passage('cong-cha-nghia-me'),
        passage('trong-dam-gi-dep-bang-sen'),
        passage('cay-dong-dang-buoi-ban-trua'),
      ],
    }),
  ],
});

/**
 * @param {Method} method The input method.
 * @returns {LessonGroup} Longer prose and classic verse.
 */
export const passagesGroup = (method) => ({
  id: 'passages',
  title: 'Đoạn văn',
  description: 'Đoạn dài hơn để luyện sức bền, từ văn xuôi đến thơ cổ.',
  lessons: [
    lesson({
      id: `${method}-passages-countryside`,
      title: 'Chuyện ở quê',
      intro:
        'Với đoạn dài, sức bền quan trọng hơn tốc độ. Thả lỏng vai, giữ cổ tay thẳng và đừng tì mạnh cổ tay lên bàn.',
      exercises: [passage('que-nha-buoi-sang'), passage('noi-banh-chung')],
    }),
    lesson({
      id: `${method}-passages-city`,
      title: 'Chuyện phố phường',
      intro:
        'Khi gõ sai, đừng dừng lại nhìn bàn phím: tìm gờ nổi của F và J bằng đầu ngón trỏ rồi gõ tiếp. Mắt luôn đi trước tay một hoặc hai từ.',
      exercises: [passage('mua-thu-ha-noi'), passage('mua-sai-gon'), passage('kien-nhan-voi-ban-phim')],
    }),
    lesson({
      id: `${method}-passages-kieu`,
      title: 'Truyện Kiều',
      intro:
        'Ba đoạn trích từ Truyện Kiều của Nguyễn Du, viết theo thể lục bát. Hãy để nhịp thơ dẫn nhịp tay, và gõ Enter bằng ngón út phải ở cuối mỗi dòng.',
      exercises: [passage('kieu-mo-dau'), passage('kieu-canh-ngay-xuan'), passage('kieu-buon-trong')],
    }),
    lesson({
      id: `${method}-passages-deo-ngang`,
      title: 'Qua Đèo Ngang',
      intro:
        'Bài thơ Qua Đèo Ngang của Bà Huyện Thanh Quan có nhiều dấu phẩy và chữ hoa đầu dòng. Bài được chia làm hai nửa, mỗi nửa bốn dòng.',
      exercises: halves('qua-deo-ngang'),
    }),
  ],
});
