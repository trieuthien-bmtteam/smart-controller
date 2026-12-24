'use strict';
// Giao diện Smart Controller. Không phụ thuộc thư viện ngoài.

const $ = s => document.querySelector(s);
const SVG = 'http://www.w3.org/2000/svg';
const ICONS = {
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
  remote: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12 7v.01M10 12h.01M14 12h.01M10 16h.01M14 16h.01',
  power: 'M12 3v9M6.3 6.8a8 8 0 1 0 11.4 0',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  list: 'M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01', wifi: 'M3 9.5a13 13 0 0 1 18 0M6 13a8.500 8.500 0 0 1 12 0M9.200 16.300a4 4 0 0 1 5.600 0M12 19.500v.01', send: 'M21 4L3 11l6 2.500L11.500 20z', eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', bin: 'M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13', add: 'M12 5v14M5 12h14',
  next: 'M9 5l7 7-7 7', prev: 'M15 5l-7 7 7 7', up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7', brush: 'M12 21a9 9 0 1 1 9-9c0 2.5-2 3.5-3.8 3.5H15a2 2 0 0 0-1.4 3.4c.6.8.1 2.1-1.6 2.1zM7.5 11v.01M10 7.5v.01M14.5 7.5v.01', close: 'M6 6l12 12M18 6L6 18',
};
// Biểu tượng cho nút IR.
const KEY_ICONS = {
  dot: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', power: ICONS.power,
  cold: 'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5',
  hot: 'M12 3c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 .3 1.5 1 2.300 2 2.5 0-3-.5-5.5 1-8.5z',
  fan: 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 10c-1-3 0-6 2.5-6s3 4-.6 6.5M14 12c3-1 6 0 6 2.5s-4 3-6.5-.6M12 14c1 3 0 6-2.5 6s-3-4 .6-6.5M10 12c-3 1-6 0-6-2.5s4-3 6.5 .6',
  tv: 'M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 21h8',
  light: 'M9 18h6M10 21h4M8.5 14.5A6 6 0 1 1 15.5 14.5c-.6 .5-.5 1.5-.5 3.5H9c0-2 .1-3-.5-3.5z',
  sound: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  mute: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 10l5 5M21 10l-5 5',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', up: ICONS.up, down: ICONS.down,
  play: 'M7 5l12 7-12 7z', moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
  timer: ICONS.clock, plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
};
// Thứ tự biểu tượng và màu được lưu trên thiết bị: chỉ thêm vào cuối, tối đa 32 biểu tượng và 8 màu.
const ICON_LIST = Object.keys(KEY_ICONS);
const KEY_COLORS = ['', '#e5484d', '#e8710a', '#d9a400', '#2f9e58', '#2f74e6', '#8b5cf6', '#d6409f'];
// Nhóm của lệnh IR, lưu theo số thứ tự trên thiết bị nên chỉ được đổi chữ, không đổi chỗ.
const GROUPS = ['Khác', 'Tivi', 'Âm thanh', 'Quạt', 'Đèn', 'Rèm cửa', 'Ổ cắm', 'Đồ bếp'];
const DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const MODES = ['Thủ công', 'Cảm biến', 'Tự động'];
const IR_STATE = { idle: 0, sending: 1, learning: 2, testing: 3 };
const EV = { learned: 2, learnFailed: 3, sent: 4, sendFailed: 5, loadOn: 7, loadOff: 8, run: 11, missed: 12, error: 13, power: 14, script: 15 };
const BY = ['Hệ thống', 'Web', 'Telegram', 'Lịch', 'Cảm biến', 'Tự động', 'Nút BOOT', 'Kịch bản', 'Phím tắt iPhone'];

// ---------------------------------------------------------------- tiện ích

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k in el && !k.startsWith('aria') && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
function add(el, kids) {
  for (const k of kids.flat(Infinity)) if (k != null && k !== false) el.append(k);
  return el;
}
function fill(el, ...kids) { el.replaceChildren(); return add(el, kids); }
function icon(name, from = ICONS) {
  const s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', from[name] || from.dot); s.append(p);
  return s;
}
const pad = n => String(n).padStart(2, '0');
const btn = (text, cls, on, extra) => h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: on, ...extra }, text);
const field = (label, input, hint) => h('label', { class: 'field' }, h('span', {}, label), input, hint && h('small', {}, hint));
const input = (value, extra) => h('input', { class: 'inp', value: value ?? '', autocomplete: 'off', ...extra });
const numInput = (value, min, max) => input(value, { type: 'number', inputMode: 'numeric', min, max, step: 1 });
function select(options, value) {
  const s = h('select', { class: 'inp' }, options.map(([v, t]) => h('option', { value: v }, t)));
  s.value = String(value);
  return s;
}
function toggle(checked, label, onchange) {
  return h('label', { class: 'sw' }, h('input', { type: 'checkbox', checked, 'aria-label': label, onchange: e => onchange && onchange(e.target.checked, e.target) }), h('i'));
}
function option(label, hint, checked, onchange) {
  const sw = toggle(checked, label, onchange);
  return { el: h('div', { class: 'opt' }, h('div', {}, h('b', {}, label), hint && h('p', {}, hint)), sw), get value() { return sw.firstChild.checked; } };
}
function span(ms) {                                   // khoảng thời gian dạng chữ
  if (ms < 1000) return ms + ' ms';
  if (ms < 60000 && ms % 1000) return (ms / 1000).toFixed(1).replace('.', ',') + ' giây';
  const s = Math.round(ms / 1000), out = [];
  if (s >= 86400) out.push(Math.floor(s / 86400) + ' ngày');
  if (s % 86400 >= 3600) out.push(Math.floor(s % 86400 / 3600) + ' giờ');
  if (s % 3600 >= 60) out.push(Math.floor(s % 3600 / 60) + ' phút');
  if (s % 60) out.push(s % 60 + ' giây');
  return out.slice(0, 2).join(' ') || '0 giây';
}
function digits(ms) {                                 // đồng hồ đếm ngược
  const s = Math.ceil(ms / 1000), hh = Math.floor(s / 3600);
  return (hh ? hh + ':' + pad(Math.floor(s % 3600 / 60)) : Math.floor(s / 60)) + ':' + pad(s % 60);
}
// Giờ hiển thị theo múi giờ của thiết bị, không theo điện thoại.
function local(epoch) { return new Date((epoch + (cfg?.system.tz ?? 420) * 60) * 1000); }
function stamp(epoch) {
  if (!epoch) return 'Chưa rõ';
  const d = local(epoch);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}
function soon(epoch) {
  const d = local(epoch), now = local(deviceTime()), day = x => Math.floor(x.getTime() / 864e5);
  const gap = day(d) - day(now), t = pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
  return gap === 0 ? t + ' hôm nay' : gap === 1 ? t + ' ngày mai' : `${t} ngày ${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`;
}

// Ô nhập thời gian: số + đơn vị, giá trị trao đổi luôn là ms.
function duration(ms, units = ['s', 'm', 'h']) {
  const size = { ms: 1, s: 1000, m: 60000, h: 3600000 }, name = { ms: 'ms', s: 'giây', m: 'phút', h: 'giờ' };
  let unit = units[0];
  for (const u of units) if (ms >= size[u] && ms % size[u] === 0) unit = u;
  const n = h('input', { class: 'inp', type: 'number', inputMode: 'decimal', min: 0, step: 'any', value: ms / size[unit] });
  const u = select(units.map(k => [k, name[k]]), unit);
  u.setAttribute('aria-label', 'Đơn vị');
  return { el: h('div', { class: 'dur' }, n, u), get ms() { return n.value === '' ? NaN : Math.round(Number(n.value) * size[u.value]); } };
}
// Bốn ô số cho địa chỉ IP: bàn phím số của nhiều điện thoại không có dấu chấm.
function ipInput(value, label, hint = '') {
  const parts = (value || '').split('.'), tips = hint.split('.');
  const put = text => { const v = text.trim().split(/[^0-9]+/).filter(Boolean).slice(0, 4); if (v.length === 4) boxes.forEach((b, i) => { b.value = v[i].slice(0, 3); }); return v.length === 4; };
  const boxes = [0, 1, 2, 3].map(i => h('input', {
    class: 'inp', inputMode: 'numeric', autocomplete: 'off', maxLength: 15, value: parts[i] || '', placeholder: tips[i] || '', 'aria-label': `${label}, số thứ ${i + 1}`,
    onfocus: e => e.target.select(),
    onpaste: e => { if (put(e.clipboardData.getData('text'))) { e.preventDefault(); boxes[3].focus(); } },
    oninput: e => {
      const el = e.target;
      if (/[^0-9]/.test(el.value) && put(el.value)) return boxes[3].focus();
      const skip = /[.,\s]/.test(el.value);           // bàn phím có dấu chấm thì gõ như bình thường
      el.value = el.value.replace(/[^0-9]/g, '').slice(0, 3);
      if (i < 3 && el.value && (skip || el.value.length === 3 || Number(el.value) > 25)) boxes[i + 1].focus();
    },
    onkeydown: e => { if (e.key === 'Backspace' && !e.target.value && i) { e.preventDefault(); boxes[i - 1].focus(); } },
  }));
  return { el: h('div', { class: 'field' }, h('span', {}, label), h('div', { class: 'ip', role: 'group', 'aria-label': label }, boxes.map((b, i) => [i ? h('b', {}, '.') : null, b]))),
    get value() { const v = boxes.map(b => b.value); return v.some(Boolean) ? v.join('.') : ''; } };
}
const durField = (label, d, hint) => h('div', { class: 'field' }, h('span', {}, label), d.el, hint && h('small', {}, hint));

function toast(text, bad) {
  const box = $('#toasts'), t = h('div', { class: 'toast' + (bad ? ' bad' : '') }, text);
  for (const old of box.children) if (old.textContent === text) old.remove();
  box.append(t);
  if (box.showPopover) {                              // mở lại để luôn nằm trên hộp thoại
    if (box.matches(':popover-open')) box.hidePopover();
    box.showPopover();
  } else box.style.display = 'grid';
  while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove();
  setTimeout(() => { t.classList.add('bye'); setTimeout(() => t.remove(), 320); }, bad ? 5000 : 2800);
}

// ---------------------------------------------------------------- API

class ApiError extends Error { constructor(m, status) { super(m); this.status = status; } }
async function api(method, path, body, raw) {
  let res;
  try {
    res = await fetch(path, {
      method, credentials: 'same-origin',
      headers: { ...(method !== 'GET' && { 'X-Thien': '1' }), ...(body && !raw && { 'Content-Type': 'application/json' }) },
      body: raw ? body : body && JSON.stringify(body),
      signal: AbortSignal.timeout(raw ? 180000 : 15000),
    });
  } catch { throw new ApiError('Không liên lạc được với thiết bị', 0); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/api/login') showGate();
  if (!res.ok) throw new ApiError(data.error || 'Thiết bị báo lỗi ' + res.status, res.status);
  return data;
}
const get = p => api('GET', p), post = (p, b = {}) => api('POST', p, b), put = (p, b) => api('PUT', p, b), del = p => api('DELETE', p);

// Chạy thao tác kèm trạng thái chờ trên nút. Trả undefined nếu lỗi.
async function run(button, work, okText) {
  const el = button?.currentTarget || button;
  if (el?.classList?.contains('busy')) return;
  const timer = setTimeout(() => el?.classList?.add('busy'), 160);
  try {
    const r = await work();
    if (okText) toast(okText);
    return r ?? true;
  } catch (e) {
    if (e.status !== 401) toast(e.message, true);
  } finally {
    clearTimeout(timer);
    el?.classList?.remove('busy');
  }
}

// ---------------------------------------------------------------- hộp thoại

function sheet(title, onclose) {
  const body = h('div', { class: 'form' }), foot = h('div', { class: 'foot' });
  const box = h('dialog', { 'aria-label': title, onclose: () => { box.remove(); onclose && onclose(); }, onclick: e => e.target === box && !box.dirty && shut(), oncancel: e => { e.preventDefault(); shut(); } },
    h('div', { class: 'sheet' }, h('div', { class: 'bar' }, h('h2', {}, title), h('button', { type: 'button', class: 'btn icon', 'aria-label': 'Đóng', onclick: () => shut() }, icon('close'))), body, foot));
  box.addEventListener('input', () => { box.dirty = true; });
  function shut() {
    if (!box.open || box.classList.contains('bye')) return;
    if (calmly()) return box.close();
    box.classList.add('bye');
    setTimeout(() => box.close(), 270);
  }
  // Kéo thanh tiêu đề xuống để đóng. Đang nhập dở thì hộp thoại bật trở lại.
  const bar = box.querySelector('.bar');
  let y0 = null, at = 0;
  bar.addEventListener('pointerdown', e => { if (innerWidth < 760 && !e.target.closest('button')) { y0 = e.clientY; at = performance.now(); bar.setPointerCapture(e.pointerId); box.classList.add('drag'); } });
  bar.addEventListener('pointermove', e => { if (y0 != null) { const d = e.clientY - y0; box.style.transform = `translateY(${d < 0 ? 0 : box.dirty ? d / 5 : d}px)`; } });
  const drop = e => {
    if (y0 == null) return;
    const d = e.clientY - y0, fast = d / (performance.now() - at) > .6;
    y0 = null; box.classList.remove('drag');
    void box.offsetWidth;
    box.style.transform = '';
    if (!box.dirty && e.type === 'pointerup' && (d > 120 || (fast && d > 30))) shut();
  };
  bar.addEventListener('pointerup', drop); bar.addEventListener('pointercancel', drop);
  document.documentElement.style.setProperty('--mid', scrollY + innerHeight * .4 + 'px');
  document.body.append(box);
  box.showModal();
  return { box, body, foot, close: shut };
}
function ask(title, text, okText, danger, word) {
  return new Promise(done => {
    let answer = false;
    const s = sheet(title, () => done(answer));
    const typed = word && input('', { placeholder: word, autocapitalize: 'characters' });
    const ok = btn(okText, danger ? 'stop' : 'main', () => { answer = true; s.close(); }, { disabled: !!word });
    if (typed) typed.addEventListener('input', () => { ok.disabled = typed.value.trim().toUpperCase() !== word; });
    fill(s.body, h('p', {}, text), typed && field(`Gõ ${word} để xác nhận`, typed));
    fill(s.foot, btn('Hủy', '', s.close), ok);
  });
}

// ---------------------------------------------------------------- trạng thái chung

let state = null, stateAt = 0, irList = [], scripts = [], schedules = [], schedAt = 0, cfg = null;
let seen = { ir: -1, sched: -1, cfg: -1, script: -1 }, view = null, socket = null, retry = 0, lastMessage = 0, started = false;

const elapsed = () => performance.now() - stateAt;
const left = ms => Math.max(0, ms - elapsed());
const deviceTime = () => state?.time ? state.time + Math.floor(elapsed() / 1000) : Math.floor(Date.now() / 1000);
const online = () => socket?.readyState === 1 && performance.now() - lastMessage < 13000;

async function refresh() {
  if (!state) return;
  const r = state.rev, jobs = [];
  if (r.cfg !== seen.cfg) jobs.push(get('/api/config').then(d => { cfg = d; seen.cfg = r.cfg; }));
  if (r.ir !== seen.ir) jobs.push(get('/api/ir').then(d => { irList = d.items; seen.ir = d.rev; }));
  if (r.sched !== seen.sched || r.ir !== seen.ir || r.script !== seen.script) jobs.push(get('/api/schedules').then(d => { schedules = d.items; seen.sched = d.rev; schedAt = performance.now(); }));
  if (r.script !== seen.script) jobs.push(get('/api/scripts').then(d => { scripts = d.items; seen.script = d.rev; }));
  if (!jobs.length) return;
  try { await Promise.all(jobs); } catch { return; }
  view?.lists?.();
  view?.tick?.();
  drawTop();
}
let refreshing = null;
function applyState(s) {
  state = s;
  stateAt = performance.now();
  tick();
  view?.live?.();
  refreshing = (refreshing || Promise.resolve()).then(refresh);
}
function onEvent(e) {
  if (e.type === EV.sendFailed || e.type === EV.error || e.type === EV.learnFailed) toast(e.text, true);
  else if (e.type === EV.learned || e.type === EV.run || e.type === EV.missed) toast(e.text);
  else if (e.type === EV.script && !e.value) toast(e.text, true);
  view?.event?.(e);
}

async function connect() {
  if (socket) { socket.onclose = null; socket.close(); socket = null; }
  try {
    const { ticket } = await post('/api/ws-ticket');
    const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    socket = ws;
    ws.onopen = () => { ws.send(ticket); retry = 0; lastMessage = performance.now(); };
    ws.onmessage = m => {
      lastMessage = performance.now();
      const d = JSON.parse(m.data);
      if (d.t === 'state') applyState(d); else onEvent(d);
    };
    ws.onclose = again;
  } catch (e) { if (e.status !== 401) again(); }
  drawTop();
}
function again() {
  socket = null;
  drawTop();
  if (started) setTimeout(() => started && !socket && connect(), Math.min(8000, 700 * 2 ** retry++));
}
setInterval(() => {
  if (!started) return;
  if (socket?.readyState === 1) {
    if (performance.now() - lastMessage > 13000) { const ws = socket; ws.onclose = null; ws.close(); again(); }
    else socket.send('.');
  }
}, 6000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && started && !online()) { retry = 0; connect(); } });

