// Lớp nối trang web trên Internet với thiết bị qua Supabase.
// app.js giữ nguyên: mọi lời gọi /api/... và WebSocket /ws của nó được chuyển thành lời gọi Supabase.
'use strict';
(() => {
  const { url, key } = window.SUPABASE, KEEP = 'sc-session', PICK = 'sc-device';
  const web = window.fetch.bind(window), wait = ms => new Promise(r => setTimeout(r, ms));
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const store = (k, v) => v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v));
  let device = null, devices = [], running = false, polling = 0;

  // ------------------------------------------------------------ tài khoản

  const keepSession = d => store(KEEP, { access: d.access_token, refresh: d.refresh_token, until: Date.now() + d.expires_in * 1000, email: d.user?.email, user: d.user?.id });
  async function auth(path, body, method = 'POST', token) {
    const r = await web(`${url}/auth/v1/${path}`, { method, headers: { apikey: key, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) return d;
    const text = d.msg || d.error_description || d.message || '', code = d.error_code || '';
    const known = code === 'invalid_credentials' ? 'Email hoặc mật khẩu không đúng' : code === 'email_not_confirmed' ? 'Hãy bấm liên kết xác nhận trong email trước' : code === 'weak_password' ? 'Mật khẩu quá yếu, hãy dùng mật khẩu dài hơn'
      : /rate_limit/.test(code) ? 'Thử quá nhiều lần, hãy đợi ít phút' : /đã có chủ|Database error saving/.test(text) ? 'Trang này đã có chủ, không nhận đăng ký mới' : code === 'signup_disabled' ? 'Trang này không nhận đăng ký mới' : text || 'Máy chủ báo lỗi ' + r.status;
    throw Object.assign(new Error(known), { status: r.status });
  }
  let renewing = null;
  async function token() {
    const s = load(KEEP);
    if (!s) return null;
    if (s.until - Date.now() > 60000) return s.access;
    renewing ||= (async () => {
      try { keepSession(await auth('token?grant_type=refresh_token', { refresh_token: s.refresh })); } catch (e) {
        if (e.status >= 400 && e.status < 500 && e.status !== 429 && load(KEEP)?.refresh === s.refresh) store(KEEP, null);
        else if (load(KEEP)?.refresh === s.refresh) throw e;       // chỉ mất mạng thì giữ phiên
      } finally { renewing = null; }
    })();
    await renewing;
    return load(KEEP)?.access || null;
  }
  async function rpc(name, args = {}, signal) {
    const t = await token();
    if (!t) throw Object.assign(new Error('Hãy đăng nhập lại'), { status: 401 });
    const r = await web(`${url}/rest/v1/rpc/${name}`, { method: 'POST', signal, headers: { apikey: key, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    const d = await r.json().catch(() => null);
    if (!r.ok) throw Object.assign(new Error(d?.message || 'Máy chủ báo lỗi ' + r.status), { status: r.status });
    return d;
  }

  // ------------------------------------------------------------ thay cho /api

  const answer = (status, body) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const refuse = (status, error) => answer(status, { ok: false, error });
  // Thiết bị nhận lệnh đúng một lần. Không rõ kết quả thì báo lỗi, không tự gửi lại.
  async function call(method, path, body, signal, seconds = 14) {
    const c = await rpc('web_call', { device, method, path, body: body ?? null }, signal);
    if (c.offline) return c.cached ? answer(200, c.cached) : refuse(503, 'Thiết bị đang mất kết nối Internet');
    for (const end = Date.now() + seconds * 1000; Date.now() < end;) {
      const r = await rpc('web_wait', { command: c.id }, signal);
      if (r.status) return answer(r.status, r.reply || '{}');
      if (r.gone) return r.cached ? answer(200, r.cached) : refuse(503, 'Thiết bị không nhận được lệnh');
    }
    return refuse(504, 'Thiết bị nhận lệnh nhưng chưa trả lời');
  }
  async function upload(file, signal) {
    const s = load(KEEP), name = `firmware/${s.user}/firmware.bin`, head = { apikey: key, Authorization: 'Bearer ' + await token() };
    const up = await web(`${url}/storage/v1/object/${name}`, { method: 'POST', signal, headers: { ...head, 'Content-Type': 'application/octet-stream', 'x-upsert': 'true' }, body: file });
    if (!up.ok) return refuse(400, 'Không đưa được file lên máy chủ');
    const link = await web(`${url}/storage/v1/object/sign/${name}`, { method: 'POST', signal, headers: { ...head, 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 600 }) }).then(r => r.json());
    if (!link.signedURL) return refuse(400, 'Không tạo được liên kết tải');
    const r = await call('POST', '/cloud/ota', JSON.stringify({ path: link.signedURL, size: file.size }), signal, 170);
    web(`${url}/storage/v1/object/${name}`, { method: 'DELETE', headers: head }).catch(() => {});
    return r;
  }
  window.fetch = async (path, o = {}) => {
    if (typeof path !== 'string' || !path.startsWith('/api/')) return web(path, o);
    const method = o.method || 'GET', body = o.body, at = new URL(path, location.origin);
    try {
      switch (at.pathname) {
        case '/api/session': return answer(200, { setup: false, auth: !!device && !!await token(), name: 'Smart Controller' });
        case '/api/logout': await signOut(); return answer(200, { ok: true });
        case '/api/ws-ticket': return answer(200, { ticket: 'cloud' });
        case '/api/state': {
          const w = await rpc('web_watch', { device }, o.signal);
          return w.state ? answer(200, w.state) : refuse(503, 'Thiết bị đang mất kết nối Internet');
        }
        case '/api/ota': return await upload(body, o.signal);
        case '/api/password': {
          const p = JSON.parse(body);
          try { keepSession(await auth('token?grant_type=password', { email: load(KEEP).email, password: p.old })); } catch (e) { return refuse(403, e.status === 400 ? 'Mật khẩu hiện tại không đúng' : e.message); }
          await auth('user', { password: p.password }, 'PUT', await token());
          return answer(200, { ok: true });
        }
        case '/api/log':
          if (method === 'GET') return answer(200, await rpc('web_log', { device, kind: +at.searchParams.get('kind') || 0, before: +at.searchParams.get('before') || 0, lim: +at.searchParams.get('limit') || 50 }, o.signal));
          { const r = await call(method, path, body, o.signal); if (r.ok) await rpc('web_log_clear', { device }); return r; }
      }
      return await call(method, path, body, o.signal);
    } catch (e) {
      if (e.status) return refuse(e.status, e.message);
      throw e;
    }
  };

  // ------------------------------------------------------------ thay cho WebSocket

  const RealSocket = window.WebSocket;
  class Live {
    constructor() { this.readyState = 0; this.stop = new AbortController(); this.follow(); }
    async follow() {
      const mine = device;
      let no = -1, event = -1, fails = 0;
      while (this.readyState < 2) {
        if (document.hidden) { await wait(500); continue; }          // không xem thì thôi hỏi, thiết bị cũng gửi thưa đi
        try {
          const d = await rpc('web_watch', { device: mine, state_no: no, event_id: event }, this.stop.signal);
          if (this.readyState >= 2) return;
          fails = 0;
          if (!d.online) { this.end(); return; }
          if (this.readyState === 0) { this.readyState = 1; this.onopen?.(); }
          for (const e of d.events) this.onmessage?.({ data: JSON.stringify(e) });
          if (d.state) this.onmessage?.({ data: JSON.stringify(d.state) });
          no = d.no; event = d.event;
        } catch (e) {
          if (this.readyState >= 2) return;
          if (e.status === 401 || e.status === 403 || ++fails > 2) { this.end(); return; }
          await wait(700);
        }
      }
    }
    end() { if (this.readyState < 3) { this.readyState = 3; this.onclose?.(); } }
    send() {}
    close() { this.readyState = 3; this.stop.abort(); this.onclose?.(); }
  }
  window.WebSocket = function (to, ...rest) { return String(to).endsWith('/ws') ? new Live() : new RealSocket(to, ...rest); };

  // ------------------------------------------------------------ đăng nhập, chọn và thêm thiết bị
  // Các hàm dựng giao diện (h, field, btn, sheet...) nằm trong app.js, chỉ gọi khi app.js đã chạy.

  async function signOut() {
    const s = load(KEEP);
    store(KEEP, null);
    if (s) auth('logout?scope=local', {}, 'POST', s.access).catch(() => {});
  }
  const pairCode = d => btoa([new URL(url).host, key, d.id, d.key].join('|'));
  const logo = () => h('img', { src: './icon.svg', alt: '' });
  function open() { $('#app').hidden = true; const g = $('#gate'); g.hidden = false; started = false; polling++; return g; }

  function signIn(notice, creating) {
    const g = open(), email = input('', { type: 'email', autocomplete: 'username', autocapitalize: 'none', id: 'email' }), pass = input('', { type: 'password', autocomplete: creating ? 'new-password' : 'current-password', id: 'password' });
    const err = h('p', { class: 'err' }), go = h('button', { class: 'btn main wide' }, creating ? 'Tạo tài khoản' : 'Đăng nhập');
    fill(g, h('form', {
      onsubmit: async e => {
        e.preventDefault();
        if (go.classList.contains('busy')) return;
        err.textContent = creating && pass.value.length < 10 ? 'Mật khẩu phải có ít nhất 10 ký tự' : '';
        if (err.textContent) return;
        go.classList.add('busy');
        try {
          const d = await auth(creating ? 'signup?redirect_to=' + encodeURIComponent(location.origin + location.pathname) : 'token?grant_type=password', { email: email.value.trim(), password: pass.value });
          if (d.access_token) { keepSession(d); await start(); } else signIn('Đã gửi email xác nhận. Bấm liên kết trong email rồi quay lại đây đăng nhập.');
        } catch (x) { err.textContent = x.status ? x.message : 'Không có kết nối Internet'; }
        go.classList.remove('busy');
      },
    }, logo(), h('h1', {}, 'Smart Controller'), notice && h('p', { class: 'dim' }, notice), creating && h('p', { class: 'dim' }, 'Tài khoản đầu tiên được xác nhận sẽ là chủ trang. Sau đó không ai đăng ký thêm được.'),
      field('Email', email), field('Mật khẩu', pass), err, go, btn(creating ? 'Tôi đã có tài khoản' : 'Tạo tài khoản lần đầu', 'wide', () => signIn('', !creating))));
    email.focus();
  }
  async function addDevice() {
    let d;
    const g = open(), mine = polling;
    fill(g, h('form', {}, logo(), h('p', { class: 'dim' }, 'Đang tạo mã')));
    try { d = await rpc('web_pair'); } catch (e) { if (e.status === 401) return signIn(); return fill(g, h('form', {}, logo(), h('p', { class: 'err' }, e.message), btn('Quay lại', 'wide', start))); }
    const box = input(pairCode(d), { readOnly: true, 'aria-label': 'Mã ghép nối', onclick: e => e.target.select() }), say = h('p', { class: 'dim' }, 'Đang chờ thiết bị kết nối');
    fill(g, h('form', { onsubmit: e => e.preventDefault() }, logo(), h('h1', {}, 'Thêm thiết bị'),
      h('p', {}, 'Mở trang của thiết bị trong mạng nhà, vào Cài đặt, Điều khiển từ xa, rồi dán mã này. Thiết bị cần firmware 1.3.0 trở lên.'), field('Mã ghép nối', box, 'Mã chỉ hiện một lần. Không gửi cho người khác.'),
      btn('Chép mã', 'main wide', async () => { try { await navigator.clipboard.writeText(box.value); toast('Đã chép mã'); } catch { box.select(); toast('Hãy chép mã đang được chọn'); } }), say, btn(devices.length ? 'Quay lại' : 'Đăng xuất', 'wide', () => devices.length ? start() : signOut().then(() => signIn()))));
    while (mine === polling) {
      await wait(2000);
      const list = await rpc('web_devices').catch(() => null);
      const fresh = list?.find(x => x.online && !devices.some(o => o.id === x.id));  // kể cả khi dán mã của lần mở trang trước
      if (mine === polling && fresh) { store(PICK, fresh.id); toast('Thiết bị đã kết nối'); return start(); }
    }
  }
  async function start() {
    if (!load(KEEP)) return signIn();
    const g = open(), mine = polling;
    fill(g, h('form', {}, logo(), h('p', { class: 'dim' }, 'Đang kết nối')));
    try { devices = await rpc('web_devices'); } catch (e) {
      if (e.status === 401) return signIn('Phiên đăng nhập đã hết hạn');
      fill(g, h('form', {}, logo(), h('p', { class: 'dim' }, 'Không liên lạc được với máy chủ, đang thử lại')));
      await wait(3000);
      return mine === polling ? start() : undefined;
    }
    devices = devices.filter(d => d.seen);
    if (!devices.length) return addDevice();
    device = (devices.find(d => d.id === load(PICK)) || devices[0]).id;
    if (running) return location.reload();                            // đổi thiết bị: dựng lại từ đầu cho sạch
    const now = devices.find(d => d.id === device);
    if (!now.online && !(await cached())) {
      fill(g, h('form', {}, logo(), h('h1', {}, now.name), h('p', { class: 'dim' }, 'Thiết bị đang mất kết nối Internet, đang thử lại'), btn('Thêm thiết bị khác', 'wide', addDevice)));
      await wait(4000);
      return mine === polling ? start() : undefined;
    }
    polling++;
    running = true;
    boot();
  }
  const cached = () => rpc('web_call', { device, method: 'GET', path: '/api/config', body: null }).then(r => !!(r.cached || r.id), () => false);

  function manage() {
    const s = sheet('Thiết bị và tài khoản'), list = h('ul', { class: 'list' });
    const draw = () => fill(list, devices.map(d => h('li', {}, h('div', { class: 'opt' }, h('div', {}, h('b', {}, d.name), h('p', {}, `${d.online ? 'Đang kết nối' : 'Mất kết nối'}, bản ${d.version || 'chưa rõ'}`)),
      d.id === device ? btn('Gỡ', 'slim warn', async e => {
        const b = e.currentTarget;
        if (await ask('Gỡ thiết bị', 'Trang này sẽ không điều khiển được thiết bị nữa, nhật ký lưu trên Supabase bị xóa. Dữ liệu trong thiết bị vẫn còn.', 'Gỡ', true, 'XOA') && await run(b, () => rpc('web_unpair', { device: d.id }))) { store(PICK, null); location.reload(); }
      }) : btn('Chọn', 'slim', () => { store(PICK, d.id); location.reload(); })))));
    draw();
    fill(s.body, h('p', { class: 'dim' }, load(KEEP)?.email || ''), list);
    fill(s.foot, btn('Thêm thiết bị', 'main', () => { s.close(); addDevice(); }));
    rpc('web_devices').then(l => { devices = l.filter(d => d.seen); draw(); }).catch(() => {});
  }
  window.cloud = { start, gate: () => load(KEEP) && !running ? start() : signIn(), menu: ['Thiết bị và tài khoản', manage, () => load(KEEP)?.email || ''] };
})();
