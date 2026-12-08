/**
 * Matilda I — a field notebook beside the molecular scene.
 * No dependencies, network requests, timers or persistent storage.
 * Engine progress is authoritative. All seeks are explicit learner actions.
 */
let instanceCount = 0;

const CHAPTERS = [
  {
    name: 'آغاز', number: '۰۱', title: 'نقطهٔ شروع، تصادفی نیست.',
    body: 'رنابسپاراز به دنا متصل می‌شود. راه‌انداز به آن کمک می‌کند محل نخستین نوکلئوتیدِ رونویسی را پیدا کند. با گسسته شدن موضعیِ پیوندهای هیدروژنی بین دو رشته، دو رشته از هم فاصله می‌گیرند و رنای کوتاهی ساخته می‌شود.',
    look: 'به محدودهٔ بازشده نگاه کنید؛ قرار نیست تمام دنا از هم باز شود.',
    question: 'پیش از دنبال کردن حرکت آنزیم، پیش‌بینی کنید: کدام بخش الگوی رنا خواهد بود؟',
    options: ['بخشی از یکی از دو رشتهٔ دنا', 'هر دو رشتهٔ دنا، هم‌زمان', 'تمام طول دنا'],
    correct: 0,
    feedback: [
      'همین تمایز مهم است: رنابسپاراز از بخشی از یکی از رشته‌های دنا رونویسی می‌کند. در صحنه، رشتهٔ الگو را در ناحیهٔ بازشده دنبال کنید.',
      'دو رشته برای دسترسی از هم باز می‌شوند؛ اما هر دو الگوی این رنا نیستند. رنابسپاراز از بخشی از یکی از رشته‌ها رونویسی می‌کند.',
      'باز شدن دنا موضعی است و رونویسی هم از بخشی از یک رشته انجام می‌شود؛ نه از تمام طول دنا.'
    ],
    observation: 'شاهد را با پیش‌بینی خود بسنجید: دو رشته باز شده‌اند، اما رنا در کنار کدام رشته ساخته می‌شود؟ توضیح بدهید چرا «باز شدن دو رشته» به معنی «رونویسی از هر دو» نیست.',
    evidence: 0.16, stop: 0.12,
    teacher: 'بپرسید: «باز شدن دو رشته چه تفاوتی با رونویسی از دو رشته دارد؟» از دانش‌آموز بخواهید پاسخ را با اشاره به ناحیهٔ بازشده توضیح دهد.'
  },
  {
    name: 'طویل شدن', number: '۰۲', title: 'یک پنجرهٔ باز، در حال حرکت.',
    body: 'دنا در جلوی رنابسپاراز باز می‌شود. نوکلئوتیدِ مکمل به نوکلئوتید قبلیِ رنا اضافه می‌شود؛ در پشت آنزیم، رنا جدا می‌شود و دو رشتهٔ دنا دوباره به هم می‌پیوندند.',
    look: 'جلو و پشت آنزیم را مقایسه کنید: کجا دنا باز می‌شود و کجا دوباره به هم می‌پیوندد؟',
    question: 'اگر حرکت ادامه پیدا کند، پشت رنابسپاراز چه چیزی باید ببینیم؟',
    options: ['دنا باز می‌ماند و رنا به آن متصل است', 'رنا جدا می‌شود و دو رشتهٔ دنا به هم می‌پیوندند'],
    correct: 1,
    feedback: [
      'باز ماندنِ همهٔ مسیر، تصویر درستی از طویل شدن نیست. رنا در پشت آنزیم جدا می‌شود و دو رشتهٔ دنا دوباره به هم می‌پیوندند؛ باز شدن در جلوی آنزیم ادامه دارد.',
      'بله؛ هم‌زمان با باز شدنِ دنا در جلو، در پشت آنزیم رنا جدا می‌شود و دنا دوباره به هم می‌پیوندد. هر دو سوی ناحیهٔ بازشده را دنبال کنید.'
    ],
    observation: 'اکنون شاهد بیاورید: در جلو و پشت رنابسپاراز به چه تفاوتی اشاره می‌کنید؟ اگر دنا پشت آنزیم باز می‌ماند، کدام بخش این تصویر باید متفاوت می‌بود؟',
    evidence: 0.72, stop: 0.48,
    teacher: 'از دانش‌آموز بخواهید سه رویداد را در یک جمله پیوند دهد: باز شدن دنا در جلو، اضافه شدن نوکلئوتید به رنا، و پیوستن دوبارهٔ دنا در پشت آنزیم.'
  },
  {
    name: 'پایان', number: '۰۳', title: 'رنا آزاد می‌شود؛ دنا می‌ماند.',
    body: 'با رسیدن به توالی‌های ویژهٔ پایان، رونویسی پایان می‌یابد. رنابسپاراز و رنای تازه‌ساخته‌شده از دنا جدا می‌شوند و دو رشتهٔ دنا دوباره به هم می‌پیوندند.',
    look: 'سه چیز را جداگانه بررسی کنید: رنای تازه، آنزیم، و دو رشتهٔ دنا.',
    question: 'در پایان، کدام توضیح با آنچه در مدل می‌بینید سازگار است؟',
    options: ['رنا بخشی است که از رشتهٔ دنا بریده شده', 'رنا تازه ساخته شده و از دنا جدا می‌شود'],
    correct: 1,
    feedback: [
      'رونویسی، بریدن تکه‌ای از دنا نیست. رنا با اضافه شدن نوکلئوتیدهای مکمل ساخته شده است؛ در پایان، رنا و آنزیم جدا می‌شوند و دنا دوباره دو‌رشته‌ای می‌شود.',
      'دقیقاً؛ رنا محصولِ ساختن است، نه تکه‌ای بریده‌شده از دنا. جدا شدن رنا و آنزیم را با پیوستن دوبارهٔ دو رشتهٔ دنا مقایسه کنید.'
    ],
    observation: 'با اشاره به سه جزء توضیح دهید: چه چیزی تازه ساخته شد؟ چه چیزهایی از دنا جدا شدند؟ چه چیزهایی دوباره به هم پیوستند؟ سپس پاسخ نخست خود را بازبینی کنید.',
    evidence: 1, stop: 0.9,
    teacher: 'برای جمع‌بندی، بپرسید: «چه چیزی تازه ساخته شد، چه چیزهایی جدا شدند و چه چیزی دوباره به هم پیوست؟» پاسخ باید هر سه رویداد را پوشش دهد.'
  }
];

