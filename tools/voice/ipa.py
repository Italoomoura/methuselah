# Shows how the voice pronounces a line, or re-records clips from hand-written IPA (to fix stress or a wrong sound).
# Usage:
#   python tools/voice/ipa.py <voice.onnx> --show "gramercy" "heaven forfend"
#   python tools/voice/ipa.py <voice.onnx> <out_dir> "gramercy=ɡɹəmˈɜːsi." "heaven forfend=hˈɛvən fɔːfˈɛnd!"
# The key is the clip key (as in index.json); the IPA uses the voice's own symbols (see --show), with ˈ before the stressed vowel.
import sys, os, json, hashlib
import numpy as np, lameenc
from piper import PiperVoice, SynthesisConfig

voice = PiperVoice.load(sys.argv[1]); rate = voice.config.sample_rate
if sys.argv[2] == "--show":
    for t in sys.argv[3:]: print(f"{t:30} {''.join(''.join(x) for x in voice.phonemize(t))}")
    sys.exit()
out = sys.argv[2]
cfg = SynthesisConfig(length_scale=1.1, noise_scale=0.45, noise_w_scale=0.6)
LEAD = np.zeros(rate * 120 // 1000, np.int16).tobytes()   # browsers can swallow the first ~100 ms of a short sound
path = os.path.join(out, "index.json")
index = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
for arg in sys.argv[3:]:
    key, ipa = arg.split("=", 1)
    a = voice.phoneme_ids_to_audio(voice.phonemes_to_ids(list(ipa)), cfg)
    a = np.clip(a * 32767, -32768, 32767).astype(np.int16) if a.dtype != np.int16 else a
    loud = np.nonzero(np.abs(a) > 120)[0]; a = a[max(0, loud[0] - rate * 60 // 1000): loud[-1] + rate * 140 // 1000]
    enc = lameenc.Encoder(); enc.set_bit_rate(64); enc.set_in_sample_rate(rate); enc.set_channels(1); enc.set_quality(2)
    name = hashlib.sha1(key.encode("utf-8")).hexdigest()[:10] + ".mp3"
    open(os.path.join(out, name), "wb").write(enc.encode(LEAD + a.tobytes()) + enc.flush())
    index[key] = name; print("recorded", key, "->", name)
json.dump(index, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
