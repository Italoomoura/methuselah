# Records Old English clips in a reconstructed pronunciation, by feeding hand-written IPA straight to the voice.
# Usage: python tools/voice/oe_record.py <voice.onnx> <out_dir> [items.json, default oe_items.json]   (writes oe_index.json in out_dir; merge it into index.json)
import sys, os, json, re, hashlib
import numpy as np, lameenc
from piper import PiperVoice, SynthesisConfig

IPA = {
 "wes": "wes", "þu": "θuː", "hal": "hɑːl", "wesað": "ˈwesɑθ", "hale": "ˈhɑːle", "ic": "itʃ", "eom": "ˈeːom", "ælfred": "ˈælfred",
 "hu": "huː", "hatest": "ˈhɑːtest", "hatte": "ˈhɑːtte", "eadgyð": "ˈæːɑdjyθ", "hwæt": "hwæt", "is": "is", "þin": "θiːn",
 "nama": "ˈnɑmɑ", "min": "miːn", "wulfstan": "ˈwulfstɑːn", "þis": "θis", "hus": "huːs", "hwær": "hwæːr", "eart": "æɑrt",
 "her": "heːr", "heo": "ˈheːo", "sweostor": "ˈsweostor", "he": "heː", "god": "ɡoːd", "cyning": "ˈkyniŋɡ", "we": "weː",
 "sindon": "ˈsindon", "freond": "ˈfreːond", "ge": "jeː", "wise": "ˈwiːse", "hie": "ˈhiːe", "on": "on", "þæm": "θæːm",
 "huse": "ˈhuːse", "hit": "hit", "ceald": "tʃæɑld", "ne": "ne", "nis": "nis", "nat": "nɑːt", "hwa": "hwɑː", "se": "seː",
 "wis": "wiːs", "seo": "ˈseːo", "cwen": "kweːn", "þæt": "θæt", "micel": "ˈmitʃel", "mann": "mɑnn", "hæfð": "hæfθ",
 "hlaf": "hlɑːf", "wif": "wiːf", "fisc": "fiʃ", "cild": "tʃild", "lytel": "ˈlytel", "þa": "θɑː", "cyningas": "ˈkyniŋɡɑs",
 "rice": "ˈriːtʃe", "hæbbe": "ˈhæbbe", "scip": "ʃip", "ete": "ˈete", "hund": "hund", "hæfst": "hæfst",
 "gardena": "ˈɡɑːrdenɑ", "geardagum": "ˈjæɑrdɑɣum", "nu": "nuː", "sculon": "ˈʃulon", "herigean": "ˈherijɑn",
 "heofonrices": "ˈheovonriːtʃes", "weard": "wæɑrd", "wæs": "wæs", "hronrad": "ˈhronrɑːd", "wid": "wiːd",
 "beowulf": "ˈbeːowulf", "strang": "strɑŋɡ", "for": "foːr", "ofer": "ˈover", "hronrade": "ˈhronrɑːde",
 "grendel": "ˈɡrendel", "com": "koːm", "of": "of", "more": "ˈmoːre", "banhus": "ˈbɑːnhuːs", "werig": "ˈweːrij",
 "sungon": "ˈsuŋɡon", "healle": "ˈhæɑlle", "scop": "ʃop", "singð": "siŋɡθ", "heall": "hæɑll", "deð": "deːθ", "in": "in",
 # section 2: Heroes and the sea-road. "God" (capital) is God, short o; "god" is good, long o.
 "God": "ɡod", "and": "ɑnd", "anhaga": "ˈɑːnhɑɣɑ", "bat": "bɑːt", "boc": "boːk", "byrhtnoð": "ˈbyrçtnoθ",
 "bær": "bær", "cirice": "ˈtʃiritʃe", "comon": "ˈkoːmon", "crist": "krist", "dest": "deːst", "eald": "æɑld",
 "eorl": "eorl", "farað": "ˈfɑrɑθ", "farest": "ˈfɑrest", "feohtað": "ˈfeoxtɑθ", "fleogeð": "ˈfleːojeθ", "fleon": "ˈfleːon",
 "fræt": "fræːt", "fugol": "ˈfuɣol", "gar": "ɡɑːr", "gear": "jæɑr", "gelyfe": "jeˈlyːve", "geseo": "jeˈseːo",
 "gesihst": "jeˈsiçst", "halig": "ˈhɑːlij", "heard": "hæɑrd", "heardra": "ˈhæɑrdrɑ", "helm": "helm", "here": "ˈhere",
 "hige": "ˈhije", "hlaford": "ˈhlɑːford", "hrægl": "ˈhræjl", "hwider": "ˈhwider", "land": "lɑnd", "lang": "lɑŋɡ",
 "moððe": "ˈmoθθe", "munuc": "ˈmunuk", "muð": "muːθ", "nelle": "ˈnelle", "rowað": "ˈroːwɑθ", "ræde": "ˈræːde",
 "saga": "ˈsɑɣɑ", "sceal": "ʃæɑl", "scearp": "ʃæɑrp", "scyld": "ʃyld", "swan": "swɑn", "sweord": "sweord",
 "swigað": "ˈswiːjɑθ", "sæ": "sæː", "urne": "ˈuːrne", "wicingas": "ˈwiːkiŋɡɑs", "wiht": "wiçt", "wilt": "wilt",
 "wind": "wind", "winter": "ˈwinter", "word": "word", "writeð": "ˈwriːteθ", "wunderlicu": "ˈwunderliku", "wæter": "ˈwæter",
 "yð": "yːθ", "þe": "θe", "þære": "ˈθæːre",
}

