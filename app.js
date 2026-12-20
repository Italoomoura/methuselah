// Methuselah app: Victorian, Renaissance and Middle English tracks. No build step: plain JS.
{
const C = window.METHUSELAH;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- dates ---------- */
const fmt = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const today = () => fmt(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return fmt(d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const weekKey = (s = today()) => { const d = parse(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return fmt(d); };
const daysLeftInWeek = () => 6 - (new Date().getDay() + 6) % 7;

/* ---------- items ---------- */
const ITEMS = {};
C.parts.forEach((p, pi) => {
  p.sentences.forEach((s, i) => ITEMS[`p${pi}s${i}`] = { ...s, id: `p${pi}s${i}`, part: pi, kind: "s", track: p.track });
  p.words.forEach((w, i) => ITEMS[`p${pi}w${i}`] = { ...w, id: `p${pi}w${i}`, part: pi, kind: "w", track: p.track, tag: "Vocabulary", rule: `${w.en} means ${w.mod}.` });
  p.fills.forEach((f, i) => f.id = `p${pi}f${i}`);
  p.dialogues.forEach((d, i) => d.id = `p${pi}d${i}`);
});
const ALL_WORDS = Object.values(ITEMS).filter(i => i.kind === "w");
const ALL_SENTS = Object.values(ITEMS).filter(i => i.kind === "s");
const findRef = id => ITEMS[id] || C.parts.flatMap(p => [...p.fills, ...p.dialogues]).find(x => x.id === id);

/* ---------- state ---------- */
const KEY = "methuselah.v1";
const fresh = () => ({
  v: 1, name: "", created: today(), goal: 20, onboarded: false, placement: null,
  xp: 0, ledger: [], done: {}, attempts: {}, tests: {}, chests: {}, tipsSeen: {},
  cards: {}, errors: [], tagStats: {}, days: {}, weekXP: {}, league: 0, leagueWeek: weekKey(),
  used: {}, events: [], updated: 0,
  avatar: { skin: 1, face: 0, hair: 0, hairCol: 1, outfit: 0, bg: 0, eq: {} }, avatarSet: false, maxLeague: 0,
  feed: [], achGot: {}, following: {}, blocked: {}, removed: {}, reacts: {}, giftsOut: [], giftsIn: {}, hideFeed: false,
  code: "", eggs: {}, theme: "", caw: false, achInit: false, track: "vic",
  owned: {}, potions: [], potionMs: 0, potionDay: "", freezes: 0, frozen: {}, freezeNote: "",
  legend: {}, dailyDone: "", methRun: 0, methBest: 0, methSeasons: 0, methSeen: false,
  evt: {}, evPieces: {}, evSeen: ""
});
let S;
try { S = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { S = fresh(); }
const OLD_TAGS = { "Fórmula de saudação": "Greeting formula", "Registro moderno": "Modern register", "Fórmula de polidez": "Politeness formula", "Vocabulário": "Vocabulary", "Conjugação": "Conjugation", "Registro misturado": "Mixed register", "Negação": "Negation", "Ortografia": "Spelling", "Leitura": "Reading", "Fala adiada": "Speaking skipped" };
function migrate(st) {
  const ts = {};
  for (const [k, v] of Object.entries(st.tagStats || {})) { const n = OLD_TAGS[k] || k; const t = ts[n] ||= { r: 0, w: 0 }; t.r += v.r || 0; t.w += v.w || 0; }
  st.tagStats = ts;
  (st.errors || []).forEach(e => { if (OLD_TAGS[e.tag]) e.tag = OLD_TAGS[e.tag]; });
  return st;
}
migrate(S);
if (!S.code) S.code = Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.random() * 32 | 0]).join("");
let dbDoc = null, leagueCol = null, uid = null, others = [], saveTimer = 0, writing = false, dirty = false;
function save() {
  S.updated = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  clearTimeout(saveTimer); saveTimer = setTimeout(pushDb, 1200);
}
async function pushDb() {
  if (!dbDoc) return;
  if (writing) { dirty = true; return; }
  writing = true;
  try {
    await dbDoc.set(JSON.parse(JSON.stringify(S)));
    if (leagueCol && uid && S.onboarded) await leagueCol.doc(uid).set(publicProfile());
  } catch (e) { console.warn("db", e); }
  writing = false;
  if (dirty) { dirty = false; pushDb(); }
}

// What friends can see: the league row, the avatar, who you follow, your feed, your reactions and the gifts you sent.
function publicProfile() {
  return {
    name: S.name || "Anonymous", week: weekKey(), weekXP: S.weekXP[weekKey()] || 0, league: S.league, level: levelInfo().L, streak: streak(),
    xp: S.xp, created: S.created, code: S.code, avatar: AVATAR.clean(S.avatar), ach: Object.keys(S.achGot).length,
    following: S.following, blocked: S.blocked, removed: S.removed,
    feed: S.hideFeed ? [] : S.feed.slice(-40), reacts: S.reacts, gifts: S.giftsOut.slice(-20), updated: Date.now()
  };
}

/* ---------- economy ---------- */
const sov = () => S.ledger.reduce((a, t) => a + t.v, 0);
const earn = (v, why) => S.ledger.push({ v, why, at: Date.now() });
function levelInfo(xp = S.xp) {
  let L = 1, acc = 0, need = 100;
  while (xp >= acc + need && L < 50) { acc += need; L++; need = 100 + 25 * (L - 1); }
  return { L, into: xp - acc, need };
}
function feedEvent(k, v) {
  S.feed.push({ id: k + "-" + Date.now().toString(36) + (Math.random() * 1e4 | 0), k, v, at: Date.now() });
  if (S.feed.length > 60) S.feed = S.feed.slice(-60);
}
// Easter eggs unlocked at marked levels: secret messages in period English, hidden colour themes and a sound.
const EGGS = {
  3: { k: "msg", t: "A note slipped under the door: \u201cHe who learneth thus far shall not be turned away. Persevere. \u2014 E.\u201d" },
  7: { k: "msg", t: "Mr. Quill's margin note: \u201cWhilst others merely speak, thou shalt converse.\u201d" },
  13: { k: "theme", id: "gaslight", t: "Hidden theme unlocked: Gaslight, a warm sepia palette. Switch it on in your profile." },
  21: { k: "sound", t: "Edgar's call unlocked: a raven's caw when you finish a lesson. Switch it on in your profile." },
  33: { k: "theme", id: "absinthe", t: "Hidden theme unlocked: Absinthe, a pale green palette for late readers." },
  42: { k: "msg", t: "Lady Ophelia, in a whisper: \u201cForty-two levels. I have seen centuries pass with less devotion.\u201d" }
};
const THEMES = { gaslight: "Gaslight", absinthe: "Absinthe" };
function applyTheme() { document.documentElement.dataset.theme = S.theme && S.eggs[S.theme === "gaslight" ? 13 : 33] ? S.theme : ""; }
// Achievements come from content/achievements.json as rules { k, n, track? }. A rule kind this app version does not
// know is skipped, so new content never breaks an older app (tools/build_content.py lists the known kinds).
const ACH_RULES = {
  lessons: () => Object.keys(S.attempts).length,
  perfect: () => S.events.filter(e => e.t === "perfect" || e.t === "perfeita").length,
  streak: () => streak(),
  parts: r => (r.track ? trackParts(r.track) : C.parts.map((_, p) => p)).filter(p => S.tests["p" + p]).length,
  sections: r => C.tracks.filter(T => !r.track || T.id === r.track).reduce((n, T) => n + T.sections.filter(s => S.tests[secKey(T.id, s.n)]).length, 0),
  crowns: r => Object.keys(S.legend || {}).filter(p => !r.track || C.parts[p]?.track === r.track).length,
  methuselah: () => methOpen() ? 1 : 0,
  eventPieces: () => Object.keys(S.evPieces || {}).length,
  seasonRun: () => S.methBest || 0,
  seasons: () => S.methSeasons || 0,
  words: () => Object.keys(S.cards).length,
  level: () => levelInfo().L,
  league: () => S.maxLeague,
  friends: () => mutualIds().length,
  wearing: () => Object.keys(AVATAR.clean(S.avatar).eq).length,
  xp: () => S.xp,
  owned: () => Object.keys(S.owned || {}).length
};
function achList() {
  return (C.achievements || []).filter(a => ACH_RULES[a.rule?.k]).map(a => [a.id, a.name, a.desc, ACH_RULES[a.rule.k](a.rule) >= (a.rule.n || 1)]);
}
function checkAch() {
  // The first time this version runs, achievements already earned are recorded quietly, so the feed is not flooded.
  if (!S.achInit) { S.maxLeague = Math.max(S.maxLeague, S.league); for (const l in EGGS) if (levelInfo().L >= +l) S.eggs[l] = 1; achList().forEach(([id, , , on]) => { if (on) S.achGot[id] = Date.now(); }); S.achInit = true; return []; }
  const got = achList().filter(([id, , , on]) => on && !S.achGot[id]);
  got.forEach(([id, n]) => { S.achGot[id] = Date.now(); feedEvent("ach", n); });
  return got.map(a => a[1]);
}
function unlockedPieces() {
  const L = levelInfo().L;
  return Object.entries(AVATAR.PIECES).filter(([id, p]) => p.src === "event" ? !!S.evPieces[id] : p.src === "shop" ? !!S.owned[id] : p.src === "level" ? L >= p.at : S.maxLeague >= p.at).map(([id]) => id);
}
function day(d = today()) { return S.days[d] ||= { xp: 0, tasks: 0, min: 0 }; }
function streak() {
  let d = today(), n = 0;
  if (!S.days[d]?.tasks) d = addDays(d, -1);
  while (S.days[d]?.tasks || S.frozen[d]) { if (S.days[d]?.tasks) n++; d = addDays(d, -1); }
  return n;
}
// A missed day uses a stored streak freeze automatically, but only if freezes cover every missed day.
function applyFreezes() {
  const y = addDays(today(), -1);
  if (S.days[y]?.tasks || S.frozen[y] || !S.freezes) return;
  let d = y, gap = [];
  while (!S.days[d]?.tasks && !S.frozen[d] && gap.length <= S.freezes) { gap.push(d); d = addDays(d, -1); if (d < S.created) return; }
  if (gap.length > S.freezes || !S.days[d]?.tasks && !S.frozen[d]) return;
  gap.forEach(g => S.frozen[g] = 1); S.freezes -= gap.length;
  S.freezeNote = `${gap.length === 1 ? "A streak freeze" : gap.length + " streak freezes"} kept your streak alive while you were away.`;
  save();
}
const POTION_MS = () => C.econ.potionMin * 60000;
const potionLeft = () => Math.ceil(S.potionMs / 60000);
function addXP(n) {
  const before = levelInfo().L;
  S.xp += n; day().xp += n;
  const wk = weekKey(); S.weekXP[wk] = (S.weekXP[wk] || 0) + n;
  const after = levelInfo().L;
  for (let l = before + 1; l <= after; l++) { earn(C.econ.levelSov, "level " + l); feedEvent("level", l); if (EGGS[l]) S.eggs[l] = 1; }
  return after > before ? after : 0;
}
function xpFor(id, perfect) {
  const n = (S.attempts[id] || 0) + 1;
  if (n === 1) return C.econ.taskNew + (perfect ? C.econ.perfectBonus : 0);
  return n === 2 ? 5 : 3;
}
function closeWeeks() {
  const cur = weekKey(); let changed = false;
  while (S.leagueWeek < cur) {
    const w = S.weekXP[S.leagueWeek] || 0, L = C.leagues[S.league];
    if (S.league === C.leagues.length - 1) {
      if (w >= L.stay) { S.methRun = (S.methRun || 0) + 1; S.methSeasons = (S.methSeasons || 0) + 1; S.methBest = Math.max(S.methBest || 0, S.methRun); feedEvent("season", S.methRun); }
      else S.methRun = 0;
    }
    if (L.up && w >= L.up) { S.league++; S.maxLeague = Math.max(S.maxLeague, S.league); earn(C.econ.leagueSov, "league " + C.leagues[S.league].name); S.events.push({ t: "liga", at: Date.now() }); feedEvent("league", S.league); }
    else if (S.league > 0 && w < L.stay) S.league--;
    S.leagueWeek = addDays(S.leagueWeek, 7); changed = true;
  }
  if (changed) save();
}

/* ---------- spaced repetition (simplified SM-2) ---------- */
function seen(id) { if (ITEMS[id] && !S.cards[id]) S.cards[id] = { ef: 2.5, iv: 0, due: today(), reps: 0, seen: today() }; }
function review(id, ok) {
  const c = S.cards[id]; if (!c) return;
  if (ok && c.reps && c.last === today()) return; // one review per day
  if (ok) { c.reps++; c.iv = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(c.iv * c.ef); c.ef = Math.min(3, c.ef + 0.1); }
  else { c.reps = 0; c.iv = 0; c.ef = Math.max(1.3, c.ef - 0.2); }
  c.due = addDays(today(), c.iv); c.last = today();
}
function strength(id) {
  const c = S.cards[id]; if (!c) return 0;
  if (!c.reps) return 1;
  let s = Math.min(4, 1 + c.reps);
  const late = diffDays(c.due, today());
  if (late > 0) s -= late > c.iv ? 2 : 1;
  return Math.max(1, s);
}
// Weak = due for review today (or overdue) and still low strength. Words learned today are due tomorrow.
const weakIds = () => Object.keys(S.cards).filter(id => strength(id) <= 2 && S.cards[id].due <= today());
const pendingErrors = () => S.errors.filter(e => !e.ok);
const canPractice = () => pendingErrors().length > 0 || weakIds().length > 0;

/* ---------- path ---------- */
const NB = C.themes.length, NT = C.tasksPerBubble;
const tid = (p, b, t) => `p${p}b${b}t${t}`;
const bubbleDone = (p, b) => [...Array(NT).keys()].every(t => S.done[tid(p, b, t)]);
const bubbleCount = (p, b) => [...Array(NT).keys()].filter(t => S.done[tid(p, b, t)]).length;
const TRK = id => C.tracks.find(t => t.id === id) || C.tracks[0];
const curTrack = () => TRK(S.track);
const trackParts = t => C.parts.map((P, p) => P.track === t ? p : -1).filter(p => p >= 0);
const localPart = p => trackParts(C.parts[p].track).indexOf(p);
// Section 1 keeps its original key, so earlier progress stays valid; later sections add _n.
const secKey = (t, s = 1) => (t === "vic" ? "sec" : "sec_" + t) + (s > 1 ? "_" + s : "");
const secOf = p => C.parts[p]?.sec || 1;
const secParts = (t, s) => trackParts(t).filter(p => secOf(p) === s);
const secsOf = t => TRK(t).sections;
const trackDone = T => T.sections.every(s => S.tests[secKey(T.id, s.n)]);
const eraOf = p => TRK(C.parts[p]?.track).name;
const guideOf = p => TRK(C.parts[p]?.track).guide;
const guideOfEra = era => (C.tracks.find(t => t.name === era) || C.tracks[0]).guide;
const langOfEra = era => (C.tracks.find(t => t.name === era) || C.tracks[0]).lang;
// Tracks with noSpeak have no speaking exercises (speech recognition only knows modern English): the Speaking skill becomes Pronunciation, done by ear.
// Once open, Methuselah mode stays open when new sections arrive: they simply appear at the end of their track.
const methOpen = () => !!S.methSeen || C.tracks.every(trackDone);
const tracksDone = () => C.tracks.filter(trackDone).length;
const legendOpen = p => !!S.tests["p" + p];
const thName = (b, p) => C.themes[b].id === "speak" && TRK(C.parts[p]?.track).noSpeak ? "Pronunciation" : C.themes[b].name;
const NODES_BY = {};
C.tracks.forEach(T => {
  const a = NODES_BY[T.id] = [];
  T.sections.forEach(Sc => {
    secParts(T.id, Sc.n).forEach(p => { for (let b = 0; b < NB; b++) a.push({ k: "b", p, b }); a.push({ k: "test", p }); a.push({ k: "chest", p }); });
    a.push({ k: "sec", t: T.id, s: Sc.n });
  });
});
const nodes = () => NODES_BY[curTrack().id];
const nodeDone = n => n.k === "b" ? bubbleDone(n.p, n.b) : n.k === "test" ? !!S.tests["p" + n.p] : n.k === "chest" ? !!S.chests[n.p] : !!S.tests[secKey(n.t, n.s)];
const curIndex = t => { const N = t ? NODES_BY[t] : nodes(); const i = N.findIndex(n => !nodeDone(n)); return i < 0 ? N.length : i; };

/* ---------- audio ---------- */
let voice = null, anyEn = null, tts = null, dict = null;
// Inside the Android app (Capacitor) the WebView has no working speech recognition, so the phone's own recogniser
// is used through the speech-recognition plugin, wrapped to look like the browser's SpeechRecognition.
const NATIVE = !!window.Capacitor?.isNativePlatform?.(), NP = (NATIVE && window.Capacitor.Plugins) || {};
class NativeSR {
  constructor() { this.lang = "en-GB"; this.onresult = this.onerror = this.onend = null; this.subs = []; this.done = false; }
  async start() {
    const R = NP.SpeechRecognition;
    try {
      const perm = await R.checkPermissions();
      if (perm.speechRecognition !== "granted" && (await R.requestPermissions()).speechRecognition !== "granted") { this.onerror?.({ error: "not-allowed" }); return this.end(); }
      this.subs.push(await R.addListener("partialResults", d => { const t = d?.matches?.[0]; if (t) this.onresult?.({ results: [[{ transcript: t }]] }); }));
      this.subs.push(await R.addListener("listeningState", d => { if (d?.status === "stopped") this.end(); }));
      await R.start({ language: this.lang, maxResults: 3, partialResults: true, popup: false });
    } catch (e) { this.onerror?.({ error: "aborted" }); this.end(); }
  }
  stop() { NP.SpeechRecognition.stop().catch(() => {}).finally(() => setTimeout(() => this.end(), 400)); }
  end() { if (this.done) return; this.done = true; this.subs.forEach(h => h.remove?.()); this.onend?.(); }
}
const SR = NP.SpeechRecognition ? NativeSR : window.SpeechRecognition || window.webkitSpeechRecognition;
let inFrame = true; try { inFrame = window.top !== window; } catch {}
// Only ever speak with an English voice: a British one first, then host's voice, then any English voice.
// Never fall back to the device's default voice, which may be Portuguese.
function pickVoice() {
  const vs = window.speechSynthesis?.getVoices() || [];
  const en = vs.filter(v => /^en[-_]/i.test(v.lang));
  const gb = en.filter(v => /^en[-_]GB/i.test(v.lang));
  voice = gb.find(v => /natural|online|google|libby|sonia|ryan|maisie|serena|kate|daniel/i.test(v.name)) || gb[0] || null;
  anyEn = en.find(v => /natural|online|google/i.test(v.name)) || en[0] || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function sayWith(v, text, slow) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = slow ? 0.6 : 0.95;
  speechSynthesis.speak(u);
}
// Recorded audio: every phrase the app can say was pre-recorded with a British voice (Piper, en_GB-cori-high);
// single words were cut out of carrier sentences and every clip was checked with a speech recogniser.
// They ship in 16 packs (audio/pack-<digit>-<hash>.mp3, plain mp3 frames back to back); audio/index.json maps { normalised text: [pack file, offset, length] }.
// A pack is downloaded the first time one of its clips plays. Live voices are only a fallback.
// Pack names carry a hash of their bytes, so a cached pack is always the right one. A pack comes from the app bundle
// when it is there, else from the audio cache, else from the online copy (then cached for offline use).
let CLIPS = (window.CONTENT && window.CONTENT.audio) || null, player = null;
const PACKS = {}, CLIP_URL = {};
async function fetchPack(file) {
  const CT = window.CONTENT || { local: "", remote: "" }, online = CT.remote + "audio/" + file;
  try { const r = await fetch(CT.local + "audio/" + file); if (r.ok) return await r.arrayBuffer(); } catch { /* not in the bundle */ }
  const box = window.caches ? await caches.open("methuselah-audio").catch(() => null) : null;
  const hit = box && await box.match(online);
  if (hit) return hit.arrayBuffer();
  const r = await fetch(online);
  if (!r.ok) throw new Error("pack " + file);
  if (box) box.put(online, r.clone()).catch(() => {});
  return r.arrayBuffer();
}
const loadPack = file => PACKS[file] ||= fetchPack(file).catch(e => { delete PACKS[file]; throw e; });
function playClip(text, slow) {
  const k = norm(text), e = CLIPS && CLIPS[k];
  if (!Array.isArray(e)) return false;
  if (player?.pause) player.pause();
  window.speechSynthesis?.cancel();
  const token = player = {};
  const go = url => {
    if (player !== token) return; // a newer clip was asked for meanwhile
    const a = player = new Audio(url);
    a.preservesPitch = true; a.playbackRate = slow ? 0.7 : 1;
    a.play().catch(err => { if (err?.name !== "AbortError") liveSpeak(text, slow); });
  };
  if (CLIP_URL[k]) go(CLIP_URL[k]);
  else loadPack(e[0]).then(buf => go(CLIP_URL[k] = URL.createObjectURL(new Blob([buf.slice(e[1], e[1] + e[2])], { type: "audio/mpeg" })))).catch(() => { if (player === token) liveSpeak(text, slow); });
  return true;
}
// Everything the app may speak, for the recording script: [key, text] pairs.
function spokenTexts() {
  const m = new Map(), add = t => { t = String(t || "").trim(); const k = norm(t); if (k && !m.has(k)) m.set(k, t); };
  C.parts.forEach(P => {
    P.sentences.forEach(x => { add(x.en); toks(x.en).forEach(add); toks(x.mod).forEach(add); });
    P.words.forEach(x => add(x.en));
    P.dialogues.forEach(x => add(x.line));
    add(P.sayToday);
  });
  return [...m];
}
function speak(text, slow) {
  if (playClip(text, slow)) return;
  liveSpeak(text, slow);
}
function liveSpeak(text, slow) {
  if (window.speechSynthesis && !voice) pickVoice();
  if (voice) return sayWith(voice, text, slow);
  if (tts) { tts.speak(text, { language: "en", rate: slow ? 0.7 : 1 }).catch(() => anyEn && sayWith(anyEn, text, slow)); return; }
  if (anyEn) return sayWith(anyEn, text, slow);
  if (!speak.warned) { speak.warned = 1; toast("No English voice is installed on this device. Add an English (UK) voice in your system's speech settings."); }
}
const canSpeak = () => !!dict || (!!SR && !inFrame);
const micOk = () => canSpeak() && !(S.speakOffUntil > Date.now());

/* ---------- icons ---------- */
const I = {
  fire: '<svg viewBox="0 0 24 24"><path fill="#ff8a4c" d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.5-5 .2 2 1 3 2 3.5C11 9 10.5 5 12 2z"/><path fill="#ffd08a" d="M12 12c1.6 1.4 2.5 2.6 2.5 4a2.5 2.5 0 0 1-5 0c0-1.2.8-2.4 2.5-4z"/></svg>',
  potion: '<svg viewBox="0 0 24 24"><path d="M9 2h6v2h-1v4.2l5.3 8.6A3.4 3.4 0 0 1 16.4 22H7.6a3.4 3.4 0 0 1-2.9-5.2L10 8.2V4H9z" fill="#7b4fb3"/><path d="M6.3 16h11.4l1.6 2.6A1.4 1.4 0 0 1 18 20.6H6a1.4 1.4 0 0 1-1.3-2z" fill="#c9a6f2"/></svg>',
  ice: '<svg viewBox="0 0 24 24"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10" stroke="#4aa3d8" stroke-width="2.2" stroke-linecap="round"/><path d="M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5" fill="none" stroke="#4aa3d8" stroke-width="2" stroke-linecap="round"/></svg>',
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#d4a95a"/><circle cx="12" cy="12" r="7" fill="none" stroke="#8d6a2c" stroke-width="1.5"/><path d="M9 9.5c0-1 1.3-1.7 3-1.7s3 .7 3 1.6-1.2 1.4-3 1.8-3 .9-3 1.9 1.3 1.6 3 1.6 3-.6 3-1.6" fill="none" stroke="#5a3f14" stroke-width="1.6" stroke-linecap="round"/></svg>',
  xp: '<svg viewBox="0 0 24 24"><path fill="#c79328" d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  path: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 21V9l8-6 8 6v12h-5v-6H9v6z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
  friends: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/><circle cx="17" cy="9" r="2.6"/><path d="M17.5 14c2.6.3 4.5 2.2 4.5 5"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 13h18M12 9v12M12 9c-2-4-7-4-6-1 .6 1.6 4 1 6 1zm0 0c2-4 7-4 6-1-.6 1.6-4 1-6 1z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 4V5L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
  slow: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13.5c0-3.6-3-6.5-6.8-6.5-3.5 0-6.4 2.5-6.8 5.8L3 14l2.5.6V17h2v-1.5h8V17h2v-2.2c1-.3 1.5-.8 1.5-1.3zM20 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg>',
  x: '<svg viewBox="0 0 24 24" width="26" height="26" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>',
  crown: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5z"/><rect x="5" y="19" width="14" height="2" rx="1"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 3h10v2h4v3a4 4 0 0 1-4 4 5 5 0 0 1-4 3v3h4v3H7v-3h4v-3a5 5 0 0 1-4-3 4 4 0 0 1-4-4V5h4zm-2 4v1a2 2 0 0 0 2 2V7zm14 0h-2v3a2 2 0 0 0 2-2z"/></svg>',
  // skill theme icons
  vocab: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h11l3 3v15H5zm3 5v2h8V8zm0 4v2h8v-2zm0 4v2h5v-2z"/></svg>',
  gram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 3c-6 1-11 6-13 12l-2 6 2 .5 1.4-4C14 17 19 11 20 3zM4 20h9v2H4z"/></svg>',
  conv: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 4h13v9H8l-5 4zm15 4h3v12l-4-3h-8v-2h9z"/></svg>',
  listen: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a8 8 0 0 0-8 8v6a3 3 0 0 0 3 3h2v-8H6v-1a6 6 0 0 1 12 0v1h-3v8h2a3 3 0 0 0 3-3v-6a8 8 0 0 0-8-8z"/></svg>',
  speak: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg>',
  read: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 5c3-1 6-1 9 1v15c-3-2-6-2-9-1zm11 1c3-2 6-2 9-1v15c-3-1-6-1-9 1z"/></svg>',
  chest: '<svg viewBox="0 0 48 40"><rect x="4" y="16" width="40" height="22" rx="3" fill="#7a4a24"/><rect x="4" y="16" width="40" height="5" fill="#5a3418"/><g class="lid"><path d="M4 16v-6a8 8 0 0 1 8-8h24a8 8 0 0 1 8 8v6z" fill="#94592b"/><rect x="4" y="12" width="40" height="4" fill="#d4a95a"/></g><rect x="20" y="14" width="8" height="10" rx="2" fill="#d4a95a"/><circle cx="24" cy="19" r="1.6" fill="#3a2610"/></svg>',
  test: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 3 6v2h18V6zM5 10v8h3v-8zm5.5 0v8h3v-8zM16 10v8h3v-8zM3 20h18v2H3z"/></svg>'
};

/* ---------- characters (PNG art; expressions are CSS effects on top) ---------- */
// Each expression has its own drawing in art/<character>-<expression>.webp; ART maps every expression the app uses
// to the closest drawing. Missing ones fall back to the neutral PNG with a CSS effect.
// Characters come from content/course.json: { id: { name, img, art: { expression: file } } }.
// An image that is not in the app bundle (art added after the app was installed) loads from the online copy.
const CHARACTERS = C.characters || {};
const ART = Object.fromEntries(Object.entries(CHARACTERS).map(([id, c]) => [id, c.art || {}]));
const NAMES = Object.fromEntries(Object.entries(CHARACTERS).map(([id, c]) => [id, c.name]));
const safeFile = f => String(f || "").replace(/[^a-z0-9._-]/gi, "");
const charImg = who => e => {
  const c = CHARACTERS[who] || CHARACTERS.edgar, art = safeFile(c.art?.[e]), src = art ? "art/" + art + ".webp" : safeFile(c.img);
  const online = esc((window.CONTENT?.remote || "") + src);
  return `<img src="${esc(src)}" data-online="${online}" alt="${esc(c.name)}" class="char ${esc(who)} e-${esc(e)}${art ? " art" : ""}" draggable="false">${e === "sleeping" && !art ? '<span class="zz">z<b>Z</b></span>' : ""}`;
};
document.addEventListener("error", e => { const t = e.target; if (t.tagName === "IMG" && t.dataset.online && t.src !== t.dataset.online) t.src = t.dataset.online; }, true);
const CHARS = new Proxy({}, { get: (_, who) => charImg(CHARACTERS[who] ? who : "edgar") });
const ch = (who, e = "neutral", fx = "") => `<div class="ch ${fx ? "fx-" + fx : ""}">${CHARS[who](e)}</div>`;

/* ---------- confetti ---------- */
function confetti(gold) {
  if (reduced) return;
  const cv = $("#confetti"), x = cv.getContext("2d");
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = gold ? ["#f3cf7a", "#d4a95a", "#fff3c4", "#3fb39a"] : ["#8b2e48", "#2f9e6b", "#c79328", "#3d8bd9", "#f07a2e"];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -14 - 4, r: Math.random() * 6 + 4, c: cols[Math.random() * cols.length | 0], a: Math.random() * 6 }));
  let t = 0; const run = confetti.run = (confetti.run || 0) + 1;
  (function f() {
    if (run !== confetti.run) return; // a newer burst took over the canvas
    x.clearRect(0, 0, cv.width, cv.height);
    ps.forEach(p => { p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
    if (++t < 160) requestAnimationFrame(f); else x.clearRect(0, 0, cv.width, cv.height);
  })();
}
let actx = null;
function chime(notes = [523, 659, 784]) {
  try { const a = actx ||= new (window.AudioContext || window.webkitAudioContext)(); notes.forEach((n, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = n; o.type = "triangle"; g.gain.setValueAtTime(.0001, a.currentTime + i * .12); g.gain.exponentialRampToValueAtTime(.18, a.currentTime + i * .12 + .02); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + i * .12 + .4); o.connect(g).connect(a.destination); o.start(a.currentTime + i * .12); o.stop(a.currentTime + i * .12 + .45); }); } catch {}
}
function caw() { chime([392, 330]); setTimeout(() => chime([370, 311]), 260); }
function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2200); }