function tick() { if (state && started) view?.tick?.(); }
setInterval(() => { if (!document.hidden) { tick(); drawTop(); } }, 250);

// ---------------------------------------------------------------- khung trang

const PAGES = [
  ['', 'Tổng quan', 'home', dashboard], ['ir', 'Remote IR', 'remote', irPage], ['load', 'MOSFET', 'power', loadPage],
  ['schedule', 'Hẹn giờ', 'clock', schedulePage], ['settings', 'Cài đặt', 'gear', settingsPage],
];
const HIDDEN = [['look', 'Giao diện', 'brush', lookPage], ['log', 'Nhật ký', 'list', logPage]];
let blob = null;
function drawNav(current) {
  const nav = $('#nav');
  if (!nav.firstChild) {
    blob = h('span', { class: 'blob' }, h('i'));
    fill(nav, h('div', { class: 'brand' }, h('img', { src: './icon.svg', alt: '' }), h('span')), blob,
      PAGES.map(([id, name, ic]) => h('a', { href: '#/' + id, draggable: false }, icon(ic), name)));
    dragNav(nav);
    new ResizeObserver(() => { moveBlob(); lens(nav); }).observe(nav);
  }
  nav.querySelector('.brand span').textContent = cfg?.system.name || 'Smart Controller';
  for (const a of nav.querySelectorAll('a')) a.hash === '#/' + current ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  moveBlob(true);
}
function moveBlob(hop) {
  const a = $('#nav a[aria-current]');
  if (!a || !blob) return;
  const to = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
  if (hop && blob.style.transform && blob.style.transform !== to && !calmly()) {
    const flat = innerWidth < 960;
    blob.firstChild.animate([{ transform: 'none' }, { transform: flat ? 'scale(1.18,.86)' : 'scale(.94,1.2)', offset: .3 }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' });
  }
  blob.style.transform = to; blob.style.width = a.offsetWidth + 'px'; blob.style.height = a.offsetHeight + 'px';
}
// Đặt ngón tay lên thanh trang rồi kéo: viên kính đi theo, thả ở đâu thì mở trang đó.
function dragNav(nav) {
  let start = null, moved = false;
  const under = x => [...nav.querySelectorAll('a')].reduce((m, a) => { const r = a.getBoundingClientRect(), d = Math.abs(x - r.left - r.width / 2); return d < m.d ? { a, d } : m; }, { d: 1e9 }).a;
  nav.addEventListener('pointerdown', e => { if (innerWidth < 960 && e.isPrimary) { start = e.clientX; moved = false; } });
  nav.addEventListener('pointermove', e => {
    if (start == null || (!moved && Math.abs(e.clientX - start) < 8)) return;
    if (!moved) { moved = true; nav.setPointerCapture(e.pointerId); nav.classList.add('grab'); }
    const r = nav.getBoundingClientRect(), w = blob.offsetWidth, x = Math.max(5, Math.min(r.width - w - 5, e.clientX - r.left - w / 2));
    blob.style.transform = `translate(${x}px,${nav.querySelector('a').offsetTop}px)`;
  });
  const end = e => {
    if (start == null) return;
    start = null;
    if (!moved) return;
    nav.classList.remove('grab');
    if (e.type === 'pointerup') location.hash = under(e.clientX).hash;
    requestAnimationFrame(() => moveBlob());
  };
  nav.addEventListener('pointerup', end); nav.addEventListener('pointercancel', end);
  nav.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } });
}
// Khúc xạ ở viền kính. Chỉ Chrome và Edge áp được bộ lọc SVG lên nền, nơi khác dùng lớp mờ thường.
const canLens = !!navigator.userAgentData?.brands?.some(b => b.brand === 'Chromium');
function lens(el) {
  const w = el.offsetWidth, hh = el.offsetHeight, on = canLens && ui.look === 'glass' && !calmly() && innerWidth < 960 && w > 0;
  el.classList.toggle('lens', on);
  if (!on || el.lensKey === w + 'x' + hh) return;
  el.lensKey = w + 'x' + hh;
  const c = document.createElement('canvas'), k = c.getContext('2d'), rad = Math.min(34, hh / 2), edge = 20;
  c.width = w; c.height = hh;
  const d = k.createImageData(w, hh);
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const dx = x < rad ? x - rad : x > w - rad ? x - w + rad : 0, dy = y < rad ? y - rad : y > hh - rad ? y - hh + rad : 0;
    const len = Math.hypot(dx, dy) || 1, inside = rad - len, f = inside < edge ? (1 - Math.max(0, inside) / edge) ** 2 : 0, i = (y * w + x) * 4;
    d.data[i] = 128 - dx / len * f * 127; d.data[i + 1] = 128 - dy / len * f * 127; d.data[i + 2] = 128; d.data[i + 3] = 255;
  }
  k.putImageData(d, 0, 0);
  $('#lens')?.closest('svg').remove();
  const tag = (name, attrs, ...kids) => { const t = document.createElementNS(SVG, name); for (const k in attrs) t.setAttribute(k, attrs[k]); t.append(...kids); return t; };
  const area = { x: 0, y: 0, width: w, height: hh };
  document.body.append(tag('svg', { width: 0, height: 0, class: 'away', 'aria-hidden': 'true' },
    tag('filter', { id: 'lens', ...area, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' },
      tag('feImage', { href: c.toDataURL(), ...area, result: 'm' }),
      tag('feDisplacementMap', { in: 'SourceGraphic', in2: 'm', scale: 46, xChannelSelector: 'R', yChannelSelector: 'G' }))));
}
const calmly = () => ui.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;

// Ô chọn trượt trong mọi nhóm .seg, kể cả nhóm được dựng sau.
function slide(seg) {
  const on = seg.querySelector('[aria-pressed=true]');
  let t = seg.querySelector('.thumb');
  if (!on || !on.offsetWidth) { if (t) t.hidden = true; return; }
  if (!t) { t = h('i', { class: 'thumb' }); seg.prepend(t); segSize.observe(seg); }
  t.hidden = false;
  seg.classList.add('slid');
  t.style.width = on.offsetWidth + 'px'; t.style.height = on.offsetHeight + 'px';
  t.style.transform = `translate(${on.offsetLeft}px,${on.offsetTop}px)`;
}
const segSize = new ResizeObserver(es => es.forEach(e => slide(e.target)));
new MutationObserver(ms => {
  const hit = new Set();
  for (const m of ms) {
    if (m.type === 'attributes') { const s = m.target.closest('.seg'); if (s) hit.add(s); }
    else for (const n of m.addedNodes) if (n.nodeType === 1 && !n.classList.contains('thumb')) { if (n.matches('.seg')) hit.add(n); n.querySelectorAll('.seg').forEach(s => hit.add(s)); }
  }
  hit.forEach(slide);
}).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] });

