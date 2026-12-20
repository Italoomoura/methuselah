# Lists the lines the app speaks that have no recorded clip yet.
# Usage: python tools/voice/missing.py [out.json]
#   Victorian and Renaissance lines (modern pronunciation) go to out.json as [[key, text], ...], ready for record.py.
#   Middle and Old English lines need a reconstructed pronunciation: they are only listed, for me_record.py / oe_record.py.
# Same rule as spokenTexts() and norm() in app.js: keep the two in step.
import json, os, re, sys, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "..", "Methuselah-audio-src", "index.json")

def norm(s):
    s = unicodedata.normalize("NFD", str(s).lower().replace("’", "'").replace("‘", "'").replace("`", "'"))
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    return re.sub(r"\s+", " ", re.sub(r"[.,!?;:\"“”()\-]", " ", s)).strip()
def toks(s): return [t for t in re.sub(r"[.,!?;:\"]", "", s).split() if t]

course = json.load(open(os.path.join(ROOT, "content", "course.json"), encoding="utf-8"))
have = json.load(open(SRC, encoding="utf-8")) if os.path.exists(SRC) else json.load(open(os.path.join(ROOT, "audio", "index.json"), encoding="utf-8"))
seen, out = set(), {}
def add(t, track):
    t = str(t or "").strip(); k = norm(t)
    if k and k not in seen:
        seen.add(k)
        if k not in have: out.setdefault(track, []).append([k, t])
for P in course["parts"]:
    tr = P["track"]
    for x in P["sentences"]:
        add(x["en"], tr); [add(w, tr) for w in toks(x["en"])]; [add(w, "mod") for w in toks(x["mod"])]   # modern translation words: modern voice
    for x in P["words"]: add(x["en"], tr)
    for x in P["dialogues"]: add(x["line"], tr)
    add(P.get("sayToday"), tr)

modern = out.get("vic", []) + out.get("ren", []) + out.get("mod", [])
if not out: print("Nothing missing: every spoken line has a clip.")
for tr, items in out.items(): print(f"{tr}: {len(items)} missing")
for tr in ("med", "old"):
    for k, t in out.get(tr, []): print(f"  {tr} (needs IPA): {t}")
if len(sys.argv) > 1:
    json.dump(modern, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"wrote {len(modern)} lines to {sys.argv[1]}")
