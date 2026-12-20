# Packs the loose voice clips into 16 mp3 files and writes audio/index.json.
#
#   python tools/pack_audio.py [clips_dir]
#
# clips_dir (default ../Methuselah-audio-src) holds *.mp3 plus index.json {normalised text: clip file}.
# Clips are grouped by the first hex digit of their file name. Each pack is named after a hash of its bytes
# (audio/pack-3-1a2b3c4d.mp3), so a pack that changes gets a new name: phones that cached the old one never
# play a clip from the wrong offset. audio/index.json maps {normalised text: [pack file, offset, length]}.
import json, os, sys, hashlib
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, "..", "Methuselah-audio-src")
dst = os.path.join(root, "audio")
src = json.load(open(os.path.join(src_dir, "index.json"), encoding="utf-8"))
packs, where = {}, {}
for key, name in sorted(src.items(), key=lambda kv: kv[1]):
    buf = packs.setdefault(name[0], bytearray())
    data = open(os.path.join(src_dir, name), "rb").read()
    where[key] = [name[0], len(buf), len(data)]
    buf += data
files = {p: f"pack-{p}-{hashlib.sha1(buf).hexdigest()[:8]}.mp3" for p, buf in packs.items()}
os.makedirs(dst, exist_ok=True)
for f in os.listdir(dst):
    if f.endswith(".mp3") and f not in files.values(): os.remove(os.path.join(dst, f))
for p, buf in packs.items(): open(os.path.join(dst, files[p]), "wb").write(buf)
index = {k: [files[p], off, n] for k, (p, off, n) in where.items()}
json.dump(index, open(os.path.join(dst, "index.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, separators=(",", ":"))
print(len(index), "clips in", len(packs), "packs")