const CSS = `
[data-matilda-learning] { --ln-ink:#e6eeed; --ln-muted:#acbec1; --ln-line:rgba(185,211,213,.2); --ln-accent:#98e6cf; color:var(--ln-ink); font-family:Mikhak, sans-serif; direction:rtl; text-align:right; font-size:14px; line-height:1.9; min-width:0; color-scheme:dark; }
[data-matilda-learning] * { box-sizing:border-box; }
[data-matilda-learning] [hidden] { display:none !important; }
[data-matilda-learning] button, [data-matilda-learning] input { font:inherit; }
[data-matilda-learning] button { cursor:pointer; color:inherit; background:none; border:1px solid var(--ln-line); border-radius:8px; min-height:44px; padding:9px 13px; line-height:1.7; touch-action:manipulation; }
[data-matilda-learning] button:hover { border-color:var(--ln-accent); background:rgba(152,230,207,.07); }
[data-matilda-learning] :focus-visible { outline:2px solid #f4d299; outline-offset:4px; }
[data-matilda-learning] p { margin:0; }
[data-matilda-learning] .ln-topline { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding-bottom:14px; border-bottom:1px solid var(--ln-line); }
[data-matilda-learning] .ln-eyebrow { font-size:12px; color:var(--ln-accent); letter-spacing:.02em; }
[data-matilda-learning] .ln-mode { display:flex; align-items:center; gap:8px; cursor:pointer; font-size:12px; color:var(--ln-muted); min-height:44px; }
[data-matilda-learning] input { accent-color:var(--ln-accent); width:17px; height:17px; }
[data-matilda-learning] .ln-chapter { padding-top:20px; }
[data-matilda-learning] .ln-index { display:flex; align-items:center; gap:10px; color:var(--ln-muted); font-size:12px; }
[data-matilda-learning] .ln-index b { color:var(--ln-accent); font-weight:400; font-size:18px; }
[data-matilda-learning] h2 { font-size:clamp(21px,2.1vw,29px); line-height:1.65; font-weight:600; margin:9px 0 12px; text-wrap:balance; }
[data-matilda-learning] .ln-body { color:var(--ln-muted); }
[data-matilda-learning] .ln-look { border-inline-start:2px solid var(--ln-accent); padding-inline-start:13px; margin:18px 0; }
[data-matilda-learning] .ln-look span { display:block; font-size:11px; color:var(--ln-accent); margin-bottom:3px; }
[data-matilda-learning] .ln-inquiry { padding-top:16px; border-top:1px solid var(--ln-line); }
[data-matilda-learning] .ln-question { font-size:15px; margin:5px 0 12px; }
[data-matilda-learning] .ln-choices { display:grid; gap:7px; }
[data-matilda-learning] .ln-choice { text-align:right; display:flex; gap:10px; align-items:baseline; }
[data-matilda-learning] .ln-choice span { color:var(--ln-muted); font-size:12px; flex:none; }
[data-matilda-learning] .ln-choice[aria-pressed=true] { border-color:var(--ln-accent); background:rgba(152,230,207,.09); }
[data-matilda-learning] .ln-feedback { padding:13px 0 4px; color:#d5e8e2; }
[data-matilda-learning] .ln-actions { display:flex; gap:8px; flex-wrap:wrap; margin-top:12px; }
[data-matilda-learning] .ln-primary { border-color:rgba(152,230,207,.6); color:var(--ln-accent); }
[data-matilda-learning] .ln-note { font-size:11px; color:var(--ln-muted); margin-top:10px; }
[data-matilda-learning] details { border-top:1px solid var(--ln-line); margin-top:20px; padding-top:4px; }
[data-matilda-learning] summary { cursor:pointer; padding:13px 0; min-height:48px; font-size:14px; }
[data-matilda-learning] summary::marker { color:var(--ln-accent); }
[data-matilda-learning] .ln-detail-content { padding:0 0 8px; }
[data-matilda-learning] .ln-sequence { direction:ltr; display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:5px; margin:7px 0 12px; }
[data-matilda-learning] .ln-base { display:grid; place-items:center; font-family:ui-monospace,monospace; font-size:19px; min-height:37px; border-bottom:1px solid var(--ln-line); }
[data-matilda-learning] .ln-base[data-active=true] { color:#f4d299; border-bottom:2px solid #f4d299; background:rgba(244,210,153,.08); }
[data-matilda-learning] .ln-base[data-filled=true] { color:var(--ln-accent); }
[data-matilda-learning] .ln-row-label { color:var(--ln-muted); font-size:12px; }
[data-matilda-learning] .ln-palette { display:flex; direction:ltr; gap:7px; margin:12px 0; }
[data-matilda-learning] .ln-palette button { flex:1; font-family:ui-monospace,monospace; font-size:18px; }
[data-matilda-learning] .ln-palette button:disabled { opacity:.4; cursor:default; }
[data-matilda-learning] .ln-sequence-status { min-height:3.8em; color:#e7d4ae; font-size:13px; }
[data-matilda-learning] .ln-reference { margin:10px 0; }
[data-matilda-learning] .ln-reference div { display:grid; grid-template-columns:1fr 1fr; gap:10px; padding:6px 0; border-bottom:1px solid var(--ln-line); }
[data-matilda-learning] .ln-reference dt { color:var(--ln-muted); }
[data-matilda-learning] .ln-reference dd { margin:0; }
[data-matilda-learning] .ln-teacher { color:var(--ln-muted); font-size:13px; }
[data-matilda-learning] .ln-footer { margin-top:20px; padding-top:12px; border-top:1px solid var(--ln-line); font-size:11px; color:var(--ln-muted); }
[data-matilda-learning] .ln-sr { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0; }
@media (max-width:480px) { [data-matilda-learning] { font-size:13px; } [data-matilda-learning] h2 { font-size:23px; } }
@media (prefers-reduced-motion:reduce) { [data-matilda-learning] *, [data-matilda-learning] *::before { scroll-behavior:auto !important; transition:none !important; animation:none !important; } }
@media (forced-colors:active) { [data-matilda-learning] .ln-choice[aria-pressed=true], [data-matilda-learning] .ln-base[data-active=true] { border:2px solid Highlight; } }
`;

