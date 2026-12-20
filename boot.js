/* Methuselah boot: loads the content (course, shop, events, achievements, audio index) before the app starts.
   Three places can hold content, and the newest version wins:
     1. the copy saved on this device from an earlier download (localStorage),
     2. the copy shipped with the app (content/ next to this file),
     3. the online copy on GitHub Pages, checked in the background after the app starts.
   A newer online copy is saved for the next launch, and the app offers to reload at once.
   Content whose manifest asks for a newer app (minApp > APP_VERSION) is ignored until the app itself updates. */
(() => {
  const APP_VERSION = 1; // raise when app code changes in a way new content may rely on (see tools/build_content.py --min-app)
  const REMOTE = "https://italoomoura.github.io/methuselah/";
  const KEY = "methuselah.content";
  const FILES = ["course", "shop", "events", "achievements"];
  // Local development (python -m http.server on a port) always uses the files on disk; add ?remote=1 to test downloads.
  const DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.port !== "" && !/[?&]remote=1/.test(location.search);
  const here = new URL(".", location.href).href;

  const getJSON = (url, opts) => fetch(url, opts).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status + " " + url)));
  async function download(base, manifest) {
    manifest = manifest || await getJSON(base + "content/manifest.json", { cache: "no-store" });
    const out = { manifest, base, data: {} };
    await Promise.all(FILES.map(async f => { out.data[f] = await getJSON(`${base}content/${f}.json?v=${manifest.files[f]}`); }));
    out.data.audio = await getJSON(`${base}audio/index.json?v=${manifest.audio}`);
    return out;
  }
  const usable = p => p && p.manifest && p.data && FILES.every(f => p.data[f]) && (p.manifest.minApp || 1) <= APP_VERSION;
  function saved() { try { const p = JSON.parse(localStorage.getItem(KEY)); return usable(p) ? p : null; } catch { return null; } }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); return true; } catch { return false; } }

  function apply(p) {
    const M = p.data.course;
    M.events = p.data.events; M.shop = p.data.shop; M.achievements = p.data.achievements;
    window.METHUSELAH = M;
    // base: where audio and new art come from; local: the files shipped with the app, tried first
    window.CONTENT = { version: p.manifest.version, base: p.base, local: here, remote: REMOTE, audio: p.data.audio, appVersion: APP_VERSION };
  }
  function run(src) {
    return new Promise((ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => bad(new Error(src)); document.body.appendChild(s); });
  }
  function fail(e) {
    document.body.innerHTML = `<div style="font:16px system-ui;padding:40px 20px;text-align:center;color:#3b3640"><h2>Methuselah could not start</h2><p>Check your connection and open the app again.</p><p style="color:#888;font-size:12px">${String(e && e.message || e).replace(/[<>&]/g, "")}</p></div>`;
  }

  async function checkOnline(current) {
    try {
      const m = await getJSON(REMOTE + "content/manifest.json", { cache: "no-store" });
      if (!(m.version > current.manifest.version) || (m.minApp || 1) > APP_VERSION) return;
      const p = await download(REMOTE, m);
      if (save(p)) window.dispatchEvent(new CustomEvent("methuselah-content", { detail: { version: m.version } }));
    } catch { /* offline or blocked: try again next launch */ }
  }

  async function start() {
    let shipped = null;
    try { shipped = await download(here); } catch { /* offline PWA without cache, or broken bundle */ }
    let p = DEV ? shipped : saved();
    if (!DEV && usable(shipped) && (!p || shipped.manifest.version >= p.manifest.version)) p = shipped;
    if (!usable(p)) return fail(new Error("no content"));
    apply(p);
    try { await run("avatar.js"); await run("app.js"); } catch (e) { return fail(e); }
    if (!DEV && here !== REMOTE) checkOnline(p);
  }
  start();
})();
