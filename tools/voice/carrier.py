# Single words and very short phrases confuse the voice model when said alone (it babbles for seconds).
# So the word is said at the end of a carrier sentence and cut out using Piper's phoneme timings.
import numpy as np
from piper import SynthesisConfig

CARRIERS = ["Listen carefully, {w}.", "I said {w}.", "{w}, {w}.", "Now say {w}.", "The next word is {w}.", "Please repeat, {w}."]
SEP = {" ", ","}

def word_pcm(voice, word, cfg=None, carrier=CARRIERS[0], lead_ms=25, tail_ms=60):
    cfg = cfg or SynthesisConfig(length_scale=1.1, noise_scale=0.5, noise_w_scale=0.6)
    chunks = list(voice.synthesize(carrier.format(w=word), syn_config=cfg, include_alignments=True))
    if len(chunks) != 1 or not chunks[0].phoneme_alignments: return None
    audio, al, rate = chunks[0].audio_int16_array, chunks[0].phoneme_alignments, chunks[0].sample_rate
    starts, pos = [], 0
    for a in al:
        starts.append((a.phoneme, pos)); pos += a.num_samples
    end = max(j for j, (p, _) in enumerate(starts) if p == ".")
    # walk back from the period over as many words as the target has
    n, j = len(word.split()), end - 1
    for _ in range(n):
        while j >= 0 and starts[j][0] in SEP: j -= 1   # skip separators
        while j >= 0 and starts[j][0] not in SEP: j -= 1  # skip the word
    if j < 0: return None
    s, e = starts[j + 1][1], starts[end][1]
    s = max(0, s - rate * lead_ms // 1000)
    e = min(len(audio), e + rate * tail_ms // 1000)
    seg = audio[s:e].astype(np.float32)
    f = min(len(seg) // 4, rate * 8 // 1000)
    if f > 0:
        seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    return seg.astype(np.int16).tobytes()