let topKey = '', lastIndex = -1;
function drawTop() {
  if (!started) return;
  const on = online(), locked = !!state?.load.emergency, page = [...PAGES, ...HIDDEN][view?.index ?? 0];
  const title = page[0] ? page[1] : cfg?.system.name || 'Smart Controller', key = [on, locked, title].join('|');
  if (key === topKey) return;
  topKey = key;
  fill($('#top'), h('h1', {}, title), h('a', { class: 'btn icon push', href: '#/look', 'aria-label': 'Giao diện' }, icon('brush')), h('div', { class: 'link' + (on ? '' : ' off') }, h('i'), on ? 'Đã kết nối' : 'Mất kết nối'));
  const a = $('#alert');
  a.hidden = !locked;
  if (locked) fill(a, 'MOSFET đang khóa khẩn cấp', btn('Mở khóa', 'slim', e => run(e, () => post('/api/load', { action: 'clear' }))));
}
function route() {
  if (!started) return;
  const id = location.hash.replace(/^#\/?/, '').split('/')[0];
  const all = [...PAGES, ...HIDDEN];
  let index = all.findIndex(p => p[0] === id);
  if (index < 0) index = 0;
  const root = h('div');
  view = all[index][3](root);
  view.index = index;
  const next = h('main', { id: 'view' }, root);
  next.style.setProperty('--dir', lastIndex < 0 ? 0 : Math.sign(index - lastIndex));
  lastIndex = index;
  $('#view').replaceWith(next);
  setTimeout(() => next.classList.add('still'), 1100);   // danh sách vẽ lại sau đó không chạy hiệu ứng nữa
  topKey = '';
  drawNav(index < PAGES.length ? PAGES[index][0] : 'settings');
  drawTop();
  view.lists?.();
  if (state) { view.live?.(); view.tick?.(); }
  scrollTo(0, 0);
}
addEventListener('hashchange', route);

// ---------------------------------------------------------------- phần dùng chung

const loadDo = (e, body, ok) => run(e, () => post('/api/load', body), ok);

// Bảng điều khiển MOSFET, dùng ở Tổng quan và trang MOSFET.
function loadPanel() {
  const base = document.createElementNS(SVG, 'circle'), arc = document.createElementNS(SVG, 'circle'), svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 120 120'); svg.setAttribute('aria-hidden', 'true');
  for (const c of [base, arc]) { c.setAttribute('cx', 60); c.setAttribute('cy', 60); c.setAttribute('r', 54); c.setAttribute('pathLength', 100); }
  base.setAttribute('class', 'base'); arc.setAttribute('class', 'arc');
  svg.append(base, arc);
  const big = h('strong', { class: 'num' }), sub = h('span'), title = h('h2'), facts = h('p', { class: 'facts small' });
  const on = btn('Bật', 'main', e => loadDo(e, { action: 'on' })), off = btn('Tắt', 'off-now', e => loadDo(e, { action: 'off' }));
  const engine = btn('', '', e => loadDo(e, { action: state.load.run ? 'pause' : 'run' }));
  const glyph = icon('power'), meter = h('i'), power = ui.face === 'power';
  glyph.setAttribute('class', 'glyph');
  const ring = h(power ? 'button' : 'div', { class: 'ring', ...(power && { type: 'button', onclick: e => loadDo(e, { action: state.load.on ? 'off' : 'on' }) }) }, svg, h('div', {}, glyph, big, sub));
  const el = h('section', { class: 'panel load face-' + ui.face, 'aria-label': 'MOSFET' },
    h('div', { class: 'face' }, h('div', { class: 'meter' }, meter), ring, h('div', {}, title, facts)),
    h('div', { class: 'acts' }, on, off), h('div', { class: 'stack' }, engine));
  engine.classList.add('wide');
  engine.parentNode.style.marginTop = '10px';
  return {
    el,
    tick() {
      const l = state.load;
      el.classList.toggle('on', l.on);
      el.classList.toggle('locked', l.emergency);
      let share = null, text = l.on ? 'BẬT' : 'TẮT', small = '';
      if (l.on && l.total) { const ms = left(l.left); share = ms / l.total; text = digits(ms); small = 'nữa sẽ tắt'; }
      else if (!l.on && l.next) { const ms = left(l.next); share = ms / (cfg?.load.autoPeriod || l.next); text = digits(ms); small = 'nữa sẽ bật'; }
      else if (!l.on && l.lock) { const ms = left(l.lock); share = ms / (cfg?.load.lockout || l.lock); text = digits(ms); small = 'đang khóa'; }
      big.textContent = text; sub.textContent = small;
      arc.classList.toggle('none', share == null);
      meter.style.transform = `scaleX(${share == null ? (l.on ? 1 : 0) : Math.min(1, share)})`;
      if (power) ring.disabled = l.emergency;
      arc.style.strokeDashoffset = share == null ? 100 : 100 - 100 * Math.min(1, share);
      title.textContent = l.text;
      const info = [`Chế độ ${MODES[l.mode].toLowerCase()}`];
      if (l.on) info.push('bật bởi ' + l.by);
      if (l.mode && (l.run || l.count)) info.push(`đã kích ${l.count} lần`);
      if (l.on !== l.gpio) info.push('GPIO không khớp, hãy kiểm tra mạch');
      facts.textContent = info.join(', ');
      on.disabled = l.emergency || (l.on && !l.total && !l.run);
      off.disabled = !l.on && !l.run;
      engine.parentNode.hidden = l.mode === 0 || l.emergency;
      engine.textContent = (l.run ? 'Tạm dừng chế độ ' : 'Chạy chế độ ') + MODES[l.mode].toLowerCase();
    },
  };
}
const panicButton = () => btn('Tắt khẩn cấp', 'stop wide panic', e => loadDo(e, { action: 'emergency' }));

// Bấm là chạy, giữ lâu hoặc bấm chuột phải để chỉnh.
function holdable(el, open) {
  let timer = 0, held = false, x = 0, y = 0;
  const stop = () => clearTimeout(timer), go = () => { held = true; stop(); navigator.vibrate?.(12); open(); };
  el.addEventListener('pointerdown', e => { held = false; x = e.clientX; y = e.clientY; stop(); if (e.button === 0) timer = setTimeout(go, 520); });
  el.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) stop(); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, stop);
  el.addEventListener('contextmenu', e => { e.preventDefault(); if (!held) go(); });
  el.addEventListener('click', e => { if (held) { e.stopImmediatePropagation(); e.preventDefault(); held = false; } }, true);
  return el;
}
function tile(item, cls, idle, onclick, edit) {
  const bar = h('span', { class: 'fill' }), note = h('small', {}, idle);
  const el = holdable(h('button', { type: 'button', class: 'key ' + cls, title: 'Giữ lâu để chỉnh', onclick }, bar,
    h('span', { class: 'ico' }, icon(ICON_LIST[item.icon], KEY_ICONS)), h('span', { class: 'txt' }, h('b', {}, item.name), note)), edit);
  if (item.color) el.style.setProperty('--c', KEY_COLORS[item.color]);
  let flash = 0;
  return {
    el, bar, note, idle,
    get flashing() { return flash; },
    busy(share, text) { el.classList.add('sending'); el.classList.remove('sent'); bar.style.transform = `scaleX(${share})`; note.textContent = text; },
    finish(text) {
      el.classList.remove('sending'); el.classList.add('sent');
      bar.style.transform = 'scaleX(1)';
      note.textContent = text;
      clearTimeout(flash);
      flash = setTimeout(() => { bar.style.transform = 'scaleX(0)'; note.textContent = idle; flash = 0; }, 1300);
    },
  };
}
function irKey(item) {
  const t = tile(item, '', item.repeats > 1 ? `Phát ${item.repeats} lần` : '', () => {
    if (t.el.classList.contains('sending')) return run(null, () => post('/api/ir/stop'));
    t.note.textContent = 'Đang gửi';
    run(null, () => post('/api/ir/send', { id: item.id })).then(ok => { if (!ok) t.note.textContent = t.idle; });
    setTimeout(() => { if (!t.el.classList.contains('sending') && !t.flashing) t.note.textContent = t.idle; }, 4000);
  }, () => irSheet(item.id));
  return {
    el: t.el,
    live() {
      const r = state.ir, mine = r.state === IR_STATE.sending && r.id === item.id;
      if (mine) t.busy((r.done + 0.5) / r.total, r.total > 1 ? `Lần ${Math.min(r.done + 1, r.total)}/${r.total}` : 'Đang phát');
      else if (t.el.classList.contains('sending')) t.finish(r.id === item.id && r.done < r.total ? 'Đã dừng' : 'Đã phát');
    },
    event(e) { if (e.type === EV.sent && e.text.includes(item.name) && !t.el.classList.contains('sending') && t.note.textContent === 'Đang gửi') t.finish('Đã phát'); },
  };
}
function scriptKey(item) {
  const count = item.steps.length + ' bước';
  const t = tile(item, 'scene', count, () => run(null, () => t.el.classList.contains('sending') ? post('/api/scripts/stop') : post('/api/scripts/run', { id: item.id })), () => scriptSheet(item));
  let ended = '';
  return {
    el: t.el,
    live() {
      const r = state.script;
      if (r.id === item.id) t.busy((r.step - 0.5) / r.total, `Bước ${r.step}/${r.total}, bấm để dừng`);
      else if (t.el.classList.contains('sending')) { t.finish(ended || 'Đã xong'); ended = ''; }
    },
    event(e) { if (e.type === EV.script && e.text.includes(item.name)) { ended = e.value === 1 ? 'Đã xong' : 'Đã dừng'; if (t.el.classList.contains('sending') && state.script.id !== item.id) this.live(); } },
  };
}
// Lệnh IR chia theo nhóm, mỗi nhóm một lưới ô.
function groupKeys(list, titles) {
  const keys = [], used = [1, 2, 3, 4, 5, 6, 7, 0].filter(g => list.some(i => i.group === g));
  const el = used.map(g => {
    const mine = list.filter(i => i.group === g).map(irKey);
    keys.push(...mine);
    return h('div', { class: 'block' }, (titles || used.length > 1 || g > 0) && h('h2', { class: 'room' }, used.length === 1 && !g ? 'Lệnh IR' : GROUPS[g]), h('div', { class: 'keys' }, mine.map(k => k.el)));
  });
  return { el, keys };
}

function whenText(s) {
  if (s.kind === 1) return 'Sau ' + span(s.seconds * 1000);
  const t = `${pad(Math.floor(s.minute / 60))}:${pad(s.minute % 60)}`;
  if (!s.days) return `${t} ngày ${pad(s.date % 100)}/${pad(Math.floor(s.date / 100) % 100)}`;
  if (s.days === 127) return t + ' hằng ngày';
  if (s.days === 31) return t + ' T2 đến T6';
  return t + ' ' + DAYS.filter((_, i) => s.days >> i & 1).join(' ');
}
const schedLeft = s => Math.max(0, s.left * 1000 - (s.enabled ? performance.now() - schedAt : 0));
const pending = () => schedules.filter(s => s.enabled && (s.kind === 1 || s.next))
  .map(s => ({ s, at: s.kind === 1 ? deviceTime() + schedLeft(s) / 1000 : s.next })).sort((a, b) => a.at - b.at);

// ---------------------------------------------------------------- Tổng quan

// Ô MOSFET ở Tổng quan: nút tròn để bật tắt, phần chữ mở trang MOSFET.
function loadTile() {
  const big = h('b'), note = h('small'), clock = h('strong', { class: 'num' }), meter = h('i');
  const power = h('button', { type: 'button', class: 'dial', onclick: e => loadDo(e, { action: state.load.on ? 'off' : 'on' }) }, icon('power'));
  const engine = btn('', 'slim', e => loadDo(e, { action: state.load.run ? 'pause' : 'run' }));
  const el = h('section', { class: 'panel fet', 'aria-label': 'MOSFET' }, h('div', { class: 'row' }, power, h('a', { href: '#/load', class: 'txt' }, big, note), clock, engine), h('div', { class: 'meter' }, meter));
  return {
    el,
    tick() {
      const l = state.load;
      el.classList.toggle('on', l.on);
      el.classList.toggle('locked', l.emergency);
      let share = null, ms = 0;
      if (l.on && l.total) { ms = left(l.left); share = ms / l.total; }
      else if (!l.on && l.next) { ms = left(l.next); share = ms / (cfg?.load.autoPeriod || l.next); }
      big.textContent = l.text;
      note.textContent = 'MOSFET, ' + MODES[l.mode].toLowerCase() + (l.mode && l.run ? `, đã kích ${l.count} lần` : '') + (l.on !== l.gpio ? ', GPIO không khớp' : '');
      clock.textContent = share == null ? '' : digits(ms);
      meter.parentNode.hidden = share == null;
      meter.style.transform = `scaleX(${share == null ? 0 : Math.min(1, share)})`;
      power.disabled = l.emergency;
      power.setAttribute('aria-label', l.on ? 'Tắt MOSFET' : 'Bật MOSFET');
      engine.hidden = !l.mode || l.emergency;
      engine.textContent = l.run ? 'Tạm dừng' : 'Chạy';
    },
  };
}

function dashboard(root) {
  const load = loadTile(), irBox = h('div', { class: 'stack rooms' }), sceneBox = h('div', { class: 'keys scenes' }), recent = h('ul', { class: 'panel list log' });
  const chip = (ic, href) => { const t = h('b'), sub = h('small'); return { el: h('a', { class: 'chip', href }, icon(ic), h('span', {}, t, sub)), set(a, b, on) { if (t.textContent !== a) t.textContent = a; if (sub.textContent !== b) sub.textContent = b; this.el.classList.toggle('hi', !!on); } }; };
  const chips = { sensor: chip('eye', '#/load'), next: chip('clock', '#/schedule'), net: chip('wifi', '#/settings'), tg: chip('send', '#/settings') };
  let keys = [], scenes = [], soonest = null;
  const head = (title, ...right) => h('div', { class: 'head' }, h('h2', {}, title), right);
  const blocks = {
    load: () => load.el,
    panic: panicButton,
    script: () => h('div', { class: 'block' }, head('Kịch bản', btn('Tạo', 'slim', () => scriptSheet())), sceneBox),
    ir: () => irBox,
    log: () => h('div', { class: 'block' }, head('Hoạt động gần đây', h('a', { class: 'btn slim', href: '#/log' }, 'Tất cả')), recent),
  };
  // Màn hẹp là một cột theo đúng thứ tự đã xếp, màn rộng chia hai cột.
  const wide = matchMedia('(min-width:760px)'), placed = {}, board = h('div');
  const place = () => {
    const shown = ui.blocks.filter(b => !ui.hidden.includes(b)), made = Object.fromEntries(shown.map(b => [b, (placed[b] ||= blocks[b]())]));
    const side = b => BLOCKS[b][1];
    const cols = wide.matches && new Set(shown.map(side)).size > 1 ? [0, 1].map(n => shown.filter(b => side(b) === n)) : [shown];
    fill(board, h('div', { class: cols.length > 1 ? 'cols' : 'stack home' }, cols.length > 1 ? cols.map(c => h('div', { class: 'stack home' }, c.map(b => made[b]))) : shown.map(b => made[b])));
  };
  add(root, [h('div', { class: 'chips' }, Object.values(chips).map(c => c.el)), board]);
  wide.onchange = () => root.isConnected && place();
  place();
  const loadRecent = later(() => { if (!ui.hidden.includes('log')) get('/api/log?limit=4').then(d => fill(recent, d.items.length ? d.items.map(logRow) : h('li', { class: 'dim' }, 'Chưa có hoạt động nào'))).catch(() => {}); });
  loadRecent();
  return {
    lists() {
      const fav = irList.filter(i => i.fav), g = groupKeys(fav.length ? fav : irList.slice(0, 9));
      keys = g.keys;
      fill(irBox, g.el);
      if (!keys.length) fill(irBox, head('Lệnh IR'), btn('Học lệnh đầu tiên', 'main', () => { location.hash = '#/ir'; setTimeout(() => learnSheet(), 60); }));
      scenes = scripts.map(scriptKey);
      fill(sceneBox, scenes.map(k => k.el));
      if (!scenes.length) fill(sceneBox, h('p', { class: 'dim small hint' }, 'Ghép nhiều lệnh IR thành một nút, chạy lần lượt.'));
      if (state) [...keys, ...scenes].forEach(k => k.live());
      soonest = pending()[0]?.s;
    },
    live() {
      [...keys, ...scenes].forEach(k => k.live());
      chips.sensor.set('Cảm biến', state.sensor.level ? 'HIGH' : 'LOW', state.sensor.level);
    },
    event(e) { [...keys, ...scenes].forEach(k => k.event(e)); loadRecent(); },
    tick() {
      load.tick();
      const n = state.net;
      chips.next.set(soonest ? soonest.name : 'Hẹn giờ', soonest ? (soonest.kind === 1 ? 'còn ' + digits(schedLeft(soonest)) : soon(soonest.next)) : 'Không có lịch chờ');
      chips.net.set(n.sta ? n.ssid : 'Wi-Fi', n.sta ? n.ip : n.ap ? 'Đang phát AP cấu hình' : n.note || 'Chưa kết nối');
      chips.tg.set('Telegram', ['Đang tắt', 'Chờ Wi-Fi', 'Đang kết nối', 'Đã kết nối', 'Token không đúng', 'Lỗi'][state.tg.link]);
    },
  };
}

// ---------------------------------------------------------------- Nhật ký

// Gộp nhiều lần gọi sát nhau thành một.
function later(work, ms = 500) { let t = 0; return () => { clearTimeout(t); t = setTimeout(work, ms); }; }
const LOG_KIND = [['', 'Tất cả'], [1, 'MOSFET'], [2, 'IR'], [3, 'Lịch'], [4, 'Hệ thống']];
const LOG_ICON = { 0: 'power', 1: 'wifi', 2: 'remote', 3: 'remote', 4: 'send', 5: 'remote', 7: 'power', 8: 'power', 9: 'close', 10: 'power', 11: 'clock', 12: 'clock', 13: 'close', 14: 'power', 15: 'list' };
const LOG_BAD = [3, 5, 9, 12, 13];
function logRow(e) {
  const d = e.time && local(e.time), by = e.by && e.type !== 11 && e.type !== 12 ? BY[e.by] : '';
  return h('li', {}, h('span', { class: 'dotico' + (LOG_BAD.includes(e.type) ? ' bad' : e.type === EV.loadOn ? ' live' : '') }, icon(LOG_ICON[e.type] || 'list')),
    h('div', { class: 'body' }, h('div', {}, e.text), by && h('div', { class: 'dim small' }, by)), h('span', { class: 'num push dim small' }, d ? `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}` : 'Chưa có giờ'));
}
function logPage(root) {
  const box = h('div', { class: 'stack' }), more = btn('Xem thêm', 'wide', e => run(e, load)), tabs = h('div', { class: 'seg', role: 'group', 'aria-label': 'Lọc nhật ký' });
  let kind = '', items = [], run1 = 0;
  add(tabs, LOG_KIND.map(([k, t]) => h('button', { type: 'button', 'aria-pressed': k === kind, onclick: e => { kind = k; for (const b of tabs.querySelectorAll('button')) b.setAttribute('aria-pressed', b === e.currentTarget); restart(); } }, t)));
  add(root, [h('div', { class: 'stack' }, tabs, box, more, h('div', { class: 'pills' }, btn('Xóa nhật ký', 'warn', async () => {
    if (await ask('Xóa nhật ký', 'Toàn bộ nhật ký hoạt động sẽ bị xóa khỏi thiết bị. Lệnh IR, kịch bản và lịch giữ nguyên.', 'Xóa', true) && await run(null, () => del('/api/log'), 'Đã xóa')) restart();
  })))]);
  async function load() {
    const n = run1, d = await get(`/api/log?limit=40&kind=${kind}` + (items.length ? '&before=' + items.at(-1).seq : ''));
    if (n !== run1) return;
    items.push(...d.items); more.hidden = !d.more; draw();
  }
  function restart() { run1++; items = []; load().catch(() => {}); }
  function draw() {
    const today = Math.floor(local(deviceTime()) / 864e5), days = [];
    for (const e of items) {
      const day = e.time ? Math.floor(local(e.time) / 864e5) : null;
      if (!days.length || days.at(-1).day !== day) days.push({ day, rows: [] });
      days.at(-1).rows.push(logRow(e));
    }
    const name = d => d == null ? 'Chưa rõ ngày' : d === today ? 'Hôm nay' : d === today - 1 ? 'Hôm qua' : (x => `${pad(x.getUTCDate())}/${pad(x.getUTCMonth() + 1)}/${x.getUTCFullYear()}`)(new Date(d * 864e5));
    fill(box, days.length ? days.map(d => h('div', { class: 'block' }, h('h2', { class: 'room' }, name(d.day)), h('ul', { class: 'panel list log' }, d.rows))) : h('p', { class: 'empty' }, 'Chưa có hoạt động nào'));
  }
  restart();
  return { tick() {}, event: later(() => { if (root.isConnected && scrollY < 200) restart(); }, 900) };
}

