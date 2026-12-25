<script>
  import Hands from '../components/Hands.svelte';
  import { FINGERS } from '../lib/keyboard/layout.js';
  import { links } from '../lib/router.js';
  import { app } from '../lib/storage/app.svelte.js';

  const NAMES = { ' ': 'Phím cách', '\n': 'Enter' };
  const OUTCOMES = {
    best: 'Đây là kết quả tốt nhất của bạn ở bài này, tính cả tốc độ lẫn độ chính xác.',
    recorded: 'Đã ghi vào tiến độ của bạn.',
    skipped: 'Bạn đã bỏ qua một phần, nên lần này chưa tính là xong bài.',
    free: 'Bài luyện tự do không tính vào tiến độ bài học.',
  };

  const result = $derived(app.result);
  const summary = $derived(result?.summary);
  const weakKeys = $derived(result?.weakKeys ?? []);

  /**
   * @param {number} ms a duration
   * @returns {string} minutes and seconds
   */
  function formatTime(ms) {
    const seconds = Math.round(ms / 1000);
    return seconds < 60 ? `${seconds} giây` : `${Math.floor(seconds / 60)} phút ${seconds % 60} giây`;
  }
</script>

<main class="mx-auto w-full max-w-5xl px-6">
  {#if result}
    <p class="mt-10 text-soft">Kết quả</p>
    <h1 class="text-3xl" tabindex="-1">{result.title}</h1>
    <p class="mt-2 text-soft">{OUTCOMES[result.outcome]}</p>
    {#if !app.canSave}
      <p class="mt-2 font-medium text-error">
        Trình duyệt đang chặn việc lưu dữ liệu, nên tiến độ sẽ mất khi bạn đóng trang.
      </p>
    {/if}

    <dl class="totals copy-paper">
      <div>
        <dt>Tốc độ</dt>
        <dd data-testid="result-speed">{Math.round(summary.wpm)}<small>từ/phút</small></dd>
      </div>
      <div>
        <dt>Chính xác</dt>
        <dd data-testid="result-accuracy">{Math.floor(summary.accuracy * 100)}<small>%</small></dd>
      </div>
      <div>
        <dt>Lỗi</dt>
        <dd data-testid="result-errors">{summary.errors}<small>trên {summary.keystrokes} phím</small></dd>
      </div>
      <div>
        <dt>Thời gian</dt>
        <dd class="time">{formatTime(summary.elapsedMs)}</dd>
      </div>
    </dl>

    <div class="mt-8 flex flex-wrap gap-3">
      <a class="button primary" href={result.next.href}>{result.next.title}</a>
      <a class="button" href={result.retryHref}>Tập lại</a>
      <a class="button" href={links.home}>Về danh sách bài</a>
    </div>

    <section class="weak">
      {#if weakKeys.length > 0}
        <div>
          <h2 class="text-xl">Phím hay gõ nhầm</h2>
          <table class="data-table mt-3">
            <thead><tr><th scope="col">Phím cần gõ</th><th scope="col">Ngón</th><th scope="col">Số lỗi</th></tr></thead>
            <tbody>
              {#each weakKeys as { name, codes, fingers, errors } (name)}
                <tr data-testid="weak-key">
                  <th scope="row"><kbd class="keycap">{NAMES[name] ?? name}</kbd></th>
                  <td>
                    {#each fingers as finger, i (codes[i])}
                      <span class="finger"><i style:background="var(--finger-{finger})"></i>{FINGERS[finger].name}</span>
                    {/each}
                  </td>
                  <td class="tabular-nums">{errors}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <figure>
          <Hands activeFingers={weakKeys[0].fingers} />
          <figcaption class="mt-2 text-center text-sm text-soft">Ngón nên tập thêm trước tiên</figcaption>
        </figure>
      {:else}
        <p>Không gõ nhầm phím nào.</p>
      {/if}
    </section>
  {:else}
    <h1 class="mt-10 text-3xl" tabindex="-1">Chưa có kết quả</h1>
    <p class="mt-2 text-soft">Kết quả chi tiết chỉ hiện ngay sau khi gõ xong. Kết quả tốt nhất của mỗi bài nằm trong danh sách bài học.</p>
    <a class="button primary mt-6" href={links.home}>Về danh sách bài</a>
  {/if}
</main>

<style>
  .totals {
    display: grid;
    grid-template-columns: repeat(4, auto);
    justify-content: space-between;
    gap: 1rem 2rem;
    margin-top: 1.5rem;
    padding: 1.25rem 2rem;
    border: 1px solid var(--rule-strong);
    border-left: 4px solid var(--margin-line);
    border-radius: 2px;
  }

  dt {
    color: var(--text-soft);
    font-weight: 500;
  }

  dd {
    color: var(--ink);
    font-size: 2.75rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.3;
  }

  dd small {
    margin-left: 0.375rem;
    color: var(--text-soft);
    font-size: 1rem;
    font-weight: 500;
  }

  .time {
    font-size: 1.5rem;
    line-height: 3.575rem;
  }

  .weak {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 20rem;
    align-items: start;
    gap: 2rem 3rem;
    margin-top: 2.5rem;
  }

  .finger {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin-right: 1.25rem;
  }

  .finger i {
    width: 0.875rem;
    height: 0.875rem;
    border: 1px solid var(--control-line);
    border-radius: 50%;
  }

  @media (max-width: 48rem) {
    .totals,
    .weak {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
