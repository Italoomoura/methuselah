# Checks the content files and writes content/manifest.json. Run it before every push:
#
#   python tools/build_content.py            (check + write the manifest)
#   python tools/build_content.py --min-app 2  (also raise the oldest app version that may use this content)
#
# Phones read content/manifest.json on launch. When "version" is higher than what they have, they download
# the files whose hash changed. "minApp" protects older apps: content that needs new code sets it to the
# APP_VERSION of that code (boot.js), and older apps keep their current content until they update.
import json, os, sys, hashlib, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = lambda *p: os.path.join(root, *p)
load = lambda p: json.load(open(p, encoding="utf-8"))
FILES = ["course", "shop", "events", "achievements"]
RULES = {"socLevel", "lessons", "perfect", "streak", "parts", "sections", "crowns", "methuselah", "eventPieces", "seasonRun", "seasons",
         "words", "level", "league", "friends", "wearing", "xp", "owned"}
MISSIONS = {"lessons", "xp", "perfect", "days", "legend", "words"}
SLOTS = {"hat", "outfit", "cape", "acc", "frame"}
errors, warnings = [], []
def err(m): errors.append(m)

data = {f: load(C("content", f + ".json")) for f in FILES}
course, shop, events, ach = data["course"], data["shop"], data["events"], data["achievements"]

# course
tracks = {t["id"]: t for t in course["tracks"]}
for t in course["tracks"]:
    for k in ("id", "name", "period", "guide", "sections"):
        if k not in t: err(f"track {t.get('id')}: missing {k}")
    if t.get("guide") not in course["characters"]: err(f"track {t['id']}: unknown guide {t.get('guide')}")
mods = {}
for i, p in enumerate(course["parts"]):
    where = f"part {i} ({p.get('title')})"
    t = tracks.get(p.get("track"))
    if not t: err(f"{where}: unknown track {p.get('track')}"); continue
    if p.get("sec", 1) not in [s["n"] for s in t["sections"]]: err(f"{where}: section {p.get('sec')} not in track {t['id']}")
    for k, n in (("tips", 1), ("sentences", 4), ("words", 4), ("fills", 1), ("dialogues", 1), ("readings", 1)):
        if len(p.get(k, [])) < n: err(f"{where}: needs at least {n} {k}")
    for s in p.get("sentences", []):
        key = (t["id"], s["mod"].strip().lower())
        # allowed (the app accepts either translation), but worth a look
        if key in mods and mods[key] != s["en"]: warnings.append(f"{where}: two translations share the modern sentence {s['mod']!r}")
        mods[key] = s["en"]
    for f in p.get("fills", []) + p.get("dialogues", []):
        if f["answer"] not in f["options"]: err(f"{where}: answer not in options: {f['answer']!r}")
        if len(set(f["options"])) != len(f["options"]): err(f"{where}: repeated option in {f['answer']!r}")
    for r in p.get("readings", []):
        if r["answer"] not in r["options"]: err(f"{where}: reading answer not in options")

# shop
for pid, pc in shop["pieces"].items():
    if pc.get("slot") not in SLOTS: err(f"piece {pid}: bad slot {pc.get('slot')}")
    if pc.get("src") == "shop" and pc.get("rarity") not in shop["price"]: err(f"piece {pid}: bad rarity")
    if not re.match(r"^\s*<", pc.get("svg", "")) or re.search(r"<script|on\w+\s*=|javascript:", pc["svg"] + pc.get("over", ""), re.I):
        err(f"piece {pid}: svg must be plain markup, without scripts or event handlers")
# hidden pages (sealed by tools/build_lore.py) and the pieces they unlock
lore = course.get("lore", {"pages": []})
pages = {pg["id"] for pg in lore.get("pages", [])}
for pid, pc in shop["pieces"].items():
    if pc.get("src") == "lore" and pc.get("page") not in pages: err(f"piece {pid}: unknown page {pc.get('page')}")
    if pc.get("src") == "soc" and not (isinstance(pc.get("lv"), int) and 2 <= pc["lv"] <= 10): err(f"piece {pid}: society pieces need lv 2 to 10")
for pg in lore.get("pages", []):
    if pg.get("who") not in course["characters"]: err(f"page {pg.get('id')}: unknown character {pg.get('who')}")
    if pg.get("piece") and pg["piece"] not in shop["pieces"]: err(f"page {pg['id']}: unknown piece {pg['piece']}")
    if pg.get("t", {}).get("k") not in {"level", "taps", "xp", "streak", "lessons", "moon", "night", "join", "part", "date", "event", "ach", "track", "word", "fri13", "soc", "soclv"}:
        err(f"page {pg.get('id')}: unknown trigger (needs new app code)")
# events
for e in events:
    if e.get("piece") not in shop["pieces"]: err(f"event {e.get('id')}: unknown piece {e.get('piece')}")
    if e.get("who") not in course["characters"]: err(f"event {e.get('id')}: unknown host {e.get('who')}")
    if not re.match(r"^\d\d-\d\d$", e.get("from", "")) or not re.match(r"^\d\d-\d\d$", e.get("to", "")): err(f"event {e.get('id')}: dates must be MM-DD")
    for m in e.get("missions", []):
        if m["k"] not in MISSIONS: err(f"event {e['id']}: unknown mission kind {m['k']} (needs new app code)")
# achievements
ids = set()
for a in ach:
    if a["id"] in ids: err(f"achievement {a['id']}: duplicate id")
    ids.add(a["id"])
    if a["rule"]["k"] not in RULES: err(f"achievement {a['id']}: unknown rule {a['rule']['k']} (needs new app code)")
    if a["rule"].get("track") and a["rule"]["track"] not in tracks: err(f"achievement {a['id']}: unknown track")

for w in warnings: print("note:", w)
if errors:
    print("Content has problems, manifest not written:"); [print(" -", e) for e in errors]; sys.exit(1)

h = lambda p: hashlib.sha1(open(p, "rb").read()).hexdigest()[:10]
files = {f: h(C("content", f + ".json")) for f in FILES}
audio = h(C("audio", "index.json"))
old = load(C("content", "manifest.json")) if os.path.exists(C("content", "manifest.json")) else {"version": 0, "minApp": 1}
min_app = int(sys.argv[sys.argv.index("--min-app") + 1]) if "--min-app" in sys.argv else old.get("minApp", 1)
changed = old.get("files") != files or old.get("audio") != audio or old.get("minApp") != min_app
man = {"version": old["version"] + 1 if changed else old["version"], "minApp": min_app, "files": files, "audio": audio}
json.dump(man, open(C("content", "manifest.json"), "w", encoding="utf-8", newline="\n"), indent=1)
print(f"Content OK: {len(course['parts'])} parts, {len(shop['pieces'])} pieces, {len(events)} events, {len(ach)} achievements.",
      f"Manifest version {man['version']}" + (" (changed)" if changed else " (no change)"))