// ---------------------------------------------------------------- Kịch bản

function iconPicker(ic, col) {
  const icons = h('div', { class: 'icons' }, ICON_LIST.map((k, i) => h('button', { type: 'button', 'aria-label': 'Biểu tượng ' + (i + 1), onclick: () => { ic = i; mark(); } }, icon(k, KEY_ICONS))));
  const colors = h('div', { class: 'dots' }, KEY_COLORS.map((c, i) => { const b = h('button', { type: 'button', class: 'dot', 'aria-label': 'Màu ' + i, onclick: () => { col = i; mark(); } }); b.style.setProperty('--c', c || 'var(--accent)'); return b; }));
  const mark = () => { [...icons.children].forEach((b, i) => b.setAttribute('aria-pressed', i === ic)); [...colors.children].forEach((b, i) => b.setAttribute('aria-pressed', i === col)); };
  mark();
  return { el: h('div', { class: 'setgroup' }, h('span', {}, 'Biểu tượng và màu'), icons, colors), get icon() { return ic; }, get color() { return col; } };
}
const MAX_STEPS = 12;
function scriptSheet(item) {
  if (!irList.length) return toast('Hãy học ít nhất một lệnh IR trước', true);
  const s = sheet(item ? 'Sửa kịch bản' : 'Kịch bản mới'), name = input(item?.name, { maxLength: 45, placeholder: 'Xem phim' }), look = iconPicker(item?.icon ?? ICON_LIST.indexOf('play'), item?.color || 0);
  const list = h('ol', { class: 'steps' }), err = h('p', { class: 'err' }), adders = h('div', { class: 'pills' }, btn('Thêm lệnh IR', 'slim', () => push({ ir: irList[0].id, n: 0 })), btn('Thêm chờ', 'slim', () => push({ ms: 2000 })));
  let steps = (item?.steps || [{ ir: irList[0].id, n: 0 }]).map(x => ({ ...x })), read = [];
  const keep = () => { steps = steps.map((x, i) => read[i]()); s.box.dirty = true; };
  const push = x => { keep(); steps.push(x); draw(); };
  const move = (i, by) => { keep(); steps.splice(i + by, 0, steps.splice(i, 1)[0]); draw(); };
  function draw() {
    read = [];
    fill(list, steps.map((x, i) => {
      let body;
      if ('ms' in x) { const d = duration(x.ms, ['s', 'm']); body = [h('span', {}, 'Chờ'), d.el]; read.push(() => ({ ms: d.ms })); }
      else {
        const gone = !irList.some(c => c.id === x.ir), cmd = select([...(gone ? [[x.ir, 'Lệnh đã bị xóa']] : []), ...irList.map(c => [c.id, c.name])], x.ir);
        cmd.setAttribute('aria-label', `Lệnh ở bước ${i + 1}`);
        body = [h('span', {}, 'Phát'), cmd]; read.push(() => ({ ir: Number(cmd.value), n: x.n || 0 }));
      }
      return h('li', {}, h('div', { class: 'do' }, body), h('div', { class: 'row' },
        h('button', { type: 'button', class: 'btn icon', 'aria-label': `Đưa bước ${i + 1} lên`, disabled: !i, onclick: () => move(i, -1) }, icon('up')),
        h('button', { type: 'button', class: 'btn icon', 'aria-label': `Đưa bước ${i + 1} xuống`, disabled: i === steps.length - 1, onclick: () => move(i, 1) }, icon('down')),
        h('button', { type: 'button', class: 'btn icon', 'aria-label': `Xóa bước ${i + 1}`, disabled: steps.length === 1, onclick: () => { keep(); steps.splice(i, 1); draw(); } }, icon('bin'))));
    }));
    for (const b of adders.children) b.disabled = steps.length >= MAX_STEPS;
  }
  draw();
  fill(s.body, field('Tên kịch bản', name), h('div', { class: 'setgroup' }, h('span', {}, 'Các bước, chạy từ trên xuống'), list, adders), look.el, err, item && h('div', { class: 'pills' },
    btn('Phím tắt iPhone', 'slim', () => { s.close(); linkSheet(1, item); }),
    btn('Xóa kịch bản', 'slim warn', async () => {
      const used = schedules.filter(x => x.action === 3 && x.irId === item.id).length;
      if (await ask('Xóa ' + item.name, used ? `${used} lịch đang dùng kịch bản này sẽ dừng lại.` : 'Các lệnh IR trong kịch bản không bị xóa.', 'Xóa', true) && await run(null, () => del('/api/scripts?id=' + item.id), 'Đã xóa')) s.close();
    })));
  fill(s.foot, btn('Lưu', 'main', async e => {
    keep();
    err.textContent = !name.value.trim() ? 'Hãy đặt tên kịch bản' : steps.some(x => 'ms' in x && !(x.ms >= 100 && x.ms <= 600000)) ? 'Mỗi lần chờ phải từ 0,1 giây đến 10 phút' : '';
    if (err.textContent) return;
    const body = { name: name.value.trim(), icon: look.icon, color: look.color, steps };
    if (await run(e, () => item ? put('/api/scripts?id=' + item.id, body) : post('/api/scripts', body), 'Đã lưu')) s.close();
  }));
}

// ---------------------------------------------------------------- Phím tắt iPhone

// Trang chạy bằng http nên trình duyệt không cho dùng navigator.clipboard.
function copyText(box) {
  box.focus(); box.select(); box.setSelectionRange(0, 999);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* báo bên dưới */ }
  toast(ok ? 'Đã sao chép liên kết' : 'Hãy giữ vào ô liên kết rồi chọn Sao chép', !ok);
}
async function linkSheet(kind, item) {
  const s = sheet('Phím tắt iPhone'), box = h('div', { class: 'form' });
  const guide = h('ol', { class: 'guide' }, ['Trên iPhone, mở ứng dụng Phím tắt và bấm dấu +.', 'Thêm tác vụ Lấy nội dung của URL (Get Contents of URL) rồi dán liên kết vào.', 'Mở phần tùy chọn của tác vụ, đổi phương thức GET thành POST.', `Đặt tên phím tắt là “${item.name}” rồi lưu. Tên này cũng là câu để gọi Siri.`, 'Chạy thử. Nếu iPhone hỏi quyền mạng nội bộ thì chọn Cho phép.'].map(t => h('li', {}, t)));
  const act = (remove) => async e => { const d = await run(e, () => post('/api/links', { kind, id: item.id, remove })); if (d) draw(remove ? '' : d.token); };
  function draw(token) {
    if (!token) return fill(box, h('p', {}, `Tạo liên kết riêng để chạy “${item.name}” từ iPhone. iPhone phải ở cùng mạng với thiết bị.`), btn('Tạo liên kết', 'main', act(false)));
    const host = state?.net.sta ? state.net.ip : location.hostname, url = input(`http://${host}/run/${token}`, { readOnly: true, 'aria-label': 'Liên kết', onclick: e => e.target.select() });
    fill(box, field('Liên kết', url, 'Ai ở cùng mạng và có liên kết này đều chạy được nút này, nhưng không vào được Cài đặt.'),
      !cfg?.wifi.static && h('p', { class: 'small dim' }, 'Nên đặt IP tĩnh trong Cài đặt, Wi-Fi. Khi IP đổi thì liên kết cũ không dùng được.'),
      h('div', { class: 'pills' }, btn('Sao chép liên kết', 'main', () => copyText(url))), guide,
      h('div', { class: 'pills' }, btn('Tạo liên kết mới', 'slim', async e => { const b = e.currentTarget; if (await ask('Tạo liên kết mới', 'Liên kết cũ sẽ ngừng hoạt động ngay.', 'Tạo mới')) await act(false)(b); }), btn('Xóa liên kết', 'slim warn', act(true))));
  }
  fill(s.body, box);
  try { draw((await get('/api/links')).items.find(l => l.kind === kind && l.id === item.id)?.token); } catch (e) { toast(e.message, true); }
}

// ---------------------------------------------------------------- Remote IR

function irPage(root) {
  const grid = h('div', { class: 'stack rooms' }), empty = h('div', { class: 'empty' }), sceneBox = h('div', { class: 'keys scenes' }), sceneBlock = h('div', { class: 'block' }, h('div', { class: 'head' }, h('h2', {}, 'Kịch bản'), btn('Tạo kịch bản', 'slim', () => scriptSheet())), sceneBox);
  let editing = false, keys = [];
  const editBtn = btn('Sửa', 'slim', () => { editing = !editing; lists(); });
  const more = btn('Sao lưu', 'slim', irBackupSheet);
  add(root, [h('div', { class: 'stack' }, h('div', { class: 'head' }, btn('Học lệnh mới', 'main', () => learnSheet()), h('div', { class: 'row' }, more, editBtn)), grid, empty, sceneBlock)]);
  async function move(e, i, by) {
    const ids = irList.map(x => x.id);
    ids.splice(i + by, 0, ids.splice(i, 1)[0]);
    await run(e, () => post('/api/ir/order', { ids }));
  }
  function lists() {
    editBtn.textContent = editing ? 'Xong' : 'Sửa';
    editBtn.hidden = !irList.length;
    sceneBlock.hidden = !irList.length || editing;
    empty.hidden = irList.length > 0;
    empty.textContent = 'Chưa có lệnh nào. Bấm Học lệnh mới rồi hướng remote vào mắt thu.';
    if (editing) {
      keys = [];
      fill(grid, h('div', { class: 'keys' }, irList.map((it, i) => h('div', { class: 'key edit' },
        h('button', { type: 'button', onclick: () => irSheet(it.id) }, h('b', {}, it.name), h('small', {}, 'Bấm để sửa')),
        h('div', { class: 'move' },
          h('button', { type: 'button', class: 'btn icon', 'aria-label': 'Đưa lên trước', disabled: i === 0, onclick: e => move(e, i, -1) }, icon('prev')),
          h('button', { type: 'button', class: 'btn icon', 'aria-label': 'Đưa ra sau', disabled: i === irList.length - 1, onclick: e => move(e, i, 1) }, icon('next')))))));
    } else {
      const g = groupKeys(irList), scenes = scripts.map(scriptKey);
      keys = [...g.keys, ...scenes];
      fill(grid, g.el);
      fill(sceneBox, scenes.length ? scenes.map(k => k.el) : h('p', { class: 'dim small hint' }, 'Ghép nhiều lệnh IR và khoảng chờ thành một nút.'));
      if (state) keys.forEach(k => k.live());
    }
  }
  return { lists, live() { keys.forEach(k => k.live()); }, event(e) { keys.forEach(k => k.event(e)); }, tick() {} };
}

