import { lesson, raw } from './exercises.js';

/** @typedef {import('./exercises.js').LessonGroup} LessonGroup */

/** @type {LessonGroup} */
const homeRow = {
  id: 'home-row',
  title: 'Hàng phím cơ sở',
  description: 'Nơi hai bàn tay nghỉ và luôn quay về: A S D F và J K L ;',
  lessons: [
    lesson({
      id: 'home-row-f-j-d-k',
      title: 'F J và D K',
      intro:
        'Đặt hai ngón trỏ lên F và J, nơi có gờ nổi để bạn tìm được mà không cần nhìn. Ngón giữa đặt lên D và K, còn phím cách gõ bằng ngón cái. Gõ nhẹ từng phím và nhìn màn hình, đừng nhìn tay.',
      newKeys: ['f', 'j', 'd', 'k', ' '],
      exercises: [
        raw('fff jjj fff jjj fj fj jf jf ffj jjf fjf jfj fj jf ff jj fjj jff fjfj jfjf'),
        raw('ddd kkk ddd kkk dk dk kd kd ddk kkd dkd kdk dk kd dd kk dkk kdd dkdk kdkd'),
        raw('fd jk df kj fdf jkj dfd kjk fk dj kf jd fdjk jkfd dfkj kjdf fjdk dkfj kdjf jfkd'),
      ],
    }),
    lesson({
      id: 'home-row-s-l-a-semicolon',
      title: 'S L và A ;',
      intro:
        'Ngón áp út gõ S và L, ngón út gõ A và dấu chấm phẩy. Hai ngón này yếu hơn nên hãy gõ chậm và đều, giữ các ngón còn lại nằm yên trên phím của mình.',
      newKeys: ['s', 'l', 'a', ';'],
      exercises: [
        raw('sss lll sss lll sl sl ls ls ssl lls sls lsl sd lk ds kl sf lj fs jl sdf lkj fds jkl'),
        raw('aaa ;;; aaa ;;; a; a; ;a ;a aa; ;;a as ;l sa l; ad ;k da k; af ;j fa j; asa ;l;'),
        raw('asdf jkl; fdsa ;lkj asdf jkl; fdsa ;lkj al sk dj f; la ks jd ;f as df jk l; sa fd kj ;l'),
        raw('la da sa ka fa ja la la da da sa sa las das kas fas dal sal kal fal ala ada asa aka'),
      ],
    }),
    lesson({
      id: 'home-row-g-h',
      title: 'G và H',
      intro:
        'Ngón trỏ trái vươn sang phải để gõ G, ngón trỏ phải vươn sang trái để gõ H. Gõ xong thì đưa ngón về ngay F và J.',
      newKeys: ['g', 'h'],
      exercises: [
        raw('fgf jhj fgf jhj fg jh gf hj ggg hhh gh hg ghg hgh fgfg jhjh gfg hjh fgh jhg'),
        raw('ga ha ga ha ga gah hag gag hah sag lah dag kah had gas lag hal gal has kha gha'),
        raw('gd hk gs hl ga h; dg kh sg lh ag ;h fgd jhk fgs jhl fga jh; asdfg ;lkjh gfdsa hjkl;'),
      ],
    }),
    lesson({
      id: 'home-row-review',
      title: 'Ôn hàng cơ sở',
      intro:
        'Bài này dùng cả mười phím của hàng cơ sở. Giữ nhịp đều quan trọng hơn gõ nhanh: mỗi phím một nhịp, sai thì chậm lại một chút.',
      exercises: [
        raw('la ga da ha sa kha la ga da ha sa kha ga la ha da kha sa da la ha ga sa kha'),
        raw('asdfg hjkl; gfdsa ;lkjh ag h; sf jl dg hk fa ;j gs lh ads jkl fgh gfd hjk; lkas'),
        raw('ha ha; la la; ga da; sa kha; da la; kha ga; ha sa; la da; ga ha; kha la; sa da;'),
      ],
    }),
  ],
};