ITEMS = json.load(open(sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "oe_items.json"), encoding="utf-8"))
model, out = sys.argv[1:3]
voice = PiperVoice.load(model)
rate = voice.config.sample_rate
cfg = SynthesisConfig(length_scale=1.15, noise_scale=0.45, noise_w_scale=0.6)
LEAD = np.zeros(rate * 120 // 1000, np.int16).tobytes()

def phonemes(text):
    seq = []
    for tok in re.findall(r"[^\W\d_]+|[.,!?;:]", text):
        if tok in ".,!?;:":
            if seq and seq[-1] == " ": seq.pop()
            seq += [tok, " "]; continue
        w = tok if tok in IPA else tok.lower()   # exact case first, for God / god
        if w not in IPA: raise KeyError(w)
        seq += list(IPA[w]) + [" "]
    while seq and seq[-1] == " ": seq.pop()
    if seq[-1] not in ".!?": seq.append(".")
    return seq

def pcm_of(text, thresh=120, lead_ms=60, tail_ms=140):
    ids = voice.phonemes_to_ids(phonemes(text))
    a = voice.phoneme_ids_to_audio(ids, cfg)
    a = np.clip(a * 32767, -32768, 32767).astype(np.int16) if a.dtype != np.int16 else a
    loud = np.nonzero(np.abs(a) > thresh)[0]
    s = max(0, loud[0] - rate * lead_ms // 1000); e = min(len(a), loud[-1] + rate * tail_ms // 1000)
    return a[s:e].tobytes()

index = {}
for it in ITEMS:
    key, text = (it, it) if isinstance(it, str) else it
    key = re.sub(r"\s+", " ", re.sub(r"[.,!?;:\"“”()\-]", " ", key.lower())).strip()
    enc = lameenc.Encoder(); enc.set_bit_rate(64); enc.set_in_sample_rate(rate); enc.set_channels(1); enc.set_quality(2)
    mp3 = enc.encode(LEAD + pcm_of(text)) + enc.flush()
    name = hashlib.sha1(key.encode("utf-8")).hexdigest()[:10] + ".mp3"
    open(os.path.join(out, name), "wb").write(mp3)
    index[key] = name
json.dump(index, open(os.path.join(out, "oe_index.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("recorded", len(index))
