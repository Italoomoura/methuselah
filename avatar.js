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

  // Pieces: slot, where it comes from (level n or league index), and how it is drawn.
  const P = {
    // league pieces
    hood: { name: "Simple hood", slot: "hat", src: "league", at: 0, draw: () => `<path d="M24 96C18 46 36 18 60 18s42 28 36 78l-13-5C86 68 80 37 60 37S34 68 37 91z" fill="#7a5a3c"/><path d="M37 91C34 68 40 37 60 37s26 31 23 54" fill="none" stroke="#5c422b" stroke-width="2.5"/>` },
    belt: { name: "Leather belt", slot: "acc", src: "league", at: 0, draw: () => `<rect x="22" y="110" width="76" height="7" fill="#6b4a2e"/><rect x="55" y="108.5" width="10" height="10" rx="1.5" fill="none" stroke="#d4a95a" stroke-width="2.2"/>` },
    shortcloak: { name: "Short cloak", slot: "cape", src: "league", at: 1, draw: () => `<path d="M8 120C10 92 30 80 60 80s50 12 52 40z" fill="#2f5d4a"/>` },
    brooch: { name: "Brooch", slot: "acc", src: "league", at: 1, draw: () => `<ellipse cx="60" cy="104" rx="5.5" ry="7" fill="#d4a95a"/><ellipse cx="60" cy="104" rx="3" ry="4.2" fill="#8b2e48"/>` },
    goldcoat: { name: "Coat with gold buttons", slot: "outfit", src: "league", at: 2, draw: () => body("#27344f", "#f3efe6") + [98, 106, 114].map(y => `<circle cx="66" cy="${y}" r="2.2" fill="#e0b85a"/>`).join("") },
    cravat: { name: "White cravat", slot: "acc", src: "league", at: 2, draw: () => `<path d="M52 86c4 3 12 3 16 0l-3 8 4 14-9 4-9-4 4-14z" fill="#fbf8f2" stroke="#ddd5c8"/>` },
    highcollar: { name: "High-collar cape", slot: "cape", src: "league", at: 3, draw: () => `<path d="M10 120C12 90 32 82 60 82s48 8 50 38z" fill="#1d1a22"/>`, over: () => `<path d="M30 96L34 60 52 86zM90 96L86 60 68 86z" fill="#8b2e48" stroke="#1d1a22" stroke-width="2"/>` },
    monocle: { name: "Monocle", slot: "acc", src: "league", at: 3, draw: () => `<circle cx="69" cy="56" r="6.5" fill="rgba(255,255,255,.25)" stroke="#d4a95a" stroke-width="2"/><path d="M75 58c4 10 6 20 2 30" fill="none" stroke="#d4a95a" stroke-width="1.2"/>` },
    embroidered: { name: "Embroidered coat", slot: "outfit", src: "league", at: 4, draw: () => body("#1f5f64", "#f3efe6") + `<path d="M34 104c4-6 10-6 12 0s-6 8-8 4M86 104c-4-6-10-6-12 0s6 8 8 4" fill="none" stroke="#e0b85a" stroke-width="2"/>` },
    cane: { name: "Walking cane", slot: "acc", src: "league", at: 4, draw: () => `<path d="M104 120L110 76" stroke="#3a2a1c" stroke-width="3.5"/><circle cx="110.5" cy="74" r="4.5" fill="#e0b85a"/>` },
    velvet: { name: "Velvet mantle", slot: "cape", src: "league", at: 5, draw: () => `<path d="M6 120C8 88 30 78 60 78s52 10 54 42z" fill="#55286a"/>`, over: () => `<path d="M18 110c10-14 24-20 34-22M102 110c-10-14-24-20-34-22" fill="none" stroke="#fbf8f2" stroke-width="7" stroke-linecap="round"/>` + [[24, 103], [34, 95], [44, 90], [96, 103], [86, 95], [76, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#1d1a22"/>`).join("") },
    coronet: { name: "Ducal coronet", slot: "hat", src: "league", at: 5, draw: () => `<path d="M38 36l4-14 8 8 10-12 10 12 8-8 4 14z" fill="#e0b85a" stroke="#a37a26"/><rect x="38" y="33" width="44" height="6" rx="2" fill="#c79328"/><circle cx="60" cy="36" r="2.2" fill="#b3263f"/><circle cx="48" cy="36" r="1.8" fill="#2f5d9e"/><circle cx="72" cy="36" r="1.8" fill="#2f5d9e"/>` },
    crownages: { name: "Crown of Ages", slot: "hat", src: "league", at: 6, draw: () => `<path d="M36 38l2-20 8 9 6-14 8 11 8-11 6 14 8-9 2 20z" fill="#cfd3dc" stroke="#7d8594"/><path d="M44 18l-6-12M76 18l6-12M60 14V0" stroke="#1d1a22" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="30" r="3" fill="#7b3fa0"/>` },
    goldframe: { name: "Golden frame", slot: "frame", src: "league", at: 6, draw: () => `<rect x="3" y="3" width="114" height="114" rx="22" fill="none" stroke="#d4a95a" stroke-width="6"/><rect x="8" y="8" width="104" height="104" rx="18" fill="none" stroke="#f3d998" stroke-width="1.5"/>` },
    // level pieces (every 5 levels)
    tophat: { name: "Top hat", slot: "hat", src: "level", at: 5, draw: () => `<ellipse cx="60" cy="33" rx="31" ry="5" fill="#1d1a22"/><rect x="44" y="4" width="32" height="30" rx="2" fill="#1d1a22"/><rect x="44" y="25" width="32" height="5" fill="#8b2e48"/>` },
    bowtie: { name: "Bow tie", slot: "acc", src: "level", at: 10, draw: () => `<path d="M60 92l-11-6v12zM60 92l11-6v12z" fill="#1d1a22"/><circle cx="60" cy="92" r="2.6" fill="#1d1a22"/>` },
    watchchain: { name: "Pocket watch", slot: "acc", src: "level", at: 15, draw: () => `<path d="M40 102c8 8 20 8 28 2" fill="none" stroke="#e0b85a" stroke-width="1.8" stroke-dasharray="2 1.5"/><circle cx="70" cy="104" r="5" fill="#e0b85a" stroke="#a37a26"/><path d="M70 101v3h2" stroke="#5a3f14" stroke-width="1"/>` },
    bowler: { name: "Bowler hat", slot: "hat", src: "level", at: 20, draw: () => `<ellipse cx="60" cy="34" rx="29" ry="5" fill="#2b2420"/><path d="M40 34c0-26 40-26 40 0z" fill="#2b2420"/><rect x="40" y="29" width="40" height="4" fill="#4a3d35"/>` },
    waistcoat: { name: "Waistcoat", slot: "outfit", src: "level", at: 25, draw: () => body("#f3efe6", "#f3efe6") + `<path d="M40 92l20 18 20-18 6 28H34z" fill="#8b2e48"/>` + [102, 110].map(y => `<circle cx="60" cy="${y}" r="1.8" fill="#e0b85a"/>`).join("") },
    deerstalker: { name: "Deerstalker", slot: "hat", src: "level", at: 30, draw: () => `<path d="M36 40c0-28 48-28 48 0z" fill="#a08158"/><path d="M36 40c0-28 48-28 48 0" fill="none" stroke="#6e5638" stroke-width="1" stroke-dasharray="3 3"/><path d="M30 40h60l-4 4H34z" fill="#8a6c45"/><path d="M38 40l-4 14 7-4zM82 40l4 14-7-4z" fill="#a08158"/>` },
    lacecollar: { name: "Lace collar", slot: "acc", src: "level", at: 35, draw: () => [42, 48, 54, 60, 66, 72, 78].map((x, i) => `<circle cx="${x}" cy="${[90, 93, 95, 96, 95, 93, 90][i]}" r="4.2" fill="#fbf8f2" stroke="#ddd5c8"/>`).join("") },
    ravenpin: { name: "Raven feather pin", slot: "acc", src: "level", at: 40, draw: () => `<path d="M38 112c2-10 6-16 12-20-1 8-5 14-12 20z" fill="#1d1a22"/><path d="M38 112l12-20" stroke="#4b4452" stroke-width=".8"/><circle cx="44" cy="104" r="1.8" fill="#e0b85a"/>` },
    opera: { name: "Opera cloak", slot: "cape", src: "level", at: 45, draw: () => `<path d="M8 120C10 90 30 80 60 80s50 10 52 40z" fill="#1d1a22"/><path d="M22 120c2-16 8-26 16-30M98 120c-2-16-8-26-16-30" fill="none" stroke="#b3263f" stroke-width="5"/>` },
    gildedtop: { name: "Gilded top hat", slot: "hat", src: "level", at: 50, draw: () => `<ellipse cx="60" cy="33" rx="31" ry="5" fill="#c79328"/><rect x="44" y="2" width="32" height="32" rx="2" fill="#e0b85a"/><rect x="44" y="24" width="32" height="5" fill="#1d1a22"/><path d="M50 8v14" stroke="#fff3c4" stroke-width="3" opacity=".7"/>` },

    // shop pieces (bought with sovereigns; rarity sets the price)
    flatcap: { name: "Flat cap", slot: "hat", src: "shop", rarity: "common", draw: () => `<path d="M34 38c0-16 52-16 52 0z" fill="#6b5a45"/><path d="M30 38c10-6 50-8 64 2-4 4-60 4-64-2z" fill="#56483a"/><path d="M40 30c8-6 32-6 40 0" fill="none" stroke="#4a3d31" stroke-width="1"/>` },
    boater: { name: "Straw boater", slot: "hat", src: "shop", rarity: "common", draw: () => `<ellipse cx="60" cy="34" rx="33" ry="6" fill="#e2c27a" stroke="#b8964f"/><rect x="42" y="18" width="36" height="16" rx="3" fill="#e9cc87" stroke="#b8964f"/><rect x="42" y="27" width="36" height="5" fill="#2f4a7a"/>` },
    spectacles: { name: "Round spectacles", slot: "acc", src: "shop", rarity: "common", draw: () => `<circle cx="51" cy="56" r="6.5" fill="rgba(255,255,255,.25)" stroke="#a37a26" stroke-width="1.8"/><circle cx="69" cy="56" r="6.5" fill="rgba(255,255,255,.25)" stroke="#a37a26" stroke-width="1.8"/><path d="M57.5 56h5M44.5 55l-6-2M75.5 55l6-2" stroke="#a37a26" stroke-width="1.6"/>` },
    scarf: { name: "Knitted scarf", slot: "acc", src: "shop", rarity: "common", draw: () => `<path d="M44 84c10 8 22 8 32 0l2 8c-12 8-24 8-36 0z" fill="#b3263f"/><path d="M68 90l4 26h-9l-2-24z" fill="#b3263f"/><path d="M63 112h9M64 107h8" stroke="#8a1d31" stroke-width="1.4"/>` },
    greycloak: { name: "Travelling cloak", slot: "cape", src: "shop", rarity: "common", draw: () => `<path d="M8 120C10 92 30 81 60 81s50 11 52 39z" fill="#6f6a72"/>` },
    peacoat: { name: "Navy pea coat", slot: "outfit", src: "shop", rarity: "common", draw: () => body("#263a5c", "#f3efe6") + [[52, 100], [68, 100], [52, 110], [68, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#c9ced8"/>`).join("") },
    featheredcap: { name: "Feathered cap", slot: "hat", src: "shop", rarity: "rare", draw: () => `<path d="M32 38c2-14 18-20 30-20s26 6 28 20z" fill="#3b2c4f"/><rect x="31" y="34" width="60" height="6" rx="3" fill="#2a1f39"/><path d="M78 30c10-14 20-20 30-22-6 8-14 18-26 26z" fill="#e8e2d6" stroke="#b9b0a0"/>` },
    ruff: { name: "Elizabethan ruff", slot: "acc", src: "shop", rarity: "rare", draw: () => `<ellipse cx="60" cy="88" rx="24" ry="7" fill="#fbf8f2" stroke="#d7cfc2"/>` + [40, 46, 52, 58, 64, 70, 76].map(x => `<path d="M${x} 82q3 6 0 12" fill="none" stroke="#d7cfc2" stroke-width="1.2"/>`).join("") },
    doublet: { name: "Slashed doublet", slot: "outfit", src: "shop", rarity: "rare", draw: () => body("#8a2234", "#e9cc87") + [30, 40, 80, 90].map(x => `<path d="M${x} 98v14" stroke="#e9cc87" stroke-width="3" stroke-linecap="round"/>`).join("") + `<path d="M60 102v18" stroke="#e9cc87" stroke-width="1.5" stroke-dasharray="2 3"/>` },
    batbrooch: { name: "Bat brooch", slot: "acc", src: "shop", rarity: "rare", draw: () => `<path d="M60 100c-3-3-8-4-12-2 3 1 4 4 3 6 2-1 5 0 6 2 1-2 2-3 3-3s2 1 3 3c1-2 4-3 6-2-1-2 0-5 3-6-4-2-9-1-12 2z" fill="#1d1a22" stroke="#8b2e48" stroke-width=".8"/>` },
    silverframe: { name: "Silver frame", slot: "frame", src: "shop", rarity: "rare", draw: () => `<rect x="3" y="3" width="114" height="114" rx="22" fill="none" stroke="#b9bec8" stroke-width="5"/><rect x="8" y="8" width="104" height="104" rx="18" fill="none" stroke="#e6e9ef" stroke-width="1.5"/>` },
    vampirecape: { name: "Countess's cape", slot: "cape", src: "shop", rarity: "epic", draw: () => `<path d="M4 120C6 86 28 76 60 76s54 10 56 44z" fill="#14111a"/><path d="M14 120c4-20 14-30 26-34M106 120c-4-20-14-30-26-34" fill="none" stroke="#a0162e" stroke-width="7"/>`, over: () => `<path d="M26 92L22 52 50 84zM94 92L98 52 70 84z" fill="#a0162e" stroke="#14111a" stroke-width="2.5"/>` },
    raven: { name: "Edgar on your shoulder", slot: "acc", src: "shop", rarity: "epic", draw: () => `<path d="M82 92c2-10 10-16 18-14 6 2 8 8 6 14z" fill="#1d1a22"/><circle cx="100" cy="80" r="7" fill="#1d1a22"/><path d="M106 79l8 2-8 3z" fill="#e0b85a"/><circle cx="102" cy="78.5" r="1.4" fill="#fff"/><path d="M92 72h14v-3l-2-7h-10l-2 7z" fill="#1d1a22"/><rect x="92" y="69" width="14" height="2" fill="#8b2e48"/>` },
    jester: { name: "Jester's cap", slot: "hat", src: "shop", rarity: "epic", draw: () => `<path d="M36 40c0-10 10-16 24-16s24 6 24 16z" fill="#2f5d4a"/><path d="M40 30C30 22 22 22 16 28M60 24c0-10 2-16 6-20M80 30c10-8 18-8 24-2" fill="none" stroke="#b3263f" stroke-width="8" stroke-linecap="round"/><circle cx="15" cy="30" r="4" fill="#e0b85a"/><circle cx="67" cy="4" r="4" fill="#e0b85a"/><circle cx="105" cy="30" r="4" fill="#e0b85a"/><rect x="35" y="36" width="50" height="6" rx="3" fill="#e0b85a"/>` },
    roseframe: { name: "Gothic rose frame", slot: "frame", src: "shop", rarity: "epic", draw: () => `<rect x="3" y="3" width="114" height="114" rx="22" fill="none" stroke="#1d1a22" stroke-width="5"/>` + [[14, 14], [106, 14], [14, 106], [106, 106]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#a0162e"/><circle cx="${x}" cy="${y}" r="3.5" fill="#6d0f20"/><path d="M${x - 9} ${y + 5}q4-2 6 1" stroke="#2f5d4a" stroke-width="2.5" fill="none"/>`).join("") },

    // seasonal event pieces (one per event, earned by finishing all its missions; never sold)
    rosebrooch: { name: "Courtly rose", slot: "acc", src: "event", ev: "courtly", draw: () => `<path d="M66 104c2-6 6-6 7 0" stroke="#2f5d4a" stroke-width="2" fill="none"/><path d="M62 110l-6 4M74 110l6 4" stroke="#2f5d4a" stroke-width="3" stroke-linecap="round"/><circle cx="68" cy="102" r="6.5" fill="#b3263f"/><path d="M64 102a4 4 0 0 1 8 0a3 3 0 0 1-6 1" fill="none" stroke="#6d0f20" stroke-width="1.4"/>` },
    laurel: { name: "Bard's laurel", slot: "hat", src: "event", ev: "bard", draw: () => [-1, 1].map(sd => [0, 1, 2, 3, 4].map(i => { const ang = (195 + i * 16) * Math.PI / 180, x = 60 + sd * (60 - (60 + 28 * Math.cos(ang))) * -1, y = 38 + 15 * Math.sin(ang), rot = sd * (i * 16 + 15); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6.5" ry="3" fill="${i % 2 ? "#4f7a3a" : "#6b9a4c"}" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join("")).join("") + `<circle cx="60" cy="23" r="3" fill="#c79328"/>` },
    flowercrown: { name: "Midsummer crown", slot: "hat", src: "event", ev: "midsummer", draw: () => `<path d="M33 36c8-8 46-8 54 0" fill="none" stroke="#4f7a3a" stroke-width="4"/>` + [[36, 34, "#f2c14e"], [46, 29, "#e86a92"], [56, 27, "#fff"], [66, 27, "#9b7fd4"], [76, 29, "#f2c14e"], [85, 34, "#e86a92"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="rgba(0,0,0,.15)"/><circle cx="${x}" cy="${y}" r="1.6" fill="#c79328"/>`).join("") },
    batwings: { name: "Gothic bat wings", slot: "cape", src: "event", ev: "gothic", draw: () => `<path d="M40 92C24 70 10 66 2 70c6 4 6 10 4 14 6-4 10-2 12 2 2-5 8-6 12-2-1-5 3-8 10 8zM80 92c16-22 30-26 38-22-6 4-6 10-4 14-6-4-10-2-12 2-2-5-8-6-12-2 1-5-3-8-10 8z" fill="#1d1a22" stroke="#5b2340" stroke-width="1.5"/>` },
    hollycrown: { name: "Yuletide holly", slot: "hat", src: "event", ev: "yule", draw: () => `<path d="M33 36c8-9 46-9 54 0" fill="none" stroke="#2f5d4a" stroke-width="5"/>` + [38, 50, 62, 74, 84].map((x, i) => `<path d="M${x - 6} ${33 - (i % 2) * 3}q6-7 12 0q-6 3-12 0z" fill="#2f7a4a"/>`).join("") + [[44, 30], [47, 33], [68, 28], [71, 31], [58, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#c0202f"/>`).join("") }
  };
  const PRICE = { common: 40, rare: 120, epic: 350 };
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
