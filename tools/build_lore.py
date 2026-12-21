# Seals the hidden pages into content/course.json ("lore"). The plain source stays outside the repository:
#
#   python tools/build_lore.py                      (reads ../Methuselah-audio-src/lore/lore.txt)
#   python tools/build_lore.py path/to/lore.txt
#
# Every page is encrypted with a SHA-256 keystream, so the repository and the app files never hold the text in
# the clear. Pages found by a date, a level or a moon carry their key; pages found by a word carry only a hash of
# the word, so their text can only be read by someone who has found that word. The app (app.js, "torn pages")
# undoes the same steps. Run python tools/build_content.py afterwards (publish.py does).
import base64, hashlib, json, os, re, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, "..", "Methuselah-audio-src", "lore", "lore.txt")
salt_path = os.path.join(os.path.dirname(src), "salt.txt")
if not os.path.exists(salt_path):
    open(salt_path, "w").write(os.urandom(16).hex())
SALT = open(salt_path).read().strip()

sha = lambda s: hashlib.sha256(s.encode("utf-8")).digest()
hexh = lambda s: hashlib.sha256(s.encode("utf-8")).hexdigest()
norm = lambda w: re.sub(r"[^A-Z0-9]", "", w.upper())

def seal(obj, key):
    raw = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    out = bytearray(raw)
    for i in range(0, len(out), 32):
        ks = sha(f"{key}|{i // 32}")
        for j in range(min(32, len(out) - i)):
            out[i + j] ^= ks[j]
    return base64.b64encode(bytes(out)).decode("ascii")

KINDS = {"level": "n", "taps": "n", "xp": "n", "streak": "n", "lessons": "n", "moon": "n", "night": "n", "join": "n",
         "part": "p", "date": "d", "event": "e", "ach": "a", "track": "t", "word": None, "fri13": None, "soc": None, "soclv": "n"}
pages, words, nudges, whispers, errors = [], [], [], [], []
cur = None
for line in open(src, encoding="utf-8").read().splitlines() + ["=== end"]:
    if line.startswith("=== "):
        if cur:
            pages.append(cur)
        if line == "=== end":
            break
        pid, who, trig = [x.strip() for x in line[4:].split("|")]
        k, *arg = trig.split()
        if k not in KINDS:
            errors.append(f"{pid}: unknown trigger {k}")
        cur = {"id": pid, "who": who, "k": k, "arg": arg[0] if arg else "", "title": "", "card": "", "piece": "", "body": []}
        continue
    if line.startswith("--- ") and "|" in line:
        if cur:
            pages.append(cur); cur = None
        w, reply = [x.strip() for x in line[4:].split("|", 1)]
        nudges.append((norm(w), reply))
        continue
    if line.startswith("~ "):
        if cur:
            pages.append(cur); cur = None
        whispers.append(line[2:].strip())
        continue
    if not cur:
        continue
    if line.startswith("# ") and not cur["title"]:
        cur["title"] = line[2:].strip()
    elif line.startswith("card: ") and not cur["body"]:
        cur["card"] = line[6:].strip()
    elif line.startswith("piece: "):
        cur["piece"] = line[7:].strip()
    else:
        cur["body"].append(line)

out_pages = []
for p in pages:
    text = re.sub(r"\n{3,}", "\n\n", "\n".join(p["body"]).strip())
    payload = {"title": p["title"], "text": text}
    if p["card"]:
        payload["card"] = p["card"]
    t = {"k": p["k"]}
    if KINDS.get(p["k"]):
        v = p["arg"]
        t[KINDS[p["k"]]] = int(v) if KINDS[p["k"]] in ("n", "p") else v
    entry = {"id": p["id"], "who": p["who"], "t": t}
    if p["k"] == "word":
        w = norm(p["arg"])
        words.append({"h": hexh("h|" + w), "id": p["id"]})
        entry["c"] = seal(payload, "w|" + w)
    else:
        entry["key"] = hexh(SALT + p["id"])[:24]
        entry["c"] = seal(payload, "p|" + entry["key"])
    if p["piece"]:
        entry["piece"] = p["piece"]
    out_pages.append(entry)

seen = set()
for w, reply in nudges:
    if w in seen or any(x["h"] == hexh("h|" + w) for x in words):
        errors.append(f"nudge {w}: duplicate or also a page word")
    seen.add(w)

course_path = os.path.join(root, "content", "course.json")
course = json.load(open(course_path, encoding="utf-8"))
ids = [p["id"] for p in out_pages]
if len(set(ids)) != len(ids):
    errors.append("duplicate page ids")
if errors:
    print("Lore has problems, nothing written:"); [print(" -", e) for e in errors]; sys.exit(1)

course["lore"] = {
    "pages": out_pages,
    "words": words,
    "nudges": [{"h": hexh("h|" + w), "c": seal(r, "w|" + w)} for w, r in nudges],
    "whispers": seal(whispers, "whispers"),
}
with open(course_path, "w", encoding="utf-8", newline="\n") as f:
    json.dump(course, f, ensure_ascii=False, indent=1)
    f.write("\n")
print(f"{len(out_pages)} pages ({len(words)} behind words), {len(nudges)} nudges, {len(whispers)} whispers sealed")
