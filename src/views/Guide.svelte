<script>
  import { tick } from 'svelte';
  import Hands from '../components/Hands.svelte';
  import Keyboard from '../components/Keyboard.svelte';
  import { CLEAR_TONE, MARKS, PLACEMENTS } from '../lib/guide-data.js';
  import { fingerForCode, FINGERS, getKeys } from '../lib/keyboard/layout.js';
  import { links } from '../lib/router.js';
  import { app } from '../lib/storage/app.svelte.js';

  /** @type {{ section: string | null }} */
  let { section } = $props();

  const SECTIONS = [
    { id: 'tu-the', title: 'Tư thế' },
    { id: 'ngon-tay', title: 'Ngón nào gõ phím nào' },
    { id: 'dau', title: 'Bảng dấu VNI và Telex' },
    { id: 'vi-tri-dau', title: 'Gõ dấu ở đâu trong từ' },
    { id: 'phim-dac-biet', title: 'Phím đặc biệt và phím tắt' },
    { id: 'win-fn-copilot', title: 'Phím Windows, Fn và Copilot' },
  ];

  /** Fingers from left to right, with their home key and the characters of their zone. */
  const ZONES = Object.entries(FINGERS).map(([finger, { name }]) => ({
    finger,
    name,
    home: { 'left-pinky': 'A', 'left-ring': 'S', 'left-middle': 'D', 'left-index': 'F', thumb: 'Phím cách',
      'right-index': 'J', 'right-middle': 'K', 'right-ring': 'L', 'right-pinky': ';' }[finger],
    keys: getKeys()
      .filter(({ code, char }) => /^\S$/.test(char ?? '') && !code.startsWith('Numpad') && fingerForCode(code) === finger)
      .map(({ label }) => label),
  }));

  const SPECIAL_KEYS = [
    ['Enter', 'ngón út phải', 'Vươn út sang phải, ngón trỏ vẫn giữ gần J.'],
    ['Backspace', 'ngón út phải', 'Phím xa nhất của bàn tay phải. Xoay nhẹ cổ tay khi vươn lên, rồi trở về ngay.'],
    ['Tab', 'ngón út trái', 'Vươn út lên phía trên bên trái.'],
    ['Caps Lock', 'ngón út trái', 'Hiếm khi cần. Viết hoa một chữ thì dùng Shift.'],
    ['Shift', 'ngón út của tay đối diện', 'Chữ do tay trái gõ thì giữ Shift phải, chữ do tay phải gõ thì giữ Shift trái.'],
    ['Ctrl', 'ngón út trái', 'Với phím tắt gõ một tay như Ctrl+C, giữ Ctrl trái.'],
    ['Alt', 'ngón cái', 'Alt nằm sát phím cách, ngay dưới ngón cái, nên co ngón cái vào là chạm tới. Nếu dùng ngón út thì phải vòng tay xuống xa hơn.'],
  ];

  const SHORTCUTS = [
    ['Shift+Enter', 'Xuống dòng mà không gửi, trong nhiều ứng dụng nhắn tin', 'út trái giữ Shift, út phải gõ Enter'],
    ['Ctrl+C', 'Sao chép', 'út trái giữ Ctrl, giữa trái gõ C'],
    ['Ctrl+X', 'Cắt', 'út trái giữ Ctrl, áp út trái gõ X'],
    ['Ctrl+V', 'Dán', 'út trái giữ Ctrl, trỏ trái gõ V'],
    ['Ctrl+Z', 'Hoàn tác', 'út trái giữ Ctrl, áp út trái gõ Z'],
    ['Ctrl+A', 'Chọn tất cả', 'út trái giữ Ctrl, áp út trái gõ A'],
    ['Ctrl+Backspace', 'Xóa cả từ đứng trước con trỏ', 'út trái giữ Ctrl, út phải gõ Backspace'],
  ];

  $effect(() => {
    const id = section;
    if (!id) return;
    tick().then(() => {
      const heading = document.getElementById(id);
      heading?.scrollIntoView();
      heading?.focus({ preventScroll: true });
    });
  });