// Học lệnh mới, hoặc học lại khi có item.
function learnSheet(item) {
  const d = cfg?.ir || { pulses: 371, repeats: 1, gap: 300, carrier: 38, learnSec: 30 };
  let seq = 0, timer = 0;
  const s = sheet(item ? 'Học lại ' + item.name : 'Học lệnh mới', () => {
    clearInterval(timer);
    if (seq && state?.ir.state === IR_STATE.learning && state.ir.learn.seq === seq) post('/api/ir/learn/cancel').catch(() => {});
  });
  const name = input('', { maxLength: 60, placeholder: 'Nguồn tivi' }), pulses = numInput(item?.pulses || d.pulses, 3, 1497), wait = numInput(d.learnSec, 5, 300);
  const repeats = numInput(d.repeats, 1, 20), gap = numInput(d.gap, 100, 10000), err = h('p', { class: 'err' });

  function form() {
    clearInterval(timer); seq = 0;
    fill(s.body, !item && field('Tên lệnh', name),
      h('div', { class: 'two' }, field('Số xung', pulses, 'Chỉ khung có đúng số xung này được lưu'), field('Chờ tối đa (giây)', wait)),
      !item && h('div', { class: 'two' }, field('Số lần phát', repeats, 'Lệnh bật/tắt đảo trạng thái nên để 1'), field('Khoảng nghỉ (ms)', gap)), err);
    fill(s.foot, btn('Bắt đầu học', 'main', begin));
  }
  async function begin(e) {
    err.textContent = '';
    if (!item && !name.value.trim()) { err.textContent = 'Hãy đặt tên lệnh'; name.focus(); return; }
    const p = Number(pulses.value);
    if (!(p >= 3 && p <= 1497 && p % 2 === 1)) { err.textContent = 'Số xung phải là số lẻ từ 3 đến 1497'; return; }
    const body = { pulses: p, timeout: Number(wait.value) };
    Object.assign(body, item ? { id: item.id } : { name: name.value.trim(), repeats: Number(repeats.value), gap: Number(gap.value) });
    const before = state.ir.learn.seq;
    if (await run(e, () => post('/api/ir/learn', body))) listen(before);
  }
  function listen(before) {
    s.box.dirty = true;
    const count = h('strong', { class: 'num' }), arc = document.createElementNS(SVG, 'circle'), base = document.createElementNS(SVG, 'circle'), svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    for (const [c, k] of [[base, 'base'], [arc, 'arc']]) { c.setAttribute('cx', 60); c.setAttribute('cy', 60); c.setAttribute('r', 54); c.setAttribute('pathLength', 100); c.setAttribute('class', k); svg.append(c); }
    const note = h('p', { class: 'dim small' }, 'Chưa nhận được tín hiệu nào');
    fill(s.body, h('div', { class: 'learn' }, h('div', { class: 'ring' }, svg, h('div', {}, count, h('span', {}, 'giây'))),
      h('div', {}, h('h3', {}, 'Hướng remote vào mắt thu và bấm một lần'), note)));
    fill(s.foot, btn('Hủy học', '', e => run(e, () => post('/api/ir/learn/cancel'))));
    timer = setInterval(() => {
      const l = state.ir.learn;
      if (l.seq === before) return;
      seq = l.seq;
      if (state.ir.state === IR_STATE.learning) {
        const ms = left(l.left);
        count.textContent = Math.ceil(ms / 1000);
        arc.style.strokeDashoffset = 100 - 100 * ms / l.total;
        if (l.rejects) note.textContent = `Đã bỏ qua ${l.rejects} tín hiệu. ${l.why}` + (l.last ? `, nhận ${l.last} xung.` : '.');
        return;
      }
      clearInterval(timer);
      if (l.end === 1) done(l.newId);
      else failed(l.end);
    }, 120);
  }
  function done(id) {
    fill(s.body, h('div', { class: 'learn' }, h('h3', {}, `Đã lưu ${item ? item.name : name.value.trim()}`), h('p', { class: 'dim' }, 'Phát thử để kiểm tra thiết bị có nhận lệnh không.')));
    fill(s.foot, btn('Phát thử', '', e => run(e, () => post('/api/ir/send', { id, repeats: 1 }))), btn('Xong', 'main', s.close));
  }
  function failed(why) {
    const l = state.ir.learn;
    const text = why === 2 ? 'Hết thời gian chờ' : why === 3 ? 'Đã hủy học' : 'Không lưu được lệnh';
    const last = l.rejects && l.last && l.last !== l.pulses && l.last % 2 === 1 ? l.last : 0;
    fill(s.body, h('div', { class: 'learn' }, h('h3', {}, text),
      h('p', { class: 'dim' }, l.rejects ? `Đã bỏ qua ${l.rejects} tín hiệu, lần cuối có ${l.last} xung.` : 'Không nhận được tín hiệu nào từ mắt thu.', item ? ' Dữ liệu cũ được giữ nguyên.' : '')));
    fill(s.foot, last ? btn(`Đổi thành ${last} xung`, '', () => { pulses.value = last; form(); }) : null, btn('Thử lại', 'main', form));
  }
  form();
  if (!item) name.focus();
}

function irSheet(id) {
  const it = irList.find(i => i.id === id);
  if (!it) return;
  const s = sheet(it.name);
  const name = input(it.name, { maxLength: 60 }), repeats = numInput(it.repeats, 1, 20), gap = numInput(it.gap, 100, 10000), carrier = numInput(it.carrier, 30, 60);
  const fav = option('Hiện ở Tổng quan', '', it.fav), raw = h('div', { class: 'stack' }), test = h('div', { class: 'stack' });
  const look = iconPicker(it.icon || 0, it.color || 0), group = select(GROUPS.map((g, i) => [i, g]), it.group || 0);
  fill(s.body, field('Tên lệnh', name), field('Nhóm', group), look.el,
    h('div', { class: 'two' }, field('Số lần phát', repeats, 'Lệnh đảo trạng thái nên để 1'), field('Khoảng nghỉ (ms)', gap), field('Sóng mang (kHz)', carrier)), fav.el,
    h('div', { class: 'facts-list small' }, [['Số xung', it.pulses], ['Mã CRC32', it.crc], ['Tạo lúc', stamp(it.created)], ['Sửa lúc', stamp(it.modified)]].map(([a, b]) => h('div', {}, h('span', {}, a), h('span', { class: 'num' }, b)))),
    h('div', { class: 'pills' },
      btn('Phím tắt iPhone', 'slim', () => { s.close(); linkSheet(0, it); }),
      btn('Xem Raw Data', 'slim', async e => { const d = await run(e, () => get('/api/ir/raw?id=' + id)); if (d) showRaw(raw, d); }),
      btn('Kiểm tra phát', 'slim', e => irTest(e, id, test)),
      btn('Tải file', 'slim', async e => { const d = await run(e, () => get('/api/ir/raw?id=' + id)); if (d) saveFile(`ir-${slug(it.name)}.json`, { format: 'thien-ir-1', commands: [d] }); })),
    raw, test,
    h('div', { class: 'pills' }, btn('Học lại', 'slim', () => { s.close(); learnSheet(it); }), btn('Xóa lệnh', 'slim warn', async () => {
      const used = schedules.filter(x => x.action === 0 && x.irId === id).length;
      if (!await ask('Xóa ' + it.name, used ? `${used} lịch đang dùng lệnh này sẽ dừng lại.` : 'Raw Data của lệnh sẽ bị xóa khỏi thiết bị.', 'Xóa', true)) return;
      if (await run(null, () => del('/api/ir?id=' + id), 'Đã xóa')) s.close();
    })));
  fill(s.foot, btn('Lưu', 'main', async e => {
    const body = { name: name.value.trim(), repeats: Number(repeats.value), gap: Number(gap.value), carrier: Number(carrier.value), fav: fav.value, icon: look.icon, color: look.color, group: Number(group.value) };
    if (await run(e, () => put('/api/ir?id=' + id, body), 'Đã lưu')) s.close();
  }));
}
function showRaw(box, d) {
  const total = d.raw.reduce((a, b) => a + b, 0);
  let path = 'M0 100', x = 0;
  d.raw.forEach((t, i) => { const w = t / total * 1000, y = i % 2 ? 100 : 20; path += `V${y}h${w.toFixed(3)}`; x += w; });
  path += 'V100';
  const width = Math.max(900, d.pulses * 5);
  const svg = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
  svg.setAttribute('viewBox', '0 0 1000 120'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'wave'); svg.style.width = width + 'px';
  p.setAttribute('d', path); svg.append(p);
  const text = d.raw.join(', ');
  fill(box, h('p', { class: 'small dim' }, `${d.pulses} xung, dài ${(total / 1000).toFixed(1).replace('.', ',')} ms. Mức cao là lúc phát hồng ngoại.`), h('div', { class: 'scrollx', tabIndex: 0 }, svg), h('pre', { tabIndex: 0 }, text));
}
async function irTest(e, id, box) {
  fill(box, h('p', { class: 'small dim' }, 'Đang phát một khung và đo'));
  const ok = await run(e, async () => {
    await post('/api/ir/test', { id });
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 300));
      const t = await get('/api/ir/test');
      if (t.done) return t;
    }
    throw new ApiError('Phép đo không hoàn tất', 0);
  });
  if (!ok) return fill(box);
  const off = ok.actual - ok.expected, rows = [
    ['Thời lượng khung', `${(ok.actual / 1000).toFixed(1)} ms, lệch ${(off / 1000).toFixed(2)} ms`],
    ['Trễ lập lịch', `trung bình ${ok.probeMean} µs, lớn nhất ${ok.probeMax} µs, quá 50 µs: ${ok.probeOver50}/${ok.probeCount}`],
    ['Mắt thu nghe lại', ok.loopMatch ? `đủ ${ok.loopPulses} xung, lệch trung bình ${ok.loopMean} µs, lớn nhất ${ok.loopMax} µs` : ok.loopPulses ? `nhận ${ok.loopPulses} xung, không khớp` : 'không nhận được, hãy hướng LED IR về phía mắt thu'],
  ];
  fill(box, h('div', { class: 'facts-list small' }, rows.map(([a, b]) => h('div', {}, h('span', {}, a), h('span', { class: 'num' }, b)))));
}

// ---------------------------------------------------------------- Sao lưu

