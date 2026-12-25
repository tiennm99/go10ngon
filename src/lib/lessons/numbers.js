import { lesson, raw, text } from './exercises.js';

/**
 * @typedef {import('./exercises.js').LessonGroup} LessonGroup
 * @typedef {import('./exercises.js').Method} Method
 */

const DIGITS = [...'1234567890'];

/**
 * @param {Method} method The input method.
 * @returns {LessonGroup} The number row and punctuation. VNI learners already know the digits.
 */
export const numbersGroup = (method) => ({
  id: 'numbers-punctuation',
  title: 'Hàng số và dấu câu',
  description: 'Chữ số, dấu câu và các ký hiệu quanh bàn phím chính.',
  lessons: [
    lesson({
      id: `${method}-numbers-row`,
      title: 'Hàng số từ 1 đến 0',
      intro:
        method === 'vni'
          ? 'Bạn đã dùng hàng số để bỏ dấu; giờ hãy gõ chúng thành những con số thật. Tay trái lo từ 1 đến 5, tay phải lo từ 6 đến 0, và ngón nào cũng trở về hàng cơ sở sau mỗi số.'
          : 'Tay trái gõ từ 1 đến 5, tay phải gõ từ 6 đến 0; ngón trỏ trái lo số 4 và 5, ngón trỏ phải lo số 6 và 7. Hàng số ở xa, nên hãy vươn cả ngón tay rồi trở về hàng cơ sở.',
      newKeys: method === 'vni' ? [] : DIGITS,
      exercises: [
        raw('aq1 sw2 de3 fr4 ft5 11 22 33 44 55 12 23 34 45 54 43 32 21 135 24 531 42 125 345'),
        raw(';p0 lo9 ki8 ju7 jy6 00 99 88 77 66 09 98 87 76 67 78 89 90 680 79 970 86 609 798'),
        raw('10 29 38 47 56 65 74 83 92 01 123 456 789 1234 5678 9012 3456 7890 2580 1470 3690'),
      ],
    }),
    lesson({
      id: `${method}-numbers-punctuation`,
      title: 'Dấu câu',
      intro:
        'Dấu hỏi, hai chấm và ngoặc kép do ngón út phải gõ, nên giữ Shift trái; dấu chấm than nằm ở phím 1, nên giữ Shift phải. Hai dấu ngoặc đơn nằm ở phím 9 và 0, do ngón áp út và ngón út phải gõ.',
      newKeys: ['?', '!', ':', '"', "'", '(', ')', '-'],
      exercises: [
        raw(`;/? ;/? aq! aq! ;: ;: ;' ;' ;" ;" ;p- ;p- lo( ;p) () () "" '' ? ! : - ?! () "a" 'b' (c)`),
        text('Bạn tên gì? Mình tên Nam! Mẹ dặn: "Nhớ mang áo mưa." Thật không? Thật mà! Hay quá!'),
        text('Chợ bán đủ thứ: rau, cá, thịt, trứng (cả trứng vịt lộn). Chuyến xe Huế - Đà Nẵng đã đến chưa?'),
      ],
    }),
    lesson({
      id: `${method}-numbers-in-text`,
      title: 'Số trong câu',
      intro:
        'Trong câu tiếng Việt, dấu chấm ngăn cách hàng nghìn và dấu phẩy ngăn cách phần thập phân. Khi gặp số, hãy chậm lại một chút để gõ đúng, rồi quay về nhịp cũ.',
      exercises: [
        text('Tàu chạy lúc 19:30 và đến nơi lúc 5:45 sáng hôm sau. Vé khứ hồi giá 850.000 đồng.'),
        text('Năm nhuận có 366 ngày, năm thường có 365 ngày. Tháng 2 chỉ có 28 hoặc 29 ngày.'),
        text('Một ly trà đá giá 5.000 đồng, 3 ly là 15.000 đồng. Nước sôi ở 100 độ. Từ nhà ra chợ dài 2,5 cây số, đi bộ mất 0,5 giờ.'),
      ],
    }),
    lesson({
      id: `${method}-numbers-symbols`,
      title: 'Ký hiệu',
      intro:
        'Mỗi ký hiệu trên hàng số dùng đúng ngón của phím số đó, còn tay kia giữ Shift. Các phím ở mép phải (dấu bằng, ngoặc vuông, gạch chéo ngược) đều do ngón út phải gõ; phím ở góc trên bên trái, có ký hiệu ` và ~, do ngón út trái gõ.',
      newKeys: [...'@#$%^&*_+=[]{}\\|<>`~'],
      exercises: [
        raw('sw@ de# fr$ ft% jy^ ju& ki* @ # $ % ^ & * 50% #1 $5 a & b 2 * 3 2^3 lan@example.com'),
        raw('= + - _ [ ] { } \\ | < > ` ~ a = b + c [1] {2} <b> a_b x | y ~/ `ls` c:\\d 1 < 2 > 0'),
        raw('1 + 2 = 3; 9 - 4 = 5; 6 * 7 = 42; 80 / 5 = 16; (3 + 5) * 2 = 16; 25% * 400 = 100'),
      ],
    }),
  ],
});