/* ---------- exercise helpers ---------- */
function rng(seed) { let h = 1779033703 ^ seed.length; for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const strip = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const norm = s => strip(String(s).toLowerCase().replace(/[’‘`]/g, "'")).replace(/[.,!?;:"“”()\-]/g, " ").replace(/\s+/g, " ").trim();
const toks = s => s.replace(/[.,!?;:"]/g, "").split(/\s+/).filter(Boolean);
function lev(a, b) { const m = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = m[0]; m[0] = i; for (let j = 1; j <= b.length; j++) { const t = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return m[b.length]; }
const fold = s => s.replace(/æ/g, "ae").replace(/[þð]/g, "th").replace(/ƿ/g, "w");
function grade(input, answers) {
  const n = fold(norm(input)); if (!n) return { ok: false };
  for (const a of answers) { const t = fold(norm(a)); if (n === t) return { ok: true }; if (t.length > 8 && lev(n, t) <= (t.length > 25 ? 2 : 1)) return { ok: true, typo: true }; }
  return { ok: false };
}
function speechScore(heard, target) {
  const h = norm(heard).split(" "), al = C.speechAlias;
  const want = norm(target).split(" ");
  let hit = 0;
  want.forEach(w => { if (h.includes(w) || (al[w] || []).some(a => norm(heard).includes(norm(a)))) hit++; });
  return hit / want.length;
}
const KIND = { choose: "Choose the answer", build: "Say it the ERA way", type: "Write it in ERA English", fill: "Fill in the gap", match: "Match the pairs", listenTap: "Tap what you hear", listenType: "Type what you hear", speak: "Say this sentence", dialogue: "Reply to Lady Ophelia", reading: "Read the passage", place: "Placement test" };

/* Builds one exercise of a given type from an item/ref */
function makeEx(type, src, part, r) {
  const P = C.parts[part];
  const tr = P.track, era = TRK(tr).name;
  const otherSents = shuffle(ALL_SENTS.filter(s => s.id !== src?.id && s.track === tr && s.mod !== src?.mod && s.en !== src?.en), r); // never a second right answer
  const otherWords = shuffle(ALL_WORDS.filter(w => w.id !== src?.id && w.track === tr), r);
  const distract = (ans, n) => { const used = new Set(toks(ans).map(t => t.toLowerCase())); const out = []; for (const s of otherSents) for (const t of toks(s.en)) { if (out.length >= n) return out; if (!used.has(t.toLowerCase())) { used.add(t.toLowerCase()); out.push(t); } } return out; };
  const base = { type, era, ref: src?.id, tag: src?.tag || "Vocabulary", rule: src?.rule || "" };
  switch (type) {
    case "chooseSent": return { ...base, type: "choose", q: src.mod, prompt: TRK(tr).ask, answer: src.en, options: shuffle([src.en, ...otherSents.slice(0, 3).map(s => s.en)], r), audioAns: true };
    case "chooseSentRev": return { ...base, type: "choose", q: src.en, audio: src.en, prompt: "In modern English, this means:", answer: src.mod, options: shuffle([src.mod, ...otherSents.slice(0, 3).map(s => s.mod)], r) };
    case "chooseWord": return { ...base, type: "choose", q: src.en, audio: src.en, prompt: "In modern English, this means:", answer: src.mod, options: shuffle([src.mod, ...otherWords.slice(0, 3).map(w => w.mod)], r) };
    case "chooseWordRev": return { ...base, type: "choose", q: src.mod, prompt: `The ${era} word for`, answer: src.en, options: shuffle([src.en, ...otherWords.slice(0, 3).map(w => w.en)], r), audioAns: true };
    case "buildModEn": { const lower = new Set(toks(src.en).map(t => t.toLowerCase())); const traps = toks(src.mod).filter(t => !lower.has(t.toLowerCase())).slice(0, 2); return { ...base, type: "build", q: src.mod, answer: src.en, bank: shuffle([...toks(src.en), ...traps, ...distract(src.en + " " + traps.join(" "), 4 - traps.length)], r), mod: src.mod }; }
    case "typeEn": return { ...base, type: "type", q: src.mod, answer: src.en, mod: src.mod };
    case "listenTap": return { ...base, type: "listenTap", audio: src.en, answer: src.en, bank: shuffle([...toks(src.en), ...distract(src.en, 3)], r) };
    case "listenType": return { ...base, type: "listenType", audio: src.en, answer: src.en };
    case "speak": return { ...base, type: "speak", q: src.en, answer: src.en, hint: src.mod };
    case "fill": return { ...base, type: "fill", before: src.before, after: src.after, answer: src.answer, options: shuffle(src.options, r) };
    case "dialogue": return { ...base, type: "dialogue", who: src.who || guideOf(part), line: src.line, answer: src.answer, options: shuffle(src.options, r) };
    case "reading": return { ...base, type: "reading", passage: src.passage, src: src.src, q: src.q, answer: src.answer, options: shuffle(src.options, r), tag: "Reading", rule: "Read the passage again, slowly." };
    case "match": { const ws = shuffle(P.words, r).slice(0, 5); return { type: "match", era, ref: null, tag: "Vocabulary", rule: "", pairs: ws.map(w => [w.mod, w.en]), refs: ws.map(w => `p${part}w${P.words.indexOf(w)}`) }; }
  }
}
const RECIPES = {
  vocab: ["match", "chooseWordRev", "chooseWordRev", "fill", "buildModEn", "chooseWord", "typeEn", "match", "chooseWordRev", "buildModEn"],
  gram: ["fill", "fill", "buildModEn", "chooseSent", "fill", "typeEn", "buildModEn", "fill", "dialogue", "buildModEn"],
  conv: ["dialogue", "buildModEn", "chooseSent", "dialogue", "speak", "buildModEn", "typeEn", "chooseSent", "listenTap", "buildModEn"],
  listen: ["listenTap", "listenTap", "listenType", "chooseSentRev", "listenTap", "listenType", "buildModEn", "listenTap", "listenType", "match"],
  speak: ["speak", "listenTap", "speak", "chooseSent", "speak", "buildModEn", "speak", "listenType", "dialogue", "speak"],
  read: ["reading", "chooseSent", "buildModEn", "chooseSent", "typeEn", "buildModEn", "reading", "dialogue", "fill", "listenTap"],
  test: ["chooseSent", "fill", "buildModEn", "match", "listenTap", "dialogue", "typeEn", "reading", "speak", "buildModEn", "fill", "listenType"],
  // Legendary: harder mix (more writing and listening), no Tips, order shuffled each time
  legend: ["typeEn", "listenType", "buildModEn", "fill", "typeEn", "dialogue", "listenType", "chooseSent", "reading", "typeEn", "match", "buildModEn"]
};
function startLegend(p) {
  const exs = shuffle(buildTask(p, RECIPES.legend, "leg" + p + Date.now()));
  startLesson({ kind: "legend", id: "leg" + p, part: p, exs });
}
function openLegend(p) {
  const P = C.parts[p], n = (S.attempts["leg" + p] || 0) + 1, E = C.econ;
  sheet(`<div class="quill">${ch("edgar", "proud", "float")}<div><small>${esc(eraOf(p))} · Part ${localPart(p) + 1}</small><h2>Legendary: ${esc(P.title)}</h2>
    <p>12 hard exercises from the whole part, with more writing and listening, and no Tips. Score ${E.legendPass}% or more to earn the crown.</p>
    <p class="note">${S.legend[p] ? "You already hold this crown. Playing again still counts for your streak." : "Not yet crowned."} This attempt pays ${n === 1 ? E.legendary : n === 2 ? Math.round(E.legendary / 2) : Math.round(E.legendary / 3)} XP.</p></div></div>
    <div class="row"><button class="btn wide legendbtn" id="go">${I.crown} Start</button></div>`, s => $("#go", s).onclick = () => { closeSheet(); startLegend(p); });
}
// Daily practice of Methuselah mode: the weakest words and the latest mistakes from every era, once a day.
function buildDaily() {
  const r = Math.random, since = Date.now() - 14 * 864e5;
  const recent = S.errors.filter(e => !e.ok && e.at > since && e.ref).map(e => e.ref).reverse();
  const weak = Object.keys(S.cards).sort((x, y) => strength(x) - strength(y));
  let refs = [...new Set([...recent, ...weak])].filter(id => findRef(id)).slice(0, 12);
  if (refs.length < 12) refs = [...refs, ...shuffle(Object.keys(ITEMS).filter(id => !refs.includes(id)), r)].slice(0, 12);
  return shuffle(refs.map(id => {
    const x = findRef(id), part = +id.match(/^p(\d+)/)[1];
    if (id.includes("f")) return makeEx("fill", x, part, r);
    if (id.includes("d")) return makeEx("dialogue", x, part, r);
    if (x.kind === "w") return makeEx(shuffle(["chooseWordRev", "chooseWord"], r)[0], x, part, r);
    return makeEx(shuffle(["buildModEn", "typeEn", "listenTap", "chooseSent", "listenType"], r)[0], x, part, r);
  }), r);
}
function buildTask(part, recipe, seed) {
  const r = rng(seed), P = C.parts[part];
  const pools = { s: shuffle(P.sentences.map((_, i) => ITEMS[`p${part}s${i}`]), r), w: shuffle(P.words.map((_, i) => ITEMS[`p${part}w${i}`]), r), f: shuffle(P.fills, r), d: shuffle(P.dialogues, r), rd: shuffle(P.readings, r) };
  const k = { s: 0, w: 0, f: 0, d: 0, rd: 0 };
  const next = p => pools[p][k[p]++ % pools[p].length];
  return recipe.map(t => {
    if (t === "speak" && TRK(P.track).noSpeak) t = ["listenTap", "listenType", "chooseSentRev"][k.s % 3];
    else if (t === "speak" && !micOk()) t = "listenTap";
    const src = /Word/.test(t) ? next("w") : t === "fill" ? next("f") : t === "dialogue" ? next("d") : t === "reading" ? next("rd") : t === "match" ? null : next("s");
    return makeEx(t, src, part, r);
  });
}
function buildPractice() {
  const r = Math.random, refs = [...new Set([...pendingErrors().map(e => e.ref), ...weakIds().sort((a, b) => strength(a) - strength(b))])].slice(0, 10);
  const out = refs.map(id => {
    const x = findRef(id); if (!x) return null;
    const part = +id.match(/^p(\d+)/)[1];
    if (id.includes("f")) return makeEx("fill", x, part, r);
    if (id.includes("d")) return makeEx("dialogue", x, part, r);
    if (x.kind === "w") return makeEx("chooseWordRev", x, part, r);
    const sp = pendingErrors().some(e => e.ref === id && e.tag === "Speaking skipped") && micOk() && !TRK(C.parts[part].track).noSpeak;
    return makeEx(sp ? "speak" : shuffle(["buildModEn", "typeEn", "listenTap", "chooseSent", "listenType", "buildModEn"])[0], x, part, r);
  }).filter(Boolean);
  while (out.length < 6) { const s = ITEMS[shuffle(Object.keys(S.cards).length ? Object.keys(S.cards) : ["p0s0"])[0]]; out.push(makeEx(s.kind === "w" ? "chooseWord" : "buildModEn", s, s.part, r)); }
  return out;
}

/* ---------- navigation ---------- */
let tab = "path";
const TABS = [["path", "Path", I.path], ["vocab", "Words", I.book], ["leagues", "Leagues", I.shield], ["friends", "Friends", I.friends], ["profile", "Profile", I.user]];
function shell(inner) {
  const st = streak(), dx = day().xp;
  app.innerHTML = `<header class="top"><span class="brand">Methuselah</span>
    <span class="stat" title="Streak">${I.fire}${st}</span>
    <span class="stat" title="XP today / goal">${I.xp}${dx}/${S.goal}</span>
    ${S.potionMs > 0 ? `<span class="stat potion" title="Double XP: ${potionLeft()} min of lessons left">${I.potion}×2</span>` : ""}
    <button class="stat shopbtn" id="toShop" title="Sovereigns: open the shop">${I.coin}${sov()}</button></header>
  <main id="main">${inner}</main>
  <nav class="tabs" aria-label="Tabs"><div>${TABS.map(([id, n, ic]) => `<button data-tab="${id}" ${tab === id ? 'aria-current="page"' : ""}>${ic}${n}</button>`).join("")}</div></nav>`;
  $$("[data-tab]").forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); scrollTo(0, 0); });
  $("#toShop").onclick = () => { tab = "shop"; render(); scrollTo(0, 0); };
}
// Redraws that come from the network (cloud save, friends' updates) wait while a text field has focus:
// rebuilding the screen under a phone keyboard throws away the field being typed in.
let bgWait = false;
function bgRender() {
  if (L) return;
  const a = document.activeElement;
  if (a && app.contains(a) && a.matches("input:not([type=checkbox]),textarea")) {
    if (!bgWait) { bgWait = true; a.addEventListener("blur", () => { bgWait = false; setTimeout(bgRender, 0); }, { once: true }); }
    return;
  }
  render();
}
function render() {
  if (!S.onboarded) return onboarding();
  closeWeeks();
  applyTheme();
  if (checkAch().length) save();
  applyFreezes();
  { const un = unlockedPieces(), eq = (S.avatar.eq ||= {}); for (const k in eq) if (!un.includes(eq[k])) delete eq[k]; }
  ({ path: viewPath, vocab: viewVocab, leagues: viewLeague, friends: viewFriends, profile: viewProfile, shop: viewShop, meth: viewMeth, event: viewEvent })[tab]();
  if (tab === "path") { methWelcome(); eventWelcome(); }
  if (S.freezeNote) { toast(S.freezeNote); S.freezeNote = ""; save(); }
}

/* ---------- Path ---------- */
function wotd() { const n = diffDays("2026-01-01", today()), W = ALL_WORDS.filter(w => w.track === curTrack().id); return W[((n % W.length) + W.length) % W.length]; }
function viewPath() {
  const ci = curIndex(), st = streak(), dx = day().xp, w = wotd();
  const risk = st > 0 && !day().tasks && new Date().getHours() >= 17;
  const T = curTrack(), N0 = nodes()[ci], Sec = T.sections.find(s => s.n === (N0 ? (N0.k === "sec" ? N0.s : secOf(N0.p)) : T.sections.length)) || T.sections[0];
  let html = `<div class="tracks" role="tablist" aria-label="Track">${C.tracks.map(t => `<button role="tab" data-track="${t.id}" aria-selected="${t.id === T.id}"><b>${esc(t.name)}</b><small>${esc(t.period)} · ${Math.round(100 * curIndex(t.id) / NODES_BY[t.id].length)}%</small></button>`).join("")}</div>
  <section class="hero"><div><h1>${esc(Sec.title)}</h1><p>${esc(T.name)} track · Section ${Sec.n} · ${esc(T.period)}</p>
    <div class="goal" aria-label="Daily goal"><span style="width:${Math.min(100, dx / S.goal * 100)}%"></span></div>
    <p>${dx >= S.goal ? "Daily goal reached. Splendid!" : `${S.goal - dx} XP to go for today's goal`}</p></div>${ch("edgar", dx >= S.goal ? "proud" : "neutral", "float")}</section>`;
  if (risk) html += `<div class="risk">${ch("edgar", "sleeping")}<div><b>Your ${st}-day streak is at risk.</b><br>One lesson or practice today keeps it alive.</div></div>`;
  html += `<div class="wotd"><div class="grow"><small>Word of the day</small><b>${esc(w.en)}</b> <span class="ipa">/${ipaHtml(w.ipa)}/</span><small>Modern: ${esc(w.mod)}</small></div>
    <button class="say" data-say="${esc(w.en)}" aria-label="Listen">${I.play}</button>
    <button class="btn ghost" id="share">Copy</button>
    <button class="btn ghost" id="usei" ${S.used[today()] ? "disabled" : ""}>${S.used[today()] ? "Used today" : "I used it today"}</button></div>`;
  const EV = activeEvent();
  if (EV) { const st = evState(EV), nd = EV.missions.filter(m => evVal(st, m.k) >= m.n).length; html += `<div class="methcard" style="background:linear-gradient(135deg,${EV.col[0]},${EV.col[1]})">${ch(EV.who, "happy")}<div class="grow"><b>${esc(EV.name)}</b><small>${nd}/${EV.missions.length} missions · ${diffDays(today(), EV.e) + 1} days left · exclusive ${esc(AVATAR.PIECES[EV.piece].name.toLowerCase())}</small></div><button class="btn" data-event>Missions</button></div>`; }
  if (methOpen()) html += `<div class="methcard">${ch("edgar", "proud")}<div class="grow"><b>Methuselah mode</b><small>${S.dailyDone === today() ? "Daily practice done. " : "Today's practice is waiting. "}${Object.keys(S.legend).length}/${C.parts.length} legendary crowns · ${S.methRun || 0} seasons in a row</small></div><button class="btn" data-meth>Enter</button></div>`;
  if (canPractice()) html += `<div class="wotd"><div class="grow"><b style="font-size:20px">Mistakes practice</b><small>${new Set(pendingErrors().map(e => e.ref)).size} mistakes and ${weakIds().length} weak words to review · 5 XP</small></div><button class="btn" id="prac">Practise</button></div>`;

  let idx = 0;
  T.sections.forEach(Sc => {
  if (Sc.n > 1) html += `<div class="secHead ${idx <= ci ? "" : "locked"}"><small>Section ${Sc.n}</small><h2>${esc(Sc.title)}</h2><p>${esc(Sc.goal)}</p></div>`;
  secParts(T.id, Sc.n).forEach(p => { const lp = localPart(p);
    const P = C.parts[p], first = idx, unlocked = first <= ci;
    html += `<section class="part"><div class="partHead ${unlocked ? "" : "locked"}"><div><small>Part ${lp + 1}</small><h2>${esc(P.title)}</h2></div><span class="phbtns">${legendOpen(p) ? `<button class="tips legend ${S.legend[p] ? "won" : ""}" data-legend="${p}" aria-label="Legendary level${S.legend[p] ? ", crown earned" : ""}">${I.crown}</button>` : ""}<button class="tips" data-tips="${p}">Tips</button></span></div><div class="path">`;
    for (let b = 0; b < NB; b++, idx++) {
      const th = C.themes[b], done = bubbleDone(p, b), cur = idx === ci, cnt = bubbleCount(p, b);
      const off = Math.round(Math.sin((b + p) * 1.1) * 90);
      const ring = cnt && !done ? `<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#e3dee6" stroke-width="7"/><circle cx="50" cy="50" r="46" fill="none" stroke="#8b2e48" stroke-width="7" stroke-linecap="round" stroke-dasharray="${289 * cnt / NT} 289" transform="rotate(-90 50 50)"/></svg>` : "";
      html += `<div style="transform:translateX(${off}px);display:grid;justify-items:center;gap:14px"><button class="node ${done ? "done" : cur ? "cur" : idx < ci ? "cur" : "lock"}" data-node="${idx}" aria-label="${esc(thName(b, p))}, ${cnt} of ${NT} lessons">${cur ? '<span class="start">START</span>' : ""}${ring}${I[th.id]}</button><span class="nodeLbl">${esc(thName(b, p))}</span></div>`;
    }
    const tDone = !!S.tests["p" + p], cDone = !!S.chests[p];
    html += `<div style="display:grid;justify-items:center;gap:14px"><button class="node test ${tDone ? "done" : idx === ci ? "cur" : "lock"}" data-node="${idx}" aria-label="Part test">${idx === ci ? '<span class="start">TEST</span>' : ""}${I.test}</button><span class="nodeLbl">Part test</span></div>`; idx++;
    html += `<div style="display:grid;justify-items:center;gap:14px"><button class="node chest ${cDone ? "done" : idx === ci ? "cur" : "lock"}" data-node="${idx}" aria-label="Chest">${idx === ci ? '<span class="start">OPEN</span>' : ""}<span style="width:44px">${I.chest}</span></button><span class="nodeLbl">Chest</span></div>`; idx++;
    html += `</div></section>`;
  });
  const sDone = !!S.tests[secKey(T.id, Sc.n)];
  html += `<div style="display:grid;justify-items:center;gap:14px;margin:24px 0"><button class="node test ${sDone ? "done" : idx === ci ? "cur" : "lock"}" data-node="${idx}" aria-label="Section ${Sc.n} test">${idx === ci ? '<span class="start">SECTION TEST</span>' : ""}${I.trophy}</button><span class="nodeLbl">Section ${Sc.n} test</span></div>`; idx++;
  });
  const nS = T.sections.length, secDone = trackDone(T), others = C.tracks.filter(t => t.id !== T.id);
  html += `<div class="soon"><h3>${secDone ? `Section ${nS} complete!` : `Section ${nS + 1} is coming`}</h3><p>${secDone ? `You have reached the end of the ${esc(T.name)} content for now. Daily practice and word review carry on, and new sections arrive in updates.` : `New sections of the ${esc(T.name)} track arrive in regular updates.`} Meanwhile, the ${others.map(o => `<button class="link" data-track="${o.id}">${esc(o.name)}</button>`).join(" and ")} tracks are open too.</p>${methOpen() ? `<button class="btn" data-meth style="margin-top:10px">${I.crown} Methuselah mode</button>` : `<p class="note" style="margin-top:8px">Finish all ${C.tracks.length} tracks (${tracksDone()}/${C.tracks.length} so far) to enter Methuselah mode: legendary levels, daily practice from every era and endless seasons.</p>`}</div>`;
  shell(html);
  $$("[data-node]").forEach(b => b.onclick = () => openNode(+b.dataset.node));
  $$("[data-track]").forEach(b => b.onclick = () => { if (S.track === b.dataset.track) return; S.track = b.dataset.track; save(); viewPath.scrolled = 0; render(); scrollTo(0, 0); });
  $$("[data-tips]").forEach(b => b.onclick = () => showTips(+b.dataset.tips));
  $$("[data-legend]").forEach(b => b.onclick = () => openLegend(+b.dataset.legend));
  $$("[data-event]").forEach(b => b.onclick = () => { tab = "event"; render(); scrollTo(0, 0); });
  $$("[data-meth]").forEach(b => b.onclick = () => { tab = "meth"; render(); scrollTo(0, 0); });
  $$("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));
  $("#share").onclick = () => navigator.clipboard?.writeText(`Methuselah word of the day: ${w.en} /${w.ipa}/ (modern: ${w.mod}). Use it in a sentence today!`).then(() => toast("Copied. Send it to your friends!"), () => toast("Could not copy here"));
  $("#usei").onclick = () => { S.used[today()] = w.id; save(); toast("Noted. Upon my word!"); render(); };
  $("#prac") && ($("#prac").onclick = () => startLesson({ kind: "practice", id: "practice", exs: buildPractice(), part: 0 }));
  const cur = $(".node.cur span.start"); if (cur && !viewPath.scrolled) { viewPath.scrolled = 1; cur.closest(".node").scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" }); }
}
function openNode(i) {
  const ci = curIndex(), n = nodes()[i];
  if (i > ci) return toast("Finish the earlier steps first");
  if (n.k === "chest") return S.chests[n.p] ? toast("This chest is already open") : openChest(n.p);
  if (n.k === "test") return sheet(`<h2>Part ${localPart(n.p) + 1} test</h2><p>12 mixed exercises from “${esc(C.parts[n.p].title)}”. Get 70% right first time to unlock the chest.</p><div class="row"><button class="btn wide" id="go">Start the test</button></div>`, s => $("#go", s).onclick = () => { closeSheet(); startLesson({ kind: "test", id: "p" + n.p + "test", part: n.p, exs: buildTask(n.p, RECIPES.test, "test" + n.p + (S.attempts["p" + n.p + "test"] || 0)) }); });
  if (n.k === "sec") { const ps = secParts(n.t, n.s), Sc = secsOf(n.t).find(s => s.n === n.s); return sheet(`<h2>Section ${n.s} test</h2><p>Exercises from all ${ps.length} parts of “${esc(Sc.title)}”. ${esc(Sc.goal)}</p><div class="row"><button class="btn wide" id="go">Start</button></div>`, s => $("#go", s).onclick = () => { closeSheet(); const exs = shuffle(ps.flatMap(p => buildTask(p, RECIPES.test, "sec" + p).slice(0, 4))).slice(0, 14); startLesson({ kind: "test", id: (n.t === "vic" ? "sectest" : "sectest_" + n.t) + (n.s > 1 ? "_s" + n.s : ""), part: ps[ps.length - 1], exs }); }); }
  const th = C.themes[n.b], cnt = bubbleCount(n.p, n.b);
  const t = cnt < NT ? cnt : [...Array(NT).keys()].sort((a, b) => (S.attempts[tid(n.p, n.b, a)] || 0) - (S.attempts[tid(n.p, n.b, b)] || 0))[0];
  const id = tid(n.p, n.b, t), xp = xpFor(id, false);
  sheet(`<div class="quill">${ch("edgar", "happy", "bounce")}<div><small>${esc(eraOf(n.p))} · Part ${localPart(n.p) + 1} · ${esc(C.parts[n.p].title)}</small><h2>${esc(thName(n.b, n.p))}</h2><p>${cnt < NT ? `Lesson ${t + 1} of ${NT}` : "Skill complete. Replays earn less XP."} · ${xp}${cnt < NT ? "+5" : ""} XP · ~5 min</p></div></div>
    <div class="row"><button class="btn wide" id="go">${cnt < NT ? "Start" : "Replay"}</button></div>`, s => $("#go", s).onclick = () => {
    closeSheet();
    const begin = () => startLesson({ kind: "task", id, part: n.p, exs: buildTask(n.p, RECIPES[th.id], id + "#" + (S.attempts[id] || 0)) });
    if (!S.tipsSeen[n.p]) { S.tipsSeen[n.p] = 1; save(); showTips(n.p, begin); } else begin();
  });
}
function showTips(p, after) {
  const P = C.parts[p];
  sheet(`<div class="quill">${ch("quill", "thinking", "float")}<div><small>Mr. Quill takes notes, quill in hand</small><h2>Tips: ${esc(P.title)}</h2></div></div>
    ${P.tips.map(([t, d]) => `<div class="tip"><b>${t}</b><p>${d}</p></div>`).join("")}
    <div class="row"><button class="btn wide" id="ok">${after ? "Start the lesson" : "Got it"}</button></div>`, s => $("#ok", s).onclick = () => { closeSheet(); after && after(); });
}
function sheet(html, bind) {
  closeSheet();
  const s = document.createElement("div"); s.className = "sheet"; s.id = "sheet";
  s.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`;
  s.onclick = e => { if (e.target === s) closeSheet(); };
  document.body.append(s); bind && bind(s);
  ($("button", s) || s).focus?.();
}
function closeSheet() { $("#sheet")?.remove(); }
function openChest(p) {
  const E = C.econ, potion = Math.random() < E.chestPotion, v = E.chestMin + Math.floor(Math.random() * (E.chestMax - E.chestMin + 1));
  const mins = E.chestPotionMin + Math.floor(Math.random() * (E.chestPotionMax - E.chestPotionMin + 1));
  S.chests[p] = 1; if (potion) S.potions.push(mins); else earn(v, "chest " + C.parts[p].track + " part " + (localPart(p) + 1)); save();
  sheet(`<div style="text-align:center"><div class="ch fx-chest" style="width:150px;margin:10px auto">${I.chest}</div>${ch("edgar", "surprised", "bounce").replace('class="ch', 'style="width:110px;margin:0 auto" class="ch')}
    <h2>Part ${localPart(p) + 1} chest</h2>${potion ? `<p style="font-size:22px;font-weight:800;color:#7b4fb3">A double XP potion!</p><p class="note">${mins} minutes of lessons at double XP. It waits in the shop until you drink it.</p>` : `<p style="font-size:22px;font-weight:800;color:var(--coin)">+${v} sovereigns</p><p class="note">Spend them in the shop (tap your sovereigns at the top), or gift them to friends.</p>`}
    <div class="row"><button class="btn wide" id="ok">Continue</button></div></div>`, s => $("#ok", s).onclick = () => { closeSheet(); render(); });
  confetti(true); chime([392, 523, 659, 784]);
}

/* ---------- lesson engine ---------- */
let L = null;
function startLesson(o) {
  L = { ...o, queue: [...o.exs], total: o.exs.length, right: 0, firstWrong: 0, wrongIds: new Set(), seen: 0, t0: Date.now(), xpBefore: S.xp };
  nextEx();
}
function lessonFrame(body, foot) {
  app.innerHTML = `<div class="lesson"><header><button class="x" id="quit" aria-label="Quit">${I.x}</button><div class="bar" aria-label="Progress"><span style="width:${L.right / L.total * 100}%"></span></div>${L.kind === "task" || L.kind === "test" ? `<button class="link" id="tipsBtn">Tips</button>` : ""}</header>
    <div class="body" id="exbody">${body}</div><div class="foot" id="foot"><div>${foot}</div></div></div>`;
  $("#quit").onclick = () => sheet(`<h2>Quit this lesson?</h2><p>Your progress in this lesson will be lost.</p><div class="row"><button class="btn bad" id="y">Quit</button><button class="btn ghost" id="n">Keep learning</button></div>`, s => { $("#y", s).onclick = () => { closeSheet(); L = null; render(); }; $("#n", s).onclick = closeSheet; });
  $("#tipsBtn") && ($("#tipsBtn").onclick = () => showTips(L.part));
}
function nextEx() {
  if (!L.queue.length) return finishLesson();
  const ex = L.cur = L.queue.shift();
  (ex.refs || [ex.ref]).forEach(id => id && seen(id));
  L.answered = false;
  const sayBtns = t => `<button class="say" data-say="${esc(t)}" aria-label="Listen">${I.play}</button><button class="say slow" data-slow="${esc(t)}" aria-label="Listen slowly">${I.slow}</button>`;
  let body = `<p class="kind">${ex.type === "dialogue" ? "Reply to " + NAMES[ex.who || "ophelia"].replace(" the tavern keeper", "") : (KIND[ex.type] || "").replace("ERA English", langOfEra(ex.era)).replace("ERA", ex.era || "Victorian")}${L.kind === "practice" ? " · practice" : ""}</p>`;
  const foot = `<button class="btn wide" id="check" disabled>Check</button>`;
  switch (ex.type) {
    case "choose": case "place":
      body += ex.type === "place" ? `<p class="q">${esc(ex.q)}</p>` : `<p class="q">${ex.audio ? sayBtns(ex.audio) : ""}${esc(ex.prompt)}<br><span class="${ex.audio ? "fell" : "modern"}">“${esc(ex.q)}”</span></p>`;
      body += `<div class="opts">${ex.options.map((o, i) => `<button class="opt" data-opt="${esc(o)}"><kbd>${i + 1}</kbd>${esc(o)}</button>`).join("")}</div>`; break;
    case "dialogue":
      body += `<div class="scene">${ch(ex.who || "ophelia", "neutral")}<div class="bubble">${sayBtns(ex.line)} ${esc(ex.line)}</div></div><div class="opts">${ex.options.map((o, i) => `<button class="opt" data-opt="${esc(o)}"><kbd>${i + 1}</kbd>${esc(o)}</button>`).join("")}</div>`; break;
    case "reading":
      body += `<blockquote class="passage">${esc(ex.passage)}</blockquote><p class="src">${esc(ex.src)}</p><p class="q" style="font-size:20px">${esc(ex.q)}</p><div class="opts">${ex.options.map((o, i) => `<button class="opt" data-opt="${esc(o)}"><kbd>${i + 1}</kbd>${esc(o)}</button>`).join("")}</div>`; break;
    case "fill":
      body += `<div class="fill">${esc(ex.before)} <span class="gap" id="gap">&nbsp;</span> ${esc(ex.after)}</div><div class="opts">${ex.options.map((o, i) => `<button class="opt" data-opt="${esc(o)}"><kbd>${i + 1}</kbd>${esc(o)}</button>`).join("")}</div>`; break;
    case "build": case "listenTap":
      body += ex.type === "build" ? `<div class="scene">${ch("mina", "neutral")}<div class="bubble"><small class="who">Mina, in modern English</small>${esc(ex.q)}</div></div>` : `<div class="big-say">${sayBtns(ex.audio)}</div>`;
      body += `<div class="answer" id="ans"></div><div class="bank">${ex.bank.map((w, i) => `<button class="chip" data-i="${i}">${esc(w)}</button>`).join("")}</div>`; break;
    case "type": case "listenType":
      body += ex.type === "type" ? `<div class="scene">${ch("mina", "neutral")}<div class="bubble"><small class="who">Mina, in modern English</small>${esc(ex.q)}</div></div>` : `<div class="big-say">${sayBtns(ex.audio)}</div>`;
      body += `<label for="typed" class="note">${ex.type === "type" ? `Write it in ${langOfEra(ex.era)}` : "Write what you hear"}</label><textarea id="typed" class="typer" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en"></textarea>${((C.tracks.find(t => t.name === ex.era) || {}).letters || []).length ? `<div class="letters" aria-label="Special letters">${C.tracks.find(t => t.name === ex.era).letters.map(c => `<button type="button" class="chip" data-letter="${c}" aria-label="Insert ${c}">${c}</button>`).join("")}<small class="note">or type ae and th</small></div>` : ""}`; break;
    case "match":
      body += `<div class="pairs" id="pairs" style="grid-template-rows:repeat(${ex.pairs.length},auto);grid-auto-flow:column">${shuffle(ex.pairs.map(p => p[0])).map(t => `<button class="opt" data-l="${esc(t)}">${esc(t)}</button>`).join("")}${shuffle(ex.pairs.map(p => p[1])).map(t => `<button class="opt" data-r="${esc(t)}">${esc(t)}</button>`).join("")}</div>`
; break;
    case "speak":
      body += `<div class="scene">${ch("edgar", "neutral")}<div class="bubble">${sayBtns(ex.q)} ${esc(ex.q)}<br><small class="note">Modern: ${esc(ex.hint)}</small></div></div>
        <button class="mic" id="mic">${I.mic}<span id="micTxt">Tap and speak</span></button><p class="heard" id="heard"></p>`; break;
  }
  lessonFrame(body, ex.type === "speak" ? `<button class="btn ghost" id="cant">Can't speak now</button><button class="btn" id="check" disabled>Check</button>` : ex.type === "match" ? `<p class="note" style="flex:1">Tap a word, then its partner.</p>` : foot);
  bindEx(ex);
  if (ex.audio && (ex.type === "listenTap" || ex.type === "listenType")) setTimeout(() => speak(ex.audio), 350);
}
function bindEx(ex) {
  const body = $("#exbody"), check = $("#check");
  $$("[data-say]", body).forEach(b => b.onclick = () => speak(b.dataset.say));
  $$("[data-slow]", body).forEach(b => b.onclick = () => speak(b.dataset.slow, true));
  let val = null;
  const setVal = v => { val = v; if (check) check.disabled = !v; };
  if (["choose", "place", "dialogue", "reading", "fill"].includes(ex.type)) {
    $$(".opt", body).forEach(o => o.onclick = () => { if (L.answered) return; $$(".opt", body).forEach(x => x.setAttribute("aria-pressed", x === o)); setVal(o.dataset.opt); if (ex.type === "fill") $("#gap").textContent = o.dataset.opt; if (ex.audioAns) speak(o.dataset.opt); });
  }
  if (ex.type === "build" || ex.type === "listenTap") {
    const ans = $("#ans"), picked = [];
    const draw = () => { ans.innerHTML = picked.map((i, k) => `<button class="chip" data-k="${k}">${esc(ex.bank[i])}</button>`).join(""); $$(".chip[data-i]", body).forEach(c => c.classList.toggle("used", picked.includes(+c.dataset.i))); $$("[data-k]", ans).forEach(c => c.onclick = () => { if (L.answered) return; picked.splice(+c.dataset.k, 1); draw(); }); setVal(picked.length ? picked.map(i => ex.bank[i]).join(" ") : null); };
    $$(".chip[data-i]", body).forEach(c => c.onclick = () => { if (L.answered || picked.includes(+c.dataset.i)) return; picked.push(+c.dataset.i); speak(ex.bank[+c.dataset.i]); draw(); });
  }
  if (ex.type === "type" || ex.type === "listenType") {
    const t = $("#typed"); t.focus();
    t.oninput = () => setVal(t.value.trim() || null);
    $$("[data-letter]", body).forEach(b => b.onclick = () => { const s = t.selectionStart ?? t.value.length, e = t.selectionEnd ?? s; t.value = t.value.slice(0, s) + b.dataset.letter + t.value.slice(e); t.focus(); t.selectionStart = t.selectionEnd = s + 1; t.oninput(); });
    t.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (val && !L.answered) submit(); } };
  }
  if (ex.type === "match") {
    let sel = null, mistakes = 0, left = ex.pairs.length;
    $$("#pairs .opt").forEach(o => o.onclick = () => {
      if (o.classList.contains("gone")) return;
      if (o.dataset.r) speak(o.dataset.r);
      if (!sel || (!!sel.dataset.l === !!o.dataset.l)) { $$("#pairs .opt").forEach(x => x.setAttribute("aria-pressed", false)); sel = o; o.setAttribute("aria-pressed", true); return; }
      const l = sel.dataset.l || o.dataset.l, r = sel.dataset.r || o.dataset.r;
      const ok = ex.pairs.some(p => p[0] === l && p[1] === r);
      if (ok) { [sel, o].forEach(x => { x.classList.add("right"); setTimeout(() => x.classList.add("gone"), 250); }); left--; ex.refs.forEach((id, i) => ex.pairs[i][0] === l && review(id, true)); }
      else { mistakes++; [sel, o].forEach(x => { x.classList.add("wrong"); setTimeout(() => x.classList.remove("wrong"), 500); }); const i = ex.pairs.findIndex(p => p[0] === l); if (i >= 0) logError(ex.refs[i], "Vocabulary"); }
      sel.setAttribute("aria-pressed", false); sel = null;
      if (!left) setTimeout(() => { if (mistakes && !ex.retry) L.firstWrong++; verdict(true, { msg: mistakes ? `${mistakes} slip${mistakes > 1 ? "s" : ""} along the way, but every pair matched.` : "" }); }, 350);
    });
  }
  if (ex.type === "speak") {
    const mic = $("#mic"), heard = $("#heard"), txt = $("#micTxt");
    let text = "", on = false, tries = 0;
    const stop = () => { on = false; mic.classList.remove("on"); txt.textContent = "Tap and speak again"; };
    const done = t => { text = t; heard.textContent = t ? `I heard: “${t}”` : "I didn't hear anything."; setVal(t || null); };
    mic.onclick = () => {
      if (on) { listenStop(); stop(); return; }
      on = true; mic.classList.add("on"); txt.textContent = "Listening… tap to stop"; heard.textContent = "";
      listenStart(p => heard.textContent = p, f => { done(f); stop(); }, () => stop());
    };
    $("#cant").onclick = () => { S.speakOffUntil = Date.now() + 15 * 60e3; S.errors.push({ ref: ex.ref, tag: "Speaking skipped", at: Date.now(), ok: false }); save(); L.right++; toast("No problem. Speaking comes back in a later practice."); nextEx(); };
    ex.grade = () => { tries++; const sc = speechScore(text, ex.answer); return sc >= .85 ? "ok" : sc >= .6 ? "near" : tries >= 3 ? "skip" : "again"; };
  }
  if (check) check.onclick = () => submit();
  const submit = () => {
    if (L.answered) return;
    if (ex.type === "speak") {
      const g = ex.grade();
      if (g === "again") { $("#heard").textContent += " Try again, slowly."; setVal(null); return; }
      return verdict(g !== "skip", { msg: g === "near" ? "Nearly! Your pronunciation can improve, but that counts." : g === "skip" ? "The recogniser didn't catch it. No penalty: carry on." : "", noPenalty: true });
    }
    let res;
    if (ex.type === "build" || ex.type === "listenTap") res = { ok: norm(val) === norm(ex.answer) };
    else if (ex.type === "type" || ex.type === "listenType") { res = grade(val, [ex.answer, ...(ex.type === "type" ? ALL_SENTS.filter(s => s.mod === ex.mod && s.en !== ex.answer && TRK(s.track).name === ex.era).map(s => s.en) : [])]); if (!res.ok && ex.mod && grade(val, [ex.mod]).ok) res.modern = true; }
    else res = { ok: val === ex.answer };
    if (!res.ok && ex.mod && norm(val) === norm(ex.mod)) res.modern = true;
    verdict(res.ok, { typo: res.typo, modern: res.modern });
  };
  ex.submit = submit;
}
function logError(ref, tag) {
  if (!ref) return;
  S.errors.push({ ref, tag, at: Date.now(), ok: false });
  if (S.errors.length > 300) S.errors = S.errors.slice(-300);
  review(ref, false);
}
function verdict(ok, o = {}) {
  const ex = L.cur; L.answered = true;
  const tag = o.modern ? "Modern register" : ex.tag;
  if (ex.type !== "match" && ex.type !== "place" && (ex.type !== "speak" || ok)) {
    const ts = S.tagStats[tag] ||= { r: 0, w: 0 }; ok ? ts.r++ : ts.w++;
    if (ex.ref) { if (ok) { review(ex.ref, true); if (!ex.retry) S.errors.forEach(e => { if (e.ref === ex.ref && e.at < L.t0) e.ok = true; }); } else logError(ex.ref, tag); }
  }
  if (ex.type === "place") { L.placeScore = L.placeScore || {}; const e = ex.era; L.placeScore[e] = (L.placeScore[e] || 0) + (ok ? 1 : 0); }
  if (ok || o.noPenalty || ex.type === "place") L.right++;
  if (!ok && !o.noPenalty) { if (!ex.retry) L.firstWrong++; if (ex.type !== "place") L.queue.push({ ...ex, retry: true }); }
  // mark the options
  $$(".opt[data-opt]").forEach(x => { if (x.dataset.opt === ex.answer) x.classList.add("right"); else if (x.getAttribute("aria-pressed") === "true" && !ok) x.classList.add("wrong"); });
  const polite = ["Politeness formula", "Modern register", "Mixed register", "Greeting formula"].includes(tag);
  const who = ok ? "edgar" : polite ? guideOfEra(ex.era) : "quill";
  const expr = ok ? "happy" : polite ? (o.modern ? "angry" : "sad") : "sad";
  const praise = ["Splendid!", "Well done!", "Quite right!", "Bravo!", "Impeccable!"][Math.random() * 5 | 0];
  const show = ex.answer;
  const explain = ok ? (o.typo ? `Mind the small typo: ${esc(show)}` : o.msg ? esc(o.msg) : "")
    : o.modern ? `That is modern English! The ${esc(ex.era || "Victorian")} way: <b>${esc(show)}</b>` : `${ex.type === "match" ? "" : `Answer: <b>${esc(show)}</b><br>`}${esc(ex.rule || "")}`;
  const foot = $("#foot");
  foot.className = "foot " + (ok ? "ok" : "no");
  foot.innerHTML = `<div><div class="verdict">${ch(who, expr, ok ? "jump" : "shake")}<div><h3>${ok ? praise : o.quiet ? "Nearly!" : "Not quite"}</h3><p>${explain}</p>${!ok && tag && ex.type !== "match" ? `<span class="tag">${esc(tag)}</span>` : ""}</div></div><button class="btn ${ok ? "ok" : "bad"}" id="cont">Continue</button></div>`;
  if (ok && ex.type !== "place") chime([660, 880]);
  const bar = $(".bar span"); if (bar) bar.style.width = (L.right / L.total * 100) + "%";
  $("#cont").onclick = () => nextEx(); $("#cont").focus();
  save();
}
document.addEventListener("keydown", e => {
  if (!L || $("#sheet")) return;
  if (e.target.tagName === "TEXTAREA") return;
  if (/^[1-4]$/.test(e.key)) { const o = $$(".opt[data-opt]")[+e.key - 1]; o && o.click(); }
  if (e.key === "Enter") { const c = $("#cont") || $("#check"); if (c && !c.disabled) { e.preventDefault(); c.click(); } }
});

