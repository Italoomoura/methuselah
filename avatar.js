/* Methuselah avatar: a portrait in layered SVG with swappable pieces.
   Base parts are free and chosen in the portrait studio; pieces (hats, capes, accessories, frames, fine coats)
   come from levels, leagues, the shop and events (content/shop.json).
   Every option is a number. New options are only ever ADDED at the end of a list, so saved portraits (yours and
   your friends') keep their look; the editor shows them in its own order (ORDER, GROUPS).
   Every value read from another person's profile is clamped or looked up here, so no outside text reaches the markup.
   Drawing area: 120 x 120. Head: ellipse centre (60,55), radii 22 x 25, so the crown is at y=30. Eyes at y=56. */
(() => {
  // ---------- palettes ----------
  const SKIN = ["#f6d7c3", "#eec1a0", "#d9a07a", "#b8774f", "#8d5a3b", "#5e3a27",
    "#fbe9df", "#e6b48a", "#c49a6c", "#a5683f", "#6f4630", "#4a2c1e", "#d8e0e6"];
  const SKINN = ["Rose", "Fair", "Honey", "Tan", "Brown", "Deep", "Porcelain", "Golden", "Olive", "Bronze", "Umber", "Ebony", "Ghostly"];
  const HAIRC = ["#2a2228", "#5b3a29", "#8a3b1e", "#d9b46a", "#9a9aa2", "#ece6dc",
    "#c4622d", "#e3a47a", "#1d2540", "#5e3477", "#8e5cc2", "#e07aa4", "#2c8c8a", "#b3242b", "#3f7a3a", "#7d6a5a"];
  const HAIRCN = ["Raven", "Chestnut", "Auburn", "Flaxen", "Pewter", "Snow", "Ginger", "Strawberry", "Ink blue", "Plum",
    "Violet", "Rose pink", "Teal", "Pillar-box red", "Moss", "Ash brown"];

  // ---------- options (index = saved value; names shown in the editor) ----------
  const FACES = ["Cheerful", "Serene", "Wry", "Astonished", "Stern", "Wink", "Grin", "Smug", "Sleepy", "Shy",
    "Laughing", "Worried", "Pout", "Mischievous", "Dreamy", "Unimpressed"];
  const HAIRS = ["Short", "Side parting", "Long", "Bun", "Curly", "Bald", "Ringlets", "Bob", "Pixie crop", "Quiff",
    "Mohawk", "Undercut", "Plait", "Afro", "Locs", "Space buns", "Long waves", "Victorian updo", "Pomaded",
    "Swept fringe", "Pigtails", "Buzz cut", "Ponytail", "Mullet"];
  const BEARDS = ["None", "Moustache", "Handlebar", "Mutton chops", "Full beard", "Goatee", "Stubble", "Sideburns"];
  const EYES = ["Plain", "Lashes", "Winged liner", "Smoky"];
  const LIPS = ["Natural", "Rose", "Crimson", "Plum", "Black"];
  const LIPC = ["#7a3b2e", "#c0526a", "#a01f35", "#6a2a55", "#1f1a22"];
  const MARKS = ["None", "Freckles", "Beauty spot", "Rosy cheeks", "Star", "Duelling scar"];
  const PIERCE = ["None", "Ear studs", "Hoops", "Nose stud", "Nose ring", "Brow bar", "Lip ring"];
  const OUTFIT = ["Linen shirt", "Frock coat", "Gown", "Tweed jacket", "High-necked blouse", "Mourning dress", "Sailor suit",
    "Governess dress", "Laced bodice", "Leather jerkin", "Kirtle", "Woollen tunic", "Saxon tunic", "Leather jacket",
    "Striped jumper", "Hoodie", "Denim jacket", "Wolfskin tunic", "Tudor gown"].map(name => ({ name }));
  const BG = ["#f1e6ec", "#e4eef5", "#e8f2e6", "#f6eedb", "#ece8f6", "#f3e4dc",
    "Damask", "London fog", "Library", "Parchment", "Tudor timber", "Castle stone", "Stained glass", "Mead hall", "Gothic night", "Rose garden"];
  const BGN = ["Blush", "Sky", "Sage", "Cream", "Lavender", "Peach", ...BG.slice(6)];

  // Editor order and groups (indexes into the lists above).
  const ORDER = {
    skin: [6, 0, 1, 7, 2, 8, 3, 9, 4, 10, 5, 11, 12],
    hairCol: [0, 8, 1, 15, 2, 6, 13, 7, 3, 4, 5, 9, 10, 11, 12, 14]
  };
  const GROUPS = {
    hair: [["Traditional", [0, 1, 18, 2, 16, 3, 17, 6, 12, 22, 7, 4, 13, 14, 21, 5]], ["Alternative", [9, 10, 11, 19, 15, 20, 8, 23]]],
    outfit: [["Victorian", [1, 2, 3, 4, 5, 6, 7]], ["Renaissance", [8, 9, 18]], ["Medieval", [0, 10, 11]], ["Anglo-Saxon", [12, 17]], ["Modern", [13, 14, 15, 16]]],
    bg: [["Plain", [0, 1, 2, 3, 4, 5]], ["Scenes", [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]]]
  };

  // Pieces come from content/shop.json: slot, where each one comes from (level, league, shop or event) and its SVG markup.
  // The markup is our own content, checked by tools/build_content.py (no scripts or event handlers).
  const SHOP = (window.METHUSELAH && window.METHUSELAH.shop) || { price: {}, pieces: {} };
  const P = {};
  for (const [id, x] of Object.entries(SHOP.pieces)) P[id] = { ...x, draw: () => x.svg, over: x.over ? () => x.over : null };
  const PRICE = SHOP.price;
  const SLOTS = [["hat", "Hats"], ["outfit", "Outfits"], ["cape", "Capes"], ["acc", "Accessories"], ["frame", "Frames"]];

  const FIELDS = { skin: SKIN, face: FACES, hair: HAIRS, hairCol: HAIRC, outfit: OUTFIT, bg: BG, beard: BEARDS, eyes: EYES, lips: LIPS, marks: MARKS, pierce: PIERCE };
  const int = (v, n) => { v = Math.floor(+v); return Number.isFinite(v) && v >= 0 && v < n ? v : 0; };
  function clean(a) {
    a = a && typeof a === "object" ? a : {};
    const eq = {}, out = {};
    for (const [slot] of SLOTS) { const id = a.eq && a.eq[slot]; if (typeof id === "string" && P[id] && P[id].slot === slot) eq[slot] = id; }
    for (const [k, list] of Object.entries(FIELDS)) out[k] = int(a[k], list.length);
    out.eq = eq;
    return out;
  }

  // ---------- helpers ----------
  const mix = (hex, f) => { // f < 0 darkens towards black, f > 0 lightens towards white
    const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
    return "#" + ch.map(v => v.toString(16).padStart(2, "0")).join("");
  };
  const p = (d, fill, extra = "") => `<path d="${d}" fill="${fill}"${extra}/>`;
  const stroke = (d, col, w = 2, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  const circ = (x, y, r, fill, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${extra}/>`;
  const mirror = s => `<g transform="translate(120 0) scale(-1 1)">${s}</g>`;

  // ---------- hair ----------
  // Every style that has hair on top starts from CROWN, which sits above the top of the head (y=30), so no style
  // leaves a bald patch; each style then draws its own hairline back to the start.
  const CROWN = "M36 60C33 35 45 25 60 25S87 35 84 60";
  const PARTED = CROWN + "C83 50 74 40 61 37L60 41L59 37C46 40 37 50 36 60Z";
  function hairBack(h, c, d) {
    switch (h) {
      case 2: return p("M34 52C32 28 88 28 86 52L90 98C82 104 74 100 72 92H48C46 100 38 104 30 98Z", c);
      case 6: case 12: return p("M35 52C35 28 85 28 85 52C86 60 84 66 79 68H41C36 66 34 60 35 52Z", c);
      case 7: return p("M36 50H84V80H36Z", d);
      case 13: return circ(60, 42, 31, c) + Array.from({ length: 14 }, (_, i) => { const t = i / 14 * Math.PI * 2; return circ((60 + 30 * Math.cos(t)).toFixed(1), (42 + 30 * Math.sin(t)).toFixed(1), 7, c); }).join("");
      case 14: return [36, 42, 47, 73, 78, 84].map((x, i) => stroke(`M${x} 42C${x - 2} 62 ${x + 2} 80 ${x} ${94 + (i % 3) * 4}`, d, 5.4)).join("");
      case 16: return p("M34 52C32 28 88 28 86 52C88 64 84 72 88 82C92 92 86 100 80 102H40C34 100 28 92 32 82C36 72 32 64 34 52Z", c);
      case 19: return p("M34 52C32 28 88 28 86 52L87 82L82 77L79 84L75 78H45L41 84L38 77L33 82Z", c);
      case 22: return p("M78 38C92 40 98 54 96 70C95 82 90 92 92 100C86 98 82 88 84 76C86 62 84 50 76 44Z", c) + stroke("M88 56C90 70 88 82 89 94", d, 1.2, ' opacity=".6"');
      case 23: return p("M38 56H82V86C76 91 70 87 68 81H52C50 87 44 91 38 86Z", c);
      default: return "";
    }
  }
  function hairFront(h, c, d) {
    const sheen = stroke("M47 33q9-6 22-3", "#fff", 2.2, ' opacity=".22"');
    const sideLock = (path) => p(path, c) + mirror(p(path, c));
    switch (h) {
      case 0: return p(CROWN + "C82 50 78 44 72 41C66 44 58 43 54 40C49 43 42 46 38 54C37 56 36.5 58 36 60Z", c) + sheen;
      case 1: return p(CROWN + "C83 48 76 40 66 38C58 37 52 39 47 42C42 46 38 52 36 60Z", c) + stroke("M66 27q-2 6 0 11", d, 1.4) + sheen;
      case 2: return p(PARTED, c) + sideLock("M36 54C32 70 32 90 27 106C33 108 40 106 44 100C41 86 41 70 41 58Z");
      case 3: return circ(60, 21, 9.5, c) + stroke("M53 19q7-6 14 0", d, 1.3) + p(CROWN + "C82 46 72 36 60 36C48 36 38 46 36 60Z", c) + sheen;
      case 4: return p(CROWN + "C80 46 70 40 60 40C50 40 40 46 36 60Z", c) +
        [[38, 56], [37, 47], [40, 38], [46, 31], [53, 27], [60, 26], [67, 27], [74, 31], [80, 38], [83, 47], [82, 56], [45, 42], [52, 38], [60, 37], [68, 38], [75, 42]]
          .map(([x, y]) => circ(x, y, 6.5, c) + stroke(`M${x - 3} ${y + 1}q3-3 6 0`, d, 1, ' opacity=".7"')).join("");
      case 5: return `<ellipse cx="51" cy="37" rx="7" ry="3.4" fill="#fff" opacity=".22" transform="rotate(-20 51 37)"/>`;
      case 6: return p(PARTED, c) + [34, 86].map(x => [62, 71, 80, 89].map(y => circ(x, y, 5.2, c) + stroke(`M${x - 3} ${y}q3 3 6 0`, d, 1.1)).join("")).join("");
      case 7: return p("M33 78C30 46 40 25 60 25S90 46 87 78H80C81 64 80 52 79 46H41C40 52 39 64 40 78Z", c) + sheen;
      case 8: return p("M37 58C35 34 46 26 60 26S85 34 83 58C82 52 80 47 77 44L74 48L71 41L66 46L62 40L57 45L53 40L48 45L45 41C41 45 38 51 37 58Z", c);
      case 9: return p("M37 58C35 40 38 30 46 24C54 16 70 12 80 18C88 24 86 34 84 44C84 50 84 54 83 58C81 50 77 44 70 41C62 39 52 42 46 44C41 47 38 52 37 58Z", c)
        + stroke("M50 24q12-8 26-4", "#fff", 2.2, ' opacity=".25"');
      case 10: return p(CROWN + "C80 48 72 42 60 42C48 42 40 48 36 60Z", c, ' opacity=".28"') + p("M53 43L49 27L55 29L52 13L58 17L60 3L62 17L68 13L65 29L71 27L67 43Z", c);
      case 11: return p("M36 60C33 40 40 30 50 27L52 44C46 46 40 52 36 60Z", c, ' opacity=".28"')
        + p("M44 46C40 32 52 22 66 24C80 26 88 38 86 54C86 62 85 68 83 74C81 62 79 52 74 46C66 42 54 42 44 46Z", c) + stroke("M54 30q14-4 26 6", "#fff", 2, ' opacity=".22"');
      case 12: return p(PARTED, c) + [[81, 62], [82, 70], [83, 78], [84, 86], [85, 94], [86, 102]]
        .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.8" ry="5" fill="${c}" stroke="${d}" stroke-width=".8"/>`).join("")
        + `<rect x="82.5" y="106" width="7" height="3.2" rx="1.2" fill="#8b2e48"/>` + p("M83 109L86 116L89 109Z", c);
      case 13: return p("M38 54C36 38 46 31 60 31S84 38 82 54C78 44 70 39 60 39S42 44 38 54Z", c);
      case 14: return p(CROWN + "C80 48 72 42 60 42C48 42 40 48 36 60Z", c) + stroke("M48 30v10M56 27v13M64 27v13M72 30v10", d, 1.2, ' opacity=".7"')
        + [34, 39.5, 80.5, 86].map((x, i) => { const d1 = `M${x} 48C${x + (x < 60 ? -2 : 2)} 66 ${x} 82 ${x + (x < 60 ? -1 : 1)} ${94 + (i % 2) * 5}`; return stroke(d1, c, 4.8) + stroke(d1, d, 1, ' stroke-dasharray="1.2 2.6" opacity=".8"'); }).join("");
      case 15: return circ(40, 26, 10, c) + circ(80, 26, 10, c) + stroke("M34 25q6-5 12 0M74 25q6-5 12 0", d, 1.2) + p(PARTED, c);
      case 16: return p(CROWN + "C83 48 76 40 66 38C58 37 52 39 47 42C42 46 38 52 36 60Z", c)
        + sideLock("M36 56C30 66 38 74 32 84C28 92 34 100 30 106C36 108 42 104 43 98C40 90 44 84 41 76C38 68 42 62 40 58Z") + sheen;
      case 17: return p(CROWN + "C84 52 74 40 61 37L60 41L59 37C46 40 36 52 36 60Z", c)
        + [37, 83].map(x => `<ellipse cx="${x}" cy="61" rx="4.6" ry="7.4" fill="${c}"/>` + stroke(`M${x} 55.5v11`, d, 0.9, ' stroke-dasharray="1.6 1.6"')).join("")
        + stroke("M41 33Q60 22 79 33", d, 2.6, ' stroke-dasharray="3 2"');
      case 18: return p("M37 58C34 36 45 26 60 26S86 34 83 56C80 46 74 40 66 39C58 38 48 40 42 46C40 50 38 54 37 58Z", c)
        + stroke("M46 34q10-6 24-3M44 40q8-5 18-4", "#fff", 1.6, ' opacity=".3"') + p("M38.2 54H41L40.6 65C39.6 64 38.8 61 38.2 58Z", c) + mirror(p("M38.2 54H41L40.6 65C39.6 64 38.8 61 38.2 58Z", c));
      case 19: return p(CROWN + "C84 50 78 42 70 40C62 42 54 52 52 62C51 66 50 68 48 70C42 68 38 64 36 60Z", c) + stroke("M66 30q-8 10-12 24", d, 1.2, ' opacity=".6"');
      case 20: return p(PARTED, c) + p("M36 60C22 64 18 80 22 98C27 93 31 81 38 66Z", c) + p("M84 60C98 64 102 80 98 98C93 93 89 81 82 66Z", c)
        + circ(36, 63, 2.6, "#8b2e48") + circ(84, 63, 2.6, "#8b2e48");
      case 21: return p("M38 54C37 37 47 29 60 29S83 37 82 54C80 46 72 41 60 41S40 46 38 54Z", c, ' opacity=".8"');
      case 22: return p("M37 58C34 36 45 26 60 26S86 36 83 58C81 48 74 41 60 40C48 40 40 48 37 58Z", c) + sheen + circ(80, 42, 2.6, "#8b2e48");
      case 23: return p("M37 60C35 36 46 26 60 26S85 36 83 60C82 54 79 48 76 45L72 48L69 42L64 47L60 41L56 47L51 42L48 48L44 45C40 49 38 55 37 60Z", c);
      default: return "";
    }
  }

  // ---------- face ----------
  const INK = "#2a2228";
  const eye = {
    open: x => `<ellipse cx="${x}" cy="56" rx="2.7" ry="3.1" fill="${INK}"/>` + circ(x + 0.9, 54.8, 0.9, "#fff"),
    up: x => `<ellipse cx="${x}" cy="55" rx="2.7" ry="3.1" fill="${INK}"/>` + circ(x + 0.8, 53.6, 0.9, "#fff"),
    down: x => `<ellipse cx="${x}" cy="57.2" rx="2.6" ry="2.8" fill="${INK}"/>` + circ(x + 0.8, 56.2, 0.8, "#fff"),
    side: x => `<ellipse cx="${x + 1.2}" cy="56" rx="2.6" ry="3" fill="${INK}"/>`,
    wide: x => circ(x, 56, 4.3, "#fff", ` stroke="${INK}" stroke-width="1.1"`) + circ(x, 56, 2.2, INK),
    happy: x => stroke(`M${x - 4} 57.5q4-4.5 8 0`, INK, 2),
    calm: x => stroke(`M${x - 4} 56q4 3 8 0`, INK, 2),
    half: (x, sk) => `<ellipse cx="${x}" cy="56.6" rx="2.7" ry="2.6" fill="${INK}"/><rect x="${x - 4}" y="52" width="8" height="4" fill="${sk}"/>` + stroke(`M${x - 4} 56h8`, INK, 1.8)
  };
  const BROWS = {
    n: "M46 50q5-2 10 0M64 50q5-2 10 0", up: "M46 47q5-3 10 0M64 47q5-3 10 0", cross: "M46 49l9 3M74 49l-9 3",
    worry: "M46 51l9-3M74 51l-9-3", one: "M46 50q5-2 10 0M64 46q5-3 10 0", flat: "M46 50h10M64 50h10", soft: "M46 50q5-1.5 10 0M64 50q5-1.5 10 0"
  };
  // [left eye, right eye, brows, mouth, blush]
  const EXPR = [
    ["open", "open", "n", "smile", 1], ["calm", "calm", "soft", "small", 0], ["open", "open", "one", "crooked", 1], ["wide", "wide", "up", "o", 0],
    ["open", "open", "cross", "flat", 0], ["open", "happy", "n", "smile", 1], ["open", "open", "n", "grin", 1], ["half", "half", "one", "smirk", 0],
    ["half", "half", "soft", "yawn", 0], ["down", "down", "worry", "tiny", 2], ["happy", "happy", "up", "laugh", 1], ["open", "open", "worry", "wavy", 0],
    ["open", "open", "n", "pout", 1], ["side", "side", "one", "sly", 0], ["up", "up", "soft", "small", 1], ["half", "half", "flat", "meh", 0]
  ];
  function mouth(m, lc) {
    switch (m) {
      case "smile": return stroke("M52 66q8 7 16 0", lc, 2.4);
      case "small": return stroke("M54 67q6 3 12 0", lc, 2.2);
      case "crooked": return stroke("M53 67q9 2 14-3", lc, 2.4);
      case "o": return `<ellipse cx="60" cy="68" rx="3.5" ry="4.5" fill="${lc}"/>`;
      case "flat": return stroke("M54 68h12", lc, 2.4);
      case "grin": return p("M51 65Q60 76 69 65Z", "#5a1f22", ` stroke="${lc}" stroke-width="1.6" stroke-linejoin="round"`) + p("M53 65.6h14l-1 2.4h-12z", "#fff");
      case "smirk": return stroke("M54 68q7 1 12-3", lc, 2.4);
      case "yawn": return `<ellipse cx="60" cy="68" rx="2.6" ry="3" fill="${lc}"/>`;
      case "tiny": return stroke("M57 67.5q3 2 6 0", lc, 2);
      case "laugh": return p("M50 64Q60 79 70 64Z", "#5a1f22", ` stroke="${lc}" stroke-width="1.6" stroke-linejoin="round"`) + p("M54 70q6 4 12 0q-6-3-12 0z", "#d8606a");
      case "wavy": return stroke("M53 68q2-2 4 0t4 0t4 0t2 0", lc, 2);
      case "pout": return `<ellipse cx="60" cy="68" rx="2.8" ry="2.3" fill="${lc}"/>` + stroke("M58.5 67.6h3", "#fff", 0.8, ' opacity=".35"');
      case "sly": return stroke("M52 66q9 5 16-2", lc, 2.4) + stroke("M66 64.5l2.5-1.5", lc, 2);
      case "meh": return stroke("M54 68.5q6-1.5 12 0.6", lc, 2.2);
      default: return "";
    }
  }
  function faceUpper(a, sk, hc) {
    const [l, r, b, , blush] = EXPR[a.face], dk = mix(sk, -0.22);
    let s = "";
    if (a.eyes === 3) s += `<ellipse cx="51" cy="54" rx="6" ry="4.5" fill="#4b3a5e" opacity=".35"/><ellipse cx="69" cy="54" rx="6" ry="4.5" fill="#4b3a5e" opacity=".35"/>`;
    s += eye[l](51, sk) + eye[r](69, sk);
    if (a.eyes === 1 && !["happy", "calm"].includes(l)) s += stroke("M47.6 54.6l-2.4-1.4M48.2 53.2l-1.6-2", INK, 1.1);
    if (a.eyes === 1 && !["happy", "calm"].includes(r)) s += stroke("M72.4 54.6l2.4-1.4M71.8 53.2l1.6-2", INK, 1.1);
    if (a.eyes >= 2) s += stroke("M47.6 55.6l-3.6-2.6M72.4 55.6l3.6-2.6", INK, 1.6);
    s += stroke(BROWS[b], mix(hc, -0.35), 2.1, b === "soft" ? ' opacity=".8"' : "");
    s += stroke("M59.5 59.5q-2 4 1.2 4.6", dk, 1.6);                                   // nose
    if (blush) s += `<circle cx="45.5" cy="64" r="${blush > 1 ? 4.5 : 3.5}" fill="#e8846c" opacity="${blush > 1 ? 0.45 : 0.3}"/><circle cx="74.5" cy="64" r="${blush > 1 ? 4.5 : 3.5}" fill="#e8846c" opacity="${blush > 1 ? 0.45 : 0.3}"/>`;
    switch (a.marks) {
      case 1: s += [[44, 61], [47, 63], [45, 65], [49, 61.5], [76, 61], [73, 63], [75, 65], [71, 61.5], [58, 61], [62, 61]].map(([x, y]) => circ(x, y, 0.75, mix(sk, -0.4), ' opacity=".7"')).join(""); break;
      case 2: s += circ(69, 66, 1.1, "#3a2a28"); break;
      case 3: s += `<circle cx="45.5" cy="64.5" r="5" fill="#e0607a" opacity=".38"/><circle cx="74.5" cy="64.5" r="5" fill="#e0607a" opacity=".38"/>`; break;
      case 4: s += p("M46 59.5l.9 1.9 2 .2-1.5 1.4.5 2-1.9-1-1.9 1 .5-2-1.5-1.4 2-.2z", INK); break;
      case 5: s += stroke("M72 58l4.5 9", mix(sk, -0.3), 1.4) + stroke("M72.6 61.5l2.6-1.2M74.2 64.6l2.6-1.2", mix(sk, -0.3), 1); break;
    }
    return s;
  }
  function beard(n, c, d) {
    switch (n) {
      case 1: return p("M52 64.5C55 62.5 58.5 62.8 60 64C61.5 62.8 65 62.5 68 64.5C65 66.5 62 66 60 65.2C58 66 55 66.5 52 64.5Z", c);
      case 2: return p("M53 64.5C56 62.5 58.5 62.8 60 64C61.5 62.8 64 62.5 67 64.5C64 66 62 66 60 65.2C58 66 56 66 53 64.5Z", c)
        + stroke("M53.5 64.5C50 65.5 47 64 47.5 61.5M66.5 64.5C70 65.5 73 64 72.5 61.5", c, 1.8);
      case 3: return p("M38.5 58C39 68 42 73 47 75C48 71 50 67 53 65C56 63 64 63 67 65C70 67 72 71 73 75C78 73 81 68 81.5 58C79 62 76 64 72 64C68 61 52 61 48 64C44 64 41 62 38.5 58Z", c);
      case 4: return p("M38.5 58C38 76 48 86 60 86C72 86 82 76 81.5 58C79 64 75 68 70 69C67 65 53 65 50 69C45 68 41 64 38.5 58Z", c) + stroke("M50 75q10 5 20 0", d, 1, ' opacity=".5"');
      case 5: return p("M53 64.5C56 62.5 58.5 62.8 60 64C61.5 62.8 64 62.5 67 64.5C64 66 62 66 60 65.2C58 66 56 66 53 64.5Z", c) + p("M55 71C57 70 63 70 65 71C64 76 62 79 60 79C58 79 56 76 55 71Z", c);
      case 6: return p("M38.3 60A22 25 0 0 0 81.7 60C78 68 72 71.5 60 71.5S42 68 38.3 60Z", c, ' opacity=".28"') + p("M52 63.5q8-3 16 0q-8 2.4-16 0z", c, ' opacity=".35"');
      case 7: return p("M37.5 54L41.5 54L42 70C40.5 69 38.8 66 38.3 62Z", c) + mirror(p("M37.5 54L41.5 54L42 70C40.5 69 38.8 66 38.3 62Z", c));
      default: return "";
    }
  }
  function piercing(n) {
    const metal = "#cfd3d8", edge = ' stroke="#8d939b" stroke-width=".5"';
    switch (n) {
      case 1: return circ(37, 62.5, 1.3, metal, edge) + circ(83, 62.5, 1.3, metal, edge);
      case 2: return `<circle cx="37" cy="65" r="2.8" fill="none" stroke="#d4a95a" stroke-width="1.2"/><circle cx="83" cy="65" r="2.8" fill="none" stroke="#d4a95a" stroke-width="1.2"/>`;
      case 3: return circ(62.6, 62.4, 0.9, metal, edge);
      case 4: return `<path d="M62 62.4a1.6 1.6 0 1 0 1.2 1.8" fill="none" stroke="${metal}" stroke-width="1"/>`;
      case 5: return circ(72.5, 47.8, 0.85, metal, edge) + circ(74, 51.2, 0.85, metal, edge);
      case 6: return `<path d="M63.2 69.2a1.7 1.7 0 1 1-2.6 1.8" fill="none" stroke="${metal}" stroke-width="1"/>`;
      default: return "";
    }
  }

  // ---------- clothes ----------
  const SHOULDERS = "M16 120C18 97 37 87 60 87s42 10 44 33z";
  const base = (c, trim) => p(SHOULDERS, c) + (trim ? p("M50 87l10 15 10-15z", trim) : "");
  function outfit(n, sk, id) {
    const clip = `clip-path="url(#${id}s)"`;
    switch (n) {
      case 0: return base("#f3efe6", "#d6cfc2") + stroke("M55 91l5 7 5-7", "#cfc6b6", 1);
      case 1: return base("#3b3640", "#f3efe6") + stroke("M50 87l-6 22M70 87l6 22", "#28242c", 2) + circ(60, 108, 1.6, "#9a8f7a") + circ(60, 115, 1.6, "#9a8f7a");
      case 2: return base("#8b2e48", "#f6e9dc") + stroke("M44 92q16 10 32 0", "#f6e9dc", 1.5, ' opacity=".6"');
      case 3: return base("#8a7356", "#efe6d4") + `<g ${clip} opacity=".25">${[24, 36, 48, 72, 84, 96].map(x => stroke(`M${x} 88v32`, "#4d3d2a", 0.8)).join("")}${[98, 108].map(y => stroke(`M10 ${y}h100`, "#4d3d2a", 0.8)).join("")}</g>`;
      case 4: return p(SHOULDERS, "#f4efe4")
        + stroke("M56 92v26M60 92v26M64 92v26", "#ddd3c2", 1) + `<ellipse cx="60" cy="90" rx="3.3" ry="4" fill="#c98f72"/><ellipse cx="60" cy="90" rx="1.9" ry="2.5" fill="#f3e6da"/>`;
      case 5: return p(SHOULDERS, "#1f1a22")
        + [96, 103, 110, 117].map(y => circ(60, y, 1.5, "#4b4452")).join("");
      case 6: return p(SHOULDERS, "#233a66") + p("M44 88L60 106L76 88L86 93L60 118L34 93Z", "#f3f3f3") + stroke("M38 94L60 114L82 94", "#233a66", 1.4) + p("M55 104L65 104L60 112Z", "#b3242b");
      case 7: return p(SHOULDERS, "#5a6677") + `<ellipse cx="54" cy="89.5" rx="7.5" ry="4.2" fill="#f5f1ea"/><ellipse cx="66" cy="89.5" rx="7.5" ry="4.2" fill="#f5f1ea"/>` + [97, 104, 111].map(y => circ(60, y, 1.4, "#3b4453")).join("");
      case 8: return p(SHOULDERS, "#f3ece0") + stroke("M48 89q3 3 6 0M54 89q3 3 6 0M60 89q3 3 6 0M66 89q3 3 6 0", "#d9cdb8", 0.9)
        + p("M30 120C32 104 40 96 46 94L74 94C80 96 88 104 90 120Z", "#8b2433") + stroke("M56 98L64 102L56 106L64 110L56 114L64 118", "#e9d9b0", 1.2);
      case 9: return base("#6b4a2e", "#f3efe6") + `<ellipse cx="31" cy="100" rx="7.5" ry="4.6" fill="#5a3d25" transform="rotate(-28 31 100)"/><ellipse cx="89" cy="100" rx="7.5" ry="4.6" fill="#5a3d25" transform="rotate(28 89 100)"/>`
        + stroke("M60 102v18", "#4a3220", 1.2) + [106, 113].map(y => circ(62.5, y, 1.5, "#d4a95a")).join("");
      case 10: return p(SHOULDERS, "#3f6b3a") + p("M44 88Q60 104 76 88Z", "#efe6d4") + stroke("M57 104L63 108L57 112L63 116", "#e9d9b0", 1.2) + stroke("M44 88Q60 104 76 88", "#2f5a2b", 1.4);
      case 11: return p(SHOULDERS, "#34558b") + p("M57 87L60 98L63 87Z", sk) + stroke("M46 88Q60 96 74 88", "#d8b45a", 3) + stroke("M46 88Q60 96 74 88", "#8b2e48", 1, ' stroke-dasharray="1.6 1.6"');
      case 12: return p(SHOULDERS, "#9a3324") + stroke("M46 88Q60 97 74 88", "#e0b84a", 4) + stroke("M46 88Q60 97 74 88", "#5a2316", 1.4, ' stroke-dasharray="2 2"')
        + stroke("M22 112h20M78 112h20", "#e0b84a", 3);
      case 13: return p(SHOULDERS, "#1e1c21") + p("M48 87L60 120L72 87Z", "#f2f0ec")
        + [[94, 9.5], [101, 6.9], [108, 4.4], [115, 1.8]].map(([y, w]) => stroke(`M${60 - w} ${y}h${2 * w}`, "#1e1c21", 2.6, ' stroke-linecap="butt"')).join("")
        + p("M48 87L41 101L53 108Z", "#2e2b33") + p("M72 87L79 101L67 108Z", "#2e2b33") + circ(80, 106, 2.2, "#8e5cc2") + stroke("M72 108v12", "#9a9aa2", 1);
      case 14: return p(SHOULDERS, "#f4f1ea") + `<g ${clip}>${[94, 101, 108, 115].map(y => `<rect x="10" y="${y}" width="100" height="3.4" fill="#253b66"/>`).join("")}</g>` + stroke("M50 87Q60 94 70 87", "#253b66", 2);
      case 15: return p(SHOULDERS, "#6b7a8f") + p("M38 92C42 80 78 80 82 92C74 86 46 86 38 92Z", "#5a687b") + stroke("M56 92l-1 14M64 92l1 14", "#f3f3f3", 1.3) + stroke("M44 116q16 4 32 0", "#5a687b", 1.5);
      case 16: return base("#4a6a9a", "#f2f0ec") + p("M50 87L43 96L52 99Z", "#6a88b6") + p("M70 87L77 96L68 99Z", "#6a88b6")
        + stroke("M30 104h20M70 104h20", "#d6a04a", 0.9, ' stroke-dasharray="1.5 1.5"') + circ(60, 110, 1.4, "#c9d3e0") + circ(60, 117, 1.4, "#c9d3e0");
      case 17: return p(SHOULDERS, "#6d5a42") + [[30, 96], [36, 92], [42, 90], [48, 89], [72, 89], [78, 90], [84, 92], [90, 96], [24, 101], [96, 101]].map(([x, y]) => circ(x, y, 5, "#b0a084")).join("")
        + stroke("M48 104h24", "#3f3326", 2.4) + circ(60, 104, 2, "#c9a24a");
      case 18: return p(SHOULDERS, "#3b2a5a") + p("M45 89H75V99H45Z", sk) + stroke("M45 89V99H75V89", "#f3efe6", 2.2, ' stroke-dasharray=".1 3"') + circ(60, 103, 2.2, "#d4a95a") + circ(60, 103, 1, "#8b2433");
      default: return base("#f3efe6", "#d6cfc2");
    }
  }

  // High collars go over the neck, which is drawn after the clothes.
  function collar(n) {
    if (n === 4) return `<rect x="51" y="73" width="18" height="16" rx="3" fill="#f4efe4" stroke="#d8cfbf" stroke-width="1"/>`;
    if (n === 5) return `<rect x="51" y="73" width="18" height="16" rx="3" fill="#1f1a22"/>` + stroke("M52 75h16", "#5a5160", 1, ' stroke-dasharray="1.5 1.5"');
    return "";
  }

  // ---------- backdrops ----------
  function backdrop(n, id) {
    if (n < 6) return `<rect width="120" height="120" fill="${BG[n]}"/>`;
    const R = (fill) => `<rect width="120" height="120" fill="${fill}"/>`;
    switch (n) {
      case 6: return `<defs><pattern id="${id}p" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M12 3C15 8 20 9 20 12S15 16 12 21C9 16 4 15 4 12S9 8 12 3Z" fill="#7d3a4e"/><circle cx="0" cy="0" r="2" fill="#7d3a4e"/><circle cx="24" cy="24" r="2" fill="#7d3a4e"/></pattern></defs>${R("#692a3c")}${R(`url(#${id}p)`)}`;
      case 7: return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d93a3"/><stop offset="1" stop-color="#cfc8bc"/></linearGradient></defs>${R(`url(#${id}g)`)}`
        + p("M0 120V78H10V66H16V78H26V70H34V84H44V120Z", "#6b7182") + p("M76 120V82H84V68H90V82H100V72H108V64H112V72H120V120Z", "#6b7182")
        + `<circle cx="102" cy="28" r="12" fill="#f5d68a" opacity=".25"/><circle cx="102" cy="28" r="5" fill="#f8e2a4"/><rect x="101" y="33" width="2" height="30" fill="#3e4250"/>`;
      case 8: {
        const cols = ["#8b2e48", "#2f5d4a", "#27344f", "#b98a3e", "#5e3477", "#6b4a2e", "#a33a2a"];
        let s = R("#4a3426");
        [[6, 34], [44, 72], [82, 110]].forEach(([top, shelf], row) => {
          let x = 2, i = row * 3;
          while (x < 118) { const w = 5 + (i * 7) % 5, h = 18 + (i * 5) % 9; s += `<rect x="${x}" y="${shelf - h}" width="${w}" height="${h}" fill="${cols[i % cols.length]}"/>`; x += w + 1; i++; }
          s += `<rect x="0" y="${shelf}" width="120" height="4" fill="#2e2018"/>`;
        });
        return s;
      }
      case 9: return `<defs><radialGradient id="${id}g"><stop offset=".55" stop-color="#f1e3c2"/><stop offset="1" stop-color="#d2b884"/></radialGradient></defs>${R(`url(#${id}g)`)}`
        + stroke("M10 16q6-4 12 0t12 0t12 0M74 16q6-4 12 0t12 0t12 0M8 26q8-3 16 0t16 0M84 26q8-3 16 0t14 0", "#8a6a3a", 1, ' opacity=".35"');
      case 10: return R("#f2eadb") + [[0, 10], [110, 10], [50, 6]].map(([x, w]) => `<rect x="${x}" y="0" width="${w}" height="120" fill="#3b2a1e" opacity="${x === 50 ? 0 : 1}"/>`).join("")
        + stroke("M10 40L40 0M110 40L80 0M0 70H120", "#3b2a1e", 6, ' stroke-linecap="butt"');
      case 11: return `<defs><pattern id="${id}p" width="30" height="16" patternUnits="userSpaceOnUse"><rect width="30" height="16" fill="#8f8a82"/><path d="M0 .5H30M0 8.5H30M15 0V8M0 8V16M30 8V16" stroke="#6e6a63" stroke-width="1.2"/></pattern></defs>${R(`url(#${id}p)`)}`;
      case 12: return R("#2a2a35") + `<g stroke="#2a2a35" stroke-width="2.4">`
        + [["M20 120V40Q20 10 60 6Q100 10 100 40V120Z", "#27344f"], ["M20 40Q20 10 60 6V40Z", "#8b2433"], ["M60 6Q100 10 100 40H60Z", "#2f5d4a"],
          ["M20 40H60V80H20Z", "#c9a24a"], ["M60 40H100V80H60Z", "#5e3477"], ["M20 80H60V120H20Z", "#2f5d4a"], ["M60 80H100V120H60Z", "#8b2433"]].map(([d, f]) => p(d, f, ' opacity=".85"')).join("") + "</g>";
      case 13: return `<defs><radialGradient id="${id}g" cx=".5" cy="1" r=".8"><stop offset="0" stop-color="#e89a4a"/><stop offset="1" stop-color="#5a3820"/></radialGradient></defs>${R(`url(#${id}g)`)}`
        + [12, 30, 48, 66, 84, 102].map(x => stroke(`M${x} 0V120`, "#3e2614", 1.2, ' opacity=".5"')).join("") + stroke("M0 18H120", "#3e2614", 4, ' stroke-linecap="butt"');
      case 14: return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1830"/><stop offset="1" stop-color="#3a2d55"/></linearGradient></defs>${R(`url(#${id}g)`)}`
        + circ(96, 24, 10, "#f0ead0") + circ(100, 21, 9, "#241e3a") + [[14, 14], [30, 30], [70, 12], [22, 48], [104, 52]].map(([x, y]) => circ(x, y, 0.9, "#f0ead0")).join("")
        + p("M24 26q3-3 6 0q1-2 2 0q1-2 2 0q3-3 6 0q-4 1-5 4q-1-2-3-2q-2 0-3 2q-1-3-5-4z", "#0f0c1a");
      case 15: return R("#4d7a4a") + [[14, 18], [46, 10], [96, 16], [20, 52], [102, 50], [8, 86], [110, 88], [76, 6]].map(([x, y], i) =>
        circ(x, y, 6, i % 2 ? "#d96a9a" : "#b3242b") + stroke(`M${x - 3} ${y}q3-3 6 0q-1 3-4 2`, "#fff", 0.9, ' opacity=".45"')).join("");
      default: return R(BG[0]);
    }
  }

  // ---------- portrait ----------
  let uidN = 0;
  // view: "face" zooms on the head (used by the editor's small pickers).
  function svg(raw, size = 96, label = "Avatar", view = "") {
    const a = clean(raw), sk = SKIN[a.skin], hc = HAIRC[a.hairCol], hd = mix(hc, -0.3), e = a.eq, id = "av" + (++uidN);
    const pc = s => e[s] ? P[e[s]] : null;
    const cape = pc("cape"), hat = pc("hat"), lc = LIPC[a.lips];
    const vb = view === "face" ? "24 8 72 72" : "0 0 120 120";
    const hood = hat && e.hat === "hood";
    return `<svg class="avatar" viewBox="${vb}" width="${size}" height="${size}" role="img" aria-label="${String(label).replace(/[&<>"']/g, "")}"><defs><clipPath id="${id}"><rect width="120" height="120" rx="22"/></clipPath><clipPath id="${id}s"><path d="${SHOULDERS}"/></clipPath></defs>
<g clip-path="url(#${id})">${backdrop(a.bg, id)}${cape ? cape.draw() : ""}${hairBack(a.hair, hc, hd)}
${pc("outfit") ? pc("outfit").draw() : outfit(a.outfit, sk, id)}<rect x="52" y="72" width="16" height="17" rx="4" fill="${sk}"/>${pc("outfit") ? "" : collar(a.outfit)}${cape && cape.over ? cape.over() : ""}
<circle cx="37.5" cy="58" r="4.5" fill="${sk}"/><circle cx="82.5" cy="58" r="4.5" fill="${sk}"/>${stroke("M36 56.5q1.6-1.6 3 0.4", mix(sk, -0.18), 1.1)}${stroke("M84 56.5q-1.6-1.6-3 0.4", mix(sk, -0.18), 1.1)}
<ellipse cx="60" cy="55" rx="22" ry="25" fill="${sk}"/>${faceUpper(a, sk, hc)}${beard(a.beard, hc, hd)}${mouth(EXPR[a.face][3], lc)}
${hood ? "" : hairFront(a.hair, hc, hd)}${piercing(a.pierce)}${hat ? hat.draw() : ""}${pc("acc") ? pc("acc").draw() : ""}</g>${pc("frame") ? pc("frame").draw() : ""}</svg>`;
  }

  window.AVATAR = { SKIN, SKINN, HAIRC, HAIRCN, BG, BGN, OUTFIT, FACES, HAIRS, BEARDS, EYES, LIPS, LIPC, MARKS, PIERCE, ORDER, GROUPS, PIECES: P, PRICE, SLOTS, clean, svg };
})();