/** @type {LessonGroup} */
const topRow = {
  id: 'top-row',
  title: 'Hàng phím trên',
  description: 'Từ Q đến P: ngón tay vươn lên rồi trở về hàng cơ sở.',
  lessons: [
    lesson({
      id: 'top-row-e-i-r-u',
      title: 'E I và R U',
      intro:
        'Ngón giữa vươn lên gõ E và I, ngón trỏ vươn lên gõ R và U. Chỉ ngón đang gõ di chuyển, cổ tay giữ thẳng và thả lỏng.',
      newKeys: ['e', 'i', 'r', 'u'],
      exercises: [
        raw('ded kik ded kik de ki ed ik eee iii ei ie dedk kikd fe ji ef ij se li es il'),
        raw('frf juj frf juj fr ju rf uj rrr uuu ru ur frfj jujf dr ku rd uk ra ur ar ru'),
        raw('ru ri re ra lu li le la hu hi he ha si se sa khi khu khe ghi ghe gai hai lui rui'),
        raw('ai hai lai gai khi kia lia ria hia sau rau lau khu hu ru lui hui sai ria khe ghe'),
      ],
    }),
    lesson({
      id: 'top-row-t-y',
      title: 'T và Y',
      intro:
        'T thuộc ngón trỏ trái, Y thuộc ngón trỏ phải. Y nằm khá xa, nên hãy vươn cả ngón trỏ lên và sang trái, đừng xoay cổ tay.',
      newKeys: ['t', 'y'],
      exercises: [
        raw('ftf jyj ftf jyj ft jy tf yj ttt yyy ty yt frt juy trf yuj rt uy tr yu fty jyt'),
        raw('ta tai tay tia tu tui the thi thu thai thay tra tri tre trai lay hay say ray'),
        raw('tuy huy suy truy khuya hay tai tay trai the thi thu tia lay ray khay thay say tru'),
      ],
    }),
    lesson({
      id: 'top-row-w-o-q-p',
      title: 'W O và Q P',
      intro:
        'Ngón áp út gõ W và O, ngón út gõ Q và P. Khi ngón út vươn lên, bàn tay dễ bị kéo theo: hãy giữ ngón trỏ chạm nhẹ F và J để không lạc vị trí.',
      newKeys: ['w', 'o', 'q', 'p'],
      exercises: [
        raw('sws lol sws lol sw lo ws ol www ooo wo ow swl los ew io we oi ro wo to ho do'),
        raw('aqa ;p; aqa ;p; aq ;p qa p; qqq ppp qp pq qu pa que phi qui pho qw po wq op'),
        raw('hoa loa toa sao dao kho pho theo leo heo keo gieo reo quay quai que qua quy phao'),
        raw('qwert poiuy trewq yuiop qw op we io er ui rt yu ty qwe poi wer oiu ert iuy rty uyt'),
      ],
    }),
    lesson({
      id: 'top-row-review',
      title: 'Ôn hàng trên',
      intro:
        'Ghép hàng trên với hàng cơ sở thành những từ không dấu. Sau mỗi từ, kiểm tra bằng cảm giác xem hai ngón trỏ đã về đúng gờ nổi của F và J chưa.',
      exercises: [
        raw('hai tay quay loa theo sau kia khoai dao sao tai hoa pha tro thi leo loay hoay'),
        raw('hai heo theo sau; ai kia reo to; tay quay loa; ta lui ra; hai tai ta to; heo ta lo'),
        raw('khoai pho qua lao rao tre phi ghi quai truy khuya suy tuy huy giao thoa sai tro kho'),
      ],
    }),
  ],
};

