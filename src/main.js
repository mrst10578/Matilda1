import './style.css';
import { createEngine } from './engine.js';
import { createLearning } from './learning.js';

const $ = (selector) => document.querySelector(selector);
const fa = new Intl.NumberFormat('fa-IR');
const stages = {
  initiation: ['۰۱', 'آغاز', 'راه‌انداز، محل شروع رونویسی را مشخص می‌کند.'],
  elongation: ['۰۲', 'طویل‌شدن', 'رنا بلندتر می‌شود؛ دنا در پشت رنابسپاراز دوباره به هم می‌پیوندد.'],
  termination: ['۰۳', 'پایان', 'با رسیدن به توالی‌های ویژه، رنا و رنابسپاراز از دنا جدا می‌شوند.'],
};
let engine;
let learning;
let state = { progress: 0, stage: 'initiation', sequence: '', playing: false };
let previousStage;
let disposed = false;
const listeners = new AbortController();
const on = (target, event, callback) => target.addEventListener(event, callback, { signal: listeners.signal });

function update(next) {
  state = { ...state, ...next };
  const progress = Math.max(0, Math.min(1, Number(state.progress) || 0));
  const stage = stages[state.stage] ? state.stage : progress < .2 ? 'initiation' : progress < .85 ? 'elongation' : 'termination';
  const [number, title, description] = stages[stage];
  $('#progress').value = String(Math.round(progress * 1000));
  $('#progress').style.setProperty('--progress', `${progress * 100}%`);
  $('#progress').setAttribute('aria-valuetext', `${title}، ${fa.format(Math.round(progress * 100))} درصد`);
  $('#progress-value').value = `${fa.format(Math.round(progress * 100))}٪`;
  $('#play-icon').textContent = state.playing ? 'Ⅱ' : '▶';
  $('#play-label').textContent = state.playing ? 'مکث' : progress >= 1 ? 'مشاهدهٔ دوباره' : progress > 0 ? 'ادامهٔ مشاهده' : 'آغاز مشاهده';
  $('#play').setAttribute('aria-label', state.playing ? 'مکث در رونویسی' : 'پخش رونویسی');
  if (stage !== previousStage) {
    $('#stage-number').textContent = number;
    $('#stage-title').textContent = title;
    $('#stage-description').textContent = description;
    document.querySelectorAll('[data-progress]').forEach((button, index) => {
      if (index === Object.keys(stages).indexOf(stage)) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    previousStage = stage;
  }
  learning?.update(state);
}

function setView(mode) {
  engine?.setView(mode);
  document.querySelectorAll('[data-view]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.view === mode)));
}
const controls = {
  setProgress(progress) { engine?.setProgress(progress); },
  pause() { engine?.pause(); },
  play() { engine?.play(); },
  setView,
};

function showFallback(message) {
  const note = document.createElement('div');
  note.className = 'scene-fallback';
  note.setAttribute('role', 'status');
  const heading = document.createElement('h2');
  heading.textContent = 'نمای سه‌بعدی در دسترس نیست';
  const explanation = document.createElement('p');
  explanation.textContent = message;
  const summary = document.createElement('p');
  summary.className = 'fallback-summary';
  summary.textContent = 'در رونویسی، رنابسپاراز به دنا متصل می‌شود، بخشی از آن را باز می‌کند و با استفاده از یک رشتهٔ الگو، رنا می‌سازد. در پایان، رنا و آنزیم جدا می‌شوند و دو رشتهٔ دنا دوباره به هم می‌پیوندند.';
  note.append(heading, explanation, summary);
  $('#scene').append(note);
  $('#render-status').textContent = 'حالت متنی';
  document.body.classList.add('engine-unavailable');
}

try {
  if (typeof createEngine !== 'function') {
    showFallback('ماژول مولکولی هنوز به این نسخهٔ توسعه افزوده نشده است. این صفحه هیچ مدل ساختگی را جایگزین شبیه‌سازی نمی‌کند.');
  } else {
    engine = createEngine($('#scene'), update);
    if (!engine || typeof engine.getState !== 'function') throw new Error('Invalid engine contract');
    $('#render-status').textContent = 'رصدخانهٔ تعاملی';
    for (const selector of ['#play', '#reset', '#progress']) $(selector).disabled = false;
    update(engine.getState());
  }
} catch (error) {
  console.error('Molecular renderer initialization failed:', error);
  engine?.dispose?.();
  engine = null;
  $('#scene').replaceChildren();
  showFallback('مرورگر نتوانست WebGL را راه‌اندازی کند. مرورگر به‌روز یا فعال‌کردن شتاب‌دهی سخت‌افزاری را امتحان کنید. خلاصهٔ فرایند همچنان در دسترس است.');
}

if (typeof createLearning === 'function') {
  try {
    $('#learning').replaceChildren();
    learning = createLearning($('#learning'), controls);
    learning.update(state);
  } catch (error) {
    console.error('Learning module initialization failed:', error);
    $('#learning').textContent = 'دفتر مشاهده بارگذاری نشد؛ از کنترل‌های مسیر برای مشاهدهٔ مراحل استفاده کنید.';
  }
} else {
  $('#learning').innerHTML = '<div class="module-placeholder"><h2>از دنا به رنا</h2><p>مسیر کاوش هنوز به این نسخهٔ توسعه افزوده نشده است.</p><p>در نمونهٔ آموزشی، رشتهٔ رمزگذار <bdi>GGCCTG</bdi>، رشتهٔ الگو <bdi>CCGGAC</bdi> و رنای ساخته‌شده <bdi>GGCCUG</bdi> است.</p></div>';
}
update(state);

function togglePlayback() {
  if (!engine) return;
  if (state.playing) engine.pause();
  else {
    if (state.progress >= 1) engine.reset();
    engine.play();
  }
}
on($('#play'), 'click', togglePlayback);
on($('#reset'), 'click', () => { engine?.pause(); engine?.reset(); });
on($('#progress'), 'input', (event) => {
  // pause() synchronously publishes the old state and rewrites the range value.
  // Capture the user's position first, for pointer, touch and keyboard alike.
  const progress = Number(event.currentTarget.value) / 1000;
  engine?.pause();
  engine?.setProgress(progress);
});
for (const button of document.querySelectorAll('[data-progress]')) {
  button.disabled = !engine;
  on(button, 'click', () => { engine?.pause(); engine?.setProgress(Number(button.dataset.progress)); });
}
for (const button of document.querySelectorAll('[data-view]')) {
  button.disabled = !engine;
  on(button, 'click', () => setView(button.dataset.view));
}
function focusMode(enabled) {
  document.body.classList.toggle('focus-mode', enabled);
  $('#focus').setAttribute('aria-pressed', String(enabled));
  $('#focus').textContent = enabled ? 'بازگشت به دفتر مشاهده' : 'تمرکز بر مولکول';
  // ResizeObserver is the engine contract's preferred resize path.
  window.dispatchEvent(new Event('resize'));
}
on($('#focus'), 'click', () => focusMode(!document.body.classList.contains('focus-mode')));
on($('#projection'), 'click', () => {
  const enabled = document.body.classList.toggle('projection-mode');
  $('#projection').setAttribute('aria-pressed', String(enabled));
  window.dispatchEvent(new Event('resize'));
});
on($('#help-open'), 'click', () => { engine?.pause(); $('#help').showModal(); });
on($('#help-close'), 'click', () => $('#help').close());
on($('#help'), 'click', (event) => { if (event.target === $('#help')) { const rect = $('#help').getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) $('#help').close(); } });
on(document, 'keydown', (event) => {
  if (event.key === 'Escape' && !$('#help').open) focusMode(false);
  const interactive = event.target.closest('button, input, textarea, select, a, [contenteditable="true"], [role="button"]');
  if (event.code === 'Space' && !interactive && !$('#help').open) { event.preventDefault(); togglePlayback(); }
});
on(document, 'visibilitychange', () => { if (document.hidden) engine?.pause(); });
function dispose() {
  if (disposed) return;
  disposed = true;
  listeners.abort();
  learning?.dispose();
  engine?.dispose();
}
// Do not dispose on persisted pagehide: browsers may restore the page from bfcache.
on(window, 'pagehide', (event) => { if (event.persisted) engine?.pause(); else dispose(); });
if (import.meta.hot) import.meta.hot.dispose(dispose);