/**
 * @param {HTMLElement} host Dedicated mount point (its existing children are preserved).
 * @param {{setProgress:Function,pause:Function,play:Function,setView:Function}} controls
 * @returns {{update:Function,dispose:Function}}
 */
export function createLearning(host, controls) {
  if (!host || typeof host.append !== 'function') throw new TypeError('A learning host is required.');
  for (const method of ['setProgress', 'pause', 'play', 'setView']) {
    if (typeof controls?.[method] !== 'function') throw new TypeError(`Missing learning control: ${method}`);
  }
  const doc = host.ownerDocument;
  const prefix = `matilda-notebook-${++instanceCount}`;
  const root = doc.createElement('section');
  root.dataset.matildaLearning = '';
  root.lang = 'fa';
  root.dir = 'rtl';
  root.setAttribute('aria-label', 'دفتر مشاهدهٔ رونویسی');
  // All markup is static author-owned content. Engine/user strings use textContent only.
  root.innerHTML = `
    <style>${CSS}</style>
    <div class="ln-topline">
      <span class="ln-eyebrow">دفتر مشاهده / از دیدن تا توضیح دادن</span>
      <label class="ln-mode"><input type="checkbox" data-role="guided" aria-describedby="${prefix}-mode"> مکث‌های راهنما</label>
    </div>
    <p class="ln-note" id="${prefix}-mode">با فعال کردن، پخش در سه نقطه برای پیش‌بینی مکث می‌کند؛ جابه‌جایی دستی روی مسیر آزاد می‌ماند.</p>
    <div class="ln-chapter">
      <div class="ln-index"><b data-role="number"></b><span data-role="stage"></span></div>
      <h2 data-role="title"></h2>
      <p class="ln-body" data-role="body"></p>
      <p class="ln-look"><span>در مدل پیدا کنید</span><strong data-role="look" style="font-weight:400"></strong></p>
    </div>
    <section class="ln-inquiry" aria-labelledby="${prefix}-question">
      <span class="ln-eyebrow">پیش‌بینی کنید، سپس دنبال شاهد بگردید</span>
      <p class="ln-question" id="${prefix}-question" data-role="question"></p>
      <div class="ln-choices" data-role="choices"></div>
      <p class="ln-feedback" data-role="feedback" role="status" aria-live="polite" aria-atomic="true" hidden></p>
      <p class="ln-look" data-role="pause-notice" role="status" hidden>مکث راهنما · پیش‌بینی کنید یا بدون پاسخ، مشاهده را ادامه دهید.</p>
      <p class="ln-look" data-role="observation" hidden></p>
      <div class="ln-actions">
        <button type="button" class="ln-primary" data-action="evidence">دیدن شاهد در مدل</button>
        <button type="button" data-action="continue">ادامهٔ مشاهده</button>
      </div>
      <p class="ln-note">انتخاب پاسخ، صحنه را نگه می‌دارد. دیدن شاهد بدون پاسخ دادن هم ممکن است.</p>
    </section>
    <details data-role="sequence-details">
      <summary>آزمایش مکمل‌سازی · شش نوکلئوتید</summary>
      <div class="ln-detail-content">
        <p>رشتهٔ الگو را بخوانید و رنا را نوکلئوتید به نوکلئوتید بسازید. این تمرین مستقل از سرعتِ پخش مدل است.</p>
        <p class="ln-note">نمایش توالی‌ها در این مثال از چپ به راست است؛ جهت مولکولی در این نمایش تعیین نشده است.</p>
        <p class="ln-row-label">رشتهٔ الگو در دنا</p>
        <div class="ln-sequence" data-role="template" role="group" aria-label="رشتهٔ الگوی دنا: C C G G A C"></div>
        <p class="ln-row-label">رنای ساخته‌شدهٔ شما</p>
        <div class="ln-sequence" data-role="rna" role="group" aria-label="رنای ساخته‌شده"></div>
        <div class="ln-palette" role="group" aria-label="انتخاب نوکلئوتید مکمل" aria-describedby="${prefix}-sequence-status">
          ${['A', 'U', 'G', 'C', 'T'].map(base => `<button type="button" data-base="${base}" aria-label="افزودن ${base}">${base}</button>`).join('')}
        </div>
        <p class="ln-sequence-status" id="${prefix}-sequence-status" data-role="sequence-status" role="status" aria-live="polite" aria-atomic="true"></p>
        <div data-role="comparison" hidden>
          <p class="ln-row-label">رشتهٔ غیرالگو (رمزگذار) در دنا · برای مقایسه</p>
          <div class="ln-sequence" aria-label="رشتهٔ رمزگذار دنا: G G C C T G">${[...'GGCCTG'].map(base => `<span class="ln-base">${base}</span>`).join('')}</div>
          <p>رنا مکملِ رشتهٔ الگو است. در این مثال، توالیِ آن با رشتهٔ رمزگذار یکسان است، با این تفاوت که به جای <bdi>T</bdi>، <bdi>U</bdi> دارد. «یکسان بودن با رمزگذار» را با «مکمل بودنِ الگو» اشتباه نگیرید.</p>
        </div>
        <div class="ln-actions"><button type="button" data-action="sequence-reset">ساختن از نو</button><button type="button" data-action="sequence-scene">بررسی مرحلهٔ طویل شدن</button></div>
      </div>
    </details>
    <details>
      <summary>یک نام، چند نوع رنابسپاراز</summary>
      <div class="ln-detail-content">
        <p>پروکاریوت‌ها یک نوع رنابسپاراز دارند. در مثال‌های یوکاریوتیِ این درس:</p>
        <dl class="ln-reference">
          <div><dt>رنابسپاراز ۱</dt><dd>رنای ریبوزومی <bdi>(rRNA)</bdi></dd></div>
          <div><dt>رنابسپاراز ۲</dt><dd>رنای پیک <bdi>(mRNA)</bdi></dd></div>
          <div><dt>رنابسپاراز ۳</dt><dd>رنای ناقل <bdi>(tRNA)</bdi></dd></div>
        </dl>
        <p class="ln-note">مدل، روند کلیِ رونویسی را نمایش می‌دهد؛ شکل آنزیم در این مدل، نشانهٔ یکی از این انواع نیست.</p>
      </div>
    </details>
    <details>
      <summary>برای گفت‌وگوی کلاسی</summary>
      <p class="ln-teacher" data-role="teacher"></p>
      <p class="ln-note">به‌جای نام بردن مرحله، از روی مدل توضیح بدهید چه چیزی تغییر می‌کند و چه چیزی باقی می‌ماند.</p>
    </details>
    <p class="ln-footer">هندسه، اندازه‌ها و سرعتِ حرکت در مدل شماتیک‌اند؛ هدف، دیدن رابطهٔ رویدادهاست، نه بازسازی مقیاس واقعی مولکول.</p>
    <p class="ln-sr" data-role="announcement" role="status" aria-live="polite" aria-atomic="true"></p>
  `;
  host.append(root);
  const elements = Object.fromEntries([...root.querySelectorAll('[data-role]')].map(el => [el.dataset.role, el]));
  let disposed = false;
  let chapterIndex = -1;
  let progress = 0;
  let guided = false;
  let built = 0;
  const answers = [null, null, null];
  const stops = new Set();
  const template = 'CCGGAC';
  const transcript = 'GGCCUG';
  const numerals = ['۱', '۲', '۳', '۴', '۵', '۶'];

  function announce(message) { elements.announcement.textContent = message; }

  function showAnswer() {
    const answer = answers[chapterIndex];
    elements.feedback.hidden = answer === null;
    elements.feedback.textContent = answer === null ? '' : CHAPTERS[chapterIndex].feedback[answer];
    for (const button of elements.choices.children) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.answer) === answer));
    }
  }

  function renderChapter(index) {
    if (chapterIndex === index) return;
    const hadChoiceFocus = elements.choices.contains(doc.activeElement);
    chapterIndex = index;
    elements.observation.hidden = true;
    elements['pause-notice'].hidden = true;
    const chapter = CHAPTERS[index];
    for (const field of ['title', 'body', 'look', 'question', 'teacher', 'number']) elements[field].textContent = chapter[field];
    elements.stage.textContent = chapter.name;
    elements.choices.replaceChildren(...chapter.options.map((text, option) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ln-choice';
      button.dataset.answer = String(option);
      const marker = doc.createElement('span');
      marker.textContent = numerals[option];
      marker.setAttribute('aria-hidden', 'true');
      button.append(marker, doc.createTextNode(text));
      return button;
    }));
    showAnswer();
    // Preserve keyboard location if playback changes chapters while a choice is focused.
    if (hadChoiceFocus) elements.choices.firstElementChild.focus({ preventScroll: true });
    announce(`مرحلهٔ ${chapter.name}. ${chapter.title}`);
  }

  function renderSequence(message) {
    for (const [role, sequence] of [['template', template], ['rna', transcript]]) {
      elements[role].replaceChildren(...[...sequence].map((base, index) => {
        const cell = doc.createElement('span');
        cell.className = 'ln-base';
        cell.textContent = role === 'template' || index < built ? base : '·';
        cell.dataset.active = String(index === built);
        cell.dataset.filled = String(role === 'rna' && index < built);
        cell.setAttribute('aria-label', `جایگاه ${numerals[index]}: ${role === 'template' || index < built ? base : 'هنوز ساخته نشده'}`);
        return cell;
      }));
    }
    elements.comparison.hidden = built !== 6;
    // Keep the last clicked key focusable after completion; aria-disabled is enforced in onClick.
    for (const button of root.querySelectorAll('[data-base]')) button.setAttribute('aria-disabled', String(built === 6));
    elements['sequence-status'].textContent = message || `جایگاه ${numerals[built]}: در برابر ${template[built]} کدام نوکلئوتیدِ رنا قرار می‌گیرد؟`;
  }

  function seek(value) {
    controls.pause();
    controls.setProgress(value);
    // Some hosts coalesce engine callbacks until the next render frame.
    update({ progress: value, playing: false });
  }

  function onClick(event) {
    const button = event.target.closest('button');
    if (!button || !root.contains(button) || disposed) return;
    if (button.dataset.answer !== undefined) {
      controls.pause();
      answers[chapterIndex] = Number(button.dataset.answer);
      stops.add(chapterIndex);
      showAnswer();
      return;
    }
    if (button.dataset.base) {
      if (built === 6) return;
      controls.pause();
      const chosen = button.dataset.base;
      if (chosen !== transcript[built]) {
        const correction = chosen === 'T'
          ? 'در رنا، U به جای T به کار می‌رود. روبه‌روی A در رشتهٔ الگو، U قرار می‌گیرد.'
          : `دوباره رشتهٔ الگو را ببینید: مکملِ ${template[built]} در رنا، ${transcript[built]} است.`;
        elements['sequence-status'].textContent = `${correction} همین جایگاه را دوباره بسازید.`;
        return;
      }
      built += 1;
      renderSequence(built === 6
        ? 'رنا کامل شد: GGCCUG. اکنون آن را با هر دو رشتهٔ دنا مقایسه کنید.'
        : `نوکلئوتید ${chosen} اضافه شد. جایگاه ${numerals[built]}: مکملِ ${template[built]} را انتخاب کنید.`);
      return;
    }
    switch (button.dataset.action) {
      case 'evidence':
        stops.add(chapterIndex);
        seek(CHAPTERS[chapterIndex].evidence);
        elements.observation.textContent = CHAPTERS[chapterIndex].observation;
        elements.observation.hidden = false;
        announce('مدل روی شاهد این مرحله نگه داشته شد. برای حرکت، ادامهٔ مشاهده را بزنید.');
        break;
      case 'continue':
        stops.add(chapterIndex);
        if (progress >= 1) {
          stops.clear();
          seek(0);
        }
        controls.play();
        break;
      case 'sequence-reset':
        built = 0;
        renderSequence();
        break;
      case 'sequence-scene':
        seek(0.62);
        announce('مدل در مرحلهٔ طویل شدن نگه داشته شد. مکمل‌سازی را در محل ساخت رنا بررسی کنید.');
        break;
    }
  }

  function onChange(event) {
    if (event.target !== elements.guided) return;
    guided = elements.guided.checked;
    elements['pause-notice'].hidden = true;
    // Enabling starts a new guided pass from the current point, not from stale history.
    stops.clear();
    for (let index = 0; index < CHAPTERS.length; index += 1) {
      if (CHAPTERS[index].stop <= progress) stops.add(index);
    }
    announce(guided ? 'مکث‌های راهنما برای ادامهٔ مسیر فعال شد.' : 'مشاهدهٔ پیوسته؛ مکث‌های راهنما خاموش شد.');
  }

  /** Called on every engine state; only chapter changes mutate narrative DOM. */
  function update(state) {
    if (disposed || !state || !Number.isFinite(state.progress)) return;
    const previous = progress;
    progress = Math.max(0, Math.min(1, state.progress));
    const index = progress < 0.2 ? 0 : progress < 0.85 ? 1 : 2;
    renderChapter(index);
    if (state.playing || progress !== previous) elements['pause-notice'].hidden = true;
    const continueButton = root.querySelector('[data-action="continue"]');
    const label = progress >= 1 ? 'یک بار دیگر، از آغاز' : 'ادامهٔ مشاهده';
    if (continueButton.textContent !== label) continueButton.textContent = label;
    if (progress === 0 && previous > 0) stops.clear();
    // Large timeline seeks must never trigger a surprise educational pause.
    // The guard is installed before pause(), which may synchronously call update().
    if (guided && state.playing && progress >= previous && progress - previous < 0.08) {
      const chapter = CHAPTERS[index];
      if (!stops.has(index) && previous < chapter.stop && progress >= chapter.stop) {
        stops.add(index);
        controls.pause();
        elements['pause-notice'].hidden = false;
        announce(`مکث برای پیش‌بینی در مرحلهٔ ${chapter.name}. ${chapter.question}`);
      }
    }
  }

  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  renderSequence();
  update({ progress: 0, playing: false });
  return {
    update,
    dispose() {
      if (disposed) return;
      disposed = true;
      root.removeEventListener('click', onClick);
      root.removeEventListener('change', onChange);
      root.remove();
    }
  };
}