</script>

<main class="mx-auto w-full max-w-7xl px-6">
  <h1 class="mt-8 text-3xl" tabindex="-1">Hướng dẫn gõ 10 ngón</h1>
  <div class="layout">
    <nav aria-label="Mục lục">
      <ol>
        {#each SECTIONS as { id, title } (id)}
          <li><a href={links.guideSection(id)} aria-current={id === section ? 'location' : undefined}>{title}</a></li>
        {/each}
      </ol>
    </nav>

    <div class="content">
      <section>
        <h2 id="tu-the" tabindex="-1">Tư thế</h2>
        <ul class="list">
          <li>Ngồi thẳng lưng, hai bàn chân đặt trên sàn, màn hình ngang tầm mắt.</li>
          <li>Khuỷu tay gần vuông góc, cổ tay thẳng và không tì mạnh xuống bàn.</li>
          <li>
            Đặt hai ngón trỏ lên <kbd class="keycap">F</kbd> và <kbd class="keycap">J</kbd>. Hai phím này có gờ nổi để tìm
            lại vị trí mà không cần nhìn.
          </li>
          <li>Gõ nhẹ, mỗi lần chỉ một ngón di chuyển, gõ xong thì đưa ngón về hàng cơ sở.</li>
          <li>Tập chuẩn trước, nhanh sau. Mười lăm phút mỗi ngày tốt hơn hai giờ một lần mỗi tuần.</li>
        </ul>
      </section>

      <section>
        <h2 id="ngon-tay" tabindex="-1">Ngón nào gõ phím nào</h2>
        <p>
          Tám ngón đặt trên hàng cơ sở, hai ngón cái đặt trên phím cách. Từ đó mỗi ngón phụ trách một dải phím chéo. Màu trên
          bàn phím và trên móng tay là cùng một ngón.
        </p>
        <div class="my-5"><Keyboard showColors variant={app.settings.variant} /></div>
        <div class="zones">
          <div class="scroll-x">
            <table class="data-table">
              <thead><tr><th scope="col">Ngón</th><th scope="col">Phím nghỉ</th><th scope="col">Vùng phím</th></tr></thead>
              <tbody>
                {#each ZONES as { finger, name, home, keys } (finger)}
                  <tr>
                    <th scope="row"><i class="dot" style:background="var(--finger-{finger})"></i>{name}</th>
                    <td><kbd class="keycap">{home}</kbd></td>
                    <td class="font-mono">{keys.join(' ') || 'Phím cách, Alt'}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
          <Hands />
        </div>
        <p>
          Phím cách gõ bằng ngón cái nào cũng được; trang này gợi ý ngón cái phải. Trên cụm phím số, tay phải đặt ở 4, 5, 6: ngón
          trỏ gõ cột 1 4 7, ngón giữa gõ cột 2 5 8, ngón áp út gõ cột 3 6 9 và dấu chấm, ngón cái gõ 0, ngón út gõ dấu cộng và
          Enter.
        </p>
      </section>

      <section>
        <h2 id="dau" tabindex="-1">Bảng dấu VNI và Telex</h2>
        <p>VNI bỏ dấu bằng hàng số. Telex bỏ dấu bằng chính các phím chữ. Hãy chọn một kiểu và tập theo nó.</p>
        <div class="scroll-x">
          <table class="data-table">
            <thead>
              <tr>
                <th scope="col">Dấu</th><th scope="col">Chữ</th><th scope="col">Phím VNI</th><th scope="col">Phím Telex</th>
                <th scope="col">Ví dụ</th><th scope="col">Gõ VNI</th><th scope="col">Gõ Telex</th>
              </tr>
            </thead>
            <tbody>
              {#each MARKS as mark (mark.name)}
                <tr>
                  <th scope="row">{mark.name}</th>
                  <td>{mark.letters}</td>
                  <td><kbd class="keycap">{mark.vni}</kbd></td>
                  <td>
                    {#each mark.telex.split(' ') as keys (keys)}<kbd class="keycap mr-1.5">{keys}</kbd>{/each}
                  </td>
                  <td class="font-semibold">{mark.word}</td>
                  <td class="font-mono">{mark.vniKeys}</td>
                  <td class="font-mono">{mark.telexKeys}</td>
                </tr>
              {/each}
              <tr>
                <th scope="row">Xóa dấu thanh</th>
                <td>á → a</td>
                <td><kbd class="keycap">0</kbd></td>
                <td><kbd class="keycap">Z</kbd></td>
                <td class="font-semibold">{CLEAR_TONE.word}</td>
                <td class="font-mono">{CLEAR_TONE.vniKeys}</td>
                <td class="font-mono">{CLEAR_TONE.telexKeys}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Gõ lặp phím dấu thì dấu mất đi và phím đó hiện ra thành chữ. Với Telex, muốn có hai chữ a liền nhau thì gõ
          <span class="font-mono">aaa</span>.
        </p>
      </section>

      <section>
        <h2 id="vi-tri-dau" tabindex="-1">Gõ dấu ở đâu trong từ</h2>
        <p>
          Có thể bỏ dấu ngay sau nguyên âm, hoặc gõ hết chữ rồi bỏ dấu ở cuối từ. Trang chấp nhận cả hai, theo bất kỳ thứ tự
          nào cho ra đúng từ.
        </p>
        <div class="scroll-x">
          <table class="data-table">
            <thead>
              <tr>
                <th scope="col">Từ</th><th scope="col">Kiểu gõ</th><th scope="col">Dấu ngay sau nguyên âm</th>
                <th scope="col">Dấu ở cuối từ</th>
              </tr>
            </thead>
            <tbody>
              {#each PLACEMENTS as { word, method, inline, end } (word + method)}
                <tr>
                  <th scope="row">{word}</th>
                  <td>{method === 'vni' ? 'VNI' : 'Telex'}</td>
                  <td class="font-mono">{inline}</td>
                  <td class="font-mono">{end}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <p>
          Phím được gợi ý trong bài tập để dấu thanh ở cuối từ: tay gõ liền mạch hết phần chữ, và bạn không phải nghĩ xem dấu nằm
          trên nguyên âm nào. Kiểu bỏ dấu cũ và mới, như hòa và hoà, đều được tính là đúng.
        </p>
      </section>

      <section>
        <h2 id="phim-dac-biet" tabindex="-1">Phím đặc biệt và phím tắt</h2>
        <div class="scroll-x">
          <table class="data-table">
            <thead><tr><th scope="col">Phím</th><th scope="col">Ngón</th><th scope="col">Cách gõ</th></tr></thead>
            <tbody>
              {#each SPECIAL_KEYS as [name, finger, advice] (name)}
                <tr>
                  <th scope="row"><kbd class="keycap">{name}</kbd></th>
                  <td class="whitespace-nowrap">{finger}</td>
                  <td>{advice}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <h3>Phím tắt</h3>
        <p>
          Giữ phím bổ trợ trước, gõ phím chính, rồi thả cả hai. Khi ngón út trái đang giữ Ctrl, ngón áp út gõ thay các phím vốn
          của ngón út là A và Z.
        </p>
        <div class="scroll-x">
          <table class="data-table">
            <thead><tr><th scope="col">Phím tắt</th><th scope="col">Tác dụng</th><th scope="col">Ngón</th></tr></thead>
            <tbody>
              {#each SHORTCUTS as [name, effect, fingers] (name)}
                <tr>
                  <th scope="row"><kbd class="keycap">{name}</kbd></th>
                  <td>{effect}</td>
                  <td>{fingers}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <p><a class="link" href={links.lesson('special-keys-enter-backspace-tab')}>Tập các phím đặc biệt</a></p>
      </section>

      <section>
        <h2 id="win-fn-copilot" tabindex="-1">Phím Windows, Fn và Copilot</h2>
        <p>
          Gõ 10 ngón không có quy tắc chuẩn cho ba phím này. Những gợi ý dưới đây chỉ là quy ước: dùng ngón gần phím nhất khi tay
          đang ở hàng cơ sở.
        </p>
        <div class="scroll-x">
          <table class="data-table">
            <thead><tr><th scope="col">Phím</th><th scope="col">Ngón</th><th scope="col">Ghi chú</th></tr></thead>
            <tbody>
              <tr>
                <th scope="row"><kbd class="keycap">Win</kbd></th>
                <td>út trái với Win trái, út phải với Win phải</td>
                <td>
                  Với tổ hợp như Win+E, giữ Win bằng tay này và gõ chữ bằng tay kia thì thoải mái hơn. Một số người dùng ngón cái
                  trái, cũng không sai.
                </td>
              </tr>
              <tr>
                <th scope="row"><kbd class="keycap">Fn</kbd></th>
                <td>út phải khi Fn nằm bên phải, út trái khi Fn nằm góc trái</td>
                <td>Laptop thường đặt Fn ở góc dưới bên trái, cạnh Ctrl. Bàn phím rời thường đặt Fn bên phải.</td>
              </tr>
              <tr>
                <th scope="row"><kbd class="keycap">Copilot</kbd></th>
                <td>út phải</td>
                <td>Phím này thường thay chỗ Menu hoặc Ctrl phải, và gửi đi tổ hợp Shift+Win+F23.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Trang không có bài tập chấm điểm cho ba phím này. Hệ điều hành thường nhận phím Windows và Copilot trước, còn Fn thường
          không gửi gì đến trình duyệt, nên trang không biết bạn đã bấm hay chưa.
        </p>
        <p>
          Bàn phím của bạn có Fn và Copilot ở bên phải? Mở Cài đặt và chọn “Fn, Copilot” để bàn phím trên màn hình giống với bàn
          phím thật.
        </p>
      </section>
    </div>
  </div>
</main>

<style>
  .layout {
    display: grid;
    grid-template-columns: 15rem minmax(0, 1fr);
    gap: 2rem 3.5rem;
    margin-top: 1.5rem;
  }

  nav {
    position: sticky;
    top: 1.5rem;
    align-self: start;
  }

  nav a {
    display: block;
    padding: 0.5rem 0.875rem;
    border-left: 3px solid var(--line);
    color: var(--text-soft);
    font-weight: 500;
  }

  nav a:hover,
  nav a[aria-current] {
    border-color: var(--ink);
    color: var(--text);
  }

  section + section {
    margin-top: 3.5rem;
  }

  h2 {
    margin-bottom: 0.75rem;
    font-size: 1.5rem;
    scroll-margin-top: 1.5rem;
  }

  h3 {
    margin-top: 2rem;
    font-size: 1.125rem;
  }

  section > p {
    max-width: 68ch;
    margin-block: 0.75rem;
  }

  .list {
    display: grid;
    gap: 0.625rem;
    max-width: 68ch;
    padding-left: 1.25rem;
    list-style: disc;
  }

  .zones {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 22rem;
    align-items: center;
    gap: 1rem 3rem;
  }

  .dot {
    display: inline-block;
    width: 0.875rem;
    height: 0.875rem;
    margin-right: 0.625rem;
    border: 1px solid var(--control-line);
    border-radius: 50%;
    vertical-align: -0.1em;
  }

  .scroll-x {
    overflow-x: auto;
  }

  tbody th {
    font-weight: 600;
  }

  @media (max-width: 60rem) {
    .layout,
    .zones {
      grid-template-columns: minmax(0, 1fr);
    }

    nav {
      position: static;
    }
  }
</style>
