/* =========================================================
   W05 – Jetpack Compose : interactive study page
   ========================================================= */
(function () {
'use strict';
const $ = (id) => document.getElementById(id);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
};
function addLog(el, msg, max = 8) {
  if (!el) return;
  const d = document.createElement('div');
  d.textContent = msg;
  el.appendChild(d);
  while (el.children.length > max) el.removeChild(el.firstChild);
  el.scrollTop = el.scrollHeight;
}

/* ---------------------------------------------------------
   Syntax highlighting
--------------------------------------------------------- */
const KW = new Set(('fun val var if else when for in while do return class data object companion private protected public internal const import package override ' +
  'true false null is as by this super try catch finally throw suspend sealed enum interface open abstract lateinit get set typealias ' +
  'new static final void int long boolean double float char extends implements auto using namespace template struct bool std co_await').split(' '));
const RE_CODE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*")|(@[A-Za-z_]\w*)|(\b\d+(?:\.\d+)?[fFLdD]?\b)|(\b[A-Za-z_]\w*\b)/g;
const RE_XML = /(<!--[\s\S]*?-->)|("[^"\n]*")|(<\/?[\w.:]+|\/?>)|([\w:.]+(?==))/g;

function highlight(code, lang) {
  let out = '', last = 0, m;
  if (lang === 'xml') {
    RE_XML.lastIndex = 0;
    while ((m = RE_XML.exec(code))) {
      out += esc(code.slice(last, m.index));
      const cls = m[1] ? 'tk-com' : m[2] ? 'tk-str' : m[3] ? 'tk-tag' : 'tk-attr';
      out += `<span class="${cls}">${esc(m[0])}</span>`;
      last = RE_XML.lastIndex;
    }
    return out + esc(code.slice(last));
  }
  RE_CODE.lastIndex = 0;
  while ((m = RE_CODE.exec(code))) {
    out += esc(code.slice(last, m.index));
    let cls = '';
    if (m[1]) cls = 'tk-com';
    else if (m[2]) cls = 'tk-str';
    else if (m[3]) cls = 'tk-ann';
    else if (m[4]) cls = 'tk-num';
    else if (m[5]) {
      const w = m[5];
      if (KW.has(w)) cls = 'tk-kw';
      else if (/^[A-Z]/.test(w)) cls = 'tk-type';
      else if (code[RE_CODE.lastIndex] === '(' || code.slice(RE_CODE.lastIndex, RE_CODE.lastIndex + 2) === ' {') cls = 'tk-fn';
    }
    out += cls ? `<span class="${cls}">${esc(m[0])}</span>` : esc(m[0]);
    last = RE_CODE.lastIndex;
  }
  return out + esc(code.slice(last));
}
function langOf(el) {
  for (const c of ['kt', 'java', 'cpp', 'xml']) if (el.classList.contains(c)) return c;
  return 'kt';
}
function paint(el) { el.innerHTML = highlight(el.textContent, langOf(el)); }
function setCode(id, text) { const el = $(id); if (el) { el.textContent = text; paint(el); } }

$$('.code').forEach((box) => {
  const codeEl = box.querySelector('pre code');
  if (!codeEl) return;
  paint(codeEl);
  const file = box.dataset.file;
  if (file) {
    const head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = `<span>${esc(file)}</span>`;
    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.addEventListener('click', () => {
      const text = codeEl.textContent;
      const done = () => { btn.textContent = 'Đã copy ✓'; setTimeout(() => (btn.textContent = 'Copy'), 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
      else fallbackCopy(text, done);
    });
    head.appendChild(btn);
    box.insertBefore(head, box.firstChild);
  }
});
function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
  ta.remove();
}

/* ---------------------------------------------------------
   Theme, sidebar, progress, scrollspy
--------------------------------------------------------- */
const themes = ['auto', 'light', 'dark'];
const themeNames = { auto: 'Tự động', light: 'Sáng', dark: 'Tối' };
let theme = store.get('w05-theme', 'auto');
function applyTheme() {
  if (theme === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', theme);
  $('themeLabel').textContent = themeNames[theme];
}
applyTheme();
$('themeBtn').addEventListener('click', () => {
  theme = themes[(themes.indexOf(theme) + 1) % themes.length];
  store.set('w05-theme', theme); applyTheme();
});

const sidebar = $('sidebar');
$('menuBtn').addEventListener('click', () => sidebar.classList.toggle('open'));
$$('.sidebar a').forEach((a) => a.addEventListener('click', () => sidebar.classList.remove('open')));

const links = $$('.sidebar a');
const visited = new Set(store.get('w05-visited', []));
links.forEach((a) => { if (visited.has(a.getAttribute('href'))) a.classList.add('done'); });
const sections = $$('section.chapter');
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const href = '#' + e.target.id;
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === href));
    if (!visited.has(href)) {
      visited.add(href);
      store.set('w05-visited', Array.from(visited));
      const a = links.find((l) => l.getAttribute('href') === href);
      if (a) a.classList.add('done');
    }
  });
}, { rootMargin: '-30% 0px -60% 0px' });
sections.forEach((s) => spy.observe(s));

