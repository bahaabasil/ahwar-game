// «ضباب الأهوار» أونلاين — النسخة 3.1
// المضيف يشغّل المحرّك ويبث الحالة؛ اللاعبون يرسلون حركاتهم مشفّرة عبر خادم MQTT عام.
(() => {
'use strict';
const A = window.Ahwar;
const CH = {}; window.AHWAR_CH.forEach(([id, name, txt, type]) => { CH[id] = { id, name, txt, type }; A.CHARS[id].name = name; });
const KN = { wawi: 'واوي', laqlaq: 'لقلق', jamous: 'جاموس', mashhuf: 'مشحوف', mudhif: 'مضيف', jakhour: 'جاخور', faza: 'الزنبق', hirz: 'حرز' };
const KTXT = { wawi: '3 واوي = 10 نقاط', laqlaq: '3 لقلق = 10 نقاط', jamous: '3 جاموس = 15 نقطة', mashhuf: '3 متطابقة = 8 · مشحوف+مضيف+جاخور = 6', mudhif: '3 متطابقة = 8 · مشحوف+مضيف+جاخور = 6', jakhour: '3 متطابقة = 8 · مشحوف+مضيف+جاخور = 6', faza: 'أحرقه مرة بالدور حتى تاخذ فعل إضافي', hirz: 'يلغي أي قدرة عدائية موجّهة عليك (تلقائي حسب إعدادك)' };
const BROKERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const RULES = { v21: true, v22: true, actions: 1, startHand: 5, handLimit: 6, drawPerTurn: 0, drawEnd: 2, charPts: 1, charLimit: 2, hirzAll: true, landPts: 8, mixedPts: 6, nerf21: false, tieHand: true, humanHirz: 'always', nt: { 13: 1, 19: 1, 17: 2, 30: 6 }, fin: { c5: 1, c11: 2, copy: 1, c29: 1, c30: 3, c35: 1, c28: 2, c8: 1, c16: 1, c31: 1, c17swap: 1, c17draw: 1, c21break: 1 } };
const TARGET = { 2: 50, 3: 40, 4: 30, 5: 20, 6: 18 };
const NAMEABLE = ['jamous', 'wawi', 'laqlaq', 'mashhuf', 'mudhif', 'jakhour'];
const UPTO = new Set([23, 24]);   // «حتى 3 لاعبين»
const ALLAUTO = new Set([30]);    // «كل لاعب آخر»
const BOTNAMES = ['بوت الهور', 'بوت المشحوف', 'بوت القصب', 'بوت الجاموس', 'بوت البردي'];
const VER = 'ahwar31';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = c => (c.k === 'char' ? `cards/c${c.id}.jpg` : `cards/${c.k}.jpg`);
const cardName = c => (c.k === 'char' ? CH[c.id].name : KN[c.k]);
const setName = s => (s.k === 'land' ? 'معالم ' + KN[s.sub] : s.k === 'mixed' ? 'معالم مختلطة' : KN[s.k]);
const setImg = s => `cards/${s.k === 'land' ? s.sub : s.k === 'mixed' ? 'mudhif' : s.k}.jpg`;
const params = new URLSearchParams(location.search);
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const ID_KEY = 'ahwar_id' + (params.get('p') || '');

// ---------- تشفير ----------
const te = new TextEncoder(), td = new TextDecoder();
const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const EC = { name: 'ECDH', namedCurve: 'P-256' };
const Crypto = {
  async gen() { const k = await crypto.subtle.generateKey(EC, true, ['deriveKey']); return { priv: await crypto.subtle.exportKey('jwk', k.privateKey), pub: await crypto.subtle.exportKey('jwk', k.publicKey) }; },
  async derive(privJwk, pubJwk) {
    const priv = await crypto.subtle.importKey('jwk', privJwk, EC, false, ['deriveKey']);
    const pub = await crypto.subtle.importKey('jwk', pubJwk, EC, false, []);
    return crypto.subtle.deriveKey({ name: 'ECDH', public: pub }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  },
  async seal(key, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; },
  async open(key, m) { const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(m.iv) }, key, unb64(m.ct)); return JSON.parse(td.decode(pt)); },
};

// ---------- الهوية ----------
async function identity() {
  let id = store.get(ID_KEY);
  if (!id || !id.cid || !id.priv) { const k = await Crypto.gen(); id = { cid: rid(10), priv: k.priv, pub: k.pub, name: (id && id.name) || '' }; store.set(ID_KEY, id); }
  return id;
}
function rid(n, abc = 'abcdefghjkmnpqrstuvwxyz23456789') { const r = crypto.getRandomValues(new Uint8Array(n)); return Array.from(r, x => abc[x % abc.length]).join(''); }
const ROOM_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// ---------- الاتصال ----------
let client = null, connState = 'off';
function connect(bi) {
  return new Promise((resolve, reject) => {
    const c = mqtt.connect(BROKERS[bi], { connectTimeout: 9000, reconnectPeriod: 2500, keepalive: 30, clean: true, resubscribe: true });
    let done = false;
    const fail = e => { if (!done) { done = true; try { c.end(true); } catch (x) {} reject(e); } };
    c.on('connect', () => { setConn('on'); if (!done) { done = true; resolve(c); } else if (App.onReconnect) App.onReconnect(); });
    c.on('reconnect', () => setConn('re'));
    c.on('offline', () => setConn('re'));
    c.on('close', () => { if (done) setConn('re'); });
    c.on('error', e => { if (!done) fail(e); });
    setTimeout(() => fail(new Error('timeout')), 10000);
  });
}
function setConn(s) { connState = s; const e = $('#conn'); if (e) { e.className = 'conn ' + s; e.title = s === 'on' ? 'متصل' : 'يحاول يتصل…'; } }
const pub = (topic, obj, retain = false) => client && client.publish(topic, obj === '' ? '' : JSON.stringify(obj), { qos: 1, retain });

// ---------- واجهة عامة ----------
function toast(t, ok) { const e = $('#toast'); e.textContent = t; e.className = 'toast show' + (ok ? ' ok' : ''); clearTimeout(toast.t); toast.t = setTimeout(() => (e.className = 'toast'), 2800); }
function modal(html, cls = '') { const m = $('#modal'); m.innerHTML = `<div class="sheet ${cls}" role="dialog">${html}</div>`; m.classList.add('on'); m.onclick = e => { if (e.target === m) closeModal(); }; }
function closeModal() { $('#modal').classList.remove('on'); $('#modal').innerHTML = ''; }
window.closeModal = closeModal;

const App = { mode: 'home', room: null, bi: 0, me: null, pubState: null, priv: null, hostKey: null, onReconnect: null };
window.App = App;

// ============ الصفحة الرئيسية ============
async function home(err) {
  App.mode = 'home';
  const id = await identity(); App.me = id;
  const code = (params.get('r') || '').toUpperCase();
  $('#app').innerHTML = `
  <div class="home">
    <div class="hero" style="background-image:url(cards/cover.jpg)"><div class="herotxt"><h1>ضباب الأهوار</h1><p>أونلاين · العب ويا أصدقائك من أي مكان</p></div></div>
    ${err ? `<div class="err">${esc(err)}</div>` : ''}
    <label class="fld">اسمك<input id="nm" maxlength="16" value="${esc(id.name)}" placeholder="مثلاً: أحمد" autocomplete="nickname"></label>
    <div class="box">
      <h3>ادخل غرفة صديقك</h3>
      <div class="row"><input id="code" maxlength="6" value="${esc(code)}" placeholder="رمز الغرفة" dir="ltr" autocapitalize="characters"><button class="pri" id="join">ادخل</button></div>
    </div>
    <div class="or">أو</div>
    <button class="big" id="create">سوّي غرفة جديدة</button>
    <button class="link" id="rulesBtn">📖 شلون تنلعب؟</button>
    <p class="mute small">ما يحتاج حساب ولا تسجيل. اللي يسوّي الغرفة يبقى فاتح الصفحة لحد ما تخلص اللعبة.</p>
  </div>`;
  const nm = () => { const v = $('#nm').value.trim(); if (!v) { toast('اكتب اسمك أول'); $('#nm').focus(); return null; } id.name = v.slice(0, 16); store.set(ID_KEY, id); return id.name; };
  $('#create').onclick = async () => { if (!nm()) return; createRoom(); };
  $('#join').onclick = async () => { if (!nm()) return; const c = $('#code').value.trim().toUpperCase(); if (!/^[A-Z2-9]{5}[1-3]$/.test(c)) return toast('الرمز 6 خانات، مثل K7QMP1'); joinRoom(c); };
  $('#code').onkeydown = e => { if (e.key === 'Enter') $('#join').click(); };
  $('#rulesBtn').onclick = rulesModal;
}

function loading(t) { $('#app').innerHTML = `<div class="loading"><div class="spin"></div><p>${esc(t)}</p></div>`; }

// ============ المضيف ============
const Host = { players: [], G: null, phase: 'lobby', v: 0, keys: {}, botTimer: null, hk: null };
const hostKey = room => 'ahwar_host_' + room;
async function createRoom() {
  loading('دا أسوّي الغرفة…');
  for (let bi = 0; bi < BROKERS.length; bi++) {
    try {
      client = await connect(bi);
      const room = rid(5, ROOM_ABC) + (bi + 1);
      const k = await Crypto.gen();
      Object.assign(Host, { room, bi, priv: k.priv, pubk: k.pub, players: [{ cid: App.me.cid, name: App.me.name, bot: false, seen: Date.now(), hirz: 'always' }], G: null, phase: 'lobby', v: 0, keys: {} });
      history.replaceState(null, '', location.pathname + '?r=' + room + (params.get('p') ? '&p=' + params.get('p') : ''));
      return startHost();
    } catch (e) { console.warn('broker', bi, e); }
  }
  home('ما كدرت أتصل بالخادم. تأكد من الإنترنت وجرّب مرة ثانية.');
}
async function resumeHost(room, saved) {
  loading('دا أرجّع الغرفة…');
  try { client = await connect(saved.bi); } catch (e) { return home('ما كدرت أتصل بالخادم. جرّب مرة ثانية.'); }
  Object.assign(Host, saved, { keys: {}, botTimer: null });
  return startHost();
}
async function startHost() {
  App.mode = 'host'; App.room = Host.room; App.bi = Host.bi;
  const base = `${VER}/${Host.room}`;
  for (const p of Host.players) if (!p.bot && p.cid !== App.me.cid && p.pub) Host.keys[p.cid] = await Crypto.derive(Host.priv, p.pub);
  client.subscribe(`${base}/in`, { qos: 1 });
  client.on('message', (t, m) => { if (t === `${base}/in`) hostIn(m); });
  pub(`${base}/hk`, { pub: Host.pubk, host: App.me.name }, true);
  App.onReconnect = () => { pub(`${base}/hk`, { pub: Host.pubk, host: App.me.name }, true); hostPublish(); };
  window.onbeforeunload = () => (Host.phase === 'play' ? 'إذا طلعت تتوقف اللعبة على الكل' : undefined);
  setInterval(() => { const changed = Host.players.some(p => !p.bot && p.cid !== App.me.cid && (p.conn !== (Date.now() - (p.seen || 0) < 45000))); if (changed) hostPublish(); }, 10000);
  if (Host.phase === 'play') hostStep(); else hostPublish();
}
async function hostIn(raw) {
  let m; try { m = JSON.parse(raw.toString()); } catch (e) { return; }
  if (!m || !m.cid || m.cid === App.me.cid) return;
  const base = `${VER}/${Host.room}`;
  let p = Host.players.find(x => x.cid === m.cid);
  if (m.t === 'join') {
    if (!m.pub || typeof m.name !== 'string') return;
    const name = m.name.trim().slice(0, 16) || 'لاعب';
    let key; try { key = await Crypto.derive(Host.priv, m.pub); } catch (e) { return; }
    if (!p) {
      if (Host.phase !== 'lobby') { pub(`${base}/p/${m.cid}`, await Crypto.seal(key, { err: 'اللعبة بدت. انطروا الجولة الجاية.', spectator: true }), true); return; }
      if (Host.players.length >= 6) { pub(`${base}/p/${m.cid}`, await Crypto.seal(key, { err: 'الغرفة مليانة (6 لاعبين).' }), true); return; }
      p = { cid: m.cid, name: uniqueName(name), bot: false, hirz: 'always' }; Host.players.push(p);
    } else if (Host.phase === 'lobby') p.name = uniqueName(name, p);
    p.pub = m.pub; p.seen = Date.now(); Host.keys[m.cid] = key;
    return hostPublish();
  }
  if (!p) return;
  p.seen = Date.now();
  if (m.t === 'hb') { if (!p.conn) hostPublish(); return; }
  if (m.t === 'sync') return hostPublish();
  if (m.t === 'act') {
    const key = Host.keys[m.cid]; if (!key) return;
    let a; try { a = await Crypto.open(key, m); } catch (e) { return; }
    if (!a || typeof a !== 'object' || !(a.n > (p.lastN || 0))) return; // حماية من التكرار
    p.lastN = a.n;
    const r = hostAction(Host.players.indexOf(p), a);
    if (r) { p.err = { t: r, n: a.n }; hostPublish(); }
  }
}
function hostSeat() { return Host.players.findIndex(p => p.cid === App.me.cid); }
function uniqueName(n, self) { let x = n, i = 2; while (Host.players.some(p => p !== self && p.name === x)) x = n + ' ' + i++; return x; }

function hostStartGame() {
  const n = Host.players.length; if (n < 2) return toast('لازم لاعبين اثنين على الأقل');
  const o = Object.assign({}, RULES, { target: TARGET[n], handAdj: n === 2 ? [0, 2] : Host.players.map((_, i) => (i === 0 ? 1 : i === n - 1 ? -1 : 0)), log: true });
  const G = A.newGame(Host.players.map(p => ({ name: p.name, human: !p.bot })), o, (Math.random() * 2 ** 31) | 0);
  G.players.forEach((gp, i) => (gp.hirzPolicy = Host.players[i].hirz || 'always'));
  G.log.push(`🎴 بدت اللعبة — ${n} لاعبين · الهدف ${o.target} نقطة · يبدأ ${Host.players[0].name}`);
  Host.G = G; Host.phase = 'play'; Host.players.forEach(p => delete p.err);
  hostStep();
}
function hostStep() {
  const G = Host.G; clearTimeout(Host.botTimer);
  if (!G) return hostPublish();
  if (G.over) { Host.phase = 'over'; return hostPublish(); }
  const seat = G.cur;
  if (Host.players[seat].bot) {
    hostPublish();
    Host.botTimer = setTimeout(() => { try { A.botTurn(G); } catch (e) { console.error(e); G.log.push('⚠️ خطأ ببوت — تخطّى دوره'); try { A.endTurn(G); } catch (x) {} } G._started = false; hostStep(); }, params.get('fast') ? 30 : 1300);
    return;
  }
  if (!G._started) {
    const ok = A.startTurn(G); G._started = true;
    if (!ok || G.over) { A.endTurn(G); G._started = false; return hostStep(); }
  }
  hostPublish();
}
function needOf(G, seat, id) {
  if (ALLAUTO.has(id)) return { n: 0 };
  const opps = G.players.length - 1;
  const n = Math.min(A.ntOf(G, id), opps);
  return { n, upto: UPTO.has(id) };
}
function hostAction(seat, a) {
  const G = Host.G, P = Host.players[seat];
  if (a.kind === 'hirz') { if (!['always', 'strong', 'never'].includes(a.policy)) return 'خيار غير صالح'; P.hirz = a.policy; if (G) G.players[seat].hirzPolicy = a.policy; hostPublish(); return; }
  if (Host.phase !== 'play' || !G || G.over) return 'اللعبة مو شغالة';
  if (G.cur !== seat || !G._started) return 'مو دورك';
  const p = G.players[seat];
  let r;
  if (a.kind === 'lay') { if (!Number.isInteger(a.idx)) return 'مجموعة غير صالحة'; r = A.H.lay(G, a.idx); }
  else if (a.kind === 'faza') r = A.H.faza(G);
  else if (a.kind === 'char') {
    const c = p.hand.find(x => x.uid === a.uid && x.k === 'char'); if (!c) return 'البطاقة مو بيدك';
    let t = Array.isArray(a.targets) ? a.targets.filter(x => Number.isInteger(x) && x >= 0 && x < G.players.length && x !== seat) : [];
    t = [...new Set(t)];
    const nd = needOf(G, seat, c.id);
    if (c.id === 22 && a.draw22) t = [];
    else if (nd.n && (nd.upto ? t.length < 1 || t.length > nd.n : t.length !== nd.n)) return `اختر ${nd.upto ? 'من 1 إلى ' + nd.n : nd.n} ${nd.n === 1 ? 'لاعب' : 'لاعبين'}`;
    if (!nd.n) t = [];
    if (c.id === 19) { if (!NAMEABLE.includes(a.name19)) return 'اختر نوع البطاقة'; G._name19 = a.name19; }
    if (c.id === 22) G._draw22 = !!a.draw22;
    if (c.id === 22 && !a.draw22 && (t.length !== 1 || G.players[t[0]].hand.length < 3)) { delete G._draw22; return 'السرقة بس من لاعب بيده 3 بطاقات أو أكثر'; }
    const logN = G.log.length;
    r = A.H.char(G, a.uid, t);
    delete G._name19; delete G._draw22;
    if (!r) {
      const extra = [];
      if (t.length) extra.push('🎯 على: ' + t.map(i => G.players[i].name).join('، '));
      if (c.id === 19) extra.push('🗣️ سمّى: ' + KN[a.name19]);
      if (c.id === 22) extra.push(a.draw22 ? '🃏 اختار يسحب بطاقتين' : '🫳 اختار يسرق');
      if (extra.length) G.log.splice(logN + 1, 0, '   ' + extra.join(' · '));
      const tg = G.players[seat]; if (A.score(G, tg) >= G.o.target && !G.over) A.endGame(G, `${tg.name} وصل ${G.o.target} نقطة`);
    }
  } else if (a.kind === 'end') {
    const over = p.hand.length - G.o.handLimit;
    const ds = Array.isArray(a.discards) ? [...new Set(a.discards)] : [];
    if (over > 0) {
      if (ds.length !== over || !ds.every(u => p.hand.some(c => c.uid === u))) return `لازم تحرق ${over} بطاقة`;
      ds.forEach(u => { const c = p.hand.find(x => x.uid === u); A.H.discard(G, u); G.log.push(`   🔥 ${p.name} أحرق ${cardName(c)} (حد اليد)`); });
    }
    A.endTurn(G); G._started = false;
  } else return 'حركة غير معروفة';
  if (r) return r;
  P.err = null;
  hostStep();
}
// ---- بناء الحالة ----
function publicView() {
  const G = Host.G, now = Date.now();
  Host.players.forEach(p => (p.conn = p.bot || p.cid === App.me.cid || now - (p.seen || 0) < 45000));
  const base = { room: Host.room, v: ++Host.v, phase: Host.phase, host: Host.players[0].name };
  if (!G) return Object.assign(base, { players: Host.players.map(p => ({ name: p.name, bot: p.bot, conn: p.conn })) });
  const top = G.burn[G.burn.length - 1];
  return Object.assign(base, {
    players: G.players.map((gp, i) => ({ name: gp.name, bot: Host.players[i].bot, conn: Host.players[i].conn, score: A.score(G, gp), hand: gp.hand.length, sets: gp.sets.map(s => ({ k: s.k, sub: s.sub, pts: s.pts, guard: !!s.guard })), chars: gp.chars.map(c => c.id), skip: !!gp.skip, shield: !!gp.shield, raqiya: !!gp.raqiya })),
    cur: G.cur, turn: G.turn, round: G.round, deck: G.deck.length, burnN: G.burn.length, burnTop: top ? { k: top.k, id: top.id } : null, reshuffled: G.reshuffled,
    target: G.o.target, over: G.over, winner: G.winner, why: G.why, tie: G.tie, act: G.act ? { left: G.act.left, chars: G.act.chars || 0, fazaUsed: !!G.act.fazaUsed, started: !!G._started } : null,
    log: G.log.slice(-60), handLimit: G.o.handLimit,
  });
}
function privateView(seat) {
  const G = Host.G, P = Host.players[seat];
  const v = { seat, hirz: P.hirz || 'always', err: P.err || null };
  if (!G) return v;
  const p = G.players[seat];
  v.hand = p.hand.map(c => ({ uid: c.uid, k: c.k, id: c.id }));
  v.sets = G.cur === seat ? A.possibleSets(G, p).map((s, i) => ({ i, k: s.k, sub: s.sub, pts: s.pts })) : [];
  v.need = {}; p.hand.filter(c => c.k === 'char').forEach(c => (v.need[c.id] = needOf(G, seat, c.id)));
  return v;
}
let pubQueued = false;
function hostPublish() {
  if (pubQueued) return; pubQueued = true;
  queueMicrotask(async () => {
    pubQueued = false;
    const base = `${VER}/${Host.room}`;
    const pv = publicView();
    pub(`${base}/pub`, pv, true);
    for (let i = 0; i < Host.players.length; i++) {
      const p = Host.players[i];
      if (p.bot || p.cid === App.me.cid || !Host.keys[p.cid]) continue;
      try { pub(`${base}/p/${p.cid}`, await Crypto.seal(Host.keys[p.cid], privateView(i)), true); } catch (e) { console.warn(e); }
    }
    store.set(hostKey(Host.room), { room: Host.room, bi: Host.bi, priv: Host.priv, pubk: Host.pubk, players: Host.players, G: Host.G, phase: Host.phase, v: Host.v, hostCid: App.me.cid });
    App.pubState = pv; App.priv = privateView(hostSeat());
    render();
  });
}
async function hostCloseRoom() {
  const base = `${VER}/${Host.room}`;
  pub(`${base}/pub`, { room: Host.room, v: ++Host.v, phase: 'closed' }, true);
  setTimeout(() => { pub(`${base}/hk`, '', true); Host.players.forEach(p => !p.bot && pub(`${base}/p/${p.cid}`, '', true)); store.del(hostKey(Host.room)); window.onbeforeunload = null; setTimeout(() => (location.href = location.pathname), 600); }, 400);
}

// ============ اللاعب الضيف ============
const Guest = { n: Date.now(), n0: Date.now(), hb: null };
async function joinRoom(room) {
  const saved = store.get(hostKey(room));
  if (saved && saved.hostCid === App.me.cid) return resumeHost(room, saved);
  loading('دا أدخل الغرفة…');
  const bi = (+room[5] || 1) - 1;
  try { client = await connect(bi); } catch (e) { return home('ما كدرت أتصل بالخادم. تأكد من الإنترنت وجرّب مرة ثانية.'); }
  App.mode = 'guest'; App.room = room; App.bi = bi; App.hostKey = null; App.pubState = null; App.priv = null;
  history.replaceState(null, '', location.pathname + '?r=' + room + (params.get('p') ? '&p=' + params.get('p') : ''));
  const base = `${VER}/${room}`;
  let pending = null;
  client.subscribe([`${base}/hk`, `${base}/pub`, `${base}/p/${App.me.cid}`], { qos: 1 });
  client.on('message', async (t, raw) => {
    const s = raw.toString(); if (!s) { if (t === `${base}/hk`) { App.pubState = { phase: 'closed' }; render(); } return; }
    let m; try { m = JSON.parse(s); } catch (e) { return; }
    if (t === `${base}/hk`) { try { App.hostKey = await Crypto.derive(App.me.priv, m.pub); } catch (e) { return; } if (pending) { const p = pending; pending = null; gotPriv(p); } return; }
    if (t === `${base}/pub`) { if (App.pubState && m.v && App.pubState.v > m.v && m.phase !== 'closed') return; App.pubState = m; render(); return; }
    if (t === `${base}/p/${App.me.cid}`) { if (!App.hostKey) { pending = m; return; } gotPriv(m); }
  });
  async function gotPriv(m) {
    try {
      const v = await Crypto.open(App.hostKey, m);
      if (typeof v.err === 'string') toast(v.err);
      else if (v.err && v.err.n && v.err.n !== Guest.lastErrN && v.err.n >= Guest.n0) { Guest.lastErrN = v.err.n; toast(v.err.t); }
      App.priv = v; render();
    } catch (e) { console.warn('decrypt', e); }
  }
  const join = () => pub(`${base}/in`, { t: 'join', cid: App.me.cid, name: App.me.name, pub: App.me.pub });
  join();
  App.onReconnect = () => { join(); pub(`${base}/in`, { t: 'sync', cid: App.me.cid }); };
  clearInterval(Guest.hb); Guest.hb = setInterval(() => pub(`${base}/in`, { t: 'hb', cid: App.me.cid }), 15000);
  setTimeout(() => { if (App.mode === 'guest' && !App.pubState) { $('#app').innerHTML = `<div class="loading"><p>ما لگيت الغرفة <b dir="ltr">${esc(room)}</b>.</p><p class="mute">تأكد من الرمز، وإن صاحب الغرفة بعده فاتح الصفحة.</p><button class="pri" onclick="location.reload()">جرّب مرة ثانية</button> <button onclick="location.href=location.pathname">الرئيسية</button></div>`; } }, 9000);
  render();
}
async function sendAct(a) {
  if (App.mode === 'host') { const r = hostAction(hostSeat(), a); if (r) toast(r); return; }
  if (!App.hostKey) return toast('بعدني ما متصل بالمضيف…');
  a.n = ++Guest.n;
  const base = `${VER}/${App.room}`;
  pub(`${base}/in`, Object.assign({ t: 'act', cid: App.me.cid }, await Crypto.seal(App.hostKey, a)));
}

// ============ الرسم ============
function render() {
  const S = App.pubState, V = App.priv;
  if (!S) return loading('دا أنطر المضيف…');
  if (S.phase === 'closed') { $('#app').innerHTML = `<div class="loading"><p>صاحب الغرفة سدّها.</p><button class="pri" onclick="location.href=location.pathname">الرئيسية</button></div>`; return; }
  if (S.phase === 'lobby') return renderLobby(S, V);
  return renderGame(S, V);
}
function shareLink() { return location.origin + location.pathname + '?r=' + App.room; }
async function share() {
  const url = shareLink(), text = `تعال نلعب «ضباب الأهوار» — رمز الغرفة ${App.room}`;
  if (navigator.share) { try { await navigator.share({ title: 'ضباب الأهوار', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('انسخ الرابط ✓', true); } catch (e) { modal(`<h3>انسخ الرابط</h3><input readonly value="${esc(url)}" dir="ltr" onclick="this.select()" class="copy"><button onclick="closeModal()">تمام</button>`); }
}
function topbar(extra = '') { return `<div class="topbar"><span id="conn" class="conn ${connState}"></span><b class="roomcode" dir="ltr">${esc(App.room)}</b>${extra}<span class="sp"></span><button class="icon" id="tbRules" title="القواعد">📖</button><button class="icon" id="tbMenu" title="القائمة">☰</button></div>`; }
function bindTop() {
  $('#tbRules').onclick = rulesModal;
  $('#tbMenu').onclick = () => {
    modal(`<h3>القائمة</h3>
    <button class="wide" id="mShare">🔗 شارك رابط الغرفة</button>
    ${App.mode === 'host' ? '<button class="wide danger" id="mClose">سدّ الغرفة (تنتهي اللعبة للكل)</button>' : '<button class="wide" id="mLeave">اطلع للرئيسية</button>'}
    <button class="wide" onclick="closeModal()">رجوع</button>`);
    $('#mShare').onclick = () => { closeModal(); share(); };
    const c = $('#mClose'); if (c) c.onclick = () => ask('متأكد؟ اللعبة تنتهي للكل.', 'إي، سدّ الغرفة', hostCloseRoom);
    const l = $('#mLeave'); if (l) l.onclick = () => ask('تطلع من الغرفة؟ تكدر ترجع بنفس الرابط.', 'إي، اطلع', () => (location.href = location.pathname));
  };
}

function renderLobby(S, V) {
  const isHost = App.mode === 'host';
  $('#app').innerHTML = `${topbar()}
  <div class="lobby">
    <h2>غرفة الانتظار</h2>
    <div class="codebox"><span>رمز الغرفة</span><b dir="ltr">${esc(App.room)}</b><button class="pri" id="shareBtn">🔗 شارك الرابط</button></div>
    <ul class="plist">${S.players.map((p, i) => `<li><span class="dot ${p.conn ? 'on' : ''}"></span><span class="pn">${i + 1}. ${esc(p.name)}${p.bot ? ' 🤖' : ''}${i === 0 ? ' <small>(يبدأ)</small>' : ''}</span>
      ${isHost && i > 0 ? `<button class="mini" data-up="${i}" title="قدّمه">⬆</button>` : ''}${isHost && Host.players[i] && Host.players[i].cid !== App.me.cid ? `<button class="mini" data-rm="${i}" title="شيله">✕</button>` : ''}</li>`).join('')}</ul>
    <p class="mute small">${S.players.length}/6 لاعبين · القاعدة: أصغر واحد يبدأ، فخلّوه بالأول (السهم ⬆ يقدّمه).</p>
    ${isHost ? `<div class="row wrap"><button id="addBot" ${S.players.length >= 6 ? 'disabled' : ''}>🤖 ضيف بوت</button><button class="pri big" id="startBtn" ${S.players.length < 2 ? 'disabled' : ''}>ابدأ اللعبة</button></div>
      <p class="mute small">الهدف: ${TARGET[Math.max(2, S.players.length)]} نقطة لـ${Math.max(2, S.players.length)} لاعبين. خلّي هالصفحة فاتحة طول اللعبة.</p>` : `<p class="waiting">دا ننطر ${esc(S.host)} يبدأ اللعبة…</p>`}
    ${V && V.err && !isHost ? `<div class="err">${esc(V.err.t || V.err)}</div>` : ''}
  </div>`;
  bindTop();
  $('#shareBtn').onclick = share;
  if (isHost) {
    $('#addBot').onclick = () => { if (Host.players.length >= 6) return; const used = new Set(Host.players.map(p => p.name)); Host.players.push({ cid: 'bot' + rid(6), name: BOTNAMES.find(n => !used.has(n)) || 'بوت', bot: true }); hostPublish(); };
    $('#startBtn').onclick = hostStartGame;
    document.querySelectorAll('[data-up]').forEach(b => (b.onclick = () => { const i = +b.dataset.up; if (i < 1) return; [Host.players[i - 1], Host.players[i]] = [Host.players[i], Host.players[i - 1]]; if (i - 1 === 0 && Host.players[0].cid !== App.me.cid) toast('ملاحظة: المضيف يبقى هو المتحكم حتى لو مو أول واحد', true); hostPublish(); }));
    document.querySelectorAll('[data-rm]').forEach(b => (b.onclick = () => { const i = +b.dataset.rm; const p = Host.players[i]; if (p.cid === App.me.cid) return; Host.players.splice(i, 1); if (!p.bot) pub(`${VER}/${Host.room}/p/${p.cid}`, '', true); hostPublish(); }));
  }
}

function mySeat() { if (App.mode === 'host') return Host.players.findIndex(p => p.cid === App.me.cid); return App.priv && Number.isInteger(App.priv.seat) ? App.priv.seat : -1; }

function renderGame(S, V) {
  const me = mySeat(); const meP = me >= 0 && S.players ? S.players[me] : null;
  const myTurn = !!(V && V.hand) && !S.over && S.cur === me && S.act && S.act.started;
  const hand = (V && V.hand) || [];
  const order = S.players.map((p, i) => i).filter(i => i !== me);
  const status = p => `${p.skip ? '<span class="tag">⏭ يخسر دوره</span>' : ''}${p.shield ? '<span class="tag">🛡 محمي</span>' : ''}${p.raqiya ? '<span class="tag">🚫 ما ينزل مجموعة</span>' : ''}`;
  const setChips = (p, owner) => p.sets.map(s => `<span class="chip" style="--bg:url(${setImg(s)})" data-set="${owner}">${setName(s)} <b>${s.pts}</b>${s.guard ? ' 🛡' : ''}</span>`).join('') || '<span class="mute small">ماكو مجموعات</span>';
  const charRow = (p) => p.chars.map(id => `<img class="mini-card" src="cards/c${id}.jpg" alt="${esc(CH[id].name)}" data-cid="${id}" loading="lazy">`).join('');
  const turnName = S.players[S.cur] ? S.players[S.cur].name : '';
  $('#app').innerHTML = `${topbar(`<span class="pill">🎯 ${S.target}</span><span class="pill">🂠 ${S.deck}</span><span class="pill">جولة ${S.round || 1}</span>`)}
  ${S.over ? overBanner(S, me) : ''}
  <div class="opps">${order.map(i => { const p = S.players[i]; return `<div class="opp ${S.cur === i && !S.over ? 'cur' : ''}">
      <div class="oh"><span class="dot ${p.conn ? 'on' : ''}"></span><b>${esc(p.name)}${p.bot ? ' 🤖' : ''}</b><span class="score">${p.score}</span></div>
      <div class="om"><span>🂠 ${p.hand}</span><span>✨ ${p.chars.length}</span>${status(p)}</div>
      <div class="sets">${setChips(p, i)}</div>
      ${p.chars.length ? `<div class="crow">${charRow(p)}</div>` : ''}
    </div>`; }).join('')}</div>
  <div class="mid">
    <div class="pile"><div class="deckimg">🂠<b>${S.deck}</b></div><span>السحبة${S.reshuffled ? ' (خُلطت مرة)' : ''}</span></div>
    <div class="pile">${S.burnTop ? `<img src="${img(S.burnTop)}" class="burnimg" data-burn="1" alt="">` : '<div class="deckimg empty">—</div>'}<span>المحروقات (${S.burnN})</span></div>
    <div class="turnbox ${myTurn ? 'mine' : ''}">${S.over ? '🏁 انتهت' : myTurn ? 'دورك!' : `دور <b>${esc(turnName)}</b>`}${!S.over && S.act ? `<small>أفعال باقية: ${S.act.left} · شخصيات: ${S.act.chars}/2</small>` : ''}</div>
  </div>
  <details class="logbox" ${store.get('ahwar_logopen') ? 'open' : ''}><summary>سجل اللعب</summary><div id="log">${S.log.map(l => `<div>${esc(l)}</div>`).join('')}</div></details>
  ${meP ? `<div class="mine ${myTurn ? 'myturn' : ''}">
    <div class="oh"><b>إنت: ${esc(meP.name)}</b><span class="score big">${meP.score} <small>/ ${S.target}</small></span></div>
    <div class="om">${status(meP)}<label class="hirzsel">🧿 الحرز: <select id="hirzSel"><option value="always">يلغي أي هجوم</option><option value="strong">بس القوية</option><option value="never">لا تستعمله</option></select></label></div>
    <div class="sets">${setChips(meP, me)}</div>
    ${meP.chars.length ? `<div class="crow">${charRow(meP)}</div>` : ''}
    ${myTurn ? `<div class="actions">
      ${(V.sets || []).map(s => `<button class="pri" ${S.act.left ? '' : 'disabled'} data-lay="${s.i}">أنزل ${setName(s)} (+${s.pts})</button>`).join('')}
      ${hand.some(c => c.k === 'faza') && !S.act.fazaUsed ? `<button data-faza="1">🪷 أحرق زنبق (+فعل)</button>` : ''}
      <button class="end" id="endBtn">إنهاء الدور</button>
    </div><p class="hint">${S.act.left ? 'اختر: أنزل مجموعة، أو اضغط على شخصية بيدك حتى تلعبها.' : 'خلصت أفعالك. اضغط «إنهاء الدور».'}</p>` : ''}
    <div class="hand">${hand.map(c => `<button class="card ${c.k === 'char' ? 'ch' : ''}" data-uid="${c.uid}"><img src="${img(c)}" alt="${esc(cardName(c))}" loading="lazy"><span>${esc(cardName(c))}</span></button>`).join('') || '<span class="mute">يدك فاضية</span>'}</div>
    <p class="mute small">بيدك ${hand.length} · الحد ${S.handLimit} بنهاية الدور، وبعدها تسحب بطاقتين.</p>
  </div>` : `<div class="mine"><p class="mute">إنت تتفرّج.</p></div>`}`;
  bindTop();
  const lg = $('#log'); if (lg) lg.scrollTop = 1e9;
  const det = $('.logbox'); if (det) det.ontoggle = () => store.set('ahwar_logopen', det.open);
  const hs = $('#hirzSel'); if (hs) { hs.value = (V && V.hirz) || 'always'; hs.onchange = () => { sendAct({ kind: 'hirz', policy: hs.value }); toast('تغيّر إعداد الحرز', true); }; }
  document.querySelectorAll('[data-lay]').forEach(b => (b.onclick = () => sendAct({ kind: 'lay', idx: +b.dataset.lay })));
  const fz = document.querySelector('[data-faza]'); if (fz) fz.onclick = () => sendAct({ kind: 'faza' });
  const eb = $('#endBtn'); if (eb) eb.onclick = () => endTurnFlow(S, V);
  document.querySelectorAll('.hand .card').forEach(b => (b.onclick = () => cardModal(hand.find(c => c.uid === +b.dataset.uid), S, V, myTurn)));
  document.querySelectorAll('[data-cid]').forEach(e => (e.onclick = () => cardModal({ k: 'char', id: +e.dataset.cid }, S, V, false, true)));
  const bt = document.querySelector('[data-burn]'); if (bt) bt.onclick = () => cardModal(S.burnTop, S, V, false, true);
  const ng = $('#newGame'); if (ng) ng.onclick = () => { Host.G = null; Host.phase = 'lobby'; hostPublish(); };
}
function overBanner(S, me) {
  const ranked = S.players.map((p, i) => ({ ...p, i })).sort((a, b) => b.score - a.score);
  const w = S.players[S.winner];
  return `<div class="over"><h2>🏆 ${S.winner === me ? 'فزت!' : esc(w.name) + ' فاز'}</h2><p>${esc(S.why || '')}${S.tie ? ' · تعادل كامل (فوز مشترك)' : ''}</p>
    <ol>${ranked.map(p => `<li>${esc(p.name)} — <b>${p.score}</b></li>`).join('')}</ol>
    ${App.mode === 'host' ? '<button class="pri" id="newGame">جولة جديدة بنفس اللاعبين</button>' : '<p class="mute small">ننطر المضيف يبدأ جولة جديدة.</p>'}</div>`;
}
function cardModal(c, S, V, myTurn, viewOnly) {
  if (!c) return;
  const isChar = c.k === 'char';
  const info = isChar ? CH[c.id] : null;
  const canPlay = !viewOnly && myTurn && isChar && S.act.left > 0 && S.act.chars < 2;
  modal(`<img class="bigcard" src="${img(c)}" alt="">
    <h3>${esc(cardName(c))}${info ? ` <small class="tag">${esc(info.type)}</small>` : ''}</h3>
    <p>${esc(isChar ? info.txt : KTXT[c.k])}</p>
    ${canPlay ? '<button class="pri wide" id="playBtn">العب هالشخصية</button>' : !viewOnly && myTurn && isChar ? `<p class="mute small">${S.act.left ? 'لعبت شخصيتين بهالدور.' : 'ما عندك أفعال باقية (الزنبق يعطيك فعل).'}</p>` : ''}
    <button class="wide" onclick="closeModal()">سدّ</button>`, 'cardsheet');
  const pb = $('#playBtn'); if (pb) pb.onclick = () => targetFlow(c, S, V);
}
function targetFlow(c, S, V) {
  const me = mySeat(); const nd = (V.need && V.need[c.id]) || { n: 0 };
  const opps = S.players.map((p, i) => ({ ...p, i })).filter(p => p.i !== me);
  const info = CH[c.id];
  let extra = '';
  if (c.id === 19) extra = `<label class="fld">سمِّ البطاقة<select id="name19">${NAMEABLE.map(k => `<option value="${k}">${KN[k]}</option>`).join('')}</select></label>`;
  if (c.id === 22) extra = `<div class="seg"><label><input type="radio" name="m22" value="draw" checked> اسحب بطاقتين</label><label><input type="radio" name="m22" value="steal"> اسرق بطاقة</label></div>`;
  const list = nd.n ? `<p class="mute">${nd.upto ? `اختر من 1 إلى ${nd.n} لاعبين` : `اختر ${nd.n === 1 ? 'لاعب واحد' : nd.n + ' لاعبين'}`}${c.id === 22 ? ' (للسرقة بس: لازم بيده 3 بطاقات أو أكثر)' : ''}:</p>
    <div class="tlist">${opps.map(p => `<label class="tgt"><input type="checkbox" value="${p.i}"><span><b>${esc(p.name)}</b> · ${p.score} نقطة · 🂠 ${p.hand} · ${p.sets.length} مجموعات</span></label>`).join('')}</div>` : '';
  modal(`<h3>${esc(info.name)}</h3><p>${esc(info.txt)}</p>${extra}${list}
    <button class="pri wide" id="goBtn">العب</button><button class="wide" onclick="closeModal()">إلغاء</button>`);
  const boxes = [...document.querySelectorAll('.tlist input')];
  boxes.forEach(b => (b.onchange = () => { if (!nd.upto && nd.n === 1 && b.checked) boxes.forEach(x => x !== b && (x.checked = false)); }));
  $('#goBtn').onclick = () => {
    const t = boxes.filter(b => b.checked).map(b => +b.value);
    const a = { kind: 'char', uid: c.uid, targets: t };
    if (c.id === 22) { a.draw22 = document.querySelector('input[name=m22]:checked').value === 'draw'; if (!a.draw22 && t.length !== 1) return toast('اختر لاعب واحد تسرق منه'); if (a.draw22) a.targets = []; }
    else if (nd.n && (nd.upto ? t.length < 1 || t.length > nd.n : t.length !== nd.n)) return toast(`اختر ${nd.upto ? 'من 1 إلى ' + nd.n : nd.n} ${nd.n === 1 ? 'لاعب' : 'لاعبين'}`);
    if (c.id === 19) a.name19 = $('#name19').value;
    closeModal(); sendAct(a);
  };
}
function ask(q, yes, cb) { modal(`<h3>${q}</h3><button class="pri wide" id="askYes">${yes}</button><button class="wide" onclick="closeModal()">رجوع</button>`); $('#askYes').onclick = () => { closeModal(); cb(); }; }
function endTurnFlow(S, V, sure) {
  const hand = V.hand || []; const over = hand.length - S.handLimit;
  if (S.act.left > 0 && !sure) return ask('بعدك عندك فعل ما استعملته. تنهي الدور؟', 'إي، أنهي الدور', () => endTurnFlow(S, V, true));
  if (over <= 0) return sendAct({ kind: 'end' });
  const sel = new Set();
  modal(`<h3>يدك أكثر من ${S.handLimit}</h3><p>اختر <b>${over}</b> ${over === 1 ? 'بطاقة' : 'بطاقات'} تنحرق:</p>
    <div class="hand pick">${hand.map(c => `<button class="card" data-u="${c.uid}"><img src="${img(c)}" alt=""><span>${esc(cardName(c))}</span></button>`).join('')}</div>
    <button class="pri wide" id="discGo" disabled>احرق وانهِ الدور</button><button class="wide" onclick="closeModal()">رجوع</button>`, 'wide');
  document.querySelectorAll('.pick .card').forEach(b => (b.onclick = () => { const u = +b.dataset.u; sel.has(u) ? sel.delete(u) : sel.size < over && sel.add(u); b.classList.toggle('sel', sel.has(u)); $('#discGo').disabled = sel.size !== over; $('#discGo').textContent = `احرق ${sel.size}/${over} وانهِ الدور`; }));
  $('#discGo').onclick = () => { closeModal(); sendAct({ kind: 'end', discards: [...sel] }); };
}

// ============ القواعد ============
function rulesModal() {
  modal(`<h2>شلون تنلعب «ضباب الأهوار»</h2>
  <div class="rules">
  <p><b>الهدف:</b> أول واحد يوصل للهدف يفوز فوراً: 50 (لاعبين)، 40 (3)، 30 (4)، 20 (5)، 18 (6). إذا خلصت السحبة مرتين، يفوز الأعلى نقاط.</p>
  <h4>البداية</h4><p>كل لاعب 5 بطاقات. من 3 لاعبين وفوق: الأول 6 والأخير 4. بلاعبين: الثاني 7. أصغر واحد يبدأ.</p>
  <h4>الدور</h4><ol><li><b>فعل واحد:</b> أنزل مجموعة (3 بطاقات) أو العب شخصية.</li><li><b>النهاية:</b> إذا يدك أكثر من 6 احرق الزايد، وبعدها اسحب بطاقتين.</li></ol>
  <p>🪷 <b>الزنبق:</b> مرة بالدور، احرقه وتاخذ فعل ثاني (حتى شخصية ثانية). ماكو أكثر من شخصيتين بالدور.</p>
  <h4>النقاط</h4><p>جاموس 15 · واوي 10 · لقلق 10 · 3 معالم متطابقة 8 · مشحوف+مضيف+جاخور 6 · كل شخصية بجماعتك 1.</p>
  <h4>الحماية</h4><p>🧿 <b>الحرز</b> يلغي أي قدرة عدائية عليك. بهاللعبة ينستعمل تلقائياً حسب إعدادك (تحت بمنطقتك). <b>الناطور</b> يحمي مجموعة للأبد، و<b>الدليل</b> يحمي كل مجموعاتك لحد دورك الجاي.</p>
  <p><b>«اسحب بطاقة إضافية»</b> بقدرة الشخصية = مكافأة فورية، غير سحب نهاية الدور.</p>
  <p class="mute small">بالنسخة الأونلاين: لما القدرة تقول «تختار» مجموعة أو بطاقة من خصم، اللعبة تختار الأفضل إلك تلقائياً، وكل شي يتسجّل بسجل اللعب.</p>
  <h4>الشخصيات</h4>
  <div class="gallery">${Object.values(CH).map(c => `<div class="gc"><img src="cards/c${c.id}.jpg" loading="lazy" alt=""><b>${esc(c.name)}</b><span>${esc(c.txt)}</span><small>${esc(c.type)}</small></div>`).join('')}</div>
  </div><button class="wide" onclick="closeModal()">سدّ</button>`, 'rulesheet');
}

if (params.get('debug') === '1') window.__ahwarDebug = { Host, hostAction, hostSeat, needOf, hostStep, hostStartGame, A };
// الشاشة تبقى شغالة أثناء اللعب (مهم للمضيف على الموبايل)
let wakeLock = null;
async function keepAwake() { try { if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => (wakeLock = null)); } } catch (e) {} }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (App.mode === 'host' || App.mode === 'guest') keepAwake();
  if (App.mode === 'host') { pub(`${VER}/${Host.room}/hk`, { pub: Host.pubk, host: App.me.name }, true); hostPublish(); }
  if (App.mode === 'guest' && client) pub(`${VER}/${App.room}/in`, { t: 'sync', cid: App.me.cid });
});
document.addEventListener('click', () => { if (App.mode === 'host' || App.mode === 'guest') keepAwake(); }, { passive: true });
// ============ التشغيل ============
(async function boot() {
  if (!window.crypto || !crypto.subtle) { $('#app').innerHTML = '<div class="loading"><p>متصفحك قديم. افتح الرابط بكروم أو سفاري حديث.</p></div>'; return; }
  App.me = await identity();
  const r = (params.get('r') || '').toUpperCase();
  if (r && /^[A-Z2-9]{5}[1-3]$/.test(r)) {
    const saved = store.get(hostKey(r));
    if (saved && saved.hostCid === App.me.cid) return resumeHost(r, saved);
    if (App.me.name) return joinRoom(r);
  }
  home();
})();
})();
