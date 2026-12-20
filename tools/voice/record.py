# Re-records every clip, keeping only takes that a speech recogniser (Whisper) understands correctly.
# Short items (1-2 words) are cut out of a carrier sentence using phoneme timings (carrier.py).
# Usage: python tools/voice/record.py <spoken.json> <voice.onnx> <out_dir> ["key1|key2|..."]
#   spoken.json: [[key, text], ...] as written by tools/voice/missing.py
#   the optional last argument re-records only those keys (more takes and carriers) and keeps the rest of out_dir/index.json
#   writes out_dir/*.mp3, out_dir/index.json {key: file} and out_dir/report.json (which takes Whisper did not understand)
# Whisper does not know archaic words (knave -> "nave", dost -> "dust"): for a BAD line, check the voice's own
# pronunciation (tools/voice/ipa.py --show "word") before re-recording; fix wrong stress with tools/voice/ipa.py.
import sys, os, json, re, hashlib, difflib
import numpy as np, lameenc
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piper import PiperVoice, SynthesisConfig
from faster_whisper import WhisperModel
from carrier import word_pcm, CARRIERS

src, model_path, out = sys.argv[1:4]
items = json.load(open(src, encoding="utf-8"))
redo = set(sys.argv[4].split("|")) if len(sys.argv) > 4 else None
old_index = json.load(open(os.path.join(out, "index.json"), encoding="utf-8")) if redo else {}
os.makedirs(out, exist_ok=True)
voice = PiperVoice.load(model_path, include_alignments=True)
rate = voice.config.sample_rate
asr = WhisperModel(os.environ.get("ASR", "base.en"), device="cpu", compute_type="int8")

# words Whisper may legitimately write another way (homophones, digits, spellings)
SAME = {"mr": ["mister"], "ma'am": ["madam"], "it'll": ["it", "will"], "i'll": ["i", "will"], "i'd": ["i", "would"],
        "i'm": ["i", "am"], "can't": ["cannot"], "don't": ["do", "not"], "couldn't": ["could", "not"],
        "you're": ["you", "are"], "that's": ["that", "is"], "he's": ["he", "is"], "who's": ["who", "is"], "it's": ["it", "is"],
        "two": ["to"], "too": ["to"], "2": ["to"], "4": ["for"], "four": ["for"], "t": ["tea"], "tee": ["tea"],
        "c": ["see"], "sea": ["see"], "site": ["sight"], "draft": ["draught"], "fortnite": ["fortnight"],
        "madame": ["madam"], "eye": ["i"], "aye": ["i"], "bee": ["be"], "sew": ["so"], "wood": ["would"], "rote": ["wrote"],
        "red": ["read"], "reed": ["read"], "our": ["hour"], "more": ["moor"], "mor": ["moor"], "wee": ["we"],
        "nite": ["night"], "knight": ["night"], "sir": ["sir"], "sur": ["sir"]}
def canon(s):
    out = []
    for w in re.sub(r"[^a-z0-9' ]", " ", s.lower().replace("’", "'")).split():
        out += SAME.get(w, [w])
    return out

def to16k(pcm):
    a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    t = np.arange(0, len(a) / rate, 1 / 16000)
    b = np.interp(t, np.arange(len(a)) / rate, a).astype(np.float32)
    pad = np.zeros(4000, np.float32)
    return np.concatenate([pad, b, pad])

def heard(pcm):
    segs, _ = asr.transcribe(to16k(pcm), language="en", beam_size=5, condition_on_previous_text=False,
                             without_timestamps=True, vad_filter=False)
    return " ".join(s.text for s in segs).strip()

def sentence_pcm(text, cfg, thresh=120, lead_ms=60, tail_ms=120):
    a = np.concatenate([c.audio_int16_array for c in voice.synthesize(text, syn_config=cfg)])
    loud = np.nonzero(np.abs(a) > thresh)[0]
    s = max(0, loud[0] - rate * lead_ms // 1000); e = min(len(a), loud[-1] + rate * tail_ms // 1000)
    return a[s:e].tobytes()

CFGS = [SynthesisConfig(length_scale=ls, noise_scale=ns, noise_w_scale=nw)
        for ls, ns, nw in [(1.05, 0.5, 0.6), (1.1, 0.4, 0.5), (1.0, 0.55, 0.7), (1.15, 0.45, 0.6), (1.1, 0.6, 0.8), (1.2, 0.4, 0.5)]]
LEAD = np.zeros(rate * 120 // 1000, np.int16).tobytes()  # browsers can swallow the first ~100 ms of a short sound

index, report = {}, []
for key, text in items:
    if redo is not None and key not in redo:
        index[key] = old_index[key]; continue
    short = len(key.split()) <= 2
    best = None
    takes = [(c, car) for car in (CARRIERS if redo else CARRIERS[:1]) for c in (CFGS[:3] if redo else CFGS)] if short else [(c, None) for c in CFGS]
    for i, (cfg, car) in enumerate(takes):
        try: pcm = word_pcm(voice, text, cfg, car) if short else sentence_pcm(text, cfg)
        except ValueError: pcm = sentence_pcm(text, cfg) if short else None   # no phoneme timings: record it whole
        if pcm is None: continue
        h = heard(pcm)
        score = difflib.SequenceMatcher(None, canon(h), canon(key)).ratio()
        if best is None or score > best[0]: best = (score, pcm, h, i + 1)
        if canon(h) == canon(key): break
    score, pcm, h, tries = best
    enc = lameenc.Encoder()
    enc.set_bit_rate(64); enc.set_in_sample_rate(rate); enc.set_channels(1); enc.set_quality(2)
    mp3 = enc.encode(LEAD + pcm) + enc.flush()
    name = hashlib.sha1(key.encode("utf-8")).hexdigest()[:10] + ".mp3"
    open(os.path.join(out, name), "wb").write(mp3)
    index[key] = name
    ok = score == 1.0
    report.append({"key": key, "ok": ok, "heard": h, "tries": tries})
    print(("OK  " if ok else "BAD ") + f"{key!r:50} tries={tries} heard={h!r}", flush=True)
json.dump(index, open(os.path.join(out, "index.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
json.dump(report, open(os.path.join(out, "report_redo.json" if redo else "report.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("BAD", sum(not r["ok"] for r in report), "of", len(report))
