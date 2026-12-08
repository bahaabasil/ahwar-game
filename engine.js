// محرّك لعبة «ضباب الأهوار» — تطبيق قواعد النسخة 2.0 كما في الكتيّب
(function (root) {
  const ANIMALS = ['wawi', 'laqlaq', 'jamous'];
  const LANDS = ['mashhuf', 'mudhif', 'jakhour'];
  const NAMES = { wawi: 'واوي', laqlaq: 'لقلق', jamous: 'جاموس', mashhuf: 'مشحوف', mudhif: 'مضيف', jakhour: 'جاخور', faza: 'الزنبق', hirz: 'حرز' };
  const PTS = { wawi: 10, laqlaq: 10, jamous: 15, land: 5, mixed: 3 };

  // [id, name, text, level, hostile, nTargets]
  const CH = [
    [1, 'السعلوة', 'اسرق بطاقة عشوائية من يد كل من لاعبين تختارهما', 'متوسطة', 1, 2],
    [2, 'الطنطل', 'اختر مجموعة طيور أو معالم مكشوفة أمام خصم وأحرقها', 'قوية', 1, 1],
    [3, 'النداهة', 'اسرق بطاقتين عشوائيتين من يد خصم', 'متوسطة', 1, 1],
    [4, 'حارس الهور (الناطور)', 'ضعه على إحدى مجموعاتك: تصبح محمية دائماً', 'قوية (دفاعية)', 0, 0],
    [5, 'حكيم المضيف (الشيبة)', 'اكشف يد خصم سراً وخذ منها بطاقة واحدة', 'قوية', 1, 1],
    [6, 'قاطع الدرب', 'بدّل إحدى مجموعاتك بمجموعة يختارها الخصم من مجموعاته', 'متوسطة', 1, 1],
    [7, 'غوّاص العمق', 'اختر بطاقتين من المحروقات وخذهما', 'متوسطة', 0, 0],
    [8, 'عاصفة البردي', 'خصم يعيد يده للسحبة وتُخلط ثم يسحب نفس العدد', 'متوسطة', 1, 1],
    [9, 'سراب الضباب', 'خصم يخسر دوره القادم', 'متوسطة', 1, 1],
    [10, 'الجنّي النهري', 'اسحب 3 بطاقات', 'خفيفة', 0, 0],
    [11, 'مبدّل المسار', 'اختر لاعبين؛ يبدّل كل منهما مجموعة من اختيارك مع الآخر', 'متوسطة', 1, 2],
    [12, 'صدى الهور', 'أعد قدرة آخر شخصية لعبها لاعب آخر، وإلا اسحب بطاقة', 'متوسطة', 0, 0],
    [13, 'صياد الفجر', 'اختر لاعبين؛ يعطيك كل منهما جاموساً إن وُجد', 'متوسطة', 1, 2],
    [14, 'مشعل الفانوس', 'اسحب حتى تصبح يدك 6 (بحد أقصى 4)', 'متوسطة', 0, 0],
    [15, 'حفّار الطين', 'اسحب أعلى المحروقات وأعلى السحبة، احتفظ بواحدة وأحرق الأخرى', 'خفيفة', 0, 0],
    [16, 'وحل المستنقع', 'اختر لاعبين وأحرق بطاقة عشوائية من يد كل منهما', 'متوسطة', 1, 2],
    [17, 'المشعوذ الماكر', 'بدّل حتى 3 بطاقات من يدك بـ3 عشوائية من يد خصم', 'قوية', 1, 1],
    [18, 'صائد اللآلئ', 'خذ حيواناً من المحروقات ثم اسحب بطاقة', 'خفيفة', 0, 0],
    [19, 'العرّاف الجنوبي', 'سمّ بطاقة؛ كل لاعب يملكها يعطيك واحدة', 'قوية', 1, 2],
    [20, 'كابوس الليل', 'أعد قدرة آخر شخصية لعبتها أنت، وإلا اسحب بطاقة', 'متوسطة', 0, 0],
    [21, 'سارق المشحوف', 'خذ مجموعة واوي أو لقلق من خصم ثم أحرق بطاقة من يدك', 'قوية', 1, 1],
    [22, 'عجوز الهور', 'اسحب بطاقتين أو اسرق بطاقة عشوائية من خصم', 'خفيفة', 1, 1],
    [23, 'الروح الهائمة', 'اختر لاعبين؛ كل منهما يعيد مجموعة من اختيارك للسحبة', 'قوية', 1, 2],
    [24, 'الخيال في القصب', 'اختر لاعبين؛ كل منهما يعطيك بطاقة يختارها هو', 'متوسطة', 1, 2],
    [25, 'دليل الممرّات', 'انظر لأعلى 3 من السحبة، خذ واحدة وأعد الباقي', 'خفيفة', 0, 0],
    [26, 'مقايض الظلال', 'تتبادل مع خصم بطاقة مغلقة', 'خفيفة', 1, 1],
    [27, 'شبح البردي', 'انقل شخصية من جماعة خصم إلى جماعتك دون تفعيلها', 'متوسطة', 1, 1],
    [28, 'حاضنة الطيور', 'أول مرة ينزل خصم مجموعة حيوانات تسحب بطاقة', 'متوسطة', 0, 0],
    [29, 'رقية الظلام', 'خصم لا ينزل مجموعة دوره القادم إلا بحرق بطاقة إضافية', 'خفيفة', 1, 1],
    [30, 'فيضان الجنوب', 'كل لاعب آخر لديه أكثر من 4 يضع بطاقة أسفل السحبة', 'خفيفة', 1, 2],
    [31, 'كاشف الغيب', 'لاعب يكشف فزعاته وأحرازه؛ خذ واحدة، وإلا اسحب', 'خفيفة', 1, 1],
    [32, 'نداء القمر', 'اسحب من أعلى السحبة وأسفلها ثم أحرق بطاقة', 'خفيفة', 0, 0],
    [33, 'بنّاء المضيف', 'كل مجموعاتك محمية حتى بداية دورك القادم', 'قوية (دفاعية)', 0, 0],
    [34, 'بركة الهور', 'لاعب يرمي يده للمحروقات ويأخذ بعددها منها', 'قوية', 1, 1],
    [35, 'راوي السمر', 'كل لاعب يمرّر بطاقة مغلقة لليسار', 'خفيفة', 0, 0],
    [36, 'صيّاد الشباك', 'اكشف 4 من السحبة، خذ حتى حيوانين وأحرق الباقي', 'خفيفة', 0, 0],
  ];
  const CHARS = {};
  CH.forEach(([id, name, txt, lvl, hostile, nt]) => (CHARS[id] = { id, name, txt, lvl, hostile: !!hostile, nt }));
  const STRONG = new Set([1, 2, 3, 5, 9, 11, 16, 17, 19, 21, 23, 34, 6]);
  // النسخة 2.1: الحرز يلغي هذه الشخصيات فقط (عمود «تأثير الحرز»)
  const HIRZ21 = new Set([1, 2, 3, 13, 16, 19, 22, 24, 26, 27]);
  const NT21 = { 5: 0, 23: 3, 24: 3, 34: 2, 16: 2 };
  const TXT21 = {
    2: 'اختر مجموعة حيوانات أو معالم مكشوفة أمام خصم وأحرقها', 5: 'خذ من المحروقات بعدد اللاعبين، احتفظ بواحدة ووزّع الباقي', 6: 'بدّل إحدى مجموعاتك بمجموعة تختارها من مجموعات خصم',
    8: 'خصم يعيد يده للسحبة وتُخلط، ثم يسحب نفس العدد من المحروقات', 10: 'اسحب بطاقتين', 16: 'أحرق بطاقة عشوائية من يد كل لاعب (لاعبَين حسب قاعدة الاستهداف)',
    17: 'بدّل حتى 4 بطاقات من يدك بـ4 عشوائية من يد خصم', 23: 'اختر 3 لاعبين؛ كل منهم يعيد مجموعة من اختيارك للسحبة', 24: 'اختر 3 لاعبين؛ كل منهم يعطيك بطاقة يختارها هو',
    26: 'تعطي خصماً بطاقة تختارها وتأخذ منه بطاقة عشوائية', 27: 'انقل شخصية من جماعة خصم إلى جماعتك مع تفعيل قدرتها', 28: 'خذ أول بطاقة من المحروقات',
    29: 'خصم لا ينزل مجموعة في دوره القادم', 31: 'انظر إلى يد أحد اللاعبين', 34: 'اختر لاعبَين يبدّل كل منهما يده مع الآخر',
  };
  const NT22 = { 34: 1, 31: 1 };
  const ntOf = (G, id) => (G.o.nt && id in G.o.nt ? G.o.nt[id] : G.o.v22 && id in NT22 ? NT22[id] : G.o.v21 && id in NT21 ? NT21[id] : CHARS[id].nt);
  const TXTF = {
    23: 'اختر حتى 3 لاعبين؛ كل منهم يعيد مجموعة من اختيارك للسحبة', 24: 'اختر حتى 3 لاعبين؛ كل منهم يعطيك بطاقة يختارها هو',
    5: 'اسحب بطاقات بعدد اللاعبين، احتفظ باثنتين ووزّع الباقي بطاقةً لكل لاعب آخر', 8: 'خصم يعيد يده للسحبة وتُخلط، ثم يأخذ نفس العدد من المحروقات. بعدها اسحب بطاقة',
    11: 'اختر لاعبَين؛ يتبادلان مجموعة تختارها من كل منهما. بعدها اسحب بطاقتين', 12: 'أعد قدرة آخر شخصية لعبها لاعب آخر (ما عدا شخصيات النسخ)، وإلا اسحب بطاقة',
    13: 'اختر لاعباً؛ يعطيك جاموساً إن وُجد', 16: 'اختر لاعبَين وأحرق بطاقة عشوائية من يد كل منهما. بعدها اسحب بطاقة',
    19: 'سمِّ بطاقة واختر لاعباً؛ إن كانت عنده يعطيك واحدة', 20: 'أعد قدرة آخر شخصية لعبتها أنت (ما عدا شخصيات النسخ)، وإلا اسحب بطاقة',
    27: 'انقل شخصية من جماعة خصم إلى جماعتك وفعّلها (ما عدا الناطور وشخصيات النسخ)', 28: 'خذ أعلى بطاقتين من المحروقات',
    29: 'خصم لا ينزل مجموعة في دوره القادم. بعدها اسحب بطاقة', 30: 'كل لاعب آخر بيده أكثر من 3 يضع بطاقة أسفل السحبة. بعدها اسحب بطاقة',
    31: 'انظر إلى يد لاعب وخذ منها بطاقة ليست حيواناً. بعدها اسحب بطاقة', 35: 'كل لاعب يمرّر بطاقة مغلقة لليسار. بعدها اسحب بطاقة',
  };
  const TXT31 = { 17: 'اختر لاعبَين يتبادلان أيديهم بالكامل. بعدها اسحب بطاقة إضافية', 21: 'اكسر مجموعة واوي أو لقلق أمام خصم: بطاقة لك والباقي ليده' };
  const textOf = (G, id) => (G.o.fin && (G.o.fin.c17swap || G.o.fin.c21break) && TXT31[id]) || (G.o.fin && TXTF[id]) || (G.o.v22 && TXT22[id]) || (G.o.v21 && TXT21[id]) || CHARS[id].txt;
  const TXT22 = { 21: 'أحرق مجموعة واوي أو لقلق مكشوفة أمام خصم', 31: 'انظر إلى يد لاعب وخذ منها بطاقة ليست حيواناً', 34: 'بدّل يدك بالكامل مع يد خصم' };

  // ---------- RNG (state kept inside G so the state is cloneable) ----------
  function rnd(G) {
    let t = (G.seed = (G.seed + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function shuffle(G, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const pick = (G, a) => a[Math.floor(rnd(G) * a.length)];
  const rm = (a, c) => { const i = a.indexOf(c); if (i >= 0) a.splice(i, 1); return c; };
  const rmUid = (a, uid) => { const i = a.findIndex(x => x.uid === uid); return i >= 0 ? a.splice(i, 1)[0] : null; };

  const DEFAULTS = {
    drawPerTurn: 1, actions: 2, startHand: 3, handLimit: 7,
    target: 0,            // 0 = لا يوجد هدف نقاط (كما في الكتيّب)
    charPts: 0,           // نقاط الشخصية الواحدة (الكتيّب غامض)
    landPts: 5, mixedPts: 3,
    log: false,
  };

  function newGame(names, opts = {}, seed = Date.now()) {
    const o = Object.assign({}, DEFAULTS, opts);
    const G = { o, seed: seed | 0, uid: 1, deck: [], burn: [], reshuffled: false, over: false, cur: 0, turn: 0, round: 0, log: [], lastOther: [], winner: null, stats: { chars: [], hirzUsed: 0, faza: 0, sets: { wawi: 0, laqlaq: 0, jamous: 0, land: 0, mixed: 0 }, reshuffleTurn: null } };
    const add = (k, n, extra) => { for (let i = 0; i < n; i++) G.deck.push(Object.assign({ uid: G.uid++, k }, extra || {})); };
    add('wawi', 9); add('laqlaq', 9); add('jamous', 6);
    LANDS.forEach(l => add(l, 6));
    add('faza', 4); add('hirz', 6);
    CH.forEach(c => add('char', 1, { id: c[0] }));
    shuffle(G, G.deck);
    G.players = names.map((nm, i) => ({ i, name: typeof nm === 'string' ? nm : nm.name, human: !!(nm && nm.human), style: (nm && nm.style) || null, hand: [], sets: [], chars: [], skip: false, shield: false, raqiya: false, nursery: false, lastChar: null }));
    G.players.forEach((p, i) => { const extra = (o.seatBonus ? (i < Math.floor(names.length / 2) ? o.seatBonus : 0) : 0) + ((o.handAdj && o.handAdj[i]) || 0); for (let k = 0; k < o.startHand + extra; k++) p.hand.push(G.deck.pop()); });
    return G;
  }

  const L = (G, s) => { if (G.o.log) G.log.push(s); };
  const cname = c => c.k === 'char' ? CHARS[c.id].name : NAMES[c.k];
  const score = (G, p) => p.sets.reduce((s, x) => s + x.pts, 0) + p.chars.length * G.o.charPts;
  const opps = (G, p) => G.players.filter(q => q !== p);

  function drawOne(G, p) {
    if (G.over) return null;
    if (!G.deck.length) {
      if (!G.reshuffled && G.burn.length) { G.deck = shuffle(G, G.burn); G.burn = []; G.reshuffled = true; G.stats.reshuffleTurn = G.turn; L(G, '♻️ نفدت السحبة — خُلطت المحروقات'); }
      else { endGame(G, 'نفدت السحبة للمرة الثانية'); return null; }
    }
    const c = G.deck.pop(); p.hand.push(c);
    if (!G.deck.length && G.reshuffled) endGame(G, 'نفدت السحبة للمرة الثانية');
    return c;
  }
  const draw = (G, p, n) => { for (let i = 0; i < n && !G.over; i++) drawOne(G, p); };

  // ---------- card valuation (heuristic for bots) ----------
  function val(p, c, hand = p.hand) {
    if (c.k === 'char') return 1.6;
    if (c.k === 'hirz') return 2.5;
    if (c.k === 'faza') return 1.6;
    const cnt = hand.filter(x => x.k === c.k && x !== c).length;
    if (ANIMALS.includes(c.k)) return (PTS[c.k] / 3) * (0.55 + 0.3 * Math.min(cnt, 2));
    return 0.9 + 0.35 * Math.min(cnt, 2);
  }
  const worst = (p, hand = p.hand) => hand.slice().sort((a, b) => val(p, a, hand) - val(p, b, hand))[0];
  const best = (p, cards) => cards.slice().sort((a, b) => val(p, b) - val(p, a))[0];
  const handVal = p => p.hand.reduce((s, c) => s + val(p, c), 0);

  // ---------- sets ----------
  function possibleSets(G, p) {
    const out = [];
    ANIMALS.forEach(k => { const cs = p.hand.filter(c => c.k === k); if (cs.length >= 3) out.push({ k, cards: cs.slice(0, 3), pts: PTS[k] }); });
    LANDS.forEach(k => { const cs = p.hand.filter(c => c.k === k); if (cs.length >= 3) out.push({ k: 'land', sub: k, cards: cs.slice(0, 3), pts: G.o.landPts }); });
    const m = LANDS.map(k => p.hand.find(c => c.k === k));
    if (m.every(Boolean)) out.push({ k: 'mixed', cards: m, pts: G.o.mixedPts });
    if (p.raqiya) return G.o.v21 ? [] : out.filter(s => p.hand.length >= 4);
    return out.sort((a, b) => b.pts - a.pts);
  }
  function laySet(G, p, s) {
    s.cards.forEach(c => rm(p.hand, c));
    p.sets.push({ k: s.k, sub: s.sub, cards: s.cards, pts: s.pts, guard: false });
    G.stats.sets[s.k]++;
    L(G, `🃏 ${p.name} أنزل مجموعة ${s.k === 'land' ? NAMES[s.sub] : s.k === 'mixed' ? 'معالم مختلطة' : NAMES[s.k]} (+${s.pts})`);
    if (p.raqiya) { const w = worst(p); if (w) { rm(p.hand, w); G.burn.push(w); L(G, `   (رقية الظلام: أحرق ${cname(w)})`); } }
    if (ANIMALS.includes(s.k)) opps(G, p).forEach(q => { if (q.nursery) { q.nursery = 'used'; drawOne(G, q); L(G, `   🐣 حاضنة الطيور: ${q.name} سحب بطاقة`); } });
    checkTarget(G);
  }
  const prot = (owner, s) => s.guard || owner.shield;
  const openSets = (q, f = () => true) => q.sets.filter(s => !prot(q, s) && f(s));

  function checkTarget(G) {
    if (G.o.target && !G.over) { const w = G.players.find(p => score(G, p) >= G.o.target); if (w) endGame(G, `${w.name} وصل ${G.o.target} نقطة`); }
  }
  function endGame(G, why) {
    if (G.over) return;
    if (G.o.finishRound && !G.finalizing) { if (!G.ending) { G.ending = why; L(G, `⏳ ${why} — تكتمل الجولة الحالية`); } return; } G.over = true; G.why = why;
    const ns = p => p.sets.length + (G.o.v21 ? p.chars.length : 0);
    const r = G.players.slice().sort((a, b) => score(G, b) - score(G, a) || ns(b) - ns(a) || b.chars.length - a.chars.length || (G.o.tieHand ? a.hand.length - b.hand.length : 0));
    G.winner = r[0].i;
    G.tie = r[1] && score(G, r[0]) === score(G, r[1]) && r[0].sets.length === r[1].sets.length && r[0].chars.length === r[1].chars.length && (!G.o.tieHand || r[0].hand.length === r[1].hand.length);
    L(G, `🏁 انتهت اللعبة (${why}) — الفائز: ${r[0].name} بـ${score(G, r[0])} نقطة`);
  }

  // ---------- hirz ----------
  function blocked(G, att, t, id) {
    if (G.o.v21 && !G.o.hirzAll && !HIRZ21.has(id)) return false;
    const h = t.hand.find(c => c.k === 'hirz');
    if (!h) return false;
    const policy = t.human ? (t.hirzPolicy || G.o.humanHirz || 'always') : t.style === 'hirzAlways' ? 'always' : t.style === 'hirzNever' ? 'never' : 'strong';
    const use = policy === 'always' || (policy === 'strong' && (STRONG.has(id) || t.hand.filter(c => c.k === 'hirz').length > 1));
    if (!use) return false;
    rm(t.hand, h); G.burn.push(h); G.stats.hirzUsed++;
    L(G, `   🛡️ ${t.name} أحرق حِرزاً وألغى ${CHARS[id].name}`);
    return true;
  }

  // ---------- targeting ----------
  const threat = (G, q) => score(G, q) * 1 + q.hand.length * 1.5 + q.sets.length;
  function autoTargets(G, p, id) {
    const os = opps(G, p);
    const n = Math.min(ntOf(G, id), os.length);
    if (id === 2 && G.o.v21) return [os.slice().sort((a, b) => maxPts(openSets(b)) - maxPts(openSets(a)))[0]];
    if (id === 2) return [os.slice().sort((a, b) => maxPts(openSets(b, s => s.k !== 'wawi' && s.k !== 'jamous')) - maxPts(openSets(a, s => s.k !== 'wawi' && s.k !== 'jamous')))[0]];
    if (id === 21) return [os.slice().sort((a, b) => maxPts(openSets(b, s => s.k === 'wawi' || s.k === 'laqlaq')) - maxPts(openSets(a, s => s.k === 'wawi' || s.k === 'laqlaq')))[0]];
    if (id === 23 || id === 6) return os.slice().sort((a, b) => maxPts(openSets(b)) - maxPts(openSets(a))).slice(0, n);
    if (id === 27) return [os.slice().sort((a, b) => b.chars.length - a.chars.length)[0]];
    if (id === 17 && G.o.fin && G.o.fin.c17swap) { if (os.length < 2) return []; const a = os.slice().sort((x, y) => threat(G, y) - threat(G, x))[0]; const b = os.filter(q => q !== a).sort((x, y) => x.hand.length - y.hand.length)[0]; return [a, b]; }
    if (id === 11) { const s = os.slice().sort((a, b) => score(G, b) - score(G, a)); return n < 2 ? [] : [s[0], s[s.length - 1]]; }
    return os.slice().sort((a, b) => threat(G, b) - threat(G, a)).slice(0, n);
  }
  const maxPts = sets => sets.reduce((m, s) => Math.max(m, s.pts), 0);

  // ---------- character effects ----------
  function effect(G, p, id, targets, depth = 0) {
    const C = CHARS[id];
    let T = (targets && targets.length ? targets.map(i => G.players[i]) : autoTargets(G, p, id)).filter(t => t && t !== p);
    if (C.hostile && !(G.o.v21 && (id === 22 || id === 5 || (id === 31 && !G.o.v22)))) T = T.filter(t => !blocked(G, p, t, id));
    const give = (from, c) => { if (c) { rm(from.hand, c); p.hand.push(c); } };
    if (G.o.fin && fin(G, p, id, T, give, depth)) return;
    if (G.o.v21 && v21(G, p, id, T, give, depth)) return;
    switch (id) {
      case 1: T.forEach(t => t.hand.length && give(t, pick(G, t.hand))); break;
      case 2: T.forEach(t => { const s = openSets(t, s => s.k === 'laqlaq' || s.k === 'land' || s.k === 'mixed').sort((a, b) => b.pts - a.pts)[0]; if (s) { rm(t.sets, s); G.burn.push(...s.cards); L(G, `   🔥 أُحرقت مجموعة لـ${t.name} (-${s.pts})`); } }); break;
      case 3: T.forEach(t => { for (let i = 0; i < 2 && t.hand.length; i++) give(t, pick(G, t.hand)); }); break;
      case 4: { const s = p.sets.filter(s => !s.guard).sort((a, b) => b.pts - a.pts)[0]; if (s) s.guard = true; break; }
      case 5: T.forEach(t => t.hand.length && give(t, best(p, t.hand))); break;
      case 6: T.forEach(t => { const theirs = openSets(t).sort((a, b) => a.pts - b.pts)[0]; const mine = p.sets.filter(s => !s.guard).sort((a, b) => a.pts - b.pts)[0]; if (theirs && mine) { rm(t.sets, theirs); rm(p.sets, mine); t.sets.push(mine); p.sets.push(theirs); } }); break;
      case 7: for (let i = 0; i < 2 && G.burn.length; i++) { const c = best(p, G.burn); rm(G.burn, c); p.hand.push(c); } break;
      case 8: T.forEach(t => { const n = t.hand.length; G.deck.push(...t.hand); t.hand = []; shuffle(G, G.deck); draw(G, t, n); }); break;
      case 9: T.forEach(t => (t.skip = true)); break;
      case 10: draw(G, p, 3); break;
      case 11: if (T.length === 2) { const [a, b] = T; const sa = openSets(a).sort((x, y) => y.pts - x.pts)[0], sb = openSets(b).sort((x, y) => x.pts - y.pts)[0]; if (sa && sb) { rm(a.sets, sa); rm(b.sets, sb); a.sets.push(sb); b.sets.push(sa); } } break;
      case 12: { const l = G.lastOther.filter(x => x.pid !== p.i && x.id !== 12 && x.id !== 20).pop(); if (l && depth < 2) effect(G, p, l.id, null, depth + 1); else drawOne(G, p); break; }
      case 13: T.forEach(t => give(t, t.hand.find(c => c.k === 'jamous'))); break;
      case 14: draw(G, p, Math.min(4, Math.max(0, 6 - p.hand.length))); break;
      case 15: { const a = G.burn.length ? G.burn.pop() : null; const b = G.deck.length ? G.deck.pop() : null; const cs = [a, b].filter(Boolean); if (cs.length) { const k = best(p, cs); p.hand.push(k); cs.filter(c => c !== k).forEach(c => G.burn.push(c)); } break; }
      case 16: T.forEach(t => { if (t.hand.length) { const c = pick(G, t.hand); rm(t.hand, c); G.burn.push(c); } }); break;
      case 17: T.forEach(t => { const mine = p.hand.filter(c => val(p, c) < 2.2).slice(0, 3); const k = Math.min(mine.length, t.hand.length); const theirs = shuffle(G, t.hand.slice()).slice(0, k); mine.slice(0, k).forEach(c => { rm(p.hand, c); t.hand.push(c); }); theirs.forEach(c => { rm(t.hand, c); p.hand.push(c); }); }); break;
      case 18: { const an = G.burn.filter(c => ANIMALS.includes(c.k)); if (an.length) { const c = best(p, an); rm(G.burn, c); p.hand.push(c); } drawOne(G, p); break; }
      case 19: { const k = G._name19 || [...ANIMALS, ...LANDS].sort((a, b) => (p.hand.filter(c => c.k === b).length * PTS[ANIMALS.includes(b) ? b : 'land']) - (p.hand.filter(c => c.k === a).length * PTS[ANIMALS.includes(a) ? a : 'land']))[0]; T.forEach(t => give(t, t.hand.find(c => c.k === k))); break; }
      case 20: { const l = p.lastChar; if (l && l !== 12 && l !== 20 && depth < 2) effect(G, p, l, null, depth + 1); else drawOne(G, p); break; }
      case 21: T.forEach(t => { const s = openSets(t, s => s.k === 'wawi' || s.k === 'laqlaq').sort((a, b) => b.pts - a.pts)[0]; if (s) { rm(t.sets, s); p.sets.push(Object.assign(s, { guard: false })); L(G, `   💰 سُرقت مجموعة من ${t.name} (${s.pts})`); } }); { const w = worst(p); if (w) { rm(p.hand, w); G.burn.push(w); } } checkTarget(G); break;
      case 22: if (T.length && T[0].hand.length >= 3) give(T[0], pick(G, T[0].hand)); else draw(G, p, 2); break;
      case 23: T.forEach(t => { const s = openSets(t).sort((a, b) => b.pts - a.pts)[0]; if (s) { rm(t.sets, s); G.deck.push(...s.cards); shuffle(G, G.deck); } }); break;
      case 24: T.forEach(t => t.hand.length && give(t, worst(t))); break;
      case 25: { const top = G.deck.splice(-3); if (top.length) { const c = best(p, top); rm(top, c); p.hand.push(c); G.deck.push(...top); } break; }
      case 26: T.forEach(t => { const a = worst(p), b = worst(t); if (a && b) { rm(p.hand, a); rm(t.hand, b); p.hand.push(b); t.hand.push(a); } }); break;
      case 27: T.forEach(t => { if (t.chars.length) { const c = t.chars.pop(); p.chars.push(c); if (c.id === 28 && t.nursery === true) { t.nursery = false; p.nursery = true; } } }); break;
      case 28: p.nursery = true; break;
      case 29: T.forEach(t => (t.raqiya = true)); break;
      case 30: T.forEach(t => { if (t.hand.length > 4) { const c = worst(t); rm(t.hand, c); G.deck.unshift(c); } }); break;
      case 31: T.forEach(t => { const c = t.hand.find(c => c.k === 'hirz') || t.hand.find(c => c.k === 'faza'); if (c) give(t, c); else drawOne(G, p); }); break;
      case 32: { drawOne(G, p); if (G.deck.length) p.hand.push(G.deck.shift()); const w = worst(p); if (w) { rm(p.hand, w); G.burn.push(w); } break; }
      case 33: p.shield = true; break;
      case 34: T.forEach(t => { const n = t.hand.length; const old = t.hand; t.hand = []; const pool = G.burn.slice(); shuffle(G, pool); const got = pool.slice(0, n); got.forEach(c => rm(G.burn, c)); t.hand.push(...got); G.burn.push(...old); }); break;
      case 35: { const passed = G.players.map(q => (q.hand.length ? worst(q) : null)); passed.forEach((c, i) => { if (c) { rm(G.players[i].hand, c); G.players[(i + 1) % G.players.length].hand.push(c); } }); break; }
      case 36: { const top = G.deck.splice(-4); const an = top.filter(c => ANIMALS.includes(c.k)).sort((a, b) => val(p, b) - val(p, a)).slice(0, 2); an.forEach(c => { rm(top, c); p.hand.push(c); }); G.burn.push(...top); break; }
    }
  }

  function v21(G, p, id, T, give, depth) {
    switch (id) {
      case 2: T.forEach(t => { const s = openSets(t).sort((a, b) => b.pts - a.pts)[0]; if (s) { rm(t.sets, s); G.burn.push(...s.cards); L(G, `   🔥 أُحرقت مجموعة لـ${t.name} (-${s.pts})`); } }); return true;
      case 5: { const n = G.players.length; const got = G.burn.splice(-n); if (!got.length) return true; const k = best(p, got); rm(got, k); p.hand.push(k); opps(G, p).forEach(q => { if (got.length) q.hand.push(got.pop()); }); G.burn.push(...got); return true; }
      case 6: T.forEach(t => { const theirs = openSets(t).sort((a, b) => b.pts - a.pts)[0]; const mine = p.sets.filter(s => !s.guard).sort((a, b) => a.pts - b.pts)[0]; if (theirs && mine && theirs.pts > mine.pts) { rm(t.sets, theirs); rm(p.sets, mine); t.sets.push(mine); p.sets.push(theirs); } }); return true;
      case 8: T.forEach(t => { const n = t.hand.length; G.deck.push(...t.hand); t.hand = []; shuffle(G, G.deck); for (let i = 0; i < n && G.burn.length; i++) t.hand.push(G.burn.pop()); }); return true;
      case 10: draw(G, p, 2); return true;
      case 17: T.forEach(t => { const mine = p.hand.filter(c => val(p, c) < 2.2).slice(0, 4); const k = Math.min(mine.length, t.hand.length); const theirs = shuffle(G, t.hand.slice()).slice(0, k); mine.slice(0, k).forEach(c => { rm(p.hand, c); t.hand.push(c); }); theirs.forEach(c => { rm(t.hand, c); p.hand.push(c); }); }); return true;
      case 22: { const t = T[0]; if (t && !G._draw22 && t.hand.length >= 3) { if (!blocked(G, p, t, 22)) give(t, pick(G, t.hand)); } else draw(G, p, 2); return true; }
      case 26: T.forEach(t => { const a = worst(p); if (a && t.hand.length) { const b = pick(G, t.hand); rm(p.hand, a); rm(t.hand, b); p.hand.push(b); t.hand.push(a); } }); return true;
      case 27: T.forEach(t => { if (t.chars.length) { const c = t.chars.slice().reverse().find(c => c.id !== 27) || t.chars[t.chars.length - 1]; rm(t.chars, c); p.chars.push(c); if (depth < 2 && c.id !== 27) effect(G, p, c.id, null, depth + 1); } }); return true;
      case 28: if (G.burn.length) p.hand.push(G.burn.pop()); return true;
      case 29: T.forEach(t => (t.raqiya = true)); return true;
      case 31: if (G.o.v22) T.forEach(t => { const c = best(p, t.hand.filter(c => !ANIMALS.includes(c.k))); if (c) give(t, c); }); return true; // 2.1: نظر فقط
      case 21: if (!G.o.nerf21) return false; T.forEach(t => { const s = openSets(t, s => s.k === 'wawi' || s.k === 'laqlaq').sort((a, b) => b.pts - a.pts)[0]; if (s) { rm(t.sets, s); G.burn.push(...s.cards); L(G, `   🔥 سارق المشحوف أحرق مجموعة لـ${t.name} (-${s.pts})`); } }); return true;
      case 34: if (G.o.v22) { const t = T[0]; if (t) [p.hand, t.hand] = [t.hand, p.hand]; return true; }
      if (T.length === 2) { const [a, b] = T; [a.hand, b.hand] = [b.hand, a.hand]; } return true;
    }
    return false;
  }

  // ---------- النسخة النهائية 3.0 ----------
  const COPY = new Set([12, 20, 27]);
  function fin(G, p, id, T, give, depth) {
    const F = G.o.fin;
    switch (id) {
      case 5: if (!F.c5) return false; { const n = G.players.length; const got = []; for (let i = 0; i < n && !G.over; i++) { if (!G.deck.length) { drawOne(G, p); if (G.over) break; got.push(p.hand.pop()); } else got.push(G.deck.pop()); }
        for (let k = 0; k < 2 && got.length; k++) { const c = best(p, got); rm(got, c); p.hand.push(c); }
        opps(G, p).sort((a, b) => threat(G, a) - threat(G, b)).forEach(q => { if (got.length) { const c = worst(p, got); rm(got, c); q.hand.push(c); } }); G.burn.push(...got); return true; }
      case 11: if (!F.c11) return false; if (T.length === 2) { const [a, b] = T; const sa = openSets(a).sort((x, y) => y.pts - x.pts)[0], sb = openSets(b).sort((x, y) => x.pts - y.pts)[0]; if (sa && sb) { rm(a.sets, sa); rm(b.sets, sb); a.sets.push(sb); b.sets.push(sa); } } draw(G, p, F.c11); return true;
      case 12: if (!F.copy) return false; { const l = G.lastOther.filter(x => x.pid !== p.i && !COPY.has(x.id)).pop(); if (l && depth < 1) effect(G, p, l.id, null, depth + 1); else drawOne(G, p); return true; }
      case 20: if (!F.copy) return false; { const l = p.lastChar; if (l && !COPY.has(l) && depth < 1) effect(G, p, l, null, depth + 1); else drawOne(G, p); return true; }
      case 27: if (!F.copy) return false; T.forEach(t => { const c = t.chars.slice().reverse().find(c => !COPY.has(c.id) && c.id !== 4); if (c) { rm(t.chars, c); p.chars.push(c); if (depth < 1) effect(G, p, c.id, null, depth + 1); } }); return true;
      case 29: if (!F.c29) return false; T.forEach(t => (t.raqiya = true)); draw(G, p, F.c29); return true;
      case 30: if (!F.c30) return false; T.forEach(t => { if (t.hand.length > F.c30) { const c = worst(t); rm(t.hand, c); G.deck.unshift(c); } }); drawOne(G, p); return true;
      case 31: if (!F.c31) return false; T.forEach(t => { const c = best(p, t.hand.filter(c => !ANIMALS.includes(c.k))); if (c) give(t, c); }); drawOne(G, p); return true;
      case 17: if (!F.c17swap) return false; if (T.length === 2) { const [a, b] = T; [a.hand, b.hand] = [b.hand, a.hand]; } draw(G, p, F.c17draw || 0); return true;
      case 21: if (F.c21hand || F.c21break) { T.forEach(t => { const s = openSets(t, s => s.k === 'wawi' || s.k === 'laqlaq').sort((a, b) => b.pts - a.pts)[0]; if (s) { rm(t.sets, s); if (F.c21hand) p.hand.push(...s.cards); else { p.hand.push(s.cards[0]); t.hand.push(...s.cards.slice(1)); } } }); return true; }
      case 21: if (!F.c21take) return false; T.forEach(t => { const s = openSets(t, s => s.k === 'wawi' || s.k === 'laqlaq').sort((a, b) => b.pts - a.pts)[0]; if (s) { rm(t.sets, s); p.sets.push(Object.assign(s, { guard: false })); } }); return true;
      case 28: if (!F.c28) return false; for (let i = 0; i < F.c28 && G.burn.length; i++) p.hand.push(G.burn.pop()); return true;
      case 35: if (!F.c35) return false; { const passed = G.players.map(q => (q.hand.length ? worst(q) : null)); passed.forEach((c, i) => { if (c) { rm(G.players[i].hand, c); G.players[(i + 1) % G.players.length].hand.push(c); } }); draw(G, p, F.c35); return true; }
      case 8: if (!F.c8) return false; T.forEach(t => { const n = t.hand.length; G.deck.push(...t.hand); t.hand = []; shuffle(G, G.deck); for (let i = 0; i < n && G.burn.length; i++) t.hand.push(G.burn.pop()); }); draw(G, p, F.c8); return true;
      case 16: if (!F.c16) return false; T.forEach(t => { if (t.hand.length) { const c = pick(G, t.hand); rm(t.hand, c); G.burn.push(c); } }); draw(G, p, F.c16); return true;
    }
    return false;
  }

  function playChar(G, p, card, targets) {
    rm(p.hand, card); p.chars.push(card);
    const id = card.id;
    L(G, `✨ ${p.name} لعب ${CHARS[id].name}`);
    G.stats.chars.push({ pid: p.i, id, turn: G.turn });
    effect(G, p, id, targets);
    p.lastChar = id;
    if (G.o.fin) checkTarget(G);
    G.lastOther.push({ pid: p.i, id });
  }

  // ---------- bot evaluation ----------
  function evalFor(G, i) {
    const p = G.players[i];
    const mine = score(G, p);
    const others = opps(G, p).map(q => score(G, q) + 0.35 * handVal(q) + (q.skip ? -4 : 0) + (q.raqiya ? -1 : 0));
    return mine + 0.45 * handVal(p) - Math.max(...others) * 0.6 - (others.reduce((a, b) => a + b, 0) / others.length) * 0.4 + (p.skip ? -6 : 0);
  }
  function charGain(G, p, card) {
    const base = evalFor(G, p.i);
    let tot = 0; const N = 3;
    for (let k = 0; k < N; k++) {
      const H = structuredClone(G); H.o = Object.assign({}, G.o, { log: false }); H.seed = (G.seed + k * 7919) | 0;
      const hp = H.players[p.i]; const hc = hp.hand.find(c => c.uid === card.uid);
      playChar(H, hp, hc);
      tot += evalFor(H, p.i) + (hc.id === 4 ? 0.3 * maxPts(p.sets.filter(s => !s.guard)) : 0) + (hc.id === 33 ? 0.15 * p.sets.reduce((s, x) => s + x.pts, 0) : 0) + (hc.id === 28 ? 1.5 : 0);
    }
    return tot / N - base + G.o.charPts; // يخسر قيمة الشخصية من اليد ويكسب نقاطها إن وُجدت
  }

  function bestAction(G, p, charPlayed) {
    const sets = possibleSets(G, p);
    if (sets.length && !(p.style === 'charfirst' && !charPlayed && p.hand.some(c => c.k === 'char'))) return { type: 'set', s: p.style === 'nomixed' ? (sets.find(x => x.k !== 'mixed') || sets[0]) : sets[0] };
    if (sets.length && p.style === 'charfirst' && charPlayed) return { type: 'set', s: sets[0] };
    if (!charPlayed) {
      let bc = null, bg = 0.2;
      p.hand.filter(c => c.k === 'char' && !(p.style === 'nochar') && !(p.style === 'pacifist' && CHARS[c.id].hostile) && !(G.o.calmRound && G.round <= G.o.calmRound && CHARS[c.id].hostile && c.id !== 35)).forEach(c => { const g = charGain(G, p, c); if (g > bg) { bg = g; bc = c; } });
      if (bc) return { type: 'char', c: bc };
    }
    return null;
  }

  // ---------- turn flow ----------
  function startTurn(G) {
    const p = G.players[G.cur];
    G.turn++; if (G.cur === 0) G.round++;
    G.act = { left: G.o.actions, charPlayed: false, chars: 0, fazaUsed: false };
    p.shield = false;
    if (p.skip) { p.skip = false; L(G, `⏭️ ${p.name} خسر دوره (${CHARS[9].name})`); G.act.skipped = true; return false; }
    if (!(G.o.firstNoDraw && G.turn === 1)) draw(G, p, G.o.drawPerTurn);
    return true;
  }
  function endTurn(G) {
    const p = G.players[G.cur];
    while (p.hand.length > G.o.handLimit) { const w = worst(p); rm(p.hand, w); G.burn.push(w); }
    if (G.o.drawEnd && !G.act.skipped) draw(G, p, G.o.drawEnd - (G.o.firstShort && G.turn === 1 ? G.o.firstShort : 0));
    if (!G.act.skipped) p.raqiya = false;
    G.cur = (G.cur + 1) % G.players.length;
    if (G.ending && G.cur === 0) { G.finalizing = true; endGame(G, G.ending); }
    if (G.turn > 2000) endGame(G, 'حد أمان');
  }
  function botTurn(G) {
    const p = G.players[G.cur];
    if (startTurn(G) && !G.over) {
      const doAct = a => { if (a.type === 'set') laySet(G, p, a.s); else { playChar(G, p, a.c); G.act.chars = (G.act.chars || 0) + 1; G.act.charPlayed = G.act.chars >= (G.o.charLimit || 1); } };
      while (G.act.left > 0 && !G.over) { const a = bestAction(G, p, G.act.charPlayed); if (!a) break; doAct(a); G.act.left--; }
      if (!G.over && !G.act.fazaUsed && G.act.left === 0) {
        const f = p.hand.find(c => c.k === 'faza');
        if (f && p.style !== 'nofaza') { rm(p.hand, f); const a = bestAction(G, p, G.act.charPlayed); if (a) { G.burn.push(f); G.act.fazaUsed = true; G.stats.faza++; L(G, `⚡ ${p.name} أحرق زنبقاً لفعل إضافي`); doAct(a); } else p.hand.push(f); }
      }
    }
    if (!G.over) endTurn(G);
  }
  function runGame(G) { while (!G.over) botTurn(G); return G; }

  // ---------- human API ----------
  const H = {
    sets: G => possibleSets(G, G.players[G.cur]),
    lay(G, idx) { if (G.act.left <= 0) return 'لا توجد أفعال متبقية'; const s = possibleSets(G, G.players[G.cur])[idx]; if (!s) return 'مجموعة غير صالحة'; laySet(G, G.players[G.cur], s); G.act.left--; },
    char(G, uid, targets) { const p = G.players[G.cur]; if (G.act.left <= 0) return 'لا توجد أفعال متبقية'; if (G.act.charPlayed) return (G.o.charLimit || 1) > 1 ? 'وصلت حد الشخصيات بهذا الدور' : 'مسموح بشخصية واحدة فقط في الدور'; const c = p.hand.find(c => c.uid === uid); if (!c) return 'بطاقة غير موجودة'; playChar(G, p, c, targets); G.act.chars = (G.act.chars || 0) + 1; G.act.charPlayed = G.act.chars >= (G.o.charLimit || 1); G.act.left--; },
    faza(G) { const p = G.players[G.cur]; if (G.act.fazaUsed) return 'الزنبق مرة واحدة في الدور'; const f = p.hand.find(c => c.k === 'faza'); if (!f) return 'لا تملك زنبقاً'; rm(p.hand, f); G.burn.push(f); G.act.fazaUsed = true; G.act.left++; L(G, `⚡ ${p.name} أحرق زنبقاً لفعل إضافي`); },
    discard(G, uid) { const p = G.players[G.cur]; const c = rmUid(p.hand, uid); if (c) G.burn.push(c); },
  };

  const api = { TXTF, textOf, ntOf, TXT22, TXT21, CHARS, NAMES, PTS, newGame, runGame, botTurn, startTurn, endTurn, score, possibleSets, H, cname, endGame };
  if (typeof module !== 'undefined') module.exports = api; else root.Ahwar = api;
})(this);