/* ---------- speech recognition ---------- */
let rec = null, onP = null, onF = null, onE = null, dictText = "";
function listenStart(partial, final, end) {
  onP = partial; onF = final; onE = end; dictText = "";
  if (dict) {
    dict.start().catch(e => { toast(e?.code === "not_granted" ? "Microphone refused: speaking exercises are turned off." : "Could not listen just now."); if (e?.code === "not_granted") dict = null; onE && onE(); });
    return;
  }
  if (SR) {
    rec = new SR(); rec.lang = "en-GB"; rec.interimResults = true; rec.maxAlternatives = 3;
    let best = "";
    rec.onresult = ev => { best = [...ev.results].map(r => r[0].transcript).join(" "); onP && onP(best); };
    rec.onerror = ev => { if (ev.error === "not-allowed") toast("Microphone refused: speaking exercises are turned off."); };
    rec.onend = () => { onF && onF(best.trim()); rec = null; };
    try { rec.start(); } catch { onE && onE(); }
  }
}
function listenStop() { if (dict) dict.stop().then(() => { const f = onF; onF = null; f && f(dictText.trim()); }).catch(() => {}); else rec?.stop(); }

/* ---------- end of lesson ---------- */
function finishLesson() {
  const o = L, perfect = o.firstWrong === 0, min = Math.max(1, Math.round((Date.now() - o.t0) / 60000));
  if (o.kind === "placement") return placementResult(o.placeScore || {});
  const acc = Math.round(100 * (o.total - o.firstWrong) / o.total);
  let xp = 0, lvUp = 0, passed = true, msg = "";
  if (o.kind === "practice") xp = o.id === "daily" && S.dailyDone === today() ? 0 : C.econ.practice;
  else if (o.kind === "legend") { const n = (S.attempts[o.id] || 0) + 1, E = C.econ; xp = n === 1 ? E.legendary : n === 2 ? Math.round(E.legendary / 2) : Math.round(E.legendary / 3); }
  else xp = xpFor(o.id, perfect);
  if (o.kind === "legend") { passed = acc >= C.econ.legendPass; if (passed && !S.legend[o.part]) { S.legend[o.part] = Date.now(); feedEvent("legend", o.part + 1); o.crowned = true; } if (!passed) { xp = 0; msg = `You need ${C.econ.legendPass}% for the crown. Try again: the exercises change every time.`; } }
  if (o.id === "daily" && passed) S.dailyDone = today();
  if (o.kind === "test") { passed = acc >= 70; if (passed) { if (o.id.startsWith("sectest")) { const t = C.parts[o.part].track, s = secOf(o.part), k = secKey(t, s); if (!S.tests[k]) feedEvent("section", C.tracks.findIndex(T => T.id === t) + 1 + (s - 1) * 100); S.tests[k] = 1; } else { if (!S.tests["p" + o.part]) feedEvent("part", o.part + 1); S.tests["p" + o.part] = 1; } } else { xp = 0; msg = "So close: get 70% right first time to pass. Review the Tips and try again."; } }
  if (passed) {
    if (o.kind !== "practice") { S.attempts[o.id] = (S.attempts[o.id] || 0) + 1; if (o.kind === "task") S.done[o.id] = 1; }
    if (o.crowned) setTimeout(() => confetti(true), 400);
    const d = day(), stBefore = streak(); d.tasks++; d.min += min;
    const stNow = streak(); if (stNow !== stBefore && [7, 30, 100].includes(stNow)) feedEvent("streak", stNow);
    if (xp && o.kind !== "practice" && S.potionMs > 0) { xp *= 2; o.doubled = true; S.potionMs = Math.max(0, S.potionMs - Math.max(30000, Date.now() - o.t0)); }
    lvUp = addXP(xp);
    evProgress(o, xp, perfect);
    if (perfect) S.events.push({ t: "perfect", at: Date.now() });
  }
  const newAch = checkAch();
  save();
  const P = C.parts[o.part];
  const say = o.kind === "task" ? (findRef(o.exs.find(e => e.ref && ITEMS[e.ref]?.kind === "s")?.ref) || ITEMS[`p${o.part}s0`]) : null;
  L = null;
  app.innerHTML = `<div class="lesson"><div class="done ${perfect && passed ? "glow" : ""}">${ch("edgar", passed ? "excited" : "sad", passed ? "bounce" : "shake")}
    <h1>${!passed ? "Almost there" : o.crowned ? "Legendary!" : o.kind === "legend" ? "Crown defended!" : o.id === "daily" ? "Daily practice done!" : o.kind === "practice" ? "Practice done!" : perfect ? "Flawless lesson!" : o.kind === "test" ? "Test complete!" : "Lesson complete!"}</h1>
    ${msg ? `<p>${esc(msg)}</p>` : ""}
    <div class="cards"><div class="card"><small>XP${o.doubled ? " ×2" : ""}</small><b>+${xp}</b></div><div class="card g"><small>Accuracy</small><b>${acc}%</b></div><div class="card f"><small>Time</small><b>${min} min</b></div></div>
    ${say && passed ? `<div class="today"><small>Say it to a friend today</small><p>${esc(P.sayToday)}</p><small style="font-weight:600">Instead of: ${esc(ITEMS[Object.keys(ITEMS).find(k => ITEMS[k].en === P.sayToday)]?.mod || "")}</small> <button class="say" data-say="${esc(P.sayToday)}" aria-label="Listen">${I.play}</button></div>` : ""}
    <button class="btn wide" id="next">Continue</button></div></div>`;
  $$("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));
  if (passed) planReminders();
  if (passed) { confetti(perfect); S.caw && S.eggs[21] ? caw() : chime(perfect ? [523, 659, 784, 1047] : [523, 659, 784]); }
  if (newAch.length) setTimeout(() => toast("Achievement: " + newAch.join(", ")), 600);
  $("#next").onclick = () => {
    tab = (o.kind === "legend" || o.id === "daily") && methOpen() ? "meth" : "path";
    const chest = o.kind === "test" && passed && !o.id.startsWith("sectest") && !S.chests[o.part] ? () => openChest(o.part) : null;
    if (lvUp) return levelUp(lvUp, chest);
    if (chest) return chest();
    render();
  };
}
function levelUp(l, after) {
  render();
  const piece = Object.entries(AVATAR.PIECES).find(([, p]) => p.src === "level" && p.at === l), egg = EGGS[l];
  sheet(`<div style="text-align:center">${ch("edgar", "proud", "bounce").replace('class="ch', 'style="width:170px;margin:0 auto" class="ch')}<h2>Level ${l}!</h2><p>Edgar straightens his top hat, proudly. +${C.econ.levelSov} sovereigns.</p>${piece ? `<div class="unlock">${AVATAR.svg({ ...S.avatar, eq: { ...S.avatar.eq, [piece[1].slot]: piece[0] } }, 84)}<p><b>New avatar item: ${esc(piece[1].name)}</b><br><span class="note">Wear it from your profile.</span></p></div>` : ""}${egg ? `<p class="egg">${esc(egg.t)}</p>` : ""}<div class="row"><button class="btn wide" id="ok">Splendid</button></div></div>`, s => $("#ok", s).onclick = () => { closeSheet(); after ? after() : render(); });
  confetti(true); chime([523, 659, 784, 1047, 1319]);
}

/* ---------- onboarding and placement ---------- */
let onbStep = 0;
function onboarding() {
  const steps = [
    () => `<div class="onb">${ch("edgar", "happy", "bounce")}<h1 class="brand">Methuselah</h1><p>From today's English to Victorian English, in 5-minute lessons. Edgar, the raven in the top hat, will be your guide.</p><button class="btn wide" id="n">Get started</button><button class="btn ghost wide" id="haveCode">I already have a progress code</button></div>`,
    () => `<div class="onb">${ch("ophelia", "neutral")}<h1 style="font-size:34px">What shall we call you?</h1><p>Lady Ophelia insists on proper introductions.</p><div class="field"><label for="nm">Your username</label><input id="nm" maxlength="24" autocomplete="nickname" value="${esc(S.name)}"></div><button class="btn wide" id="n" ${S.name ? "" : "disabled"}>Continue</button></div>`,
    () => `<div class="onb"><h1 style="font-size:34px">Make your portrait</h1><p>Friends will see it beside your name. You can change it, and add the pieces you earn, in your profile.</p><div id="avEd"></div><button class="btn wide" id="n">Continue</button></div>`,
    () => `<div class="onb">${ch("edgar", "thinking", "float")}<h1 style="font-size:34px">Daily goal</h1><p>How much XP a day? You can change it later in your profile.</p><div class="opts">${[[10, "Casual", "1 lesson"], [20, "Regular", "2 lessons"], [30, "Serious", "3 lessons"]].map(([v, n, d]) => `<button class="opt" data-goal="${v}" aria-pressed="${S.goal === v}"><b>${v} XP</b> · ${n} <span class="note">· ${d}</span></button>`).join("")}</div><button class="btn wide" id="n">Continue</button></div>`,
    () => `<div class="onb">${ch("quill", "happy")}<h1 style="font-size:34px">Where do you start?</h1><p>The placement test has 12 questions, from Victorian back to Old English. Get them right and you skip the early parts.</p><button class="btn wide" id="pl">Take the placement test</button><button class="btn ghost wide" id="zero">Start from scratch</button></div>`
  ];
  app.innerHTML = steps[onbStep]();
  $("#haveCode") && ($("#haveCode").onclick = importSheet);
  const n = $("#n");
  if (onbStep === 1) { const i = $("#nm"); i.focus(); i.oninput = () => { S.name = i.value.trim(); n.disabled = !S.name; }; i.onkeydown = e => { if (e.key === "Enter" && S.name) n.click(); }; /* braces: an on-handler that returns false cancels the key */ }
  if (onbStep === 2) { S.avatarSet = true; avatarEditor($("#avEd"), false); }
  if (onbStep === 3) $$("[data-goal]").forEach(b => b.onclick = () => { S.goal = +b.dataset.goal; $$("[data-goal]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  if (n) n.onclick = () => { onbStep++; save(); onboarding(); };
  if (onbStep === 4) {
    $("#zero").onclick = () => { S.placement = { date: today(), start: 0, zero: true }; S.onboarded = true; tab = "path"; save(); render(); };
    $("#pl").onclick = () => startLesson({ kind: "placement", id: "placement", part: 0, exs: C.placement.map(q => ({ type: "place", era: q.era, prompt: "", q: q.q, answer: q.answer, options: shuffle(q.options), tag: "", rule: "" })) });
  }
}
function placementResult(sc) {
  const v = sc.vic || 0, r = sc.ren || 0, start = v >= 4 ? 3 : v >= 3 ? 2 : v >= 2 ? 1 : 0, rstart = v >= 4 ? (r >= 4 ? 2 : r >= 3 ? 1 : 0) : 0;
  const skip = ps => ps.forEach(p => { for (let b = 0; b < NB; b++) for (let t = 0; t < NT; t++) S.done[tid(p, b, t)] = 1; S.tests["p" + p] = 1; S.chests[p] = 1; });
  skip(trackParts("vic").slice(0, start)); skip(trackParts("ren").slice(0, rstart));
  S.track = v >= 4 && r >= 2 ? "ren" : "vic";
  S.placement = { date: today(), start, rstart, score: sc }; S.onboarded = true; save(); L = null;
  const row = (n, k, tot) => `<div class="rrow"><span></span><div><b>${n}</b><small>${C.tracks.some(t => t.id === k) ? "Available now" : "Coming soon"}</small></div><b>${sc[k] || 0}/${tot}</b></div>`;
  app.innerHTML = `<div class="onb">${ch("edgar", start ? "excited" : "happy", "bounce")}<h1 style="font-size:34px">${S.track === "ren" ? `You start in the Renaissance, part ${rstart + 1}` : start ? `You start at part ${start + 1}` : "We start at the beginning"}</h1>
    <p>${start ? `Parts 1 to ${start} of the Victorian track were skipped. They stay open for review.` : "The Victorian track begins with part 1, Greetings and introductions."}${S.track === "ren" ? ` Your thou and thee are good too, so you begin in the Renaissance track${rstart ? `, where parts 1 to ${rstart} were skipped as well` : ""}. Switch tracks at the top of the path whenever you like.` : " The Renaissance, Middle English and Old English tracks are open too: switch tracks at the top of the path."}</p>
    <div class="rank">${row("Victorian", "vic", 4)}${row("Renaissance", "ren", 4)}${row("Middle English", "med", 2)}${row("Old English", "old", 2)}</div>
    <button class="btn wide" id="go">Go to the path</button></div>`;
  $("#go").onclick = () => { tab = "path"; render(); };
}

/* ---------- Words ---------- */
const ipaHtml = s => esc(s || "").replace(/θ/g, '<u title="voiceless th">θ</u>').replace(/ð/g, '<u title="voiced th">ð</u>');
const bars = n => `<span class="str" aria-label="Strength ${n} of 4">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
let vq = "", vf = "all", vera = "all";
function viewVocab() {
  const ids = Object.keys(S.cards);
  const nWeak = weakIds().length;
  shell(`<div class="vhead"><h1>Words</h1><button class="btn" id="weak" ${nWeak ? "" : "disabled"}>Practise weak words${nWeak ? ` (${nWeak})` : ""}</button></div>
    <div class="search"><input id="vq" type="search" placeholder="Search archaic or modern English" value="${esc(vq)}" aria-label="Search"><select id="vera" aria-label="Era"><option value="all">All eras</option>${C.tracks.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}</select>
    <select id="vf" aria-label="Strength"><option value="all">All strengths</option><option value="weak">Weak (1–2)</option><option value="strong">Strong (3–4)</option></select></div>
    <p class="note">${ids.length} words and phrases learned · British pronunciation (en-GB)</p><div class="vlist" id="vlist"></div>`);
  $("#vf").value = vf; $("#vera").value = vera;
  const draw = () => {
    const q = norm(vq);
    const list = ids.map(id => ITEMS[id]).filter(Boolean).filter(it => (!q || norm(it.en + " " + it.mod).includes(q)) && (vera === "all" || it.track === vera) && (vf === "all" || (vf === "weak" ? strength(it.id) <= 2 : strength(it.id) >= 3)))
      .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "w" ? -1 : 1) || a.en.localeCompare(b.en));
    $("#vlist").innerHTML = list.length ? list.map(it => `<button class="vrow" data-card="${it.id}"><span class="say" data-say="${esc(it.en)}" role="button" aria-label="Listen">${I.play}</span><span><b>${esc(it.en)}</b>${it.ipa ? ` <span class="ipa">/${ipaHtml(it.ipa)}/</span>` : ""}<small>${esc(it.mod)}</small></span>${bars(strength(it.id))}</button>`).join("")
      : `<div class="empty">${ch("edgar", "thinking")}${ids.length ? "Nothing found." : "Words appear here the first time you meet them in a lesson."}</div>`;
    $$("#vlist [data-say]").forEach(b => b.onclick = e => { e.stopPropagation(); speak(b.dataset.say); });
    $$("#vlist [data-card]").forEach(b => b.onclick = () => vocabCard(b.dataset.card));
  };
  $("#vq").oninput = e => { vq = e.target.value; draw(); };
  $("#vf").onchange = e => { vf = e.target.value; draw(); };
  $("#vera").onchange = e => { vera = e.target.value; draw(); };
  $("#weak").onclick = () => startLesson({ kind: "practice", id: "practice", part: 0, exs: buildPractice() });
  draw();
}
function vocabCard(id) {
  const it = ITEMS[id], c = S.cards[id];
  const head = it.en.replace(/^to /, "").split(" ")[0].toLowerCase();
  const ex = it.kind === "w" ? ALL_SENTS.filter(s => s.track === it.track && new RegExp("\\b" + head.replace(/[^a-z]/g, "") + "\\b", "i").test(s.en)).slice(0, 3) : [];
  sheet(`<small class="note">${esc(TRK(it.track).name)} era · ${esc(TRK(it.track).period)}</small><h2 style="font-size:40px">${esc(it.en)}</h2>
    ${it.ipa ? `<p class="ipa" style="font-size:22px">/${ipaHtml(it.ipa)}/ ${/[θð]/.test(it.ipa) ? '<span class="note">· th highlighted</span>' : ""}</p>` : ""}
    <div class="row" style="margin-top:4px"><button class="say" data-say="${esc(it.en)}" aria-label="Listen">${I.play}</button><button class="say slow" data-slow="${esc(it.en)}" aria-label="Listen slowly">${I.slow}</button>${bars(strength(id))}</div>
    <div class="tip"><b>Modern English</b><p>${esc(it.mod)}</p></div>
    ${ex.length ? `<div class="tip"><b>In the lessons</b>${ex.map(s => `<p><i>${esc(s.en)}</i> — ${esc(s.mod)}</p>`).join("")}</div>` : ""}
    <p class="note">Next review: ${c.due <= today() ? "today" : esc(c.due.split("-").reverse().join("/"))}</p><div class="row"><button class="btn wide" id="ok">Close</button></div>`, s => {
    $$("[data-say]", s).forEach(b => b.onclick = () => speak(b.dataset.say)); $$("[data-slow]", s).forEach(b => b.onclick = () => speak(b.dataset.slow, true)); $("#ok", s).onclick = closeSheet;
  });
}

/* ---------- Leagues ---------- */
function viewLeague() {
  const wk = weekKey(), mine = S.weekXP[wk] || 0, Lg = C.leagues[S.league];
  const people = [{ me: true, name: S.name, weekXP: mine, league: S.league, level: levelInfo().L, streak: streak(), avatar: S.avatar }, ...visibleOthers().filter(o => o.week === wk)].sort((a, b) => b.weekXP - a.weekXP);
  const shieldCol = ["#8d7480", "#9aa3ad", "#b87333", "#7d8a96", "#c79328", "#2f9e6b", "#8b2e48"];
  shell(`<div class="vhead"><h1>${esc(Lg.name)} league</h1></div>
    <div class="lg">${C.leagues.map((l, i) => `<div class="shield ${i === S.league ? "me" : ""}"><svg viewBox="0 0 24 28"><path d="M12 1 2 5v8c0 6 4.5 11 10 14 5.5-3 10-8 10-14V5z" fill="${i <= S.league ? shieldCol[i] : "#e3dee6"}"/><text x="12" y="17" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${i + 1}</text></svg>${esc(l.name)}</div>`).join("")}</div>
    <div class="hero" style="grid-template-columns:minmax(0,1fr)"><div><b style="font-size:28px">${mine} XP</b> this week<div class="goal"><span style="width:${Lg.up ? Math.min(100, mine / Lg.up * 100) : 100}%"></span></div>
    <p>${Lg.up ? (mine >= Lg.up ? "Goal reached: you move up on Sunday!" : `${Lg.up - mine} XP to move up.`) : "Top league: earn 120 XP to stay."} ${Lg.stay ? `Minimum to stay: ${Lg.stay} XP.` : "Nobody drops out of this league."} The season closes on Sunday (${daysLeftInWeek()} day${daysLeftInWeek() === 1 ? "" : "s"} left).</p></div></div>
    ${S.league === C.leagues.length - 1 ? `<div class="wotd"><div class="grow"><b style="font-size:18px">Endless seasons</b><small>Seasons in a row: ${S.methRun || 0} · Best run: ${S.methBest || 0} · Trophies: ${S.methSeasons || 0}</small></div><span style="color:var(--coin)">${I.trophy}</span></div>` : ""}
    <h2 class="sec">This week's ranking</h2><div class="rank">${people.map((p, i) => `<div class="rrow av ${p.me ? "me" : ""}"><b>${i + 1}</b>${AVATAR.svg(p.avatar, 44, "")}<div><b>${esc(p.name || "Anonymous")}${p.me ? " (you)" : ""}</b><small>${esc(C.leagues[p.league]?.name || "")} · level ${+p.level || 1} · ${+p.streak || 0}-day streak</small></div><b>${+p.weekXP || 0} XP</b></div>`).join("")}</div>
    <p class="note" style="margin-top:12px">${leagueCol ? "Every friend who opens the app joins this ranking. Promotion goes by XP goal, not by position." : "The ranking with friends appears when the app runs inside host with the shared database. Here it only shows you."}</p>`);
}

/* ---------- Seasonal events ---------- */
// An event runs from its "from" to its "to" date (inclusive) every year; one that crosses the new year belongs to the year it starts.
function eventWindow(E, d = today()) {
  const y = +d.slice(0, 4);
  for (const sy of [y, y - 1]) {
    const s = `${sy}-${E.from}`, e = `${E.to < E.from ? sy + 1 : sy}-${E.to}`;
    if (d >= s && d <= e) return { s, e, key: `${E.id}-${sy}` };
  }
  return null;
}
function activeEvent(d = today()) { for (const E of C.events) { const w = eventWindow(E, d); if (w) return { ...E, ...w }; } return null; }
function nextEvent() { for (let i = 1; i <= 366; i++) { const d = addDays(today(), i), E = activeEvent(d); if (E && E.s === d) return { E, days: i }; } return null; }
function evState(E) { return S.evt[E.key] ||= { lessons: 0, xp: 0, perfect: 0, legend: 0, words: 0, days: {}, claimed: {} }; }
const evVal = (st, k) => k === "days" ? Object.keys(st.days).length : st[k] || 0;
// Called when a lesson or practice is passed during an event.
function evProgress(o, xp, perfect) {
  const E = activeEvent(); if (!E) return;
  const st = evState(E);
  st.lessons++; st.xp += xp; st.days[today()] = 1;
  if (perfect && o.kind !== "practice") st.perfect++;
  if (o.kind === "legend") st.legend++;
  st.words += new Set(o.exs.map(e => e.ref).filter(r => r && ITEMS[r])).size;
}
function viewEvent() {
  const E = activeEvent();
  if (!E) { tab = "path"; return viewPath(); }
  const st = evState(E), left = diffDays(today(), E.e) + 1, piece = AVATAR.PIECES[E.piece], got = !!S.evPieces[E.piece];
  const allDone = E.missions.every(m => evVal(st, m.k) >= m.n);
  shell(`<div class="evhero" style="background:linear-gradient(135deg,${E.col[0]},${E.col[1]})">${ch(E.who, "happy", "float")}<div><small>Seasonal event · ${left} day${left === 1 ? "" : "s"} left</small><h1>${esc(E.name)}</h1><p>${esc(E.intro)}</p></div></div>
    <h2 class="sec">Missions</h2>
    <div class="missions">${E.missions.map((m, i) => { const v = Math.min(m.n, evVal(st, m.k)), done = v >= m.n, cl = st.claimed[i]; return `<div class="mission ${done ? "ok" : ""}"><div class="grow"><b>${esc(m.t)}</b><div class="lvl"><span style="width:${100 * v / m.n}%"></span></div><small class="note">${v}/${m.n}</small></div>${cl ? `<span class="claimed">${I.check || "✓"} ${C.econ.eventMission}</span>` : `<button class="btn sm" data-claim="${i}" ${done ? "" : "disabled"}>${I.coin} ${C.econ.eventMission}</button>`}</div>`; }).join("")}</div>
    <h2 class="sec">Exclusive piece</h2>
    <div class="wotd evprize"><div>${AVATAR.svg({ ...AVATAR.clean(S.avatar), eq: { [piece.slot]: E.piece } }, 96, piece.name)}</div><div class="grow"><b style="font-size:20px">${esc(piece.name)}</b><small>${got ? "It is yours, and it never leaves you." : allDone ? "Every mission is done: claim your piece!" : "Finish every mission to earn it. It is never sold in the shop."}</small></div>
      ${got ? `<button class="btn ghost" id="wear">Wear it</button>` : `<button class="btn" id="prize" ${allDone ? "" : "disabled"}>Claim</button>`}</div>
    <p class="note" style="margin:14px 0 30px">Only lessons and practice done during the event count. Missed it? ${esc(E.name)} comes back every year.</p>`);
  $$("[data-claim]").forEach(b => b.onclick = () => { const i = +b.dataset.claim; if (st.claimed[i]) return; st.claimed[i] = 1; earn(C.econ.eventMission, "event " + E.name); save(); chime([523, 784]); render(); });
  $("#prize") && ($("#prize").onclick = () => {
    S.evPieces[E.piece] = Date.now(); S.avatar = AVATAR.clean(S.avatar); S.avatar.eq[piece.slot] = E.piece; feedEvent("event", C.events.findIndex(x => x.id === E.id) + 1);
    const got2 = checkAch(); save(); confetti(true); chime([523, 659, 784, 1047]); render(); toast(`${piece.name} is yours, and you are wearing it`); if (got2.length) setTimeout(() => toast("Achievement: " + got2.join(", ")), 900);
  });
  $("#wear") && ($("#wear").onclick = () => wardrobe());
}
// The first visit during an event shows its invitation once.
function eventWelcome() {
  const E = activeEvent(); if (!E || S.evSeen === E.key || $("#sheet")) return;
  S.evSeen = E.key; save();
  sheet(`<div style="text-align:center">${ch(E.who, "excited", "bounce").replace('class="ch', 'style="width:120px;margin:0 auto" class="ch')}<small class="note">Seasonal event · until ${esc(E.e.split("-").reverse().join("/"))}</small><h2>${esc(E.name)}</h2><p>${esc(E.intro)}</p>
    <div class="row"><button class="btn wide" id="ok">See the missions</button><button class="btn ghost" id="later">Later</button></div></div>`, s => { $("#ok", s).onclick = () => { closeSheet(); tab = "event"; render(); scrollTo(0, 0); }; $("#later", s).onclick = closeSheet; });
}

/* ---------- Methuselah mode ---------- */
function viewMeth() {
  if (!methOpen()) { tab = "path"; return viewPath(); }
  const top = S.league === C.leagues.length - 1, doneToday = S.dailyDone === today();
  const crowns = Object.keys(S.legend).length;
  shell(`<div class="methhero">${ch("edgar", "proud", "float")}<div><small>The cycle never ends</small><h1>Methuselah mode</h1><p>You have finished every track. From here on: legendary levels, daily practice from every era and endless league seasons.</p></div></div>
    <h2 class="sec">Daily practice</h2>
    <div class="wotd"><div class="grow"><b style="font-size:20px">${doneToday ? "Done for today" : "Today's practice"}</b><small>12 exercises from your weakest words and latest mistakes, from all ${C.tracks.length} eras. ${doneToday ? "Come back tomorrow for a new one; you can still play it, without XP." : C.econ.practice + " XP, once a day."}</small></div><button class="btn ${doneToday ? "ghost" : ""}" id="daily">${doneToday ? "Play again" : "Start"}</button></div>
    <h2 class="sec">Legendary levels · ${crowns}/${C.parts.length} crowns</h2>
    ${C.tracks.map(T => `<div class="legrow"><b>${esc(T.name)}</b><div>${trackParts(T.id).map(p => `<button class="leg ${S.legend[p] ? "won" : ""}" data-legend="${p}" ${legendOpen(p) ? "" : "disabled"} aria-label="${esc(T.name)} part ${localPart(p) + 1}${S.legend[p] ? ", crown earned" : ""}">${I.crown}<small>${localPart(p) + 1}</small></button>`).join("")}</div></div>`).join("")}
    <p class="note">Each crown: 12 hard exercises, no Tips, ${C.econ.legendPass}% to pass. ${C.econ.legendary} XP the first time, then half, then a third.</p>
    <h2 class="sec">Endless seasons</h2>
    <div class="wotd"><div class="grow"><b style="font-size:20px">${top ? "You are in the Methuselah league" : `${esc(C.leagues[S.league].name)} league`}</b><small>${top ? `Earn ${C.leagues[S.league].stay} XP each week to hold it; miss it and you drop a league. Every season held earns a trophy.` : "Reach the Methuselah league, the last one, to start collecting season trophies."}</small>
      <div class="trophies" aria-label="${S.methSeasons || 0} season trophies">${Array.from({ length: Math.min(S.methSeasons || 0, 30) }, () => I.trophy).join("") || '<small class="note">No trophies yet.</small>'}</div>
      <small>Seasons in a row: <b>${S.methRun || 0}</b> · Best run: <b>${S.methBest || 0}</b> · Total: <b>${S.methSeasons || 0}</b></small></div></div>
    <h2 class="sec">Seasonal events</h2>
    <div class="wotd"><div class="grow">${(() => { const A = activeEvent(), N = nextEvent(); return A ? `<b style="font-size:20px">${esc(A.name)} is on now</b><small>Missions and an exclusive piece until ${esc(A.e.split("-").reverse().join("/"))}.</small>` : N ? `<b style="font-size:20px">Next: ${esc(N.E.name)}</b><small>Starts in ${N.days} day${N.days === 1 ? "" : "s"}.</small>` : ""; })()}<small>${C.events.map(e => `${esc(e.name)} (${e.from.split("-").reverse().join("/")})`).join(" · ")}</small></div>${activeEvent() ? `<button class="btn" data-event>Missions</button>` : ""}</div>
    <p class="note" style="margin:14px 0 30px">New sections and eras arrive in updates and appear at the end of each track. Your streak still counts only lessons and practice.</p>`);
  $$("[data-event]").forEach(b => b.onclick = () => { tab = "event"; render(); scrollTo(0, 0); });
  $("#daily").onclick = () => startLesson({ kind: "practice", id: "daily", part: 0, exs: buildDaily() });
  $$("[data-legend]").forEach(b => b.onclick = () => openLegend(+b.dataset.legend));
}
// The first time every track is finished, Edgar announces Methuselah mode.
function methWelcome() {
  if (S.methSeen || !methOpen()) return;
  S.methSeen = true; save();
  sheet(`<div style="text-align:center">${ch("edgar", "proud", "bounce").replace('class="ch', 'style="width:130px;margin:0 auto" class="ch')}<h2>Welcome to Methuselah mode</h2>
    <p>Thou hast finished every track! The journey never ends: earn legendary crowns, keep a daily practice from every era, and hold the Methuselah league season after season.</p>
    <div class="row"><button class="btn wide" id="ok">Enter</button></div></div>`, s => $("#ok", s).onclick = () => { closeSheet(); tab = "meth"; render(); scrollTo(0, 0); });
  confetti(true);
}

/* ---------- Shop ---------- */
// Stock renews each day: two common pieces, one rare and one epic, drawn from the pieces you do not own yet.
// One potion may be bought per day; up to two streak freezes can be stored. Level and league pieces are never sold.
function shopStock() {
  const r = rng("shop" + today()), out = [];
  for (const [rar, n] of [["common", 2], ["rare", 1], ["epic", 1]]) out.push(...shuffle(Object.keys(AVATAR.PIECES).filter(id => AVATAR.PIECES[id].src === "shop" && AVATAR.PIECES[id].rarity === rar && !(S.owned[id] < +parse(today()))), r).slice(0, n));
  return out;
}
function buy(what, price, done) {
  if (sov() < price) return toast(`You need ${price - sov()} more sovereigns`);
  sheet(`<h2>Buy ${esc(what)}?</h2><p>It costs <b>${price} sovereigns</b>. You have ${sov()}.</p><div class="row"><button class="btn wide" id="y">Buy</button><button class="btn ghost" id="n">Not now</button></div>`, s => {
    $("#n", s).onclick = closeSheet;
    $("#y", s).onclick = () => { earn(-price, "shop: " + what); done(); save(); closeSheet(); chime([523, 784]); render(); };
  });
}
function viewShop() {
  const A = AVATAR, E = C.econ, stock = shopStock(), boughtPotion = S.potionDay === today();
  const nextDay = (() => { const m = Math.max(1, Math.round((parse(addDays(today(), 1)) - Date.now()) / 60000)); return m >= 60 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : m + " min"; })();
  const rarity = { common: "Common", rare: "Rare", epic: "Epic" };
  const recent = S.ledger.slice(-8).reverse();
  shell(`<div class="vhead"><h1>Shop</h1><span class="purse">${I.coin}<b>${sov()}</b></span></div>
    <div class="quill">${ch("edgar", "happy", "float")}<div><p>Fresh stock every day. Today's runs out in ${nextDay}.</p><small class="note">Level and league pieces are never sold: those you earn.</small></div></div>
    <h2 class="sec">Today's pieces</h2>
    ${stock.length ? `<div class="shopgrid">${stock.map(id => { const p = A.PIECES[id], pr = A.PRICE[p.rarity]; return `<div class="ware ${p.rarity}">${A.svg({ ...A.clean(S.avatar), eq: { [p.slot]: id } }, 96, p.name)}<span class="rar">${rarity[p.rarity]}</span><b>${esc(p.name)}</b>${S.owned[id] ? `<button class="btn sm ghost" data-own="${id}">Owned · wear</button>` : `<button class="btn sm" data-buy="${id}" ${sov() < pr ? "disabled" : ""}>${I.coin} ${pr}</button>`}</div>`; }).join("")}</div>`
      : `<p class="note">You own every piece in the shop. Bravo! New ones arrive with updates.</p>`}
    <h2 class="sec">Supplies</h2>
    <div class="rank">
      <div class="supply">${I.potion}<div class="grow"><b>Double XP potion</b><small class="note">Doubles the XP of lessons and tests for ${E.potionMin} minutes of lesson time (not sovereigns). Drinking another adds time; XP is never more than double. One purchase a day.</small>
        <small class="note">${S.potions.length ? `You have ${S.potions.length}: ${S.potions.map(m => m + " min").join(", ")}` : "You have none."}${S.potionMs > 0 ? ` · Active: ${potionLeft()} min left` : ""}</small></div>
        <div class="col">${S.potions.length ? `<button class="btn sm ok" id="drink">Drink</button>` : ""}<button class="btn sm" id="bPotion" ${boughtPotion || sov() < E.potionPrice ? "disabled" : ""}>${boughtPotion ? "Sold out today" : `${I.coin} ${E.potionPrice}`}</button></div></div>
      <div class="supply">${I.ice}<div class="grow"><b>Streak freeze</b><small class="note">Protects your streak for one day without study. It is used by itself. You can store ${E.freezeMax}.</small><small class="note">Stored: ${S.freezes}/${E.freezeMax}</small></div>
        <div class="col"><button class="btn sm" id="bFreeze" ${S.freezes >= E.freezeMax || sov() < E.freezePrice ? "disabled" : ""}>${S.freezes >= E.freezeMax ? "Full" : `${I.coin} ${E.freezePrice}`}</button></div></div>
    </div>
    <h2 class="sec">Ledger</h2>
    ${recent.length ? `<div class="rank ledger">${recent.map(t => `<div><span>${esc(String(t.why || "").replace(/^shop: /, "Bought: "))}</span><b class="${t.v < 0 ? "neg" : ""}">${t.v > 0 ? "+" : ""}${t.v}</b></div>`).join("")}</div>` : `<p class="note">Nothing yet. Chests, levels and leagues pay in sovereigns.</p>`}
    <p class="note" style="margin:10px 0 30px">Sovereigns come from chests, levels, leagues and friends' gifts. They cannot be bought with money.</p>`);
  $$("[data-buy]").forEach(b => b.onclick = () => { const id = b.dataset.buy, p = A.PIECES[id]; buy(p.name, A.PRICE[p.rarity], () => { S.owned[id] = Date.now(); S.avatar = A.clean(S.avatar); S.avatar.eq[p.slot] = id; S.avatarSet = true; toast(`${p.name} is yours, and you are wearing it`); }); });
  $$("[data-own]").forEach(b => b.onclick = () => wardrobe());
  $("#bPotion").onclick = () => buy("Double XP potion", E.potionPrice, () => { S.potions.push(E.potionMin); S.potionDay = today(); });
  $("#bFreeze").onclick = () => buy("Streak freeze", E.freezePrice, () => { S.freezes++; });
  $("#drink") && ($("#drink").onclick = () => { const m = S.potions.shift(); S.potionMs += m * 60000; save(); confetti(false); toast(`Double XP for ${potionLeft()} minutes of lessons`); render(); });
}

/* ---------- Avatar editor ---------- */
function avatarEditor(box, pieces) {
  const A = AVATAR;
  const draw = focusSel => {
    const a = S.avatar = A.clean(S.avatar), un = unlockedPieces();
    const sw = (key, cols, label) => `<div class="avrow"><span>${label}</span><div>${cols.map((c, i) => `<button class="sw" style="background:${c}" data-k="${key}" data-v="${i}" aria-label="${label} ${i + 1}" aria-pressed="${a[key] === i}"></button>`).join("")}</div></div>`;
    const op = (key, names, label) => `<div class="avrow"><span>${label}</span><div>${names.map((n, i) => `<button class="pill" data-k="${key}" data-v="${i}" aria-pressed="${a[key] === i}">${esc(n)}</button>`).join("")}</div></div>`;
    const need = p => p.src === "event" ? `${(C.events.find(e => e.id === p.ev) || {}).name || "Event"}` : p.src === "shop" ? `Shop · ${A.PRICE[p.rarity]}` : p.src === "level" ? `Level ${p.at}` : `${C.leagues[p.at].name} league`;
    let h = `<div class="avprev">${A.svg(a, 150, "Your avatar")}</div>` + sw("skin", A.SKIN, "Skin") + op("face", A.FACES, "Face") + op("hair", A.HAIRS, "Hair") + sw("hairCol", A.HAIRC, "Hair colour") + op("outfit", A.OUTFIT.map(o => o.name), "Outfit") + sw("bg", A.BG, "Background");
    if (pieces) h += `<p class="note" style="margin-top:14px">Pieces come from levels (one every 5 levels), from leagues (two for each league you reach), from the shop and from seasonal events. They never leave you, even if you drop a league.</p>` + A.SLOTS.map(([slot, label]) => {
      const ps = Object.entries(A.PIECES).filter(([, p]) => p.slot === slot).sort(([x, p], [y, q]) => (un.includes(y) - un.includes(x)) || ((p.src === "level" ? p.at : p.at * 8) - (q.src === "level" ? q.at : q.at * 8)));
      return `<div class="avrow col"><span>${label}</span><div class="pieces"><button class="piece" data-slot="${slot}" data-id="" aria-pressed="${!a.eq[slot]}"><span class="none"></span><small>None</small></button>${ps.map(([id, p]) => {
        const ok = un.includes(id);
        return `<button class="piece ${ok ? "" : "locked"}" data-slot="${slot}" data-id="${id}" aria-pressed="${a.eq[slot] === id}" aria-label="${esc(p.name)}${ok ? "" : ", locked: " + need(p)}">${A.svg({ ...a, eq: { [slot]: id } }, 64, "")}<small>${ok ? esc(p.name) : I.lock + need(p)}</small></button>`;
      }).join("")}</div></div>`;
    }).join("");
    box.innerHTML = h;
    $$("[data-k]", box).forEach(b => b.onclick = () => { S.avatar[b.dataset.k] = +b.dataset.v; save(); draw(`[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`); });
    $$("[data-slot]", box).forEach(b => b.onclick = () => {
      const id = b.dataset.id, slot = b.dataset.slot;
      if (id && !un.includes(id)) return toast(A.PIECES[id].src === "event" ? `${A.PIECES[id].name}: finish every mission of ${need(A.PIECES[id])} (it comes back every year)` : A.PIECES[id].src === "shop" ? `${A.PIECES[id].name}: sold in the shop for ${A.PRICE[A.PIECES[id].rarity]} sovereigns, when it is in stock` : `${A.PIECES[id].name}: unlocks at ${need(A.PIECES[id])}`);
      if (id) S.avatar.eq[slot] = id; else delete S.avatar.eq[slot];
      save(); draw(`[data-slot="${slot}"][data-id="${id}"]`);
    });
    if (focusSel) $(focusSel, box)?.focus();
  };
  draw();
}
function wardrobe() {
  sheet(`<h2>Your avatar</h2><div id="avEd"></div><div class="row"><button class="btn wide" id="ok">Done</button></div>`, s => {
    S.avatarSet = true; avatarEditor($("#avEd", s), true);
    $("#ok", s).onclick = () => { closeSheet(); const got = checkAch(); save(); render(); if (got.length) toast("Achievement: " + got.join(", ")); };
  });
}

/* ---------- Friends ---------- */
// Everything below reads other people's profiles from the shared database: values are clamped, looked up or escaped.
const clip = (v, n = 24) => String(v ?? "").slice(0, n);
const num = v => (Number.isFinite(+v) ? +v : 0);
const obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const arr = v => (Array.isArray(v) ? v : []);
const GIFT = 5;
const REACTS = ["Bravo!", "Huzzah!", "Splendid!"];
const hiddenPair = o => !!S.blocked[o.id] || !!obj(o.blocked)[uid]; // a block hides both people from each other
function visibleOthers() { return others.filter(o => o.id !== uid && !hiddenPair(o)); }
// Following is one-way. A follow ends if the other person removed you as a follower after you followed.
function iFollow(id) { const at = num(S.following[id]), o = others.find(x => x.id === id); return at > 0 && !(o && num(obj(o.removed)[uid]) > at); }
function followsMe(o) { const at = num(obj(o.following)[uid]); return at > 0 && !(num(S.removed[o.id]) > at); }
function mutualIds() { return visibleOthers().filter(o => iFollow(o.id) && followsMe(o)).map(o => o.id); }
const giftedToday = () => S.giftsOut.some(g => fmt(new Date(g.at)) === today());
let pendingInvite = (location.hash.match(/[#&]add=([A-Z0-9]{6})\b/i) || [])[1]?.toUpperCase() || "";


function onOthers() {
  let changed = false;
  for (const id of Object.keys(S.following)) if (!iFollow(id)) { delete S.following[id]; changed = true; }
  for (const o of others) {
    if (o.id === uid || hiddenPair(o)) continue;
    for (const g of arr(o.gifts)) {
      if (!g || g.to !== uid || typeof g.id !== "string" || S.giftsIn[g.id]) continue;
      const v = Math.min(GIFT, Math.max(0, Math.floor(num(g.v)))); if (!v) continue;
      S.giftsIn[clip(g.id, 40)] = { from: o.id, name: clip(o.name), v, at: num(g.at) || Date.now() };
      earn(v, "gift from " + clip(o.name)); toast(`${clip(o.name) || "A friend"} sent you ${v} sovereigns`); changed = true;
    }
  }
  if (checkAch().length) changed = true;
  if (changed) save();
  if (pendingInvite && others.length && S.onboarded) { const code = pendingInvite; const o = visibleOthers().find(x => clip(x.code, 6).toUpperCase() === code); if (o && !bgWait) { pendingInvite = ""; tab = "friends"; render(); return personSheet(o.id); } }
  if (!L && !$("#sheet") && (tab === "leagues" || tab === "friends" || changed)) bgRender();
}
function follow(id, on) {
  if (on) S.following[id] = Date.now(); else delete S.following[id];
  const got = checkAch(); save(); render(); if (got.length) toast("Achievement: " + got.join(", "));
}
function gift(id) {
  const o = others.find(x => x.id === id); if (!o || !uid) return;
  if (!mutualIds().includes(id)) return toast("Gifts go to friends: people who follow you back");
  if (giftedToday()) return toast("One gift a day. Try again tomorrow");
  if (sov() < GIFT) return toast(`You need ${GIFT} sovereigns to send a gift`);
  earn(-GIFT, "gift to " + clip(o.name));
  S.giftsOut.push({ id: uid.slice(0, 8) + "-" + Date.now().toString(36), to: id, v: GIFT, at: Date.now() });
  if (S.giftsOut.length > 20) S.giftsOut = S.giftsOut.slice(-20);
  save(); toast(`You sent ${GIFT} sovereigns to ${clip(o.name)}`); render();
}
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " d ago"; };
function eventText(e) {
  const v = num(e.v);
  switch (e.k) {
    case "level": return `reached level ${v}`;
    case "league": return `moved up to the ${esc(C.leagues[Math.min(6, Math.max(0, v))].name)} league`;
    case "part": { const P = C.parts[v - 1]; return P ? `completed part ${localPart(v - 1) + 1} of the ${esc(TRK(P.track).name)} track` : ""; }
    case "section": { const T = C.tracks[(v % 100) - 1]; return T ? `completed section ${Math.floor(v / 100) + 1} of the ${esc(T.name)} track` : ""; }
    case "streak": return `kept a ${v}-day streak`;
    case "legend": { const P = C.parts[v - 1]; return P ? `earned the legendary crown in part ${localPart(v - 1) + 1} of the ${esc(TRK(P.track).name)} track` : ""; }
    case "event": { const E = C.events[v - 1]; return E ? `finished every mission of ${esc(E.name)}` : ""; }
    case "season": return `held the Methuselah league for ${v} season${v === 1 ? "" : "s"} in a row`;
    case "ach": return `earned the achievement \u201c${esc(clip(e.v, 40))}\u201d`;
    default: return "";
  }
}
function buildFeed() {
  const people = [{ id: uid || "me", me: true, ...publicProfile(), feed: S.feed }, ...visibleOthers().filter(o => iFollow(o.id))];
  const all = [{ id: uid || "me", reacts: S.reacts }, ...visibleOthers()];
  const items = [];
  for (const p of people) for (const e of arr(p.feed).slice(-40)) {
    if (!e || typeof e.id !== "string" || !eventText(e)) continue;
    const key = p.id + "|" + clip(e.id, 40), counts = [0, 0, 0];
    for (const q of all) { const r = obj(q.reacts)[key]; if (r === 0 || r === 1 || r === 2) counts[r]++; }
    items.push({ p, e, key, counts, at: num(e.at) });
  }
  return items.sort((a, b) => b.at - a.at).slice(0, 40);
}
function react(key, r) {
  if (S.reacts[key] === r) delete S.reacts[key]; else { delete S.reacts[key]; S.reacts[key] = r; }
  const ks = Object.keys(S.reacts); if (ks.length > 150) ks.slice(0, ks.length - 150).forEach(k => delete S.reacts[k]);
  save(); render();
}
const personRow = (o, action) => `<div class="frow"><button class="fwho" data-person="${esc(o.id)}">${AVATAR.svg(o.avatar, 48, "")}<span><b>${esc(clip(o.name) || "Anonymous")}</b><small>${esc(C.leagues[Math.min(6, Math.max(0, num(o.league)))].name)} · level ${Math.max(1, num(o.level))} · ${num(o.streak)}-day streak</small></span></button>${action || ""}</div>`;
let fq = "";
function viewFriends() {
  const vis = visibleOthers();
  const mutual = vis.filter(o => iFollow(o.id) && followsMe(o)), following = vis.filter(o => iFollow(o.id) && !followsMe(o)), followers = vis.filter(o => followsMe(o) && !iFollow(o.id));
  const blocked = others.filter(o => S.blocked[o.id]);
  const gifts = Object.values(S.giftsIn).filter(g => Date.now() - num(g.at) < 7 * 864e5).sort((a, b) => b.at - a.at).slice(0, 3);
  const gDone = giftedToday();
  const feed = buildFeed();
  shell(`<div class="vhead"><h1>Friends</h1></div>
    ${!S.avatarSet ? `<div class="wotd avprompt">${AVATAR.svg(S.avatar, 56, "")}<div class="grow"><b>Make your portrait</b><small>Friends see it beside your name.</small></div><button class="btn" id="mkAv">Make it</button></div>` : ""}
    <div class="addf"><label for="fq"><b>Add a friend</b></label><div class="search"><input id="fq" placeholder="Username or invite code" value="${esc(fq)}" autocomplete="off"></div><div id="fres" class="rank"></div>
    <p class="note">Your invite code: <b class="code">${esc(S.code)}</b> <button class="link" id="copyInv">Copy invite</button></p></div>
    ${cloudOn() ? groupCard() : leagueCol ? "" : `<p class="note">Friends appear when you are online. Here you only see yourself.</p>`}
    ${gifts.length ? `<div class="rank" style="margin-top:12px">${gifts.map(g => `<div class="giftin">${I.gift}<span><b>${esc(g.name || "A friend")}</b> sent you ${num(g.v)} sovereigns · ${ago(g.at)}</span></div>`).join("")}</div>` : ""}
    <h2 class="sec">Friends ${mutual.length ? `(${mutual.length})` : ""}</h2>
    ${mutual.length ? `<div class="rank">${mutual.map(o => personRow(o, `<button class="btn ghost sm" data-gift="${esc(o.id)}" ${gDone || sov() < GIFT ? "disabled" : ""} aria-label="Send ${GIFT} sovereigns to ${esc(clip(o.name))}">${I.gift}${GIFT}</button>`)).join("")}</div><p class="note">${gDone ? "You sent today's gift. Another tomorrow." : `Once a day you can send a friend ${GIFT} of your sovereigns.`}</p>` : `<p class="note">Friends are people you follow who follow you back.</p>`}
    ${following.length ? `<h2 class="sec">Following</h2><div class="rank">${following.map(o => personRow(o, `<small class="note">not following back yet</small>`)).join("")}</div>` : ""}
    ${followers.length ? `<h2 class="sec">Followers</h2><div class="rank">${followers.map(o => personRow(o, `<button class="btn sm" data-follow="${esc(o.id)}">Follow back</button>`)).join("")}</div>` : ""}
    <h2 class="sec">News</h2>
    ${feed.length ? `<div class="feed">${feed.map(({ p, e, key, counts }) => `<div class="fev"><button class="fwho" ${p.me ? "" : `data-person="${esc(p.id)}"`}>${AVATAR.svg(p.avatar, 44, "")}</button><div><p><b>${p.me ? "You" : esc(clip(p.name) || "Anonymous")}</b> ${eventText(e)}</p><small class="note">${ago(num(e.at))}</small>
      <div class="reacts">${REACTS.map((r, i) => p.me ? (counts[i] ? `<span class="rc">${r} ${counts[i]}</span>` : "") : `<button class="rc" data-react="${esc(key)}" data-r="${i}" aria-pressed="${S.reacts[key] === i}">${r}${counts[i] ? " " + counts[i] : ""}</button>`).join("")}</div></div></div>`).join("")}</div>`
      : `<div class="empty">${ch("edgar", "thinking")}News from the people you follow appears here: levels, leagues, streaks, parts and achievements.</div>`}
    ${S.hideFeed ? `<p class="note">Your own news is hidden from friends (change it in your profile).</p>` : ""}
    ${blocked.length ? `<h2 class="sec">Blocked</h2><div class="rank">${blocked.map(o => `<div class="frow"><span><b>${esc(clip(o.name) || "Anonymous")}</b></span><button class="btn ghost sm" data-unblock="${esc(o.id)}">Unblock</button></div>`).join("")}</div>` : ""}`);
  const res = $("#fres");
  const search = () => {
    const q = fq.trim().toLowerCase();
    if (!q) return res.innerHTML = "";
    const hits = vis.filter(o => clip(o.name).toLowerCase().includes(q) || clip(o.code, 6).toLowerCase() === q).slice(0, 6);
    res.innerHTML = hits.length ? hits.map(o => personRow(o, iFollow(o.id) ? `<small class="note">following</small>` : `<button class="btn sm" data-follow="${esc(o.id)}">Follow</button>`)).join("") : `<p class="note">${leagueCol ? "Nobody by that name or code yet. Friends appear once they open the app." : (cloudOn() && fb ? "Join or start a group first: you can find friends only inside your group." : "No shared database here.")}</p>`;
    bindRows(res);
  };
  $("#fq").oninput = e => { fq = e.target.value; search(); };
  search();
  $("#copyInv").onclick = () => {
    const web = "https://italoomoura.github.io/methuselah/";
    const link = S.group ? ` ${web}#join=${S.group}&add=${S.code}` : !inFrame && !NATIVE && /^https?:/.test(location.protocol) ? ` ${location.origin}${location.pathname}#add=${S.code}` : "";
    const text = `Join me on Methuselah, and learn Victorian English!${S.group ? ` Our group code is ${fmtCode(S.group)} and my` : " My"} invite code is ${S.code}.${link}`;
    if (NP.Share) return NP.Share.share({ title: "Methuselah", text, dialogTitle: "Invite a friend" }).catch(() => {});
    navigator.clipboard?.writeText(text).then(() => toast("Invite copied"), () => toast("Could not copy here"));
  };
  $("#mkAv") && ($("#mkAv").onclick = wardrobe);
  bindGroupCard();
  $$("[data-gift]").forEach(b => b.onclick = () => gift(b.dataset.gift));
  $$("[data-react]").forEach(b => b.onclick = () => react(b.dataset.react, +b.dataset.r));
  $$("[data-unblock]").forEach(b => b.onclick = () => { delete S.blocked[b.dataset.unblock]; save(); render(); });
  bindRows($("#main"));
}
function bindRows(root) {
  $$("[data-follow]", root).forEach(b => b.onclick = () => { fq = ""; follow(b.dataset.follow, true); toast("Following"); });
  $$("[data-person]", root).forEach(b => b.onclick = () => personSheet(b.dataset.person));
}
function personSheet(id) {
  const o = others.find(x => x.id === id); if (!o) return;
  const f = iFollow(id), fm = followsMe(o), friend = f && fm, nAch = Math.max(0, Math.floor(num(o.ach)));
  const joined = /^\d{4}-\d{2}-\d{2}$/.test(o.created) ? o.created.split("-").reverse().join("/") : "";
  sheet(`<div class="pcard">${AVATAR.svg(o.avatar, 110, "Avatar")}<div><h2>${esc(clip(o.name) || "Anonymous")}</h2><p class="note">${joined ? `Joined ${joined} · ` : ""}${esc(C.leagues[Math.min(6, Math.max(0, num(o.league)))].name)} league${friend ? " · friend" : fm ? " · follows you" : ""}</p></div></div>
    <div class="grid"><div class="tile">${I.xp}<div><b>${Math.max(0, Math.floor(num(o.xp)))}</b><small>total XP</small></div></div><div class="tile">${I.fire}<div><b>${num(o.streak)}</b><small>day streak</small></div></div>
    <div class="tile"><span style="color:var(--acc)">${I.star}</span><div><b>${Math.max(1, num(o.level))}</b><small>level</small></div></div><div class="tile"><span style="color:var(--coin)">${I.trophy}</span><div><b>${nAch}</b><small>achievements</small></div></div></div>
    <div class="row">${f ? `<button class="btn ghost" id="unf">Unfollow</button>` : `<button class="btn" id="fol">${fm ? "Follow back" : "Follow"}</button>`}
    ${friend ? `<button class="btn ghost" id="gft" ${giftedToday() || sov() < GIFT ? "disabled" : ""}>${I.gift} Send ${GIFT}</button>` : ""}
    ${fm ? `<button class="btn ghost" id="rmv">Remove follower</button>` : ""}<button class="btn bad" id="blk">Block</button><button class="btn ghost" id="cls">Close</button></div>`, s => {
    $("#fol", s) && ($("#fol", s).onclick = () => { closeSheet(); follow(id, true); toast("Following"); });
    $("#unf", s) && ($("#unf", s).onclick = () => { closeSheet(); follow(id, false); });
    $("#gft", s) && ($("#gft", s).onclick = () => { closeSheet(); gift(id); });
    $("#rmv", s) && ($("#rmv", s).onclick = () => { S.removed[id] = Date.now(); closeSheet(); save(); render(); toast("Removed. They no longer follow you"); });
    $("#cls", s).onclick = closeSheet;
    $("#blk", s).onclick = () => sheet(`<h2>Block ${esc(clip(o.name) || "this person")}?</h2><p>You stop seeing each other: no follows, news, reactions or gifts. You can unblock later from the Friends tab.</p><div class="row"><button class="btn bad" id="y">Block</button><button class="btn ghost" id="n">Cancel</button></div>`, s2 => {
      $("#y", s2).onclick = () => { S.blocked[id] = Date.now(); delete S.following[id]; S.removed[id] = Date.now(); closeSheet(); save(); render(); toast("Blocked"); };
      $("#n", s2).onclick = closeSheet;
    });
  });
}

/* ---------- Profile ---------- */
function viewProfile() {
  const lv = levelInfo(), st = streak(), nW = Object.keys(S.cards).length, eggs = Object.keys(S.eggs).map(Number).sort((a, b) => a - b);
  const conj = S.tagStats["Conjugation"] || { r: 0, w: 0 }, conjAcc = conj.r + conj.w ? Math.round(100 * conj.r / (conj.r + conj.w)) : null;
  const ach = achList().map(a => a.slice(1));
  const tags = Object.entries(S.tagStats).filter(([t]) => t !== "Speaking skipped").sort((a, b) => (b[1].r + b[1].w) - (a[1].r + a[1].w));
  shell(`<div class="prof"><button class="avbtn" id="editAv" aria-label="Edit your avatar">${AVATAR.svg(S.avatar, 120, "Your avatar")}<span>Edit</span></button><div><h1>${esc(S.name)}</h1><p class="note">Joined ${esc(S.created.split("-").reverse().join("/"))} · ${esc(C.leagues[S.league].name)} league</p>
    <b>Level ${lv.L}</b><div class="lvl"><span style="width:${lv.into / lv.need * 100}%"></span></div><small class="note">${lv.into}/${lv.need} XP to level ${lv.L + 1}</small></div></div>
    <div class="grid"><div class="tile">${I.fire}<div><b>${st}</b><small>day streak</small></div></div><div class="tile">${I.xp}<div><b>${S.xp}</b><small>total XP</small></div></div>
    <div class="tile">${I.coin}<div><b>${sov()}</b><small>sovereigns</small></div></div><div class="tile"><span style="color:var(--acc)">${I.book}</span><div><b>${nW}</b><small>words and phrases</small></div></div></div>
    <button class="btn ghost wide" id="profShop" style="margin-top:12px">${I.coin} Open the shop</button>
    <h2 class="sec">Accuracy by mistake type</h2>
    ${tags.length ? `<div class="rank">${tags.map(([t, v]) => { const a = Math.round(100 * v.r / (v.r + v.w)); return `<div><div style="display:flex;justify-content:space-between"><span>${esc(t)}</span><b>${a}%</b></div><div class="lvl"><span style="width:${a}%;background:${a >= 80 ? "var(--acc)" : "var(--bad)"}"></span></div></div>`; }).join("")}</div><p class="note">${conjAcc == null ? "" : `Conjugation: ${conjAcc}% correct. The track goal is 80%.`}</p>` : `<p class="note">Do some lessons to see where you shine and where you slip.</p>`}
    <h2 class="sec">Achievements</h2><div class="ach">${ach.map(([n, d, on]) => `<div class="${on ? "" : "off"}"><span style="color:${on ? "var(--coin)" : "var(--lock)"}">${I.trophy}</span><div><b>${n}</b><br><small class="note">${d}</small></div></div>`).join("")}</div>
    ${eggs.length ? `<h2 class="sec">Curiosities</h2><div class="rank">${eggs.map(l => `<div class="egg"><small class="note">Level ${l}</small><br>${esc(EGGS[l].t)}</div>`).join("")}</div>` : ""}
    <h2 class="sec">Settings</h2>
    <div class="field"><label for="pn">Username</label><input id="pn" maxlength="24" value="${esc(S.name)}"></div>
    <p style="margin:12px 0 6px">Daily goal</p><div class="seg">${[10, 20, 30].map(v => `<button data-g="${v}" aria-pressed="${S.goal === v}">${v} XP</button>`).join("")}</div>
    ${NP.LocalNotifications ? `<label class="check"><input type="checkbox" id="remind" ${S.remindOff ? "" : "checked"}> Remind me at 7 pm on days I have not studied</label>` : ""}
    <label class="check"><input type="checkbox" id="hideFeed" ${S.hideFeed ? "checked" : ""}> Hide my news from friends' feeds</label>
    ${S.eggs[13] || S.eggs[33] ? `<p style="margin:12px 0 6px">Colour theme</p><div class="seg"><button data-th="" aria-pressed="${!S.theme}">Classic</button>${[[13, "gaslight"], [33, "absinthe"]].filter(([l]) => S.eggs[l]).map(([, id]) => `<button data-th="${id}" aria-pressed="${S.theme === id}">${THEMES[id]}</button>`).join("")}</div>` : ""}
    ${S.eggs[21] ? `<label class="check"><input type="checkbox" id="caw" ${S.caw ? "checked" : ""}> Edgar's call when a lesson ends</label>` : ""}
    <p class="note" id="verLine">Version: content ${esc(window.CONTENT?.version ?? "?")}</p>
    <p class="note">Speaking: ${canSpeak() ? (micOk() ? "speech recognition on" : "paused for 15 min (Can't speak now)") : "not available in this browser; speaking exercises become listening"}. Voice: ${CLIPS ? "recorded British voice" : esc(voice ? voice.name : tts ? "host voice (English)" : anyEn ? anyEn.name : "no English voice found")}.</p>
    ${backupCard()}
    ${moveCard()}
    <div class="row" style="display:flex;gap:10px;flex-wrap:wrap;margin:16px 0 30px"><button class="btn ghost" id="replace">Retake placement test</button><button class="btn bad" id="reset">Erase progress</button></div>`);
  $("#pn").onchange = e => { S.name = e.target.value.trim() || S.name; save(); render(); };
  $("#editAv").onclick = () => wardrobe();
  $("#profShop").onclick = () => { tab = "shop"; render(); scrollTo(0, 0); };
  $("#remind") && ($("#remind").onchange = e => { S.remindOff = !e.target.checked; save(); planReminders(true); toast(S.remindOff ? "Reminders off" : "Edgar will remind you at 7 pm"); });
  $("#hideFeed").onchange = e => { S.hideFeed = e.target.checked; save(); toast(S.hideFeed ? "Your news is hidden from friends" : "Friends can see your news again"); };
  $$("[data-th]").forEach(b => b.onclick = () => { S.theme = b.dataset.th; save(); render(); });
  $("#caw") && ($("#caw").onchange = e => { S.caw = e.target.checked; save(); if (S.caw) caw(); });
  $$("[data-g]").forEach(b => b.onclick = () => { S.goal = +b.dataset.g; save(); render(); });
  bindBackupCard();
  bindMoveCard();
  showVersion();
  $("#replace").onclick = () => { onbStep = 4; S.onboarded = false; save(); render(); };
  $("#reset").onclick = () => sheet(`<h2>Erase all progress?</h2><p>XP, streak, words and sovereigns go back to zero. This cannot be undone.</p><div class="row"><button class="btn bad" id="y">Erase</button><button class="btn ghost" id="n">Cancel</button></div>`, s => {
    $("#y", s).onclick = () => { const keep = S.name, keepAv = S.avatar, keepCode = S.code, ids = { pid: S.pid, group: S.group, saveKey: S.saveKey }; S = fresh(); Object.assign(S, ids); S.name = keep; S.avatar = keepAv; S.avatarSet = true; S.code = keepCode; onbStep = 3; closeSheet(); save(); render(); };
    $("#n", s).onclick = closeSheet;
  });
}

/* ---------- start ---------- */
// New content was downloaded in the background (boot.js). Outside a lesson, offer to load it now; otherwise it loads next launch.
window.addEventListener("methuselah-content", () => {
  if (L || $(".sheet")) return;
  sheet(`<div style="text-align:center">${ch("edgar", "excited", "bounce").replace('class="ch', 'style="width:110px;margin:0 auto" class="ch')}<h2>New things have arrived</h2>
    <p>Fresh lessons, pieces or events are ready. Reload to see them now, or they appear the next time you open the app.</p>
    <div class="row"><button class="btn wide" id="ok">Reload now</button><button class="btn ghost" id="later">Later</button></div></div>`,
    sh => { $("#ok", sh).onclick = () => { save(); location.reload(); }; $("#later", sh).onclick = closeSheet; });
});
if (location.hostname === "localhost") window.__dbg = { get L() { return L; }, get S() { return S; }, spokenTexts, connect, render, bgRender, save, levelUp, finishLesson, buildTask, RECIPES, startLesson, openNode }; // local testing only
render();
if ("serviceWorker" in navigator && !inFrame && !NATIVE && /^https?:/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
async function connect(cl) {
  if (!cl?.use) return cloudStart();
  const host = cl;
  host.use("dictation").then(d => { if (!d) return; dict = d; d.onFinal(({ text }) => { dictText += " " + text; }); d.onPartial(({ text }) => onP && onP((dictText + " " + text).trim())); d.onState(({ state }) => { if (state === "idle" && onF) { const f = onF; onF = null; f(dictText.trim()); } }); }).catch(() => {});
  host.use("tts").then(t => { tts = t; }).catch(() => {});
  try {
    const [db, user] = await Promise.all([host.use("db"), host.use("user")]);
    if (!db || !user) return;
    uid = await user.id(); if (!uid) return;
    dbDoc = db.doc(`data/users/${uid}/state`);
    leagueCol = db.collection("league");
    const snap = await dbDoc.get();
    if (snap.exists) { const d = snap.data(); if ((d.updated || 0) > (S.updated || 0)) { S = migrate({ ...fresh(), ...JSON.parse(JSON.stringify(d)) }); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} bgRender(); } }
    if (S.onboarded) pushDb(); // also publishes the profile fields friends read
    leagueCol.onSnapshot(q => { others = q.docs.map(d => ({ id: d.id, ...d.data() })); onOthers(); });
  } catch (e) { console.warn(e); }
}

/* ---------- cloud: Firebase, free Spark plan ---------- */
// Outside host the shared data lives in Firestore (rules in firestore.rules):
//   saves/{saveKey}               your whole progress as JSON: the backup. saveKey is the recovery code in the profile.
//   groups/{group}/league/{pid}   your public row (name, league, feed...) inside your group of friends.
// The group code is the invitation: it is never stored in the repo, and nobody can list groups or saves.
// pid is a random id of your own, kept in the backup, so a restored phone keeps the same friends.
// The config below is public by design (it names the project); the rules are what protect the data.
// var, not const: the first render() runs before this part of the file.
var FIREBASE = {
  apiKey: "AIzaSyDhsgVWLVHEeftvBBjjgn6MGPmqWBk8pCA",
  authDomain: "methuselah-358ff.firebaseapp.com",
  projectId: "methuselah-358ff",
  storageBucket: "methuselah-358ff.firebasestorage.app",
  messagingSenderId: "870438943036",
  appId: "1:870438943036:web:3f7afddbee13e49f0b8639"
};
const FB_SDK = "https://www.gstatic.com/firebasejs/12.4.0/";
var CODE_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const rndCode = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => CODE_ABC[b % 32]).join("");
function groupCode(raw) { const c = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return c.length >= 12 && c.length <= 20 && [...c].every(x => CODE_ABC.includes(x)) ? c : ""; }
const fmtCode = c => String(c || "").replace(/(.{4})(?=.)/g, "$1-");
var fb = null, cloudErr = "", groupUnsub = null;
function cloudOn() { return !!(FIREBASE && FIREBASE.apiKey) && !window.host?.use; }
async function cloudStart() {
  if (!cloudOn()) return;
  try {
    const [appM, authM, fs] = await Promise.all(["firebase-app", "firebase-auth", "firebase-firestore"].map(m => import(FB_SDK + m + ".js")));
    const app = appM.initializeApp(FIREBASE), auth = authM.getAuth(app);
    const user = await new Promise(ok => { const off = authM.onAuthStateChanged(auth, u => { off(); ok(u); }); });
    if (!user) await authM.signInAnonymously(auth);
    fb = { fs, db: fs.getFirestore(app) };
  } catch (e) { cloudErr = "offline"; console.warn("cloud", e); return; }
  if (!S.pid) S.pid = rndCode(16);
  if (!S.saveKey) S.saveKey = rndCode(16);
  const pendingGroup = groupCode((location.hash.match(/[#&]join=([A-Z0-9-]{12,24})/i) || [])[1] || "");
  if (pendingGroup && !S.group) S.group = pendingGroup;
  uid = S.pid;
  dbDoc = saveDoc(S.saveKey);
  try {
    const snap = await dbDoc.get();
    if (snap.exists) { const d = snap.data(); if ((d.updated || 0) > (S.updated || 0)) { S = migrate({ ...fresh(), ...d }); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} bgRender(); } }
  } catch (e) { console.warn("cloud save", e); }
  joinGroup(S.group);
  save();
}
// Firestore documents shaped like the host database the app was written for: get() and set().
function saveDoc(key) {
  const ref = fb.fs.doc(fb.db, "saves", key);
  return {
    async get() { const s = await fb.fs.getDoc(ref); let d = null; try { d = s.exists() ? JSON.parse(s.data().json) : null; } catch {} return { exists: !!d, data: () => d }; },
    set: o => fb.fs.setDoc(ref, { json: JSON.stringify(o), updated: Date.now() })
  };
}
function joinGroup(g) {
  if (groupUnsub) { groupUnsub(); groupUnsub = null; }
  others = []; leagueCol = null;
  if (!fb || !g) { bgRender(); return; }
  const col = fb.fs.collection(fb.db, "groups", g, "league");
  leagueCol = { doc: id => ({ set: o => fb.fs.setDoc(fb.fs.doc(col, id), { p: JSON.stringify(o), updated: Date.now() }) }) };
  groupUnsub = fb.fs.onSnapshot(col, q => {
    others = q.docs.map(d => { try { return { id: d.id, ...JSON.parse(d.data().p) }; } catch { return null; } }).filter(o => o && typeof o === "object");
    onOthers();
  }, e => { console.warn("group", e); cloudErr = "group"; });
  if (S.onboarded) pushDb();
}
function setGroup(g) {
  if (S.group === g) return;
  if (S.group && fb && S.pid) fb.fs.deleteDoc(fb.fs.doc(fb.db, "groups", S.group, "league", S.pid)).catch(() => {});
  S.group = g; save(); joinGroup(g); render();
}
function groupCard() {
  if (!fb) return `<p class="note">${cloudErr === "offline" ? "You are offline: friends appear when you connect again." : "Connecting to your friends..."}</p>`;
  if (!S.group) return `<div class="wotd groupcard"><div class="grow"><b style="font-size:18px">Your group of friends</b><small>Friends, leagues and news are shared inside a private group. Start one and send the code to your friends, or join theirs.</small>
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" id="gNew">Start a group</button><button class="btn ghost sm" id="gJoin">Join with a code</button></div></div></div>`;
  return `<p class="note">Group code: <b class="code">${esc(fmtCode(S.group))}</b> · ${others.filter(o => o.id !== uid).length} other${others.filter(o => o.id !== uid).length === 1 ? "" : "s"} in the group · <button class="link" id="gJoin">Change group</button></p>`;
}
function bindGroupCard() {
  $("#gNew") && ($("#gNew").onclick = () => { setGroup(rndCode(12)); toast("Group started: copy the invite and send it to your friends"); });
  $("#gJoin") && ($("#gJoin").onclick = () => sheet(`<h2>Join a group</h2><p>Paste the group code a friend sent you (12 letters and numbers).</p>
    <div class="field"><input id="gc" placeholder="ABCD-EFGH-JKLM" autocomplete="off" style="font-size:20px;letter-spacing:.08em;text-transform:uppercase"></div>
    ${S.group ? `<p class="note">You leave your current group: your progress stays, but you appear only in the new group.</p>` : ""}
    <div class="row"><button class="btn wide" id="ok">Join</button><button class="btn ghost" id="no">Cancel</button></div>`, sh => {
      $("#ok", sh).onclick = () => { const g = groupCode($("#gc", sh).value); if (!g) return toast("That code does not look right: 12 letters and numbers"); closeSheet(); setGroup(g); toast("Welcome to the group!"); };
      $("#no", sh).onclick = closeSheet;
    }));
}
function backupCard() {
  if (!cloudOn()) return "";
  return `<h2 class="sec">Backup</h2><div class="wotd"><div class="grow"><b style="font-size:18px">${fb ? "Your progress is saved online" : "Backup connects when you are online"}</b>
    <small>Keep your recovery code somewhere safe. On a new phone, use it to bring back everything: XP, words, friends and pieces.</small>
    ${S.saveKey ? `<p style="margin:6px 0 0">Recovery code: <b class="code">${esc(fmtCode(S.saveKey))}</b> <button class="link" id="copyKey">Copy</button></p>` : ""}
    <div style="margin-top:8px"><button class="btn ghost sm" id="restore" ${fb ? "" : "disabled"}>Restore from a code</button></div></div></div>`;
}
function bindBackupCard() {
  $("#copyKey") && ($("#copyKey").onclick = () => navigator.clipboard?.writeText(fmtCode(S.saveKey)).then(() => toast("Recovery code copied"), () => toast("Could not copy here")));
  $("#restore") && ($("#restore").onclick = () => sheet(`<h2>Restore progress</h2><p>Paste your recovery code. The progress on this phone is replaced by the saved one.</p>
    <div class="field"><input id="rk" placeholder="ABCD-EFGH-JKLM-NPQR" autocomplete="off" style="font-size:18px;letter-spacing:.06em;text-transform:uppercase"></div>
    <div class="row"><button class="btn wide" id="ok">Restore</button><button class="btn ghost" id="no">Cancel</button></div>`, sh => {
      $("#ok", sh).onclick = async () => {
        const k = String($("#rk", sh).value).toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (k.length !== 16 || ![...k].every(x => CODE_ABC.includes(x))) return toast("A recovery code has 16 letters and numbers");
        try {
          const snap = await saveDoc(k).get();
          if (!snap.exists) return toast("No progress saved with that code");
          S = migrate({ ...fresh(), ...snap.data() }); S.saveKey = k; S.updated = Date.now();
          localStorage.setItem(KEY, JSON.stringify(S)); closeSheet(); location.reload();
        } catch (e) { toast("Could not reach the backup. Check your connection."); }
      };
      $("#no", sh).onclick = closeSheet;
    }));
}

/* ---------- Android app (Capacitor) ---------- */
// Streak reminders: one local notification at 7 pm for each of the next 7 days, skipping today once you have studied.
// Planned again whenever the app opens or a lesson ends, so nothing needs a server.
const NUDGES = ["Edgar is waiting by the inkwell. A five-minute lesson keeps thy streak alive.", "Pray, spare a moment for thy studies: thy streak depends upon it.",
  "Lady Ophelia enquires after your progress. One lesson will do.", "The candles are lit and the lesson is ready. Shall we?", "Upon my word, the day is nearly done! Keep thy streak."];
async function planReminders(ask) {
  const N = NP.LocalNotifications; if (!N || !S.onboarded) return;
  try {
    const ids = [1, 2, 3, 4, 5, 6, 7];
    await N.cancel({ notifications: ids.map(id => ({ id })) });
    if (S.remindOff) return;
    let perm = await N.checkPermissions();
    if (perm.display !== "granted" && (ask || day().tasks)) perm = await N.requestPermissions();
    if (perm.display !== "granted") return;
    const now = new Date(), list = [];
    for (let i = 0; i < 7; i++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 19, 0, 0);
      if (at <= now || (i === 0 && day().tasks)) continue;
      list.push({ id: ids[i], title: streak() > 0 ? `Keep your ${streak()}-day streak` : "Time for a little archaic English", body: NUDGES[(at.getDate() + i) % NUDGES.length], schedule: { at, allowWhileIdle: true } });
    }
    if (list.length) await N.schedule({ notifications: list });
  } catch (e) { console.warn("reminders", e); }
}
// Live code updates (Android app): tools/build_live.py publishes live/latest.json on GitHub Pages with every app
// file and its SHA-256. The updater plugin keeps the files this phone already has and downloads only the changed
// ones, then switches to the new code the next time the app is closed or put in the background.
// If new code fails to start (no notifyAppReady within 15 s), the plugin goes back to the last code that worked.
// Profile line: which APK and which live code this phone runs, so a live update can be seen arriving.
async function showVersion() {
  const el = $("#verLine"); if (!el) return;
  const parts = [`content ${window.CONTENT?.version ?? "?"}`];
  if (NATIVE) {
    try {
      const [info, cur] = await Promise.all([NP.App.getInfo(), NP.CapacitorUpdater?.current?.() ?? null]);
      parts.unshift(`app ${info.version}`);
      const v = cur?.bundle?.version;
      parts.splice(1, 0, `code ${!v || v === "builtin" ? "as installed" : v}`);
    } catch {}
  } else parts.unshift(inFrame ? "host artifact" : "website");
  if (el.isConnected) el.textContent = "Version: " + parts.join(" · ");
}
let liveBusy = false;
async function liveUpdate() {
  const U = NP.CapacitorUpdater; if (!U || liveBusy) return;
  liveBusy = true;
  try {
    const [info, cur, res] = await Promise.all([NP.App.getInfo(), U.current(), fetch(window.CONTENT.remote + "live/latest.json", { cache: "no-store" })]);
    if (!res.ok) return;
    const live = await res.json(), build = +info.build || 0;
    if (!live?.version || !Array.isArray(live.files) || build < (live.minNative || 0)) return;
    if (cur?.bundle?.version === live.version) return;
    const have = (await U.list()).bundles?.find(b => b.version === live.version && b.status === "success");
    const b = have || await U.download({ version: live.version, url: live.url, manifest: live.files });
    await U.next({ id: b.id });
  } catch (e) { console.warn("live update", e); }
  liveBusy = false;
}
if (NATIVE) {
  // This code started: tell the updater it works, so it does not roll back.
  NP.CapacitorUpdater?.notifyAppReady().catch(() => {});
  setTimeout(liveUpdate, 4000);
  // Android back button: close a sheet, then offer to quit a lesson, then go back to the path, then leave the app.
  NP.App?.addListener("backButton", () => {
    if ($("#sheet")) return closeSheet();
    if (L) return $("#quit")?.click();
    if (tab !== "path") { tab = "path"; render(); return scrollTo(0, 0); }
    NP.App.minimizeApp?.().catch(() => NP.App.exitApp());
  });
  // Coming back to the app: plan the reminders again (the day may have changed).
  NP.App?.addListener("resume", () => { planReminders(); liveUpdate(); });
  planReminders();
}

/* ---------- move progress: export / import as a text code ---------- */
// Works everywhere (host artifact, website, Android app) because it needs no server: the whole learning progress
// is gzipped into one line of text. Friends, follows and gifts stay behind: they belong to each place's own network,
// and so do this device's ids (invite code, recovery code, group).
const MOVE_PREFIX = "METHUSELAH1:";
const MOVE_SKIP = new Set(["code", "following", "blocked", "removed", "reacts", "giftsOut", "giftsIn", "pid", "saveKey", "group", "speakOffUntil", "updated"]);
const MOVE_KEYS = [...Object.keys(fresh()), "remindOff"].filter(k => !MOVE_SKIP.has(k));
const b64u = bytes => { let t = ""; for (let i = 0; i < bytes.length; i += 0x8000) t += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64u = str => Uint8Array.from(atob(str.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
async function gz(bytes, how) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(how === "in" ? new CompressionStream("gzip") : new DecompressionStream("gzip"))).arrayBuffer()); }
async function exportCode() {
  const o = {}; for (const k of MOVE_KEYS) if (S[k] !== undefined) o[k] = S[k];
  o.exported = Date.now();
  return MOVE_PREFIX + b64u(await gz(new TextEncoder().encode(JSON.stringify(o)), "in"));
}
async function readCode(text) {
  const m = String(text).replace(/\s+/g, "").match(/METHUSELAH1:([A-Za-z0-9_-]+)/);
  if (!m) throw new Error("That is not a Methuselah progress code");
  let o;
  try { o = JSON.parse(new TextDecoder().decode(await gz(unb64u(m[1]), "out"))); } catch { throw new Error("The code is incomplete. Copy all of it and try again"); }
  if (!o || typeof o !== "object" || Array.isArray(o) || typeof o.attempts !== "object" || typeof o.xp !== "number") throw new Error("That code holds no progress");
  const fr = fresh(), clean = {};
  for (const k of MOVE_KEYS) if (k in o && (fr[k] === undefined || o[k] === null || typeof o[k] === typeof fr[k] || (fr[k] === null))) clean[k] = o[k];
  return clean;
}
const lessonsDone = st => Object.keys(st.attempts || {}).length;
function moveCard() {
  return `<h2 class="sec">Move your progress</h2><div class="wotd"><div class="grow"><b style="font-size:18px">Take your progress elsewhere</b>
    <small>Copy a progress code here and paste it on another phone, in the app or on the website. Friends and gifts stay behind; you join your group again there.</small>
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn ghost sm" id="mvOut">Copy progress code</button><button class="btn ghost sm" id="mvIn">Paste a progress code</button></div></div></div>`;
}
function bindMoveCard() {
  $("#mvOut") && ($("#mvOut").onclick = async () => {
    let code; try { code = await exportCode(); } catch (e) { return toast("Could not make the code on this device"); }
    sheet(`<h2>Your progress code</h2><p>It holds your XP, lessons, words, streak, crowns, pieces and settings. Paste it in Methuselah on the other device: Profile, Move your progress, Paste a progress code.</p>
      <textarea id="mvCode" class="typer" readonly style="min-height:110px;font-size:12px;word-break:break-all">${esc(code)}</textarea>
      <div class="row"><button class="btn wide" id="mvCopy">Copy</button>${NP.Share ? `<button class="btn ghost" id="mvShare">Share</button>` : ""}${!inFrame && !NATIVE ? `<button class="btn ghost" id="mvFile">Save as file</button>` : ""}<button class="btn ghost" id="no">Close</button></div>`, sh => {
      const ta = $("#mvCode", sh);
      const pick = () => { ta.focus(); ta.select(); ta.setSelectionRange(0, code.length); };
      $("#mvCopy", sh).onclick = () => {
        const ok = () => toast("Progress code copied");
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(code).then(ok, () => { pick(); toast(document.execCommand?.("copy") ? "Progress code copied" : "Select the code and copy it"); });
        else { pick(); toast(document.execCommand?.("copy") ? "Progress code copied" : "Select the code and copy it"); }
      };
      $("#mvShare", sh) && ($("#mvShare", sh).onclick = () => NP.Share.share({ title: "Methuselah progress", text: code, dialogTitle: "Send your progress code" }).catch(() => {}));
      $("#mvFile", sh) && ($("#mvFile", sh).onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([code], { type: "text/plain" })); a.download = `methuselah-progress-${today()}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
      $("#no", sh).onclick = closeSheet;
    });
  });
  $("#mvIn") && ($("#mvIn").onclick = importSheet);
}
function importSheet() {
  sheet(`<h2>Paste a progress code</h2><p>The progress on this device is replaced by the one in the code. Your friends, group and recovery code here stay as they are.</p>
    <textarea id="mvPaste" class="typer" placeholder="METHUSELAH1:..." autocomplete="off" autocapitalize="off" spellcheck="false" style="min-height:110px;font-size:12px;word-break:break-all"></textarea>
    <p class="note" style="margin:6px 0 0">Or choose the file: <input type="file" id="mvPick" accept=".txt,text/plain"></p>
    <div class="row"><button class="btn wide" id="ok">Bring it in</button><button class="btn ghost" id="no">Cancel</button></div>`, sh => {
    $("#mvPick", sh).onchange = async e => { const f = e.target.files?.[0]; if (f) $("#mvPaste", sh).value = (await f.text()).slice(0, 2e6); };
    $("#no", sh).onclick = closeSheet;
    $("#ok", sh).onclick = async () => {
      let got; try { got = await readCode($("#mvPaste", sh).value); } catch (e) { return toast(e.message); }
      const here = lessonsDone(S), there = lessonsDone(got);
      const go = () => {
        const keep = {}; for (const k of MOVE_SKIP) if (S[k] !== undefined) keep[k] = S[k];
        S = migrate({ ...fresh(), ...got, ...keep, onboarded: true });
        save(); closeSheet(); tab = "path"; render(); scrollTo(0, 0);
        toast(`Welcome back, ${clip(S.name) || "friend"}: ${S.xp} XP and ${there} ${there === 1 ? "lesson" : "lessons"} brought in`);
      };
      if (here > 0 || S.xp > 0) sheet(`<h2>Replace this progress?</h2><p>Here: <b>${S.xp} XP</b>, ${here} ${here === 1 ? "lesson" : "lessons"}. In the code: <b>${got.xp} XP</b>, ${there} ${there === 1 ? "lesson" : "lessons"}${got.name ? `, as ${esc(clip(got.name))}` : ""}. This cannot be undone.</p>
        <div class="row"><button class="btn bad wide" id="y">Replace</button><button class="btn ghost" id="n">Cancel</button></div>`, s2 => { $("#y", s2).onclick = go; $("#n", s2).onclick = closeSheet; });
      else go();
    };
  });
}

// Start sharing last, once every setting above exists.
connect(window.host);
}
