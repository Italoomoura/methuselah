/* Methuselah avatar: layered SVG with swappable pieces.
   Base parts are chosen on first access; pieces come from levels (every 5), leagues (2 per league) and the shop.
   Every value read from another person's profile is clamped or looked up here, so no outside text reaches the markup. */
(() => {
  const SKIN = ["#f6d7c3", "#eec1a0", "#d9a07a", "#b8774f", "#8d5a3b", "#5e3a27"];
  const HAIRC = ["#2a2228", "#5b3a29", "#8a3b1e", "#d9b46a", "#9a9aa2", "#ece6dc"];
  const BG = ["#f1e6ec", "#e4eef5", "#e8f2e6", "#f6eedb", "#ece8f6", "#f3e4dc"];
  const OUTFIT = [
    { name: "Linen shirt", c: "#f3efe6", trim: "#d6cfc2" },
    { name: "Frock coat", c: "#3b3640", trim: "#f3efe6" },
    { name: "Gown", c: "#8b2e48", trim: "#f6e9dc" },
    { name: "Tweed jacket", c: "#8a7356", trim: "#efe6d4" }
  ];
  const FACES = ["Cheerful", "Serene", "Wry", "Astonished", "Stern"];
  const HAIRS = ["Short", "Side parting", "Long", "Bun", "Curly", "Bald", "Ringlets"];

  const shoulders = "M16 120C18 97 37 87 60 87s42 10 44 33z";
  const body = (c, trim) => `<path d="${shoulders}" fill="${c}"/><path d="M50 87l10 15 10-15z" fill="${trim}"/>`;

  // Pieces come from content/shop.json: slot, where each one comes from (level, league, shop or event) and its SVG markup.
  // The markup is our own content, checked by tools/build_content.py (no scripts or event handlers).
  const SHOP = (window.METHUSELAH && window.METHUSELAH.shop) || { price: {}, pieces: {} };
  const P = {};
  for (const [id, x] of Object.entries(SHOP.pieces)) P[id] = { ...x, draw: () => x.svg, over: x.over ? () => x.over : null };
  const PRICE = SHOP.price;
  const SLOTS = [["hat", "Hats"], ["outfit", "Outfits"], ["cape", "Capes"], ["acc", "Accessories"], ["frame", "Frames"]];

  const int = (v, n) => { v = Math.floor(+v); return Number.isFinite(v) && v >= 0 && v < n ? v : 0; };
  function clean(a) {
    a = a && typeof a === "object" ? a : {};
    const eq = {};
    for (const [slot] of SLOTS) { const id = a.eq && a.eq[slot]; if (typeof id === "string" && P[id] && P[id].slot === slot) eq[slot] = id; }
    return { skin: int(a.skin, SKIN.length), face: int(a.face, FACES.length), hair: int(a.hair, HAIRS.length), hairCol: int(a.hairCol, HAIRC.length), outfit: int(a.outfit, OUTFIT.length), bg: int(a.bg, BG.length), eq };
  }

  function hairBack(h, c) {
    if (h === 2) return `<path d="M34 52C34 26 86 26 86 52l3 40c-9 5-17 0-19-10H50c-2 10-10 15-19 10z" fill="${c}"/>`;
    if (h === 6) return `<path d="M35 50C35 27 85 27 85 50v12H35z" fill="${c}"/>` + [[34, 66], [31, 78], [33, 90], [86, 66], [89, 78], [87, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${c}"/>`).join("");
    return "";
  }
  function hairFront(h, c) {
    switch (h) {
      case 0: return `<path d="M37 54C35 31 50 25 60 25s25 6 23 29c-3-10-11-15-23-15S40 44 37 54z" fill="${c}"/>`;
      case 1: return `<path d="M37 56C33 30 52 23 64 26s22 14 19 30c-3-11-9-16-17-19-8 6-19 9-29 19z" fill="${c}"/>`;
      case 2: case 6: return `<path d="M36 54C36 29 84 29 84 54c-4-12-12-15-24-15-6 0-10 3-12 6-3-3-9-1-12 9z" fill="${c}"/>`;
      case 3: return `<circle cx="60" cy="22" r="9" fill="${c}"/><path d="M37 54C35 32 50 27 60 27s25 5 23 27c-4-11-11-14-23-14S41 43 37 54z" fill="${c}"/>`;
      case 4: return [[40, 46], [44, 36], [52, 30], [60, 28], [68, 30], [76, 36], [80, 46], [48, 40], [60, 36], [72, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`).join("");
      default: return "";
    }
  }
  function face(f, skin) {
    const eyes = f === 1 ? `<path d="M47 57q4 3 8 0M65 57q4 3 8 0" fill="none" stroke="#2a2228" stroke-width="2" stroke-linecap="round"/>`
      : f === 3 ? `<circle cx="51" cy="56" r="3.2" fill="#2a2228"/><circle cx="69" cy="56" r="3.2" fill="#2a2228"/>`
      : `<circle cx="51" cy="56" r="2.6" fill="#2a2228"/><circle cx="69" cy="56" r="2.6" fill="#2a2228"/>`;
    const brows = f === 4 ? `<path d="M46 49l9 3M74 49l-9 3" stroke="#2a2228" stroke-width="2.2" stroke-linecap="round"/>`
      : f === 3 ? `<path d="M46 47q5-3 10 0M64 47q5-3 10 0" fill="none" stroke="#2a2228" stroke-width="2" stroke-linecap="round"/>`
      : `<path d="M46 50q5-2 10 0M64 50q5-2 10 0" fill="none" stroke="#2a2228" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
    const mouth = f === 0 ? `<path d="M52 66q8 7 16 0" fill="none" stroke="#7a3b2e" stroke-width="2.4" stroke-linecap="round"/>`
      : f === 1 ? `<path d="M54 67q6 3 12 0" fill="none" stroke="#7a3b2e" stroke-width="2.2" stroke-linecap="round"/>`
      : f === 2 ? `<path d="M53 67q9 2 14-3" fill="none" stroke="#7a3b2e" stroke-width="2.4" stroke-linecap="round"/>`
      : f === 3 ? `<ellipse cx="60" cy="68" rx="3.5" ry="4.5" fill="#7a3b2e"/>`
      : `<path d="M54 68h12" stroke="#7a3b2e" stroke-width="2.4" stroke-linecap="round"/>`;
    const cheeks = f === 0 || f === 2 ? `<circle cx="46" cy="64" r="3.5" fill="#e8846c" opacity=".3"/><circle cx="74" cy="64" r="3.5" fill="#e8846c" opacity=".3"/>` : "";
    return eyes + brows + mouth + cheeks;
  }

  let uidN = 0;
  function svg(raw, size = 96, label = "Avatar") {
    const a = clean(raw), sk = SKIN[a.skin], hc = HAIRC[a.hairCol], o = OUTFIT[a.outfit], e = a.eq, id = "av" + (++uidN);
    const pc = s => e[s] ? P[e[s]] : null;
    const cape = pc("cape"), hat = pc("hat");
    return `<svg class="avatar" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${label.replace(/[&<>"']/g, "")}"><defs><clipPath id="${id}"><rect width="120" height="120" rx="22"/></clipPath></defs>
<g clip-path="url(#${id})"><rect width="120" height="120" fill="${BG[a.bg]}"/>${cape ? cape.draw() : ""}${hairBack(a.hair, hc)}
${pc("outfit") ? pc("outfit").draw() : body(o.c, o.trim)}<rect x="52" y="72" width="16" height="17" rx="4" fill="${sk}"/>${cape && cape.over ? cape.over() : ""}
<circle cx="37.5" cy="58" r="4.5" fill="${sk}"/><circle cx="82.5" cy="58" r="4.5" fill="${sk}"/><ellipse cx="60" cy="55" rx="22" ry="25" fill="${sk}"/>
${face(a.face, sk)}${hat && hat.slot === "hat" && e.hat === "hood" ? "" : hairFront(a.hair, hc)}${hat ? hat.draw() : ""}${pc("acc") ? pc("acc").draw() : ""}</g>${pc("frame") ? pc("frame").draw() : ""}</svg>`;
  }

  window.AVATAR = { SKIN, HAIRC, BG, OUTFIT, FACES, HAIRS, PIECES: P, PRICE, SLOTS, clean, svg };
})();