const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lenh';
function saveFile(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function pickFile(accept) {
  return new Promise(done => { const f = h('input', { type: 'file', accept, onchange: () => done(f.files[0]) }); f.click(); });
}
async function readBackup() {
  const f = await pickFile('.json,application/json');
  if (!f) return null;
  try {
    const d = JSON.parse(await f.text());
    if (!['thien-ir-1', 'thien-backup-1'].includes(d.format) || !Array.isArray(d.commands)) throw 0;
    return d;
  } catch { toast('File này không phải bản sao lưu của thiết bị', true); return null; }
}
async function allCommands(progress) {
  const out = [];
  for (const i of irList) { progress(`${out.length + 1}/${irList.length}`); out.push(await get('/api/ir/raw?id=' + i.id)); }
  return out;
}
// Thêm từng lệnh, bỏ qua lệnh trùng tên và trùng dữ liệu. Trả bảng đổi ID cũ sang ID mới.
async function importCommands(list, progress) {
  const map = {}, failed = [];
  let added = 0, n = 0;
  for (const c of list) {
    progress(`${++n}/${list.length}`);
    const same = irList.find(i => i.name === c.name && i.crc === c.crc);
    if (same) { map[c.id] = same.id; continue; }
    try {
      const { name, pulses, carrier, repeats, gap, fav, icon = 0, color = 0, group = 0, created, crc, raw } = c;
      map[c.id] = (await post('/api/ir/import', { name, pulses, carrier, repeats, gap, fav, icon, color, group, created, crc, raw })).id;
      added++;
    } catch (e) { failed.push(`${c.name || 'Không tên'}: ${e.message}`); if (!e.status) break; }
  }
  return { map, added, failed };
}
function irBackupSheet() {
  const s = sheet('Sao lưu lệnh IR'), note = h('p', { class: 'small dim' });
  const say = t => { note.textContent = t; };
  fill(s.body, h('p', {}, `Thiết bị đang có ${irList.length} trên ${cfg?.about.maxIr ?? 60} lệnh. File sao lưu dùng được trên ESP32 khác chạy cùng firmware.`),
    h('div', { class: 'pills' },
      btn('Tải file sao lưu', '', e => run(e, async () => saveFile('lenh-ir.json', { format: 'thien-ir-1', commands: await allCommands(t => say('Đang đọc ' + t)) })).then(() => say('')), { disabled: !irList.length }),
      btn('Nhập từ file', '', async e => {
        const b = e.currentTarget, d = await readBackup();
        if (!d) return;
        const r = await run(b, () => importCommands(d.commands, t => say('Đang ghi ' + t)));
        if (r) say(`Đã thêm ${r.added} lệnh.` + (r.failed.length ? ' Lỗi: ' + r.failed.join('; ') : ''));
      })), note);
}

// ---------------------------------------------------------------- MOSFET

function loadPage(root) {
  const load = loadPanel(), seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Chế độ' }), body = h('div');
  let tab = null, tabs = [], parts = {};
  add(root, [h('div', { class: 'cols' }, h('div', { class: 'stack' }, load.el, panicButton()), h('div', { class: 'stack' }, seg, body))]);
  tabs = MODES.map((m, i) => h('button', { type: 'button', onclick: () => { tab = i; build(); mark(); } }, m));
  add(seg, tabs);
  const save = (e, change, ok) => loadDo(e, { action: 'config', ...change }, ok);

  function mark() { tabs.forEach((b, i) => { b.setAttribute('aria-pressed', i === tab); b.classList.toggle('running', state?.load.mode === i); }); }
  function useButton(mode) {
    return btn('Dùng chế độ này', 'live wide', e => save(e, { mode }));
  }
  function build() {
    if (!cfg) return;
    const c = cfg.load;
    parts = {};
    if (tab === 0) {
      const d = duration(10000);
      parts.use = useButton(0);
      const boot = option('Bật lại đầu ra sau khi mất điện', 'Chỉ áp dụng khi đang bật thủ công không hẹn giờ. Mặc định tắt.', c.restoreOutput, (v, el) => save(null, { restoreOutput: v }).then(ok => { if (!ok) el.checked = !v; }));
      fill(body, h('div', { class: 'stack' }, parts.use,
        h('div', { class: 'panel form' }, h('h2', {}, 'Bật rồi tự tắt'),
          h('div', { class: 'pills' }, [5, 30, 60, 300, 600].map(s => btn(span(s * 1000), 'slim', e => loadDo(e, { action: 'on', ms: s * 1000 })))),
          durField('Thời gian khác', d), btn('Bật có hẹn giờ', 'main', e => checkMs(d.ms, 100, 864e5) && loadDo(e, { action: 'on', ms: d.ms }))),
        h('div', { class: 'panel' }, boot.el)));
    } else if (tab === 1) {
      const deb = numInput(c.debounce, 5, 10000), hold = duration(c.hold), lock = duration(c.lockout);
      parts.lamp = h('i', { class: 'lamp' }); parts.level = h('b');
      parts.use = useButton(1);
      fill(body, h('div', { class: 'stack' }, parts.use, h('div', { class: 'panel signal' }, parts.lamp, h('span', {}, `Tín hiệu GPIO${cfg.system.pins.sensor}`), h('span', { class: 'push' }, parts.level)),
        h('div', { class: 'panel form' }, field('Chống nhiễu (ms)', deb, 'Tín hiệu phải giữ HIGH đủ lâu mới được tính'), durField('Giữ bật thêm', hold, 'MOSFET bật suốt lúc tín hiệu HIGH. Về LOW thì giữ thêm thời gian này rồi mới tắt'), durField('Khóa giữa hai lần kích', lock),
          btn('Lưu', 'main', e => checkMs(hold.ms, 100, 864e5) && checkMs(lock.ms, 0, 864e5) && save(e, { debounce: Number(deb.value), hold: hold.ms, lockout: lock.ms }, 'Đã lưu'))),
        bootOption(c)));
    } else {
      const x = duration(c.autoOn), y = duration(c.autoPeriod), now = option('Bật ngay khi bắt đầu', 'Tắt mục này để chờ hết chu kỳ đầu tiên.', c.autoNow), err = h('p', { class: 'err' });
      parts.use = useButton(2);
      fill(body, h('div', { class: 'stack' }, parts.use,
        h('div', { class: 'panel form' }, durField('Bật trong', x), durField('Lặp lại mỗi', y, 'Tính từ đầu lần bật này tới đầu lần bật kế tiếp'), now.el, err,
          btn('Lưu', 'main', e => {
            err.textContent = !(x.ms >= 100) || !(y.ms >= 1000) ? 'Hãy nhập đủ thời gian bật và chu kỳ' : x.ms > y.ms ? 'Thời gian bật không được lớn hơn chu kỳ' : '';
            if (!err.textContent) save(e, { autoOn: x.ms, autoPeriod: y.ms, autoNow: now.value }, 'Đã lưu');
          })), bootOption(c)));
    }
    live();
  }
  function bootOption(c) {
    return h('div', { class: 'panel' }, option('Chạy lại chế độ sau khi khởi động', 'Mặc định tắt: sau khi mất điện, chế độ ở trạng thái tạm dừng.', c.resumeOnBoot, (v, el) => save(null, { resumeOnBoot: v }).then(ok => { if (!ok) el.checked = !v; })).el);
  }
  function checkMs(ms, min, max) {
    if (ms >= min && ms <= max) return true;
    toast(`Thời gian phải từ ${span(min)} đến ${span(max)}`, true);
    return false;
  }
  function live() {
    if (!state) return;
    if (tab == null) { tab = state.load.mode; build(); }
    mark();
    if (parts.use) { parts.use.hidden = state.load.mode === tab; parts.use.disabled = state.load.emergency; }
    if (parts.lamp) { parts.lamp.classList.toggle('hi', state.sensor.level); parts.level.textContent = state.sensor.level ? 'HIGH' : 'LOW'; }
  }
  let built = -1;
  return { lists() { if (built !== seen.cfg && tab != null) { built = seen.cfg; build(); } }, live, tick() { load.tick(); } };
}

// ---------------------------------------------------------------- Hẹn giờ

const STATUS = [null, ['Đã chạy', 'live'], ['Lần gần nhất bị lỗi', 'stop'], ['Đã bỏ lỡ', 'wait'], ['Dừng vì thiết bị khởi động lại', 'wait'], ['Lệnh hoặc kịch bản đã bị xóa', 'stop']];
function schedulePage(root) {
  const list = h('ul', { class: 'panel list' }), warn = h('div', { class: 'panel head' });
  let rows = [];
  add(root, [h('div', { class: 'stack' }, h('div', { class: 'head' }, btn('Thêm lịch', 'main', () => scheduleSheet())), warn, list)]);
  fill(warn, h('span', {}, 'Thiết bị chưa có giờ nên lịch theo giờ chưa chạy.'), btn('Lấy giờ từ máy này', 'slim', syncTime));
  return {
    lists() {
      rows = schedules.map(s => ({ s, note: h('span', { class: 'num' }) }));
      fill(list, rows.length ? rows.map(({ s, note }) => {
        const st = STATUS[s.status];
        return h('li', {}, h('button', { type: 'button', class: 'body' + (s.enabled ? '' : ' quiet'), onclick: () => scheduleSheet(s) },
          h('div', { class: 'time num' }, whenText(s)), h('div', {}, s.what.startsWith(s.name) ? s.what : `${s.name}: ${s.what}`),
          h('div', { class: 'small dim' }, note, st && ' ', st && h('span', { class: 'tag ' + st[1] }, st[0]))),
          toggle(s.enabled, 'Bật lịch ' + s.name, (v, el) => run(null, () => put('/api/schedules?id=' + s.id, { enabled: v })).then(ok => { if (!ok) el.checked = !v; })));
      }) : h('li', { class: 'dim' }, 'Chưa có lịch nào'));
    },
    live() { warn.hidden = !!state.time; },
    tick() {
      for (const { s, note } of rows) note.textContent = s.kind === 1 ? (s.left ? (s.enabled ? 'Còn ' : 'Đang dừng ở ') + digits(schedLeft(s)) : '') : s.enabled ? (s.next ? 'Lần tới ' + soon(s.next) : '') : '';
    },
  };
}
const syncTime = e => run(e, () => post('/api/time', { epoch: Math.floor(Date.now() / 1000) }), 'Đã đặt giờ');

function scheduleSheet(s0) {
  const s = sheet(s0 ? 'Sửa lịch' : 'Lịch mới');
  const v = s0 ? { ...s0 } : { kind: 0, action: irList.length ? 0 : 1, days: 0, minute: 420, date: 0, irId: irList[0]?.id || 0, repeats: 0, onMs: 60000, seconds: 600, catchUp: false, enabled: true, name: '' };
  const name = input(s0 && s0.name !== s0.what ? s0.name : '', { maxLength: 45, placeholder: 'Tự đặt theo việc cần làm' }), err = h('p', { class: 'err' });
  const action = select([[0, 'Phát lệnh IR'], [1, 'Bật MOSFET'], [2, 'Tắt MOSFET'], ...(scripts.length || v.action === 3 ? [[3, 'Chạy kịch bản']] : [])], v.action), what = h('div', { class: 'form' }), when = h('div', { class: 'form' });
  const kinds = ['Theo giờ', 'Đếm ngược'].map((t, i) => h('button', { type: 'button', onclick: () => { keep(); v.kind = i; draw(); } }, t));
  let read = () => ({});
  const keep = () => { for (const [k, x] of Object.entries(read())) if (!Number.isNaN(x)) v[k] = x; };  // giữ phần đã nhập khi đổi loại
  action.addEventListener('change', () => { keep(); v.action = Number(action.value); draw(); });
  const today = local(deviceTime()), iso = d => d.toISOString().slice(0, 10);

  function draw() {
    const parts = [];
    if (v.action === 0) {
      const cmd = select(irList.map(i => [i.id, i.name]), v.irId), rep = numInput(v.repeats || '', 1, 20);
      rep.placeholder = 'Theo cài đặt của lệnh';
      fill(what, irList.length ? [field('Lệnh IR', cmd), field('Số lần phát', rep)] : h('p', { class: 'dim' }, 'Chưa có lệnh IR nào, hãy học lệnh trước.'));
      parts.push(() => ({ irId: Number(cmd.value), repeats: Number(rep.value) || 0 }));
    } else if (v.action === 3) {
      const pick = select(scripts.map(i => [i.id, i.name]), scripts.some(i => i.id === v.irId) ? v.irId : scripts[0]?.id);
      fill(what, field('Kịch bản', pick));
      parts.push(() => ({ irId: Number(pick.value) }));
    } else if (v.action === 1) {
      const auto = option('Tự tắt', '', v.onMs > 0, on => { d.el.parentNode.hidden = !on; }), d = duration(v.onMs || 60000), box = durField('Bật trong', d);
      box.hidden = !v.onMs;
      fill(what, auto.el, box);
      parts.push(() => ({ onMs: auto.value ? d.ms : 0 }));
    } else fill(what);

    kinds.forEach((b, i) => b.setAttribute('aria-pressed', i === v.kind));
    if (v.kind === 0) {
      const t = input(`${pad(Math.floor(v.minute / 60))}:${pad(v.minute % 60)}`, { type: 'time', required: true });
      const day = input(v.date ? `${Math.floor(v.date / 1e4)}-${pad(Math.floor(v.date / 100) % 100)}-${pad(v.date % 100)}` : '', { type: 'date', min: iso(today) });
      const dayField = field('Ngày chạy', day, 'Để trống thì chạy vào lần tới gặp giờ này');
      const boxes = DAYS.map((n, i) => h('button', { type: 'button', 'aria-pressed': !!(v.days >> i & 1), onclick: e => { v.days ^= 1 << i; paint(); } }, n));
      const paint = () => { boxes.forEach((b, i) => b.setAttribute('aria-pressed', !!(v.days >> i & 1))); dayField.hidden = v.days > 0; };
      const catchUp = option('Chạy bù nếu bị lỡ do mất điện', `Chỉ khi trễ không quá ${cfg?.system.catchUp ?? 60} phút.`, v.catchUp);
      fill(when, field('Giờ', t), h('div', { class: 'field' }, h('span', {}, 'Lặp lại'), h('div', { class: 'days' }, boxes),
        h('div', { class: 'pills' }, btn('Hằng ngày', 'slim', () => { v.days = 127; paint(); }), btn('T2 đến T6', 'slim', () => { v.days = 31; paint(); }), btn('Một lần', 'slim', () => { v.days = 0; paint(); }))), dayField, catchUp.el);
      paint();
      parts.push(() => {
        const [hh, mm] = t.value.split(':').map(Number);
        return { minute: hh * 60 + mm, days: v.days, date: v.days || !day.value ? 0 : Number(day.value.replaceAll('-', '')), catchUp: catchUp.value };
      });
    } else {
      const d = duration(v.seconds * 1000);
      fill(when, durField('Chạy sau', d));
      parts.push(() => ({ seconds: Math.round(d.ms / 1000) }));
    }
    read = () => Object.assign({}, ...parts.map(p => p()));
  }
  async function save(e) {
    err.textContent = '';
    const body = { kind: v.kind, action: v.action, enabled: true, ...read() };
    if (Object.values(body).some(x => typeof x === 'number' && !Number.isFinite(x))) { err.textContent = 'Hãy nhập đủ giờ và thời gian'; return; }
    if (v.action === 0 && !body.irId) { err.textContent = 'Hãy chọn lệnh IR'; return; }
    const cmd = (body.action === 3 ? scripts : irList).find(i => i.id === body.irId);
    let auto = v.action === 0 ? 'Phát ' + cmd.name : v.action === 3 ? 'Kịch bản ' + cmd.name : v.action === 1 ? 'Bật MOSFET' : 'Tắt MOSFET';
    while (new TextEncoder().encode(auto).length > 47) auto = [...auto].slice(0, -1).join('');
    body.name = name.value.trim() || auto;
    if (await run(e, () => s0 ? put('/api/schedules?id=' + s0.id, body) : post('/api/schedules', body), 'Đã lưu lịch')) s.close();
  }
  fill(s.body, field('Việc cần làm', action), what, h('div', { class: 'seg' }, kinds), when, field('Tên lịch', name), err);
  fill(s.foot, s0 && btn('Xóa', 'warn', async e => { if (await ask('Xóa lịch', whenText(s0) + ', ' + s0.name, 'Xóa', true) && await run(null, () => del('/api/schedules?id=' + s0.id), 'Đã xóa')) s.close(); }), btn('Lưu', 'main', save));
  draw();
}

// ---------------------------------------------------------------- Cài đặt

function settingsPage(root) {
  const items = [
    ['Wi-Fi', wifiSheet, () => state?.net.sta ? `${state.net.ssid}, ${state.net.ip}` : state?.net.note || ''],
    ['Telegram', telegramSheet, () => cfg.telegram.bot ? '@' + cfg.telegram.bot : cfg.telegram.enabled ? cfg.telegram.note || 'Đang kết nối' : 'Đang tắt'],
    window.cloud ? window.cloud.menu : ['Điều khiển từ xa', cloudSheet, () => cfg.cloud.host ? cfg.cloud.note || 'Đang kết nối' : 'Chưa ghép nối'],
    ['Giờ và tên thiết bị', timeSheet, () => state?.time ? stamp(deviceTime()) : 'Chưa có giờ'],
    ['Mặc định khi học IR', irDefaultSheet, () => `${cfg.ir.pulses} xung, ${cfg.ir.repeats} lần, nghỉ ${cfg.ir.gap} ms`],
    ['Chân GPIO', pinSheet, () => { const p = cfg.system.pins; return `Thu ${p.irRx}, phát ${p.irTx}, cảm biến ${p.sensor}, MOSFET ${p.load}`; }],
    ['Giao diện', () => { location.hash = '#/look'; }, () => LOOKS[ui.look][0]],
    ['Mật khẩu quản trị', passwordSheet, () => ''],
    ['Sao lưu và khôi phục', backupSheet, () => 'Lệnh IR, kịch bản, lịch và cấu hình'],
    ['Nhật ký hoạt động', () => { location.hash = '#/log'; }, () => ''],
    ['Cập nhật firmware', otaSheet, () => 'Bản ' + cfg.version],
    ['Thông tin thiết bị', aboutSheet, () => ''],
  ];
  let notes = [];
  const list = h('ul', { class: 'panel list' });
  add(root, [h('div', { class: 'stack' }, list, h('div', { class: 'pills' },
    btn('Đăng xuất', '', () => run(null, () => post('/api/logout')).then(showGate)),
    btn('Khởi động lại', '', async () => { if (await ask('Khởi động lại', 'MOSFET sẽ tắt và các đếm ngược đang chạy sẽ dừng.', 'Khởi động lại') && await run(null, () => post('/api/system/restart'))) toast('Đang khởi động lại'); }),
    btn('Xóa cấu hình', 'warn', resetSheet)))]);
  return {
    lists() {
      if (!cfg) return;
      notes = items.map(([, , note]) => ({ el: h('span', { class: 'dim small' }), note }));
      fill(list, items.map(([name, open], i) => h('li', {}, h('button', { type: 'button', class: 'go', onclick: () => open() }, h('span', {}, h('b', {}, name), h('div', {}, notes[i].el)), icon('next')))));
    },
    tick() { for (const n of notes) { const t = n.note(); if (n.el.textContent !== t) n.el.textContent = t; } },
  };
}
const saveCfg = (e, section, body, s, ok = 'Đã lưu') => run(e, async () => {
  const r = await put('/api/config', { [section]: body });
  s?.close();
  if (r.restart) toast('Khởi động lại thiết bị để áp dụng');
  return r;
}, ok);

function wifiSheet() {
  const w = cfg.wifi, s = sheet('Wi-Fi');
  const ssid = input(w.ssid, { maxLength: 32, autocapitalize: 'none' }), pass = input('', { type: 'password', autocomplete: 'new-password', placeholder: w.hasPass ? 'Giữ mật khẩu đang lưu' : 'Để trống nếu mạng mở' });
  const host = input(w.host, { maxLength: 24, autocapitalize: 'none' }), found = h('div', { class: 'pills' });
  const ip = ipInput(w.ip, 'Địa chỉ IP', '192.168.1.50'), gw = ipInput(w.gateway, 'Gateway', '192.168.1.1'), mask = ipInput(w.mask || '255.255.255.0', 'Subnet mask'), dns = ipInput(w.dns, 'DNS (có thể để trống)');
  const box = h('div', { class: 'form', hidden: !w.static }, ip.el, gw.el, mask.el, dns.el);
  const st = option('IP tĩnh', '', w.static, v => { box.hidden = !v; }), ap = input('', { type: 'password', autocomplete: 'new-password', placeholder: 'Giữ mật khẩu đang lưu' });
  const scan = btn('Tìm mạng', 'slim', e => run(e, async () => {
    await post('/api/wifi/scan');
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 700));
      const d = await get('/api/wifi/scan');
      if (!d.done) continue;
      fill(found, d.items.length ? d.items.map(n => btn(`${n.ssid} (${n.rssi} dBm)`, 'slim', () => { ssid.value = n.ssid; pass.focus(); })) : h('p', { class: 'dim' }, 'Không thấy mạng nào'));
      return;
    }
    throw new ApiError('Quét mạng quá lâu', 0);
  }));
  fill(s.body, h('div', { class: 'row' }, h('span', { class: 'dim small' }, state?.net.sta ? 'Đang kết nối ' + state.net.ssid : state?.net.note), h('span', { class: 'push' }, scan)), found,
    field('Tên Wi-Fi', ssid), field('Mật khẩu', pass), st.el, box,
    field('Tên trong mạng', host, 'Mở trang bằng http://tên.local'),
    field('Mật khẩu AP cấu hình', ap, `Thiết bị phát mạng ${w.ap} khi không vào được Wi-Fi.` + (w.apDefault ? ' Đang dùng mật khẩu mặc định, nên đổi.' : '')));
  fill(s.foot, btn('Lưu và kết nối', 'main', async e => {
    const body = { ssid: ssid.value.trim(), host: host.value.trim(), static: st.value };
    if (pass.value) body.pass = pass.value;
    if (ap.value) body.apPass = ap.value;
    if (st.value) Object.assign(body, { ip: ip.value, gateway: gw.value, mask: mask.value, dns: dns.value });
    if (await saveCfg(e, 'wifi', body, s, 'Đã lưu, thiết bị đang kết nối lại') && st.value && body.ip !== location.hostname) toast('Địa chỉ mới: http://' + body.ip);
  }));
}
function telegramSheet() {
  const t = cfg.telegram, s = sheet('Telegram');
  const token = input('', { type: 'password', autocomplete: 'off', placeholder: t.hasToken ? 'Giữ token đang lưu' : 'Dán token từ BotFather' }), gap = numInput(t.gap, 3, 3600);
  const ids = input(t.allowed.join(', '), { placeholder: '123456789', inputMode: 'text' }), on = option('Dùng bot Telegram', '', t.enabled || !t.hasToken);
  const kinds = ['Khởi động và mất điện', 'Có Internet trở lại', 'Kết quả học IR', 'Cảm biến phát hiện tín hiệu', 'MOSFET bật hoặc tắt', 'Lịch hoặc kịch bản được chạy', 'Lỗi hệ thống'].map((n, i) => option(n, '', !!(t.notify >> i & 1)));
  const known = t.strangerId && !t.allowed.includes(t.strangerId) && h('div', { class: 'row wrap' }, h('span', {}, `${t.strangerName || 'Tài khoản'} (${t.strangerId}) vừa nhắn cho bot`),
    btn('Cho phép', 'slim', e => { ids.value = [...ids.value.split(/[\s,;]+/).filter(Boolean), t.strangerId].join(', '); e.currentTarget.disabled = true; }));
  fill(s.body, t.note && h('p', { class: 'dim' }, t.note), on.el, field('Token', token, 'Lưu trong thiết bị, không hiển thị lại'),
    field('ID được điều khiển', ids, 'Tối đa 6 ID, cách nhau bằng dấu phẩy. Nhắn cho bot để biết ID của bạn.'), known,
    h('div', {}, h('h3', {}, 'Thông báo'), kinds.map(k => k.el)), field('Cách nhau ít nhất (giây)', gap, 'Các sự kiện trong khoảng này được gộp vào một tin'));
  fill(s.foot, t.hasToken && btn('Gửi thử', '', e => run(e, () => post('/api/telegram/test'), 'Đã gửi tin thử')), btn('Lưu', 'main', e => {
    const body = { enabled: on.value, allowed: ids.value.split(/[\s,;]+/).filter(Boolean), notify: kinds.reduce((a, k, i) => a | (k.value ? 1 << i : 0), 0), gap: Number(gap.value) };
    if (token.value.trim()) body.token = token.value.trim();
    saveCfg(e, 'telegram', body, s);
  }));
}
// Mã ghép nối tạo từ trang web trên Internet: máy chủ, khóa công khai, mã thiết bị và bí mật của thiết bị.
function cloudSheet() {
  const c = cfg.cloud, s = sheet('Điều khiển từ xa');
  const code = input('', { autocapitalize: 'none', spellcheck: false });
  fill(s.body, h('p', { class: 'dim' }, c.host ? `${c.host}: ${c.note || 'đang kết nối'}` : 'Mở trang web của bạn trên Internet, đăng nhập rồi bấm Thêm thiết bị để lấy mã.'),
    field(c.host ? 'Mã ghép nối mới' : 'Mã ghép nối', code, 'Thiết bị tự gọi ra ngoài, không cần mở cổng trên modem.'));
  fill(s.foot, c.host && btn('Ngắt kết nối', 'warn', async e => { if (await ask('Ngắt kết nối', 'Trang web trên Internet sẽ không điều khiển được thiết bị này nữa.', 'Ngắt', true)) saveCfg(e, 'cloud', {}, s); }),
    btn('Kết nối', 'main', e => {
      let v = [];
      try { v = atob(code.value.replace(/\s/g, '')).split('|'); } catch { /* báo lỗi bên dưới */ }
      if (v.length !== 4) return toast('Mã ghép nối không đúng', true);
      saveCfg(e, 'cloud', { host: v[0], api: v[1], device: v[2], key: v[3] }, s, 'Đã lưu, đang kết nối');
    }));
}
function timeSheet() {
  const c = cfg.system, s = sheet('Giờ và tên thiết bị'), zones = [];
  for (let m = -720; m <= 840; m += 30) zones.push([m, `UTC${m < 0 ? '-' : '+'}${Math.floor(Math.abs(m) / 60)}${m % 60 ? ':30' : ''}`]);
  const name = input(c.name, { maxLength: 30 }), tz = select(zones, c.tz), ntp = input(c.ntp, { maxLength: 47, autocapitalize: 'none' }), late = numInput(c.catchUp, 1, 1440);
  fill(s.body, field('Tên thiết bị', name), field('Múi giờ', tz), field('Máy chủ NTP', ntp), field('Chạy bù tối đa (phút)', late, 'Chỉ áp dụng cho lịch có bật chạy bù'),
    h('div', { class: 'row wrap' }, h('span', { class: 'dim small' }, state?.synced ? 'Đã đồng bộ qua NTP' : state?.time ? 'Giờ chưa được NTP xác nhận' : 'Chưa có giờ'), h('span', { class: 'push' }, btn('Lấy giờ từ máy này', 'slim', syncTime))));
  fill(s.foot, btn('Lưu', 'main', e => saveCfg(e, 'system', { name: name.value.trim(), tz: Number(tz.value), ntp: ntp.value.trim(), catchUp: Number(late.value) }, s)));
}
function irDefaultSheet() {
  const c = cfg.ir, s = sheet('Mặc định khi học IR');
  const p = numInput(c.pulses, 3, 1497), r = numInput(c.repeats, 1, 20), g = numInput(c.gap, 100, 10000), k = numInput(c.carrier, 30, 60), w = numInput(c.learnSec, 5, 300);
  fill(s.body, h('div', { class: 'two' }, field('Số xung', p), field('Số lần phát', r), field('Khoảng nghỉ (ms)', g), field('Sóng mang (kHz)', k), field('Chờ học (giây)', w)), h('p', { class: 'dim small' }, 'Chỉ áp dụng cho lệnh học sau này. Lệnh đã lưu giữ cài đặt riêng.'));
  fill(s.foot, btn('Lưu', 'main', e => saveCfg(e, 'ir', { pulses: Number(p.value), repeats: Number(r.value), gap: Number(g.value), carrier: Number(k.value), learnSec: Number(w.value) }, s)));
}
function pinSheet() {
  const c = cfg.system, s = sheet('Chân GPIO'), pins = cfg.allowedPins.map(p => [p, 'GPIO' + p]);
  const f = { irRx: select(pins, c.pins.irRx), irTx: select(pins, c.pins.irTx), sensor: select(pins, c.pins.sensor), load: select(pins, c.pins.load) };
  const down = option('Điện trở kéo xuống cho cảm biến', 'Giữ mức LOW khi dây cảm biến bị tuột.', c.pulldown);
  fill(s.body, h('div', { class: 'two' }, field('Mắt thu IR', f.irRx), field('Phát IR', f.irTx), field('Cảm biến', f.sensor), field('MOSFET tải', f.load)), down.el, h('p', { class: 'dim small' }, 'Ngắt tải trước khi đổi chân. Thay đổi có hiệu lực sau khi khởi động lại.'));
  fill(s.foot, btn('Lưu', 'main', e => saveCfg(e, 'system', { pins: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, Number(v.value)])), pulldown: down.value }, s)));
}
function passwordSheet() {
  const s = sheet('Mật khẩu quản trị'), old = input('', { type: 'password', autocomplete: 'current-password' }), a = input('', { type: 'password', autocomplete: 'new-password' }), b = input('', { type: 'password', autocomplete: 'new-password' }), err = h('p', { class: 'err' });
  fill(s.body, field('Mật khẩu hiện tại', old), field('Mật khẩu mới', a, 'Từ 8 đến 64 ký tự'), field('Nhập lại mật khẩu mới', b), err);
  fill(s.foot, btn('Đổi mật khẩu', 'main', async e => {
    err.textContent = a.value !== b.value ? 'Hai mật khẩu mới không giống nhau' : a.value.length < 8 ? 'Mật khẩu phải có ít nhất 8 ký tự' : '';
    if (err.textContent) return;
    if (await run(e, () => post('/api/password', { old: old.value, password: a.value }), 'Đã đổi mật khẩu')) { s.close(); connect(); }
  }));
}
function backupSheet() {
  const s = sheet('Sao lưu và khôi phục'), note = h('p', { class: 'small dim' }), say = t => { note.textContent = t; };
  fill(s.body, h('p', {}, 'File gồm lệnh IR, kịch bản, lịch, cấu hình MOSFET, IR và giờ. Mật khẩu Wi-Fi và token Telegram không nằm trong file. Liên kết Phím tắt cũng không được sao lưu, phải tạo lại.'), h('div', { class: 'pills' },
    btn('Tải bản sao lưu', '', e => run(e, async () => {
      const { load, ir, system } = await get('/api/config'), { items } = await get('/api/schedules'), scenes = (await get('/api/scripts')).items;
      saveFile('sao-luu.json', { format: 'thien-backup-1', config: { load, ir, system }, schedules: items, scripts: scenes, commands: await allCommands(t => say('Đang đọc lệnh ' + t)) });
      say('');
    })),
    btn('Khôi phục từ file', '', async e => {
      const b = e.currentTarget, d = await readBackup();
      if (!d || !await ask('Khôi phục', `Thêm ${d.commands.length} lệnh IR và ${d.schedules?.length || 0} lịch, thay cấu hình hiện tại. Dữ liệu đang có không bị xóa.`, 'Khôi phục')) return;
      const r = await run(b, async () => {
        const out = await importCommands(d.commands, t => say('Đang ghi lệnh ' + t));
        if (d.config) {
          const { load, ir, system } = d.config;
          if (ir) await put('/api/config', { ir });
          if (system) await put('/api/config', { system: { name: system.name, tz: system.tz, ntp: system.ntp, catchUp: system.catchUp } });
          if (load) await post('/api/load', { action: 'config', ...load, mode: 0 });   // không để chế độ tự chạy ngay
        }
        const scene = {};
        for (const { id, name, icon, color, steps } of d.scripts || []) {
          const mine = steps.map(x => 'ms' in x ? x : { ...x, ir: out.map[x.ir] || 0 }), same = scripts.find(o => o.name === name && JSON.stringify(o.steps) === JSON.stringify(mine));
          if (same) { scene[id] = same.id; continue; }
          try { scene[id] = (await post('/api/scripts', { name, icon, color, steps: mine })).id; } catch (err) { out.failed.push(`Kịch bản ${name}: ${err.message}`); }
        }
        for (const x of d.schedules || []) {
          if (schedules.some(o => o.name === x.name && whenText(o) === whenText(x))) continue;
          const { name, kind, action, days, minute, date, repeats, onMs, seconds, catchUp } = x;
          try { await post('/api/schedules', { name, kind, action, days, minute, date, repeats, onMs, seconds, catchUp, irId: (action === 3 ? scene : out.map)[x.irId] || 0, enabled: x.enabled && kind === 0 }); } catch (err) { out.failed.push(`Lịch ${name}: ${err.message}`); }
        }
        return out;
      });
      if (r) say(`Đã thêm ${r.added} lệnh. MOSFET được để ở chế độ thủ công.` + (r.failed.length ? ' Lỗi: ' + r.failed.join('; ') : ''));
    })), note);
}
function otaSheet() {
  const s = sheet('Cập nhật firmware');
  fill(s.body, h('p', {}, `Đang chạy bản ${cfg.version}. Chọn file firmware.bin, không dùng file merged. Lệnh IR và cấu hình được giữ nguyên.`));
  fill(s.foot, btn('Chọn file và cập nhật', 'main', async e => {
    const b = e.currentTarget, f = await pickFile('.bin');
    if (!f) return;
    const first = new Uint8Array(await f.slice(0, 1).arrayBuffer())[0];
    if (first !== 0xE9) return toast('File này không phải firmware ESP32', true);
    if (await run(b, () => api('POST', '/api/ota', f, true), 'Đã nạp, thiết bị đang khởi động lại')) s.close();
  }));
}
function aboutSheet() {
  const s = sheet('Thông tin thiết bị'), a = cfg.about;
  fill(s.body, h('div', { class: 'facts-list' }, [['Firmware', cfg.version], ['Hoạt động', span(state.up * 1000)], ['Giờ thiết bị', state.time ? stamp(deviceTime()) : 'Chưa đồng bộ'], ['Sóng Wi-Fi', state.net.sta ? state.net.rssi + ' dBm' : 'Chưa kết nối'], ['ESP-IDF', a.sdk], ['MAC', a.mac], ['Khởi động gần nhất', a.reset], ['RAM trống', `${Math.round(state.heap / 1024)} KB, thấp nhất ${Math.round(state.minHeap / 1024)} KB`],
    ['Bộ nhớ dữ liệu', `${Math.round(a.fsUsed / 1024)}/${Math.round(a.fsTotal / 1024)} KB`], ['Lệnh IR', `${irList.length}/${a.maxIr}`], ['Kịch bản', `${scripts.length}/${a.maxScripts}`], ['Lịch', `${schedules.length}/${a.maxSchedules}`], ['File IR hỏng', state.ir.corrupt], ['Trễ điều khiển lớn nhất', state.load.late + ' ms']]
    .map(([k, v]) => h('div', {}, h('span', {}, k), h('span', { class: 'num' }, v)))));
}
async function resetSheet() {
  let all = false;
  const s = sheet('Xóa cấu hình'), word = input('', { placeholder: 'XOA', autocapitalize: 'characters' });
  const opt = option('Xóa cả lệnh IR và lịch', '', false, v => { all = v; });
  const go = btn('Xóa', 'stop', e => run(e, () => post('/api/system/reset', { confirm: 'XOA', all }), 'Thiết bị đang khởi động lại').then(ok => ok && s.close()), { disabled: true });
  word.addEventListener('input', () => { go.disabled = word.value.trim().toUpperCase() !== 'XOA'; });
  fill(s.body, h('p', {}, 'Xóa Wi-Fi, Telegram, mật khẩu quản trị và cấu hình điều khiển. Sau đó thiết bị phát AP để cài đặt lại.'), opt.el, field('Gõ XOA để xác nhận', word));
  fill(s.foot, btn('Hủy', '', s.close), go);
}

