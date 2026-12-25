import { lesson, text } from './exercises.js';

/**
 * @typedef {import('./exercises.js').LessonGroup} LessonGroup
 * @typedef {import('./exercises.js').Method} Method
 */

/**
 * @param {Method} method The input method.
 * @returns {LessonGroup} Common words by theme.
 */
export const wordsGroup = (method) => ({
  id: 'words',
  title: 'Từ thông dụng',
  description: 'Những từ gặp hằng ngày, gõ quen tay để thành phản xạ.',
  lessons: [
    lesson({
      id: `${method}-words-common`,
      title: 'Từ hay gặp nhất',
      intro:
        'Đây là những từ xuất hiện trong gần như mọi đoạn văn. Hãy gõ mỗi từ như một cụm liền tay, kể cả phím dấu và dấu cách ở cuối.',
      exercises: [
        text('và là của có không được cho một những người này khi đã với trong các để đến như cũng'),
        text('rất nhiều vẫn còn nhưng nếu thì vì nên hoặc bởi rồi đang sẽ mới chỉ lại ra vào lên xuống'),
        text('bây giờ hôm nay ngày mai hôm qua buổi sáng buổi chiều bao giờ luôn luôn thỉnh thoảng'),
      ],
    }),
    lesson({
      id: `${method}-words-home`,
      title: 'Gia đình và nhà cửa',
      intro:
        'Mỗi từ ở đây gồm một hoặc hai tiếng quen thuộc. Mắt nhìn trước tiếng kế tiếp trong khi tay đang gõ tiếng hiện tại, nhờ vậy nhịp gõ không bị ngắt.',
      exercises: [
        text('ông bà cha mẹ anh chị em cô dì chú bác cậu mợ con cháu vợ chồng họ hàng láng giềng'),
        text('bàn ghế giường tủ cửa sổ mái nhà cầu thang bếp núc nồi niêu bát đũa chăn gối khăn mặt'),
        text('nấu cơm rửa bát quét nhà giặt giũ phơi quần áo tưới cây đi chợ dọn dẹp nghỉ ngơi'),
      ],
    }),
    lesson({
      id: `${method}-words-nature`,
      title: 'Thiên nhiên và quê hương',
      intro:
        'Nhiều từ trong bài có cả dấu của chữ lẫn dấu thanh. Gõ trọn phần chữ rồi thêm thanh ở cuối sẽ giúp tay đi theo một thứ tự cố định.',
      exercises: [
        text('mặt trời mặt trăng ngôi sao đám mây cơn gió hạt mưa sấm chớp cầu vồng sương mù'),
        text('sông suối biển cả núi rừng đồng ruộng bờ ao giếng nước con đường lũy tre cánh diều'),
        text('con trâu con bướm chuồn chuồn chim sẻ hươu nai cá chép hoa phượng cây bưởi trái xoài'),
      ],
    }),
    lesson({
      id: `${method}-words-hard-rimes`,
      title: 'Vần khó',
      intro:
        'Các vần dài như uyên, ươu, oeo dễ làm tay vấp. Hãy gõ chậm từng chữ cái cho đúng thứ tự, rồi mới tăng tốc ở lần luyện sau.',
      exercises: [
        text('khuya khuỷu tay nguyện vọng quyển truyện tuyệt vời thuyền buồm chuyên nghiệp'),
        text('hươu rượu bướu yêu kiều chiều chuộng xoáy nước ngoằn ngoèo loắt choắt khúc khuỷu'),
        text('nghiêng ngả nghĩa tình khuếch đại luýnh quýnh huỳnh quang hoa huệ thuở nhỏ quạnh quẽ'),
      ],
    }),
  ],
});