/** @type {LessonGroup} */
const bottomRow = {
  id: 'bottom-row',
  title: 'Hàng phím dưới',
  description: 'Từ Z đến dấu gạch chéo: ngón tay co xuống dưới.',
  lessons: [
    lesson({
      id: 'bottom-row-v-b-n-m',
      title: 'V B và N M',
      intro:
        'Bốn phím này đều do ngón trỏ gõ: trỏ trái gõ V và B, trỏ phải gõ N và M. Co nhẹ ngón tay xuống, và nhớ rằng B là phím phải vươn xa nhất.',
      newKeys: ['v', 'b', 'n', 'm'],
      exercises: [
        raw('fvf jmj fvf jmj fv jm vf mj vvv mmm vm mv fbf jnj fbf jnj fb jn bf nj bbb nnn'),
        raw('va ma ba na vo mo bo no vi mi bi ni ve me be ne vu mu bu nu vai mai bay nay'),
        raw('mang bang nang vang tham lam nhanh thanh banh manh phong thong long mong hong vung'),
        raw('nam nay em may ba thang; anh mang theo hai bao; em nghe anh; mai nam mang phim ra'),
      ],
    }),
    lesson({
      id: 'bottom-row-c-x-z-punctuation',
      title: 'C X Z và , . /',
      intro:
        'Ngón giữa gõ C và dấu phẩy, ngón áp út gõ X và dấu chấm, ngón út gõ Z và dấu gạch chéo. Sau dấu phẩy và dấu chấm luôn có một dấu cách, trước chúng thì không.',
      newKeys: ['c', ',', 'x', '.', 'z', '/'],
      exercises: [
        raw('dcd k,k dcd k,k dc k, cd ,k ccc ,,, ca co cu cay cam con cha chi che, chim, cao,'),
        raw('sxs l.l sxs l.l sx l. xs .l xxx ... xa xe xin xem xanh xinh xong. xoay. xoan.'),
        raw('aza ;/; aza ;/; az ;/ za /; zzz /// za zo zi a/z z/a x/c c/x v/m n/b z/x ./, ,/.'),
        raw('zxcv m,./ vcxz /.,m zx ./ cv m, xc ,. zxcvb nm,./ bvcxz /.,mn xa, xe. co/con ca/cam'),
      ],
    }),
    lesson({
      id: 'bottom-row-review',
      title: 'Ôn cả ba hàng',
      intro:
        'Bạn đã học đủ 26 chữ cái. Bài này gồm những câu chỉ có thanh ngang, không cần gõ dấu, để bạn tập trung vào nhịp tay.',
      exercises: [
        raw('cha mua cam cho con, con chia cam cho em. em khen cam ngon, cha vui.'),
        raw('hai con nai con theo nhau ra xem hoa. chim non ca vang, hai con nai nghe chim ca.'),
        raw('anh khoan hai thanh tre, em mang keo ra cho anh. trong khi anh loay hoay, em pha cam.'),
      ],
    }),
  ],
};

/** @type {LessonGroup} */
const capitals = {
  id: 'capitals',
  title: 'Chữ hoa và Shift',
  description: 'Giữ Shift bằng ngón út của bàn tay đối diện.',
  lessons: [
    lesson({
      id: 'capitals-left-shift',
      title: 'Shift trái, chữ bên phải',
      intro:
        'Khi chữ hoa nằm bên tay phải, ngón út trái giữ Shift trái còn tay phải gõ chữ. Giữ Shift trước, gõ chữ, rồi thả cả hai; đừng dùng Caps Lock cho một chữ cái.',
      newKeys: ['Shift'],
      exercises: [
        raw('J K L H J K L H U I O P Y N M J L K H N M U P O I Y Ja Ka La Ha Na Ma Pa Oa'),
        raw('Hoa Lan Mai Minh Nam Nga Nhung Phong Phi Oanh Long Loan Linh Huy Khanh Khoa My'),
        raw('Kim Ngan, Hoa Mai, Khanh Linh, My Linh, Hai Nam, Huy Long, Loan Oanh, Kim Oanh.'),
      ],
    }),
    lesson({
      id: 'capitals-right-shift',
      title: 'Shift phải, chữ bên trái',
      intro:
        'Khi chữ hoa nằm bên tay trái, đổi lại: ngón út phải giữ Shift phải. Hai phần cuối trộn cả hai bên, nên hãy nghĩ xem chữ ở tay nào trước khi giữ Shift.',
      exercises: [
        raw('F D S A F D S A G R E W Q T V C X Z B F S D A G T R V C B Fa Da Sa Ga Ta Ra Va'),
        raw('An Anh Chi Cao Dung Giang Quang Quy Sang Sao Thanh Thi Thu Trang Trinh Vinh Vy'),
        raw('Lan Anh, Thu Trang, Minh Khang, Quang Vinh, Thanh Mai, Phong Linh, Chi Mai, Bao An.'),
        raw('Nha Trang, Long An, Kon Tum, Gia Lai, Sa Pa, Cam Ranh, Phan Rang, Tam Quan.'),
      ],
    }),
  ],
};

export const ROW_GROUPS = [homeRow, topRow, bottomRow, capitals];