// ---------------------------------------------------------------- Giao diện

// Tên, mô tả, chế độ sáng tối được hỗ trợ.
const LOOKS = {
  glass: ['Liquid Glass', 'Kính lỏng như iPhone'], basic: ['Cơ bản', 'Gọn, rõ, dễ đọc'], tonal: ['Material', 'Khối bo tròn, màu theo điểm nhấn'],
  pastel: ['Pastel', 'Màu dịu, hợp ban đêm'], oled: ['Đen OLED', 'Nền đen tuyệt đối, đỡ tốn pin', 'dark'], retro: ['Hoài cổ', 'Tông ấm, viền dày'],
  term: ['Terminal', 'Màn hình lân quang', 'dark'], ink: ['Mực in', 'Tương phản cao, dễ nhìn nhất'],
};
const ACCENTS = ['#0a7d5e', '#2563eb', '#7c4dff', '#d6409f', '#e5484d', '#e8710a', '#d9a400', '#0c98a8'];
const BLOCKS = { load: ['MOSFET', 0], panic: ['Tắt khẩn cấp', 0], script: ['Kịch bản', 1], ir: ['Lệnh IR', 1], log: ['Hoạt động gần đây', 0] };
const UI_DEFAULT = { look: 'glass', wall: 'day', mode: 'auto', accent: '', round: '', size: 16, cols: 'auto', face: 'ring', bg: 'none', calm: false, blocks: Object.keys(BLOCKS), hidden: [] };
function loadUi() {
  let u = {};
  try { u = JSON.parse(localStorage.getItem('ui')) || {}; } catch { /* chế độ riêng tư */ }
  const r = { ...UI_DEFAULT, ...u };
  if (!LOOKS[r.look]) r.look = 'glass';
  if (!r.blocks.includes('script')) r.blocks = r.blocks.flatMap(b => b === 'ir' ? ['script', 'ir'] : [b]);   // bản cũ chưa có khối kịch bản
  r.blocks = [...new Set([...r.blocks.filter(b => BLOCKS[b]), ...UI_DEFAULT.blocks])];
  return r;
}
var ui = loadUi();
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const modeOf = look => LOOKS[look][2] || (ui.mode === 'auto' ? (darkQuery.matches ? 'dark' : 'light') : ui.mode);
// Chữ trên nền màu nhấn: chọn đen hoặc trắng, bên nào tương phản hơn.
function inkOn(color) {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.fillStyle = color; c.fillRect(0, 0, 1, 1);
  const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const l = .2126 * r + .7152 * g + .0722 * b;
  return 1.05 / (l + .05) >= (l + .05) / .056 ? '#fff' : '#0b0f0d';
}
function applyTheme() {
  const e = document.documentElement, put = (k, v) => v ? e.style.setProperty(k, v) : e.style.removeProperty(k);
  e.dataset.look = ui.look;
  e.dataset.theme = modeOf(ui.look);
  e.dataset.bg = ui.bg;
  e.dataset.cols = ui.cols;
  e.dataset.wall = ui.wall;
  put('--photo', photo && `url(${photo})`);
  e.toggleAttribute('data-calm', ui.calm);
  put('--pick', ui.accent);
  put('--size', ui.size + 'px');
  put('--r', ui.round && { s: '4px', m: '14px', l: '28px' }[ui.round]);
  put('--rb', ui.round && { s: '3px', m: '10px', l: '999px' }[ui.round]);
  put('--cols', ui.cols !== 'auto' && ui.cols);
  put('--keymin', ui.cols !== 'auto' && '0');
  const css = getComputedStyle(e);
  put('--live-ink', inkOn(css.getPropertyValue('--pick') || css.getPropertyValue('--own')));
  $('meta[name=theme-color]').content = css.getPropertyValue('--ground').trim();
}
darkQuery.addEventListener('change', applyTheme);
function setUi(change) {
  Object.assign(ui, change);
  try { localStorage.setItem('ui', JSON.stringify(ui)); } catch { /* chế độ riêng tư */ }
  const draw = () => { applyTheme(); const n = $('#nav'); if (n.firstChild) { moveBlob(); lens(n); } };
  if (document.startViewTransition && !calmly() && ['look', 'mode', 'wall'].some(k => k in change)) document.startViewTransition(draw).ready.catch(() => {});
  else draw();
}
// Ảnh nền thu nhỏ rồi cất trong trình duyệt, không gửi lên thiết bị.
let photo = '';
try { photo = localStorage.getItem('photo') || ''; } catch { /* chế độ riêng tư */ }
async function pickPhoto(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  photo = c.toDataURL('image/jpeg', .8);
  try { localStorage.setItem('photo', photo); } catch { toast('Ảnh quá lớn nên chỉ dùng được tới khi đóng trang', true); }
}