window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
  $('progress').style.width = (p * 100).toFixed(1) + '%';
  $('backTop').classList.toggle('show', h.scrollTop > 800);
}, { passive: true });
$('backTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------------------------------------------------------
   Shared helpers: fake photos (SVG)
--------------------------------------------------------- */
function photoSVG(seed, w = 300, h = 200) {
  const r = (n) => { const x = Math.sin(seed * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
  const hue = Math.floor(r(1) * 360);
  const sky1 = `hsl(${hue},70%,72%)`, sky2 = `hsl(${(hue + 40) % 360},70%,88%)`;
  const m1 = `hsl(${(hue + 180) % 360},35%,${30 + r(2) * 20}%)`, m2 = `hsl(${(hue + 200) % 360},30%,${18 + r(3) * 15}%)`;
  const sx = 40 + r(4) * (w - 80), sy = 30 + r(5) * 40;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${sx}" cy="${sy}" r="${14 + r(6) * 14}" fill="#fff6c9" opacity=".9"/>
<path d="M0 ${h * .7} L${w * .25} ${h * (.35 + r(7) * .2)} L${w * .5} ${h * .65} L${w * .72} ${h * (.3 + r(8) * .2)} L${w} ${h * .6} L${w} ${h} L0 ${h}Z" fill="${m1}"/>
<path d="M0 ${h * .85} L${w * .35} ${h * .62} L${w * .6} ${h * .82} L${w} ${h * .7} L${w} ${h} L0 ${h}Z" fill="${m2}"/></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* ---------------------------------------------------------
   2. Imperative vs declarative
--------------------------------------------------------- */
(function () {
  const inp = $('declInput'), out = $('declOut'), li = $('logImp'), ld = $('logDec');
  if (!inp) return;
  addLog(li, '1. setContentView(R.layout...)'); addLog(li, '2. findViewById(nameEditText)'); addLog(li, '3. findViewById(greetingTextView)'); addLog(li, '4. addTextChangedListener(...)');
  addLog(ld, 'name = "World" (state)'); addLog(ld, 'Greeting(name) được compose');
  inp.addEventListener('input', () => {
    out.textContent = `Hello, ${inp.value}!`;
    addLog(li, `afterTextChanged → greetingTextView.setText("Hello, ${inp.value}!")`);
    addLog(ld, `onValueChange → name = "${inp.value}" ⇒ recompose Greeting`);
  });
})();

/* ---------------------------------------------------------
   3. Three phases
--------------------------------------------------------- */
(function () {
  const stage = $('phaseStage'), note = $('phaseNote');
  if (!stage) return;
  const nodes = [
    { n: 'Column', x: 0, y: 0, w: 200, h: 100, pad: true },
    { n: 'Text("Nghia")', x: 16, y: 16, w: 60, h: 22 },
    { n: 'Row', x: 16, y: 44, w: 168, h: 40 },
    { n: 'Button "Follow"', x: 16, y: 46, w: 86, h: 36 },
    { n: 'Button "Chat"', x: 108, y: 46, w: 70, h: 36 }
  ];
  const notes = {
    1: 'Composition: chạy Profile() → Column() → Text() → Row() → Button()… và ghi lại thành CÂY node. Chưa có kích thước, chưa có pixel nào.',
    2: 'Layout: đi từ gốc xuống: cha hỏi con “cần bao nhiêu chỗ?” (measure), rồi đặt con vào toạ độ (x, y) (place). Mỗi node chỉ được đo 1 lần.',
    3: 'Drawing: duyệt cây, vẽ nền, chữ, bo góc… lên Canvas → pixel thật trên màn hình.'
  };
  function show(p) {
    $$('#phaseCards .phase').forEach((c) => c.classList.toggle('on', +c.dataset.p === p));
    note.textContent = notes[p];
    if (p === 1) {
      stage.innerHTML = `<div style="padding:14px;font-family:var(--mono);font-size:12px;line-height:1.9;color:#333">
        Profile<br>└─ Column<br>&nbsp;&nbsp;&nbsp;├─ Text("Nghia")<br>&nbsp;&nbsp;&nbsp;└─ Row<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├─ Button → Text("Follow")<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└─ Button → Text("Chat")</div>`;
    } else if (p === 2) {
      stage.innerHTML = nodes.map((o) => `<div style="position:absolute;left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;border:1.5px dashed ${o.pad ? '#999' : '#6750a4'};font-size:9px;color:#6750a4;padding:1px 3px;line-height:1.2">${o.pad ? '' : esc(o.n) + '<br>'}(${o.x},${o.y}) ${o.w}×${o.h}</div>`).join('');
    } else {
      stage.innerHTML = `<div style="position:absolute;left:16px;top:16px;font-size:16px;font-weight:600;color:#1d1b20">Nghia</div>
        <div style="position:absolute;left:16px;top:46px;width:86px;height:36px;border-radius:18px;background:#6750a4;color:#fff;display:grid;place-items:center;font-size:13px">Follow</div>
        <div style="position:absolute;left:108px;top:46px;width:70px;height:36px;border-radius:18px;background:#6750a4;color:#fff;display:grid;place-items:center;font-size:13px">Chat</div>`;
    }
  }
  $$('[data-ph]').forEach((b) => b.addEventListener('click', () => show(+b.dataset.ph)));
  $('phaseAuto').addEventListener('click', () => { show(1); setTimeout(() => show(2), 1400); setTimeout(() => show(3), 2800); });
  show(1);
})();

/* ---------------------------------------------------------
   4.1 Recomposition visualiser
--------------------------------------------------------- */
(function () {
  const btn = $('recBtn'), log = $('recLog');
  if (!btn) return;
  let count = 0;
  const all = ['nScreen', 'nHeader', 'nCounter', 'nList', 'nButton', 'nText'];
  const hot = ['nCounter', 'nButton', 'nText'];
  all.forEach((id) => { $(id).querySelector('small').textContent = 'composed (lần đầu)'; });
  addLog(log, 'Composition đầu tiên: tạo toàn bộ cây.');
  btn.addEventListener('click', () => {
    count++;
    btn.textContent = `Clicked ${count} times`;
    addLog(log, `1. onClick → count++    2. count: ${count - 1} → ${count}, State báo Compose`);
    addLog(log, `3. Re-run Counter(), Button, Text    4. Header, FruitList: skipped`);
    all.forEach((id) => {
      const n = $(id), isHot = hot.includes(id);
      n.classList.toggle('flash', isHot);
      n.querySelector('small').textContent = isHot ? 'recomposed ✓' : 'skipped';
    });
    setTimeout(() => hot.forEach((id) => $(id).classList.remove('flash')), 700);
  });
})();

/* ---------------------------------------------------------
   4.2 State declarations simulator
--------------------------------------------------------- */
(function () {
  const cells = $$('#stateTable td.val'), log = $('stLog');
  if (!cells.length) return;
  let internal = [0, 0, 0, 0], shown = [0, 0, 0, 0];
  function render(changed, resetIdx = []) {
    cells.forEach((c, i) => {
      c.textContent = shown[i];
      c.classList.remove('bump', 'reset'); void c.offsetWidth;
      if (changed.includes(i)) c.classList.add('bump');
      if (resetIdx.includes(i)) c.classList.add('reset');
    });
  }
  $('stClick').addEventListener('click', () => {
    internal[0]++;                       // plain var: increments, nobody knows
    // mutableStateOf w/o remember: triggers recomposition which recreates state = 0
    internal[1] = 0;
    internal[2]++; internal[3]++;
    shown = [shown[0], 0, internal[2], internal[3]];
    render([2, 3], [1]);
    addLog(log, `Bấm: [1] count=${internal[0]} trong RAM nhưng UI vẫn ${shown[0]} · [2] recompose tạo lại mutableStateOf(0) → 0 · [3][4] = ${internal[2]}`);
  });
  $('stRecomp').addEventListener('click', () => {
    internal[0] = 0; internal[1] = 0;
    shown = [0, 0, internal[2], internal[3]];
    render([], [0, 1]);
    addLog(log, 'Cha recompose: hàm chạy lại từ đầu → [1][2] khởi tạo lại = 0; remember/rememberSaveable trả về object cũ.');
  });
  $('stRotate').addEventListener('click', () => {
    internal = [0, 0, 0, internal[3]];
    shown = [0, 0, 0, internal[3]];
    render([], [0, 1, 2]);
    addLog(log, 'Xoay màn hình: Activity bị huỷ & tạo lại → chỉ rememberSaveable (lưu trong Bundle) còn giữ giá trị.');
  });
  $('stReset').addEventListener('click', () => { internal = [0, 0, 0, 0]; shown = [0, 0, 0, 0]; render([]); log.innerHTML = ''; });
})();

/* ---------------------------------------------------------
   5. Hoisting
--------------------------------------------------------- */
(function () {
  const inp = $('hoInput');
  if (!inp) return;
  inp.addEventListener('input', () => {
    const v = inp.value;
    $('hoMid').textContent = `⬆ onNameChange("${v}")  →  name = "${v}"  →  ⬇ NameField(name = "${v}")`;
    $('arUp').classList.add('go');
    setTimeout(() => { $('arUp').classList.remove('go'); $('arDown').classList.add('go'); $('hoName').textContent = v; }, 220);
    setTimeout(() => $('arDown').classList.remove('go'), 520);
  });
})();

/* ---------------------------------------------------------
   6.1 Text playground
--------------------------------------------------------- */
(function () {
  const out = $('tOut');
  if (!out) return;
  const colors = { Red: '#e00', Blue: '#1a3fe0', Black: '#111', Magenta: '#d0d' };
  function upd() {
    const mono = $('tMono').checked, it = $('tItalic').checked, b = $('tBold').checked, u = $('tUnder').checked;
    const color = $('tColor').value, align = $('tAlign').value, size = $('tSize').value, lines = $('tLines').value;
    $('tSizeV').textContent = size;
    Object.assign(out.style, {
      fontFamily: mono ? 'var(--mono)' : 'Roboto, sans-serif', fontStyle: it ? 'italic' : 'normal', fontWeight: b ? '700' : '400',
      textDecoration: u ? 'underline' : 'none', color: colors[color], textAlign: { Center: 'center', Start: 'left', End: 'right' }[align],
      fontSize: size + 'px', display: '-webkit-box', webkitBoxOrient: 'vertical', overflow: 'hidden',
      webkitLineClamp: lines === 'Int.MAX_VALUE' ? 'unset' : lines
    });
    const L = ['Text(', '    text = "Hello, we are _underscore ! Nice to meet you all !",'];
    if (mono) L.push('    fontFamily = FontFamily.Monospace,');
    L.push(`    fontSize = ${size}.sp,`);
    if (it) L.push('    fontStyle = FontStyle.Italic,');
    if (b) L.push('    fontWeight = FontWeight.Bold,');
    if (u) L.push('    textDecoration = TextDecoration.Underline,');
    L.push(`    color = Color.${color},`, `    textAlign = TextAlign.${align},`, '    overflow = TextOverflow.Ellipsis,', `    maxLines = ${lines}`, ')');
    setCode('tCode', L.join('\n'));
  }
  ['tMono', 'tItalic', 'tBold', 'tUnder', 'tColor', 'tAlign', 'tSize', 'tLines'].forEach((id) => $(id).addEventListener('input', upd));
  upd();
})();

/* ---------------------------------------------------------
   6.2 TextField
--------------------------------------------------------- */
(function () {
  const a = $('tf1'), b = $('tf2'), c = $('tf3'), log = $('tfLog');
  if (!a) return;
  addLog(log, 'Slide khai báo 1 biến top-level outputText dùng chung cho cả TextField và OutlinedTextField → gõ ô này, ô kia cũng đổi theo!');
  function sync(src, other) {
    const v = src.value;
    other.value = v;
    $('tfVal').textContent = v;
    addLog(log, `onValueChange("${v}") → outputText.value = "${v}" → recompose cả 2 ô`);
  }
  a.addEventListener('input', () => sync(a, b));
  b.addEventListener('input', () => sync(b, a));
  c.addEventListener('input', () => {
    const typed = c.value;
    c.value = '';
    addLog(log, `Ô 3: onValueChange("${typed}") bị bỏ qua → value vẫn "" → recompose vẽ lại ô trống`);
  });
})();

/* ---------------------------------------------------------
   6.3 Buttons
--------------------------------------------------------- */
$$('#demo-btn [data-log]').forEach((b) => b.addEventListener('click', () => addLog($('btnLog'), `I/Button: Clicked ! (${b.dataset.log})`, 6)));

/* ---------------------------------------------------------
   6.4 TriStateCheckbox
--------------------------------------------------------- */
(function () {
  const box = $('triBox');
  if (!box) return;
  let child = [false, false, false];
  function parent() { return child.every(Boolean) ? 'On' : child.some(Boolean) ? 'Indeterminate' : 'Off'; }
  function render() {
    const p = parent();
    const pBox = p === 'On' ? '<div class="m-box on">✓</div>' : p === 'Indeterminate' ? '<div class="m-box ind">−</div>' : '<div class="m-box"></div>';
    box.innerHTML = `<div class="m-check" data-i="-1">${pBox}<span>Select all</span></div>` +
      child.map((c, i) => `<div class="m-check" data-i="${i}" style="padding-left:6px">${c ? '<div class="m-box on">✓</div>' : '<div class="m-box"></div>'}<span>Option ${i + 1}</span></div>`).join('');
    $('triState').textContent = '[' + child.join(', ') + ']';
    $('triParent').textContent = p;
    $$('.m-check', box).forEach((el) => el.addEventListener('click', () => {
      const i = +el.dataset.i;
      if (i < 0) { const ns = parent() !== 'On'; child = child.map(() => ns); } else child[i] = !child[i];
      render();
    }));
  }
  render();
})();

/* ---------------------------------------------------------
   6.5 Radio
--------------------------------------------------------- */
(function () {
  const box = $('radioBox');
  if (!box) return;
  let sel = 'First';
  function render() {
    box.innerHTML = ['First', 'Second', 'Third'].map((v) => `<div class="m-check" data-v="${v}"><div class="m-radio ${sel === v ? 'on' : ''}"></div>${v}</div>`).join('');
    $('radioVal').textContent = sel;
    $$('.m-check', box).forEach((el) => el.addEventListener('click', () => { sel = el.dataset.v; render(); }));
  }
  render();
})();

/* ---------------------------------------------------------
   6.7 contentScale
--------------------------------------------------------- */
(function () {
  const box = $('scaleBox');
  if (!box) return;
  const src = photoSVG(7, 300, 150);
  const modes = [['Crop', 'cover'], ['Fit', 'contain'], ['FillBounds', 'fill'], ['Inside', 'scale-down']];
  box.innerHTML = modes.map(([n, f]) => `<div style="text-align:center"><div style="width:120px;height:120px;border:2px dashed #999;background:#f3f0f7;border-radius:6px;overflow:hidden"><img src="${src}" alt="" style="width:100%;height:100%;object-fit:${f};display:block"></div><code>ContentScale.${n}</code></div>`).join('');
})();

/* ---------------------------------------------------------
   6.8 Coil states
--------------------------------------------------------- */
(function () {
  const box = $('coilBox'), log = $('coilLog');
  if (!box) return;
  let timer;
  function load(ok) {
    clearTimeout(timer);
    box.innerHTML = '<div style="width:36px;height:36px;border:4px solid #e0d7ef;border-top-color:#6750a4;border-radius:50%;animation:spin 0.8s linear infinite"></div>';
    addLog(log, 'state = Loading → CircularProgressIndicator()');
    timer = setTimeout(() => {
      if (ok) { box.innerHTML = `<img src="${photoSVG(Math.floor(Math.random() * 99), 300, 200)}" alt="" style="width:100%;height:100%;object-fit:cover;animation:fadein .6s">`; addLog(log, 'state = Success → Image(painter) (crossfade)'); }
      else { box.innerHTML = '<span style="color:#b3261e">Failed to load image</span>'; addLog(log, 'state = Error → Text("Failed to load image")'); }
    }, 1300);
  }
  const st = document.createElement('style');
  st.textContent = '@keyframes spin{to{transform:rotate(360deg)}}@keyframes fadein{from{opacity:0}}';
  document.head.appendChild(st);
  $('coilOk').addEventListener('click', () => load(true));
  $('coilErr').addEventListener('click', () => load(false));
})();

/* ---------------------------------------------------------
   7.2 Modifier order
--------------------------------------------------------- */
(function () {
  const list = $('modList'), stage = $('modStage');
  if (!list) return;
  const DEF = ['padding(32.dp)', 'background(Color.Green)', 'padding(16.dp)'];
  let mods = DEF.slice();
  function wrap(m, inner) {
    let style = 'display:inline-block;';
    let mm;
    if ((mm = m.match(/^padding\((\d+)/))) style += `padding:${mm[1]}px;`;
    else if (m.includes('Color.Green') && m.startsWith('background')) style += 'background:#22dd22;';
    else if (m.includes('Color.Blue') && m.startsWith('background')) style += 'background:#3b6ef5;';
    else if (m.startsWith('border')) style += 'border:3px solid red;';
    else if (m.startsWith('clip')) style += 'border-radius:16px;overflow:hidden;';
    return `<div style="${style}">${inner}</div>`;
  }
  function render() {
    list.innerHTML = '<div class="note" style="font-family:var(--mono)">Text("Padding and margin!", Modifier</div>' + mods.map((m, i) =>
      `<div class="mod-item"><span>.${esc(m)}</span><button data-a="up" data-i="${i}" title="Lên">▲</button><button data-a="down" data-i="${i}" title="Xuống">▼</button><button data-a="del" data-i="${i}" title="Bỏ">✕</button></div>`).join('') +
      '<div class="note" style="font-family:var(--mono)">)</div>';
    let html = '<span style="font-family:Roboto;font-size:14px;color:#111;white-space:nowrap">Padding and margin!</span>';
    for (let i = mods.length - 1; i >= 0; i--) html = wrap(mods[i], html);
    stage.innerHTML = html;
    $$('button', list).forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.i, a = b.dataset.a;
      if (a === 'del') mods.splice(i, 1);
      if (a === 'up' && i > 0) [mods[i - 1], mods[i]] = [mods[i], mods[i - 1]];
      if (a === 'down' && i < mods.length - 1) [mods[i + 1], mods[i]] = [mods[i], mods[i + 1]];
      render();
    }));
  }
  $('modAddBtn').addEventListener('click', () => { mods.push($('modAdd').value); render(); });
  $('modResetBtn').addEventListener('click', () => { mods = DEF.slice(); render(); });
  render();
})();

/* ---------------------------------------------------------
   7.3 fillMax fraction
--------------------------------------------------------- */
(function () {
  const fw = $('fw'), fh = $('fh'), box = $('sizeBox');
  if (!fw) return;
  function upd() {
    const w = (+fw.value).toFixed(2).replace(/0$/, ''), h = (+fh.value).toFixed(2).replace(/0$/, '');
    $('fwV').textContent = w; $('fhV').textContent = h;
    box.style.width = fw.value * 100 + '%'; box.style.height = fh.value * 100 + '%';
    setCode('sizeCode', `Text(\n    text = "Text with fraction",\n    color = Color.White,\n    modifier = Modifier\n        .background(Color.Green)\n        .fillMaxWidth(${w}f)    // ${Math.round(fw.value * 100)}% bề rộng cha\n        .fillMaxHeight(${h}f)   // ${Math.round(fh.value * 100)}% chiều cao cha\n)`);
  }
  fw.addEventListener('input', upd); fh.addEventListener('input', upd); upd();
})();

/* ---------------------------------------------------------
   7.4 alpha rotate scale
--------------------------------------------------------- */
(function () {
  const a = $('aA'), r = $('aR'), s = $('aS'), box = $('arsBox');
  if (!a) return;
  function upd() {
    $('aAV').textContent = (+a.value).toFixed(2); $('aRV').textContent = r.value; $('aSV').textContent = (+s.value).toFixed(1);
    box.style.opacity = a.value; box.style.transform = `rotate(${r.value}deg) scale(${s.value})`;
    setCode('arsCode', `Box(\n    Modifier\n        .rotate(${r.value}f)\n        .scale(${(+s.value).toFixed(1)}f)\n        .alpha(${(+a.value).toFixed(2)}f)\n        .size(250.dp)\n        .background(Color.Red)\n)`);
  }
  [a, r, s].forEach((x) => x.addEventListener('input', upd)); upd();
})();

/* ---------------------------------------------------------
   7.5 weight
--------------------------------------------------------- */
(function () {
  const row = $('weightRow');
  if (!row) return;
  const cols = ['#e53935', '#1e40ff', '#22c55e'];
  function upd() {
    const w = [+$('w1').value || 0, +$('w2').value || 0, +$('w3').value || 0];
    const fixed = $('w3fixed').checked;
    const sum = fixed ? w[0] + w[1] : w[0] + w[1] + w[2];
    row.innerHTML = w.map((x, i) => {
      if (fixed && i === 2) return `<div style="width:60px;flex:none;background:${cols[i]};color:#111;display:grid;place-items:center">60.dp</div>`;
      const pct = sum ? (x / sum * 100) : 0;
      return `<div style="flex:${x} 1 0;min-width:0;background:${cols[i]};color:${i === 2 ? '#111' : '#fff'};display:grid;place-items:center;white-space:nowrap;overflow:hidden">w=${x} (${pct.toFixed(0)}%)</div>`;
    }).join('');
    $('weightNote').textContent = fixed
      ? `View3 có kích thước cố định được đo TRƯỚC; phần còn lại chia cho View1:View2 theo tỉ lệ ${w[0]}:${w[1]}.`
      : `Tổng = ${w.join(' + ')} = ${sum}. Mỗi view nhận weight/tổng phần bề rộng.`;
  }
  ['w1', 'w2', 'w3', 'w3fixed'].forEach((id) => $(id).addEventListener('input', upd)); upd();
})();

/* ---------------------------------------------------------
   8.2 Arrangement playground
--------------------------------------------------------- */
(function () {
  const stage = $('arStage');
  if (!stage) return;
  const jc = { Start: 'flex-start', Center: 'center', End: 'flex-end', SpaceBetween: 'space-between', SpaceAround: 'space-around', SpaceEvenly: 'space-evenly', spacedBy: 'flex-start', Weight: 'flex-start' };
  const ai = { start: 'flex-start', center: 'center', end: 'flex-end' };
  function upd() {
    const L = $('arLayout').value, A = $('arArr').value, Al = $('arAlign').value;
    const isCol = L === 'Column';
    stage.className = 'flexbox' + (isCol ? ' col' : '');
    stage.style.justifyContent = jc[A];
    stage.style.alignItems = ai[Al];
    stage.style.gap = A === 'spacedBy' ? '8px' : '0';
    stage.style.minHeight = isCol ? '220px' : '84px';
    stage.innerHTML = ['A', 'B', 'C'].map((x) => `<div class="it" style="${A === 'Weight' ? 'flex:1;' : ''}">${x}</div>`).join('');
    let arrK;
    if (A === 'spacedBy') arrK = 'Arrangement.spacedBy(8.dp)';
    else if (A === 'Weight') arrK = null;
    else if (isCol && A === 'Start') arrK = 'Arrangement.Top';
    else if (isCol && A === 'End') arrK = 'Arrangement.Bottom';
    else arrK = 'Arrangement.' + A;
    const alK = isCol ? { start: 'Alignment.Start', center: 'Alignment.CenterHorizontally', end: 'Alignment.End' }[Al]
      : { start: 'Alignment.Top', center: 'Alignment.CenterVertically', end: 'Alignment.Bottom' }[Al];
    const lines = [`${L}(`, `    modifier = Modifier.${isCol ? 'fillMaxHeight()' : 'fillMaxWidth()'}.background(Color.Blue),`];
    if (arrK) lines.push(`    ${isCol ? 'verticalArrangement' : 'horizontalArrangement'} = ${arrK},`);
    lines.push(`    ${isCol ? 'horizontalAlignment' : 'verticalAlignment'} = ${alK}`, ') {');
    ['A', 'B', 'C'].forEach((x) => lines.push(A === 'Weight' ? `    Item("${x}", Modifier.weight(1f))` : `    Item("${x}")`));
    lines.push('}');
    setCode('arCode', lines.join('\n'));
    $('arCss').textContent = `CSS tương đương: display:flex; flex-direction:${isCol ? 'column' : 'row'}; justify-content:${jc[A]}; align-items:${ai[Al]};${A === 'spacedBy' ? ' gap:8px;' : ''}${A === 'Weight' ? ' (mỗi item flex:1)' : ''}`;
  }
  ['arLayout', 'arArr', 'arAlign'].forEach((id) => $(id).addEventListener('input', upd)); upd();
})();

/* ---------------------------------------------------------
   8.3 Box align
--------------------------------------------------------- */
(function () {
  const stage = $('boxStage');
  if (!stage) return;
  const names = [['TopStart', 'TopCenter', 'TopEnd'], ['CenterStart', 'Center', 'CenterEnd'], ['BottomStart', 'BottomCenter', 'BottomEnd']];
  let pos = [0, 0];
  function render() {
    const [r, c] = pos;
    const pct = (i) => ['0%', '50%', '100%'][i];
    const tr = (i) => ['0', '-50%', '-100%'][i];
    stage.innerHTML =
      `<div style="position:absolute;left:50%;top:50%;width:50px;height:50px;background:red;transform:translate(-50%,-50%)"></div>
       <div style="position:absolute;right:0;bottom:0;width:50px;height:50px;background:#0f0"></div>
       <div style="position:absolute;left:${pct(c)};top:${pct(r)};width:50px;height:50px;background:blue;transform:translate(${tr(c)},${tr(r)});transition:all .25s;z-index:1"></div>` +
      names.map((row, ri) => row.map((n, ci) => `<div data-r="${ri}" data-c="${ci}" title="Alignment.${n}" style="position:absolute;left:${ci * 33.33}%;top:${ri * 33.33}%;width:33.33%;height:33.33%;cursor:pointer;z-index:2;outline:1px dashed rgba(0,0,0,.08)"></div>`).join('')).join('');
    $$('[data-r]', stage).forEach((el) => el.addEventListener('click', () => { pos = [+el.dataset.r, +el.dataset.c]; render(); }));
    setCode('boxCode', `@Composable\nfun BoxArrangement() {\n    Box(\n        modifier = Modifier.fillMaxHeight().fillMaxWidth()\n            .background(Color.LightGray)\n    ) {\n        Box(Modifier.size(100.dp).background(Color.Blue)\n            .align(Alignment.${names[r][c]}))          // ← bấm vào điện thoại để đổi\n        Box(Modifier.size(100.dp).background(Color.Red)\n            .align(Alignment.Center))\n        Box(Modifier.size(100.dp).background(Color.Green)\n            .align(Alignment.BottomEnd))\n    }\n}`);
  }
  render();
})();

/* ---------------------------------------------------------
   8.5 ConstraintLayout
--------------------------------------------------------- */
(function () {
  const stage = $('clStage');
  if (!stage) return;
  const codes = {
    1: `@Composable
fun SimpleConstraintLayout01() {
    ConstraintLayout(modifier = Modifier.fillMaxSize()) {
        val (box1, box2) = createRefs()

        Box(Modifier.size(100.dp).background(Color.Blue)
            .constrainAs(box1) {
                top.linkTo(parent.top)
                start.linkTo(parent.start)
            })

        Box(Modifier.size(100.dp).background(Color.Red)
            .constrainAs(box2) {
                top.linkTo(parent.top, margin = 160.dp)
                end.linkTo(parent.end)
                start.linkTo(parent.start)     // start + end → nằm giữa
            })
    }
}`,
    2: `@Composable
fun SimpleConstraintLayout02() {
    ConstraintLayout(modifier = Modifier.fillMaxSize()) {
        val (box1, box2) = createRefs()

        Box(Modifier.size(100.dp).background(Color.Blue)
            .constrainAs(box1) {
                top.linkTo(parent.top)
                start.linkTo(parent.start)
                end.linkTo(parent.end)         // giữa theo chiều ngang
            })

        Box(Modifier.size(100.dp).background(Color.Red)
            .constrainAs(box2) {
                top.linkTo(box1.bottom, margin = 106.dp)  // dưới box1 106dp
                end.linkTo(box1.end)                       // thẳng mép phải box1
            })
    }
}`,
    3: `@Composable
fun SimpleConstraintLayout03() {
    ConstraintLayout(modifier = Modifier.fillMaxSize()) {
        val (box1, box2) = createRefs()

        val startGuideline  = createGuidelineFromStart(0.1f)   // 10% bề rộng
        val endGuideline    = createGuidelineFromEnd(0.2f)     // 20% từ phải
        val topGuideline    = createGuidelineFromTop(16.dp)
        val bottomGuideline = createGuidelineFromBottom(66.dp)

        Box(Modifier.size(100.dp).background(Color.Blue)
            .constrainAs(box1) {
                top.linkTo(topGuideline)
                start.linkTo(startGuideline)
            })

        Box(Modifier.size(100.dp).background(Color.Red)
            .constrainAs(box2) {
                end.linkTo(endGuideline)
                bottom.linkTo(bottomGuideline)
            })
    }
}`
  };
  const notes = {
    1: 'box1 neo góc trên-trái. box2 neo cả start & end vào parent → căn giữa ngang; cách đỉnh 160dp.',
    2: 'box1 căn giữa ngang ở đỉnh. box2 neo vào box1: top = box1.bottom + 106dp, end = box1.end → nằm ngay dưới box1.',
    3: 'Guideline là đường dẫn vô hình (nét đen trong hình). Box neo vào guideline thay vì vào parent.'
  };
  function render(n) {
    $$('#demo-cl [data-cl]').forEach((b) => b.classList.toggle('primary', +b.dataset.cl === n));
    setCode('clCode', codes[n]); $('clNote').textContent = notes[n];
    const W = stage.clientWidth || 200, H = stage.clientHeight || 358, S = 50;
    const box = (x, y, c) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${S}px;height:${S}px;background:${c};transition:all .3s"></div>`;
    const line = (x, y, w, h) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#111"></div>`;
    if (n === 1) stage.innerHTML = box(0, 0, 'blue') + box((W - S) / 2, 80, 'red');
    if (n === 2) stage.innerHTML = box((W - S) / 2, 0, 'blue') + box((W - S) / 2, S + 53, 'red');
    if (n === 3) {
      const sx = W * 0.1, ex = W * 0.8, ty = 8, by = H - 33;
      stage.innerHTML = line(sx, 0, 2, H) + line(ex, 0, 2, H) + line(0, ty, W, 2) + line(0, by, W, 2) + box(sx, ty, 'blue') + box(ex - S, by - S, 'red');
    }
  }
  $$('#demo-cl [data-cl]').forEach((b) => b.addEventListener('click', () => render(+b.dataset.cl)));
  requestAnimationFrame(() => render(1));
})();

/* ---------------------------------------------------------
   9. Scaffold builder
--------------------------------------------------------- */
(function () {
  const scr = $('scScreen');
  if (!scr) return;
  let drawerOpen = false;
  function render() {
    const top = $('scTop').checked, bot = $('scBottom').checked, fab = $('scFab').checked, dr = $('scDrawer').checked, pad = $('scPad').checked;
    const body = `<div class="body" style="${!pad && top ? 'margin-top:-50px;' : ''}">${Array.from({ length: 12 }, (_, i) => `List item number ${i + 1}`).join('<br>')}</div>`;
    scr.innerHTML = `<div class="status"><span>9:41</span><span>▮</span></div>` +
      (top ? `<div class="m-topbar" style="position:relative;z-index:1;background:#eaddff">${dr ? '<span id="scMenu" style="cursor:pointer">☰</span>' : '<span>←</span>'}<span style="flex:1">My App</span><span>⋮</span></div>` : '') +
      body +
      (bot ? `<div class="bottom"><span>✓</span><span>✎</span><span>🎤</span><span>🖼</span></div>` : '') +
      (fab ? `<div class="m-fab" id="scFabBtn" style="${bot ? 'bottom:6px' : ''}">+</div>` : '') +
      (dr ? `<div class="drawer ${drawerOpen ? 'open' : ''}" id="scDrawerEl"><div class="sheet"><div style="font-size:20px;margin:4px 8px 12px">Menu</div><div style="height:1px;background:#ccc;margin-bottom:8px"></div><div class="ditem sel">🏠 Home</div><div class="ditem">⚙ Settings</div></div><div class="scrim" id="scScrim"></div></div>` : '');
    const toggle = () => { drawerOpen = !drawerOpen; const d = $('scDrawerEl'); if (d) d.classList.toggle('open', drawerOpen); };
    if ($('scMenu')) $('scMenu').addEventListener('click', toggle);
    if ($('scFabBtn') && dr) $('scFabBtn').addEventListener('click', toggle);
    if ($('scScrim')) $('scScrim').addEventListener('click', toggle);

    const L = [];
    if (dr) L.push('val drawerState = rememberDrawerState(DrawerValue.Closed)', 'val scope = rememberCoroutineScope()', '', 'ModalNavigationDrawer(', '    drawerState = drawerState,', '    drawerContent = { ModalDrawerSheet { /* Home, Settings */ } }', ') {');
    const ind = dr ? '    ' : '';
    L.push(ind + 'Scaffold(');
    if (top) L.push(ind + '    topBar = { TopAppBar(title = { Text("My App") }' + (dr ? ', navigationIcon = { /* ☰ */ }' : '') + ') },');
    if (bot) L.push(ind + '    bottomBar = { BottomAppBar(actions = { /* icons */ }) },');
    if (fab) L.push(ind + '    floatingActionButton = {', ind + '        FloatingActionButton(onClick = {' + (dr ? ' scope.launch { drawerState.open() } ' : ' ') + '}) {', ind + '            Icon(Icons.Filled.Add, "Add")', ind + '        }', ind + '    }');
    L.push(ind + ') { innerPadding ->');
    L.push(ind + (pad ? '    LazyColumn(Modifier.padding(innerPadding)) { /* ... */ }' : '    LazyColumn { /* ... */ }   // ⚠ quên innerPadding → bị TopBar che'));
    L.push(ind + '}');
    if (dr) L.push('}');
    setCode('scCode', L.join('\n'));
  }
  ['scTop', 'scBottom', 'scFab', 'scDrawer', 'scPad'].forEach((id) => $(id).addEventListener('input', render));
  render();
})();

/* ---------------------------------------------------------
   10.3 Lazy virtualisation
--------------------------------------------------------- */
(function () {
  const list = $('lzList'), log = $('lzLog');
  if (!list) return;
  const N = 10000, H = 44;
  const spacer = document.createElement('div');
  spacer.style.height = N * H + 'px';
  list.appendChild(spacer);
  const live = new Map();
  const first = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Khoa', 'Lan', 'Minh', 'Nghĩa', 'Phúc', 'Quân', 'Thảo', 'Vy'];
  const last = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Võ', 'Đặng'];
  let pending = [];
  function render() {
    const top = list.scrollTop, h = list.clientHeight;
    const from = Math.max(0, Math.floor(top / H) - 1), to = Math.min(N - 1, Math.ceil((top + h) / H));
    for (const [i, el] of live) if (i < from || i > to) { el.remove(); live.delete(i); pending.push(`dispose #${i}`); }
    for (let i = from; i <= to; i++) if (!live.has(i)) {
      const el = document.createElement('div');
      el.className = 'vrow'; el.style.top = i * H + 'px';
      const nm = `${last[i % last.length]} ${first[(i * 7) % first.length]}`;
      el.innerHTML = `<div class="av" style="background:hsl(${(i * 47) % 360},55%,55%)">${nm.split(' ').map((p) => p[0]).join('')}</div><div>#${i} ${nm}</div>`;
      list.appendChild(el); live.set(i, el); pending.push(`compose #${i}`);
    }
    $('lzCount').textContent = live.size;
  }
  let t;
  list.addEventListener('scroll', () => {
    render();
    clearTimeout(t);
    t = setTimeout(() => { if (pending.length) { addLog(log, pending.slice(-6).join(' · '), 6); pending = []; } }, 120);
  }, { passive: true });
  requestAnimationFrame(() => { render(); addLog(log, `Ban đầu chỉ compose ${live.size} item nhìn thấy (+1 dự phòng).`); pending = []; });
})();

/* ---------------------------------------------------------
   10.6 Fruit list
--------------------------------------------------------- */
(function () {
  const box = $('fruitList');
  if (!box) return;
  const fruits = [['Apple', '🍎'], ['Orange', '🍊'], ['Banana', '🍌'], ['Strawberry', '🍓'], ['Mango', '🥭'], ['Grapes', '🍇'], ['Cherry', '🍒'], ['Kiwi', '🥝']];
  function render() {
    const pad = $('frPad').checked, sp = $('frSp').checked;
    box.style.padding = pad ? '8px 16px' : '0';
    box.innerHTML = fruits.map(([n, e]) => `<div style="display:flex;align-items:center;background:#063041;margin-bottom:${sp ? 4 : 0}px"><div style="width:62px;height:62px;padding:3px"><div style="width:100%;height:100%;background:#fff;display:grid;place-items:center;font-size:34px">${e}</div></div><span style="color:#fff;font-size:17px;font-weight:600;margin-left:4px">${n}</span></div>`).join('');
  }
  ['frPad', 'frSp'].forEach((id) => $(id).addEventListener('input', render)); render();
})();

/* ---------------------------------------------------------
   10.8 LazyRow
--------------------------------------------------------- */
(function () {
  const row = $('lazyRow');
  if (!row) return;
  const v = ['Marshmallow', 'Nougat', 'Oreo', 'Pie', 'Android 10', 'Android 11', 'Android 12', 'Android 13', 'Android 14', 'Android 15'];
  row.innerHTML = v.map((n, i) => `<div style="flex:none;display:flex;flex-direction:column;align-items:center;padding:8px;min-width:80px;font-size:13px"><div style="width:48px;height:48px;border-radius:50%;background:hsl(${i * 36},65%,55%);color:#fff;display:grid;place-items:center;font-weight:700;margin-bottom:6px">${n[0]}</div>${n}</div>`).join('');
})();

/* ---------------------------------------------------------
   10.9 Grid demo
--------------------------------------------------------- */
(function () {
  const stage = $('gStage');
  if (!stage) return;
  function upd() {
    const W = +$('gW').value, mode = $('gMode').value;
    $('gWV').textContent = W;
    const n = mode === 'fixed' ? 3 : Math.max(1, Math.floor(W / 128));
    stage.style.width = Math.min(W * 0.6, stage.parentElement.clientWidth - 2) + 'px';
    stage.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    stage.innerHTML = Array.from({ length: 12 }, (_, i) => `<div style="background:hsl(${(i * 29) % 360},55%,58%)">${i + 1}</div>`).join('');
    $('gNote').textContent = mode === 'fixed'
      ? `Fixed(3): luôn 3 cột, mỗi cột rộng ${(W / 3).toFixed(0)}dp — màn hình rộng thì ô to ra.`
      : `Adaptive(128.dp): ${W}dp / 128dp → ${n} cột, mỗi cột rộng ${(W / n).toFixed(0)}dp (≥ 128dp). Màn hình rộng hơn → nhiều cột hơn.`;
    setCode('gCode', `LazyVerticalGrid(\n    columns = ${mode === 'fixed' ? 'GridCells.Fixed(3)' : 'GridCells.Adaptive(minSize = 128.dp)'}\n) {\n    items(photos) { photo ->\n        PhotoItem(photo)\n    }\n}`);
  }
  ['gW', 'gMode'].forEach((id) => $(id).addEventListener('input', upd));
  window.addEventListener('resize', upd); upd();
})();

/* ---------------------------------------------------------
   10.10 Staggered
--------------------------------------------------------- */
(function () {
  const box = $('stagger');
  if (!box) return;
  function render() {
    box.innerHTML = Array.from({ length: 18 }, (_, i) => {
      const h = 40 * (1 + Math.floor(Math.random() * 3));
      return `<div style="break-inside:avoid;height:${h}px;margin-bottom:6px;border-radius:8px;background:hsl(${Math.random() * 360},60%,72%);display:grid;place-items:center;color:#222;font-weight:700;font-size:12px">${i + 1}</div>`;
    }).join('');
  }
  $('stagBtn').addEventListener('click', render); render();
})();

/* ---------------------------------------------------------
   11. Animation
--------------------------------------------------------- */
(function () {
  const b = $('animBtn'), t = $('animTxt');
  if (!b) return;
  let vis = true;
  b.addEventListener('click', () => { vis = !vis; t.style.opacity = vis ? 1 : 0; });
})();

/* ---------------------------------------------------------
   12. Nav back stack
--------------------------------------------------------- */
(function () {
  const st = $('navStack'), log = $('navLog');
  if (!st) return;
  let stack = ['first'];
  function render() { st.innerHTML = stack.map((s) => `<div>${esc(s)}</div>`).join(''); }
  $$('#demo-nav [data-nav]').forEach((b) => b.addEventListener('click', () => {
    stack.push(b.dataset.nav);
    addLog(log, `navigate("${b.dataset.nav}") → hiển thị ${b.dataset.nav}${b.dataset.nav.startsWith('form/') ? '  (khớp route "form/{id}", id = "' + b.dataset.nav.split('/')[1] + '")' : ''}`);
    render();
  }));
  $('navPop').addEventListener('click', () => {
    if (stack.length <= 1) { addLog(log, 'popBackStack() khi chỉ còn 1 màn hình → (Back hệ thống sẽ thoát app)'); return; }
    const p = stack.pop(); addLog(log, `popBackStack() → bỏ "${p}", quay về "${stack[stack.length - 1]}"`); render();
  });
  render();
})();

/* ---------------------------------------------------------
   14. Gallery mock
--------------------------------------------------------- */
(function () {
  const g = $('galGrid');
  if (!g) return;
  const N = 21;
  $('galCount').textContent = N;
  g.innerHTML = Array.from({ length: N }, (_, i) => `<img src="${photoSVG(i + 3, 160, 160)}" data-i="${i}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;cursor:pointer;display:block">`).join('');
  $$('img', g).forEach((im) => im.addEventListener('click', () => {
    const i = +im.dataset.i;
    $('galDetail').innerHTML = `<div style="text-align:center;width:100%"><img src="${photoSVG(i + 3, 300, 200)}" alt="" style="width:100%;display:block"><div style="color:#aaa;font-size:11px;margin-top:8px;font-family:var(--mono)">content://media/external/images/media/${1000 + i}</div></div>`;
  }));
})();

/* ---------------------------------------------------------
   15.8 Student app simulation
--------------------------------------------------------- */
(function () {
  const scr = $('stScreen');
  if (!scr) return;
  const CLASSES = ['19KTPM1', '19KTPM2', '19KTPM3', '20CTT1', '20CTT2'];
  let students = [
    { id: 1, fullName: 'Victoria Niego', birthday: '01/01/2000', className: '19KTPM1', gender: 'Female' },
    { id: 2, fullName: 'Dung Nguyen', birthday: '15/03/2001', className: '19KTPM2', gender: 'Male' },
    { id: 3, fullName: 'Hoang Trong Nghia', birthday: '20/11/2002', className: '20CTT1', gender: 'Male' },
    { id: 4, fullName: 'Tran Ngoc Vy', birthday: '02/09/2002', className: '20CTT2', gender: 'Female' }
  ];
  let stack = ['list'], query = '', isGrid = false, form = null, nextId = 100;
  const initials = (n) => { const p = n.trim().split(/\s+/).filter(Boolean); return !p.length ? '?' : p.length === 1 ? p[0][0].toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase(); };
  function save() {
    const j = JSON.stringify(students, null, 2);
    setCode('stJson', j);
  }
  function showStack() { $('stStack').textContent = '[' + stack.join(', ') + ']'; }
  const status = '<div class="status"><span>9:41</span><span>▮</span></div>';

  function listItems() {
    const f = students.filter((s) => s.fullName.toLowerCase().includes(query.trim().toLowerCase()));
    if (!f.length) return `<div style="padding:16px;color:#666">${students.length ? 'Không tìm thấy' : 'Chưa có sinh viên. Bấm Add student.'}</div>`;
    if (isGrid) return `<div class="st-grid">${f.map((s) => `<div class="st-item" data-id="${s.id}"><div class="st-av" style="width:44px;height:44px">${initials(s.fullName)}</div><div class="nm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%">${esc(s.fullName)}</div><div class="sub">${s.className}</div></div>`).join('')}</div>`;
    return f.map((s) => `<div class="st-item" data-id="${s.id}"><div class="st-av">${initials(s.fullName)}</div><div><div class="nm">${esc(s.fullName)}</div><div class="sub">${s.className}</div><div class="sub">${s.birthday} - ${s.gender}</div></div></div>`).join('');
  }
  function bindItems() {
    $$('.st-item', scr).forEach((el) => el.addEventListener('click', () => openForm(+el.dataset.id)));
  }
  function renderSugg() {
    const box = $('stSugg');
    const q = query.trim().toLowerCase();
    const m = q ? [...new Set(students.map((s) => s.fullName))].filter((n) => n.toLowerCase().includes(q) && n.toLowerCase() !== q).slice(0, 5) : [];
    box.style.display = m.length ? 'block' : 'none';
    box.innerHTML = m.map((n) => `<div data-n="${esc(n)}">${esc(n)}</div>`).join('');
    $$('div', box).forEach((d) => d.addEventListener('mousedown', (e) => {
      e.preventDefault();
      query = d.dataset.n; $('stQ').value = query; box.style.display = 'none'; refreshList();
    }));
  }
  function refreshList() { $('stItems').innerHTML = listItems(); bindItems(); }

  function renderList() {
    scr.innerHTML = status +
      `<div class="m-topbar" style="justify-content:center;position:relative;background:#fef7ff;font-size:20px;font-weight:500">Students<span id="stToggle" title="Đổi layout" style="position:absolute;right:14px;cursor:pointer;font-size:20px">${isGrid ? '☰' : '▦'}</span></div>
       <div style="position:relative;padding:4px 12px 6px"><div class="m-field outlined" style="margin:6px 0"><input id="stQ" placeholder="Tìm theo tên..." value="${esc(query)}" autocomplete="off"><label>🔍 Search by name</label></div><div class="sugg" id="stSugg" style="display:none;top:58px"></div></div>
       <div id="stItems" style="flex:1;overflow:auto"></div>
       <div style="padding:10px 12px"><button class="m-btn filled" id="stAdd" style="width:100%">Add student</button></div>`;
    refreshList();
    const q = $('stQ');
    q.addEventListener('input', () => { query = q.value; refreshList(); renderSugg(); });
    q.addEventListener('focus', renderSugg);
    q.addEventListener('blur', () => setTimeout(() => { const b = $('stSugg'); if (b) b.style.display = 'none'; }, 100));
    $('stToggle').addEventListener('click', () => { isGrid = !isGrid; renderList(); });
    $('stAdd').addEventListener('click', () => openForm(-1));
  }
  function openForm(id) {
    const s = students.find((x) => x.id === id);
    form = s ? { ...s, editing: true, err: false } : { id: -1, fullName: '', birthday: '', className: CLASSES[0], gender: 'Male', editing: false, err: false };
    stack.push(`form/${id}`); showStack(); renderForm();
  }
  function back() { stack.pop(); showStack(); form = null; renderList(); }
  function renderForm(dialog = false) {
    const f = form;
    scr.innerHTML = status +
      `<div class="m-topbar" style="background:#fef7ff;font-size:18px"><span id="stBack" style="cursor:pointer">←</span><span>${f.editing ? 'Student Information' : 'Add student'}</span></div>
       <div style="flex:1;overflow:auto;padding:8px 14px">
        <div class="m-field outlined" style="margin:10px 0"><input id="fName" placeholder=" " value="${esc(f.fullName)}" style="${f.err && !f.fullName.trim() ? 'border-color:#b3261e' : ''}"><label>Full name</label></div>
        ${f.err && !f.fullName.trim() ? '<div style="color:#b3261e;font-size:11px;margin:-6px 0 6px 4px">Vui lòng nhập họ tên</div>' : ''}
        <div class="m-field outlined" style="margin:14px 0"><input id="fBirth" placeholder="dd/MM/yyyy" value="${esc(f.birthday)}"><label>Birthday</label></div>
        <div style="position:relative;margin:14px 0"><div class="m-field outlined" style="margin:0"><input id="fClass" readonly value="${f.className}" style="cursor:pointer"><label>Class</label></div><span style="position:absolute;right:12px;top:14px;pointer-events:none">▾</span>
          <div class="sugg" id="fMenu" style="display:none;top:50px;left:0;right:0">${CLASSES.map((c) => `<div data-c="${c}">${c}</div>`).join('')}</div></div>
        <div style="font-size:13px;color:#49454f;margin-top:6px">Gender</div>
        <div style="display:flex;gap:12px;margin:4px 0 14px">${['Male', 'Female', 'Other'].map((g) => `<div class="m-check" data-g="${g}"><div class="m-radio ${f.gender === g ? 'on' : ''}"></div>${g}</div>`).join('')}</div>
        ${f.editing ? '<button class="m-btn" id="fDel" style="width:100%;border-radius:6px;background:#e65100;color:#fff;margin-bottom:8px">Delete</button>' : ''}
        <button class="m-btn" id="fSave" style="width:100%;border-radius:6px;background:#039be5;color:#fff">Save</button>
       </div>` +
      (dialog ? `<div style="position:absolute;inset:0;background:rgba(0,0,0,.35);display:grid;place-items:center;z-index:9"><div style="background:#f3edf7;border-radius:24px;padding:20px;width:85%"><div style="font-size:18px;margin-bottom:10px">Xoá sinh viên?</div><div style="font-size:13px;color:#49454f">Xoá "${esc(f.fullName)}" khỏi danh sách?</div><div style="text-align:right;margin-top:16px"><button class="m-btn text" id="dNo">Huỷ</button><button class="m-btn text" id="dYes">Xoá</button></div></div></div>` : '');
    $('stBack').addEventListener('click', back);
    $('fName').addEventListener('input', (e) => { f.fullName = e.target.value; });
    $('fBirth').addEventListener('input', (e) => { f.birthday = e.target.value; });
    $('fClass').addEventListener('click', () => { const m = $('fMenu'); m.style.display = m.style.display === 'none' ? 'block' : 'none'; });
    $$('#fMenu div').forEach((d) => d.addEventListener('click', () => { f.className = d.dataset.c; renderForm(); }));
    $$('[data-g]', scr).forEach((d) => d.addEventListener('click', () => { f.gender = d.dataset.g; renderForm(); }));
    if ($('fDel')) $('fDel').addEventListener('click', () => renderForm(true));
    if ($('dNo')) $('dNo').addEventListener('click', () => renderForm(false));
    if ($('dYes')) $('dYes').addEventListener('click', () => { students = students.filter((s) => s.id !== f.id); save(); back(); });
    $('fSave').addEventListener('click', () => {
      if (!f.fullName.trim()) { f.err = true; renderForm(); return; }
      const s = { id: f.editing ? f.id : nextId++, fullName: f.fullName.trim(), birthday: f.birthday.trim(), className: f.className, gender: f.gender };
      const i = students.findIndex((x) => x.id === s.id);
      if (i >= 0) students[i] = s; else students.push(s);
      save(); back();
    });
  }
  save(); showStack(); renderList();
})();

/* ---------------------------------------------------------
   15.9 Checklist
--------------------------------------------------------- */
(function () {
  const box = $('checklist');
  if (!box) return;
  const items = [
    'Nhập được họ tên, ngày sinh, lớp (dropdown), giới tính (radio)',
    'Bấm Save → sinh viên xuất hiện trong danh sách',
    'Tắt hẳn app rồi mở lại → dữ liệu vẫn còn (đã ghi students.json)',
    'Bấm vào 1 sinh viên → form hiện đúng dữ liệu cũ → sửa → Save → danh sách cập nhật',
    'Delete (có hộp thoại xác nhận) → danh sách cập nhật',
    'Gõ vào ô tìm kiếm → danh sách lọc + hiện gợi ý tên; bấm gợi ý điền vào ô',
    'Nút trên TopBar đổi qua lại grid ↔ linear',
    'Xoay màn hình: chữ đang gõ trong form và chế độ grid/list không bị mất (rememberSaveable)',
    'Không có cảnh báo “State read without remember” trong Android Studio'
  ];
  let done = store.get('w05-check', []);
  function render() {
    box.innerHTML = items.map((t, i) => `<label class="m-check" style="color:var(--text);padding:4px 0"><input type="checkbox" data-i="${i}" ${done.includes(i) ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--kt)"> ${esc(t)}</label>`).join('') +
      `<p class="note">Đã xong ${done.length}/${items.length}</p>`;
    $$('input', box).forEach((c) => c.addEventListener('change', () => {
      const i = +c.dataset.i;
      done = c.checked ? [...new Set([...done, i])] : done.filter((x) => x !== i);
      store.set('w05-check', done); render();
    }));
  }
  render();
})();

/* ---------------------------------------------------------
   16. Quiz
--------------------------------------------------------- */
(function () {
  const box = $('quiz');
  if (!box) return;
  const Q = [
    { q: 'Câu nào mô tả đúng nhất Jetpack Compose?', o: ['Một thư viện để viết XML layout nhanh hơn', 'Bộ công cụ UI declarative: UI = f(state), viết bằng Kotlin', 'Một engine game 2D cho Android', 'Một cách mới để viết Activity bằng Java'], a: 1, e: 'Compose mô tả UI bằng hàm Kotlin từ state; khi state đổi, Compose recompose phần cần thiết.' },
    { q: 'Thứ tự 3 pha khi Compose dựng một frame?', o: ['Layout → Composition → Drawing', 'Drawing → Layout → Composition', 'Composition → Layout → Drawing', 'Composition → Drawing → Layout'], a: 2, e: 'Composition (cái gì) → Layout (ở đâu) → Drawing (trông thế nào).' },
    { q: '`var count by mutableStateOf(0)` (không remember) đặt trong composable. Bấm nút count++ thì UI hiện gì?', o: ['Tăng dần 1, 2, 3…', 'Luôn 0, vì recomposition tạo lại state = 0', 'Crash ngay', 'Tăng nhưng mất khi xoay màn hình'], a: 1, e: 'Bấm làm state đổi → recompose → dòng mutableStateOf(0) chạy lại → state mới bằng 0.' },
    { q: 'Muốn giá trị sống sót qua XOAY MÀN HÌNH, dùng gì?', o: ['remember', 'mutableStateOf', 'rememberSaveable', 'val'], a: 2, e: 'rememberSaveable lưu vào Bundle (như onSaveInstanceState).' },
    { q: 'Modifier.padding(32.dp).background(Color.Green).padding(16.dp) — vùng xanh lá nằm ở đâu?', o: ['Phủ cả 32dp ngoài cùng', 'Bên trong lớp 32dp, bao quanh chữ thêm 16dp', 'Chỉ đúng vùng chữ', 'Không hiển thị vì background phải đứng đầu'], a: 1, e: 'Modifier áp dụng từ ngoài vào: chừa 32dp (margin) → tô xanh → chừa 16dp (padding) → chữ.' },
    { q: 'Row có 3 con weight 1f, 1f, 2f. Con thứ 3 chiếm bao nhiêu bề rộng?', o: ['33%', '25%', '50%', '66%'], a: 2, e: '2 / (1+1+2) = 50%.' },
    { q: 'TextField(value = "", onValueChange = { }) — gõ phím thì sao?', o: ['Chữ hiện bình thường', 'Chữ không hiện vì value luôn là ""', 'Crash', 'Chỉ hiện ký tự đầu'], a: 1, e: 'TextField là stateless: nó hiển thị đúng value bạn truyền. Phải ghi giá trị mới vào state trong onValueChange.' },
    { q: 'Thay RecyclerView + Adapter + ViewHolder bằng gì?', o: ['Column + verticalScroll', 'LazyColumn { items(list) { … } }', 'ConstraintLayout', 'Scaffold'], a: 1, e: 'LazyColumn chỉ compose các item đang thấy, giống RecyclerView, mà không cần Adapter.' },
    { q: 'GridCells.Adaptive(minSize = 128.dp) trên màn hình rộng 400dp có mấy cột?', o: ['2', '3', '4', 'Luôn 3'], a: 1, e: 'floor(400 / 128) = 3 cột, mỗi cột ~133dp.' },
    { q: 'Vì sao mở drawer cần scope.launch { drawerState.open() }?', o: ['Vì open() là hàm suspend (chạy animation), chỉ gọi trong coroutine', 'Vì drawer chạy trên thread khác', 'Vì onClick không được gọi hàm', 'Không cần, gọi trực tiếp cũng được'], a: 0, e: 'Hàm suspend phải gọi trong coroutine; rememberCoroutineScope cho ta scope gắn với composable.' },
    { q: 'Ở Bài tập 2, danh sách students nên đặt state ở đâu?', o: ['Trong StudentRow', 'Trong StudentFormScreen', 'Trong StudentApp (chứa NavHost) — tổ tiên chung của 2 màn hình', 'Biến toàn cục trong file JSON'], a: 2, e: 'State hoisting: đặt ở tổ tiên chung gần nhất của mọi nơi đọc/ghi nó.' },
    { q: 'Ở Bài tập 1, đọc danh sách ảnh trong máy bằng gì?', o: ['painterResource(R.drawable…)', 'File("/sdcard").listFiles() trên main thread', 'ContentResolver.query(MediaStore.Images…) trong Dispatchers.IO', 'Coil tự quét toàn bộ máy'], a: 2, e: 'MediaStore là chỉ mục ảnh của hệ thống; query trên thread nền, rồi hiển thị URI bằng Coil.' }
  ];
  let score = 0, answered = 0;
  box.innerHTML = Q.map((x, i) => `<div class="quiz-q" data-i="${i}"><b>Câu ${i + 1}.</b> ${esc(x.q)}<div class="opts">${x.o.map((o, j) => `<button class="opt" data-j="${j}">${String.fromCharCode(65 + j)}. ${esc(o)}</button>`).join('')}</div><div class="explain">💡 ${esc(x.e)}</div></div>`).join('');
  $$('.quiz-q', box).forEach((qe) => {
    const x = Q[+qe.dataset.i];
    $$('.opt', qe).forEach((b) => b.addEventListener('click', () => {
      if (qe.classList.contains('answered')) return;
      qe.classList.add('answered'); answered++;
      const j = +b.dataset.j;
      if (j === x.a) { b.classList.add('right'); score++; } else { b.classList.add('wrong'); $$('.opt', qe)[x.a].classList.add('right'); }
      $('quizScore').textContent = `— ${score}/${answered} đúng${answered === Q.length ? (score >= 10 ? ' 🎉 Sẵn sàng làm bài tập!' : ' · xem lại các mục còn sai') : ''}`;
    }));
  });
})();

})();
