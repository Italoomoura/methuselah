// Simple service worker: network first, cached copy when offline. Audio packs are cached by the app itself (methuselah-audio).
const CACHE = "methuselah-v22";
const FILES = ["./", "index.html", "boot.js", "app.js", "avatar.js", "content/manifest.json", "content/course.json", "content/shop.json", "content/events.json", "content/achievements.json", "manifest.webmanifest", "icon.svg", "edgar.png", "ophelia.png", "quill.png", "mina.png", "art/edgar-excited.webp", "art/edgar-happy.webp", "art/edgar-proud.webp", "art/edgar-sad.webp", "art/edgar-sleeping.webp", "art/edgar-surprised.webp", "art/edgar-thinking.webp", "art/ophelia-angry.webp", "art/ophelia-excited.webp", "art/ophelia-happy.webp", "art/ophelia-surprised.webp", "art/ophelia-thinking.webp", "art/quill-happy.webp", "art/quill-sad.webp", "art/quill-excited.webp", "art/quill-thinking.webp", "art/quill-surprised.webp", "art/bess-happy.webp", "art/bess-excited.webp", "art/bess-angry.webp", "art/bess-proud.webp", "art/bess-thinking.webp", "art/bess-surprised.webp", "audio/index.json", "art/wulfric-excited.webp", "art/wulfric-happy.webp", "art/wulfric-neutral.webp", "art/wulfric-sad.webp", "art/wulfric-surprised.webp", "art/wulfric-thinking.webp"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== "methuselah-audio").map(k => caches.delete(k))))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