function lookPage(root) {
  const paints = [], paint = () => paints.forEach(f => f());
  const set = c => { setUi(c); paint(); };
  const group = (name, ...kids) => h('div', { class: 'setgroup' }, h('span', {}, name), kids);
  const choice = (name, key, options) => {
    const bs = options.map(([v, t]) => h('button', { type: 'button', onclick: () => set({ [key]: v }) }, t));
    paints.push(() => bs.forEach((b, i) => {
      const fixed = key === 'mode' && LOOKS[ui.look][2];   // theme chỉ có bản tối
      b.disabled = !!fixed;
      b.setAttribute('aria-pressed', fixed ? options[i][0] === fixed : ui[key] === options[i][0]);
    }));
    return group(name, h('div', { class: 'seg', role: 'group', 'aria-label': name }, bs));
  };
  const cards = Object.entries(LOOKS).map(([id, [name, note]]) => h('button', { type: 'button', class: 'look', 'data-look': id, onclick: () => set({ look: id, accent: '', round: '' }) },
    h('div', {}, h('span', { class: 'mini' }, h('i'), h('u')), h('span', { class: 'pair' }, h('i'), h('i')), h('span', {}, h('b', {}, name), h('small', {}, note)))));
  paints.push(() => cards.forEach(c => {
    c.dataset.theme = modeOf(c.dataset.look);
    c.setAttribute('aria-pressed', c.dataset.look === ui.look);
    c.style.setProperty('--pick', 'var(--own)');
    c.style.setProperty('--sel', 'currentColor');
  }));
  const dots = ['', ...ACCENTS].map(a => { const b = h('button', { type: 'button', class: 'dot', 'aria-label': a || 'Màu gốc của theme', onclick: () => set({ accent: a }) }); b.style.setProperty('--c', a || 'var(--own)'); return b; });
  const any = h('label', { class: 'dot any', 'aria-label': 'Màu tự chọn' }, h('input', { type: 'color', value: ui.accent || '#0a7d5e', oninput: e => set({ accent: e.target.value }) }));
  paints.push(() => { dots.forEach((b, i) => b.setAttribute('aria-pressed', ui.accent === ['', ...ACCENTS][i])); any.setAttribute('aria-pressed', !!ui.accent && !ACCENTS.includes(ui.accent)); });
  const sort = h('ul', { class: 'list sort', style: 'padding:0' });
  const move = (i, by) => {
    const b = [...ui.blocks], rows = [...sort.children].map(r => r.offsetTop);
    b.splice(i + by, 0, b.splice(i, 1)[0]);
    set({ blocks: b });
    if (!calmly()) for (const [n, from] of [[i + by, i], [i, i + by]]) sort.children[n].animate([{ transform: `translateY(${rows[from] - rows[n]}px)` }, { transform: 'none' }], { duration: 620, easing: getComputedStyle(document.documentElement).getPropertyValue('--spring') });
  };
  paints.push(() => fill(sort, ui.blocks.map((b, i) => h('li', {}, h('span', { class: 'body' }, BLOCKS[b][0]),
    h('button', { type: 'button', class: 'btn icon', 'aria-label': 'Đưa lên', disabled: !i, onclick: () => move(i, -1) }, icon('up')),
    h('button', { type: 'button', class: 'btn icon', 'aria-label': 'Đưa xuống', disabled: i === ui.blocks.length - 1, onclick: () => move(i, 1) }, icon('down')),
    b === 'panic' ? h('span', { class: 'small dim', style: 'width:52px;text-align:center' }, 'Luôn hiện') : toggle(!ui.hidden.includes(b), 'Hiện ' + BLOCKS[b][0], v => set({ hidden: v ? ui.hidden.filter(x => x !== b) : [...ui.hidden, b] }))))));
  const walls = [['day', 'Ban ngày'], ['sea', 'Biển'], ['dusk', 'Hoàng hôn'], ['leaf', 'Lá']].map(([id, name]) => h('button', { type: 'button', class: 'wall', 'data-look': 'glass', 'data-wall': id, 'aria-label': 'Hình nền ' + name, onclick: () => set({ wall: id }) }));
  const mine = h('label', { class: 'wall' }, h('span', {}, 'Ảnh của bạn'), h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Chọn ảnh nền', onchange: async e => { const f = e.target.files[0]; if (!f) return; try { await pickPhoto(f); set({ wall: 'photo' }); } catch { toast('Không đọc được ảnh này', true); } } }));
  const wallBox = group('Hình nền', h('div', { class: 'walls' }, walls, mine));
  paints.push(() => {
    walls.forEach(w => { w.dataset.theme = modeOf('glass'); w.setAttribute('aria-pressed', ui.wall === w.dataset.wall); });
    mine.setAttribute('aria-pressed', ui.wall === 'photo');
    wallBox.hidden = ui.look !== 'glass';
    plainBg.hidden = !wallBox.hidden;
  });
  const plainBg = choice('Nền', 'bg', [['none', 'Gốc'], ['glow', 'Ánh màu'], ['dots', 'Chấm'], ['grid', 'Lưới']]);
  const calm = option('Giảm hiệu ứng', 'Tắt lớp mờ và chuyển động, hợp với điện thoại cũ.', ui.calm, v => set({ calm: v }));
  add(root, [h('div', { class: 'stack', style: 'gap:22px' }, h('div', { class: 'looks' }, cards),
    h('div', { class: 'cols' },
      h('div', { class: 'panel form' }, choice('Sáng tối', 'mode', [['auto', 'Theo máy'], ['light', 'Sáng'], ['dark', 'Tối']]),
        group('Màu nhấn', h('div', { class: 'dots' }, dots, any)),
        choice('Bo góc', 'round', [['', 'Theo theme'], ['s', 'Vuông'], ['m', 'Vừa'], ['l', 'Tròn']]),
        wallBox, plainBg,
        choice('Cỡ chữ', 'size', [[15, 'Nhỏ'], [16, 'Vừa'], [18, 'Lớn'], [20, 'Rất lớn']]), calm.el),
      h('div', { class: 'stack' },
        h('div', { class: 'panel form' }, choice('Kiểu bảng ở trang MOSFET', 'face', [['ring', 'Vòng đếm'], ['power', 'Nút lớn'], ['bar', 'Thanh']]),
          choice('Số cột nút IR', 'cols', [['auto', 'Tự động'], ['2', '2'], ['3', '3'], ['4', '4']])),
        h('div', { class: 'panel form' }, h('h2', {}, 'Trang Tổng quan'), sort),
        btn('Về mặc định', '', () => { setUi({ ...UI_DEFAULT }); route(); }))))]);
  paint();
  return { tick() {} };
}

// ---------------------------------------------------------------- Đăng nhập

async function showGate() {
  started = false;
  if (socket) { socket.onclose = null; socket.close(); socket = null; }
  document.querySelectorAll('dialog').forEach(d => d.close());
  $('#app').hidden = true;
  if (window.cloud) return window.cloud.gate();
  const gate = $('#gate');
  gate.hidden = false;
  let info;
  try { info = await get('/api/session'); } catch (e) {
    fill(gate, h('p', { class: 'dim' }, 'Không liên lạc được với thiết bị, đang thử lại'));
    setTimeout(boot, 3000);
    return;
  }
  const first = info.setup, pass = input('', { type: 'password', autocomplete: first ? 'new-password' : 'current-password', id: 'password' }), again = input('', { type: 'password', autocomplete: 'new-password', id: 'password2' }), err = h('p', { class: 'err' });
  const submit = h('button', { class: 'btn main wide' }, first ? 'Tạo mật khẩu' : 'Đăng nhập');
  fill(gate, h('form', {
    onsubmit: async e => {
      e.preventDefault();
      if (first && pass.value !== again.value) { err.textContent = 'Hai mật khẩu không giống nhau'; return; }
      err.textContent = '';
      submit.classList.add('busy');
      try { await post(first ? '/api/setup' : '/api/login', { password: pass.value }); await boot(first); } catch (x) { err.textContent = x.message; pass.select(); }
      submit.classList.remove('busy');
    },
  }, h('img', { src: './icon.svg', alt: '' }), h('h1', {}, info.name), first && h('p', { class: 'dim' }, 'Đặt mật khẩu quản trị cho thiết bị, từ 8 đến 64 ký tự.'),
    h('input', { type: 'text', name: 'username', autocomplete: 'username', value: 'admin', hidden: true, readOnly: true }), field('Mật khẩu', pass), first && field('Nhập lại mật khẩu', again), err, submit));
  pass.focus();
}
async function boot(first) {
  const s = await get('/api/session').catch(() => null);
  if (!s?.auth) return showGate();
  seen = { ir: -1, sched: -1, cfg: -1, script: -1 };
  started = true;
  $('#gate').hidden = true;
  $('#app').hidden = false;
  try { cfg = await get('/api/config'); applyState(await get('/api/state')); } catch { /* WebSocket sẽ thử lại */ }
  route();
  connect();
  if (first === true && !cfg?.wifi.ssid) { location.hash = '#/settings'; wifiSheet(); }
}
applyTheme();
window.cloud ? window.cloud.start() : boot();
