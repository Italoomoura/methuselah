# Records Middle English clips in a reconstructed Chaucerian pronunciation, by feeding hand-written IPA straight to the voice.
# Usage: python tools/voice/me_record.py <voice.onnx> <out_dir> [items.json, default me_items.json]   (writes me_index.json in out_dir; merge it into index.json)
import sys, os, json, re, hashlib
import numpy as np, lameenc
from piper import PiperVoice, SynthesisConfig

IPA = {
 "a": "a", "al": "al", "alisoun": "aliˈsuːn", "also": "ˈalsɔː", "and": "and", "aprill": "aˈpril", "art": "art",
 "been": "beːn", "breed": "breːd", "caunterbury": "ˈkauntərbʊri", "chivalrie": "tʃivalˈriːə", "clerk": "klɛrk",
 "compaignye": "kumpaiˈniːə", "corage": "kuˈraːdʒə", "corages": "kuˈraːdʒəs", "cure": "ˈkyːrə", "day": "dai",
 "dide": "ˈdiːdə", "droghte": "ˈdruxtə", "dyvyne": "diˈviːnə", "eek": "eːk", "emelye": "ˈɛməliːə", "fader": "ˈfaːdər",
 "fair": "fair", "felawe": "ˈfɛlauə", "flour": "fluːr", "folk": "fɔlk", "foweles": "ˈfuːləs", "ful": "fʊl",
 "gentil": "dʒɛnˈtiːl", "gladly": "ˈɡladli", "good": "ɡoːd", "goon": "ɡɔːn", "greet": "ɡreːt", "hath": "haθ",
 "he": "heː", "heede": "ˈheːdə", "hem": "hɛm", "hir": "hir", "his": "his", "honour": "ɔˈnuːr", "hooly": "ˈhɔːli",
 "hoost": "hɔːst", "hoot": "hɔːt", "hors": "hɔrs", "hostelrye": "ɔstɛlˈriːə", "hous": "huːs", "i": "iː", "in": "in",
 "is": "is", "it": "it", "knyght": "kniçt", "lady": "ˈlaːdi", "lat": "lat", "lerne": "ˈlɛrnə", "long": "lɔŋɡ",
 "longen": "ˈlɔŋɡən", "loved": "ˈluvəd", "lyf": "liːf", "maken": "ˈmaːkən", "man": "man", "march": "martʃ",
 "martir": "ˈmartir", "melodye": "mɛlɔˈdiːə", "moost": "mɔːst", "my": "miː", "myn": "miːn", "myrie": "ˈmiriə",
 "name": "ˈnaːmə", "nat": "nat", "nature": "naˈtyːrə", "ne": "nə", "nyght": "niçt", "of": "ɔf", "old": "ɔːld",
 "on": "ɔn", "oure": "ˈuːrə", "oxenford": "ˈɔksənfɔrd", "parfit": "ˈparfit", "perced": "ˈpɛrsəd",
 "pilgrimage": "ˈpilɡrimaːdʒə", "pilgrimages": "ˈpilɡrimaːdʒəs", "priketh": "ˈprikəθ", "religioun": "rɛlidʒiˈuːn",
 "rood": "rɔːd", "roote": "ˈroːtə", "ryde": "ˈriːdə", "see": "seː", "seken": "ˈseːkən", "service": "sɛrˈviːsə",
 "seyde": "ˈsɛidə", "she": "ʃeː", "shoures": "ˈʃuːrəs", "smale": "ˈsmaːlə", "so": "sɔː", "song": "sɔŋɡ",
 "sonne": "ˈsʊnə", "soote": "ˈsoːtə", "speken": "ˈspeːkən", "speketh": "ˈspeːkəθ", "studie": "ˈstudiə",
 "teche": "ˈteːtʃə", "thanne": "ˈðanə", "that": "ðat", "the": "ðə", "ther": "ðeːr", "they": "ðei", "this": "ðis",
 "thou": "ðuː", "to": "toː", "took": "toːk", "toun": "tuːn", "trouthe": "ˈtruːθə", "upon": "uˈpɔn", "us": "us",
 "verray": "ˈvɛrai", "was": "was", "we": "weː", "wel": "wɛl", "welcome": "ˈwɛlkʊm", "wende": "ˈwɛndə", "wey": "wɛi",
 "whan": "ʍan", "what": "ʍat", "wher": "ʍeːr", "whider": "ˈʍidər", "who": "ʍoː", "with": "wiθ", "wolde": "ˈwɔldə",
 "world": "wʊrld", "wyde": "ˈwiːdə", "wyf": "wiːf", "wys": "wiːs", "yaf": "jaf", "ycleped": "iˈkleːpəd", "ye": "jeː",
 # section 2: Tales and the realm
 "at": "at", "awey": "aˈwɛi", "bathe": "ˈbaːθə", "brother": "ˈbroːðər", "cam": "kaːm", "carl": "karl",
 "castel": "ˈkastɛl", "chauntecleer": "ˈtʃauntəkleːr", "chirche": "ˈtʃirtʃə", "clepe": "ˈkleːpə", "cok": "kɔk", "court": "kuːrt",
 "coveitise": "kuvɛiˈtiːzə", "dame": "ˈdaːmə", "deere": "ˈdeːrə", "dore": "ˈdɔːrə", "doun": "duːn", "drough": "drux",
 "duc": "dyk", "ech": "eːtʃ", "endeth": "ˈɛndəθ", "engelond": "ˈɛŋɡəlɔnd", "experience": "ɛkspɛriˈɛnsə", "farewel": "ˈfaːrwɛl",
 "feeld": "feːld", "for": "fɔr", "fox": "fɔks", "freend": "freːnd", "fyve": "ˈfiːvə", "god": "ɡɔd",
 "grant": "ɡrant", "hadde": "ˈhadə", "halle": "ˈhalə", "hente": "ˈhɛntə", "herden": "ˈhɛrdən", "herkneth": "ˈhɛrknəθ",
 "highte": "ˈhiçtə", "hoom": "hɔːm", "housbondes": "ˈhuzbɔndəs", "how": "huː", "hym": "him", "into": "ˈintoː",
 "justen": "ˈdʒustən", "knyghtes": "ˈkniçtəs", "kyng": "kiŋɡ", "ladyes": "ˈlaːdiəs", "lord": "lɔrd", "lordes": "ˈlɔrdəs",
 "lordynges": "ˈlɔrdiŋɡəs", "many": "ˈmani", "mayde": "ˈmaidə", "me": "meː", "mercy": "mɛrˈsiː", "millere": "ˈmilərə",
 "pardoun": "parˈduːn", "preye": "ˈprɛiə", "proud": "pruːd", "queene": "ˈkweːnə", "quod": "kwɔd", "reaume": "rɛˈaumə",
 "renoun": "rɛˈnuːn", "riche": "ˈritʃə", "right": "riçt", "rome": "ˈroːmə", "ryng": "riŋɡ", "saugh": "saux",
 "save": "ˈsaːvə", "shal": "ʃal", "sire": "ˈsiːrə", "sitteth": "ˈsitəθ", "sooth": "soːθ", "spak": "spak",
 "squier": "ˈskwiːər", "stout": "stuːt", "swerd": "swɛrd", "tale": "ˈtaːlə", "telle": "ˈtɛlə", "thanke": "ˈθaŋkə",
 "theseus": "ˈθeːzeus", "thus": "ðus", "voys": "vuis", "walet": "ˈwalət", "wente": "ˈwɛntə", "whilom": "ˈʍiːlɔm",
 "wol": "wɔl", "worthy": "ˈwurði", "ynogh": "iˈnux", "youre": "ˈjuːrə", "yow": "juː", "yvel": "ˈiːvəl",
}

ITEMS = json.load(open(sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "me_items.json"), encoding="utf-8"))
model, out = sys.argv[1:3]
voice = PiperVoice.load(model)
rate = voice.config.sample_rate
cfg = SynthesisConfig(length_scale=1.15, noise_scale=0.45, noise_w_scale=0.6)
LEAD = np.zeros(rate * 120 // 1000, np.int16).tobytes()

def phonemes(text):
    seq = []
    for tok in re.findall(r"[A-Za-z']+|[.,!?;:]", text):
        if tok in ".,!?;:":
            if seq and seq[-1] == " ": seq.pop()
            seq += [tok, " "]; continue
        w = tok.lower()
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
    key = re.sub(r"[^a-z' ]", "", key.lower()).strip()
    enc = lameenc.Encoder(); enc.set_bit_rate(64); enc.set_in_sample_rate(rate); enc.set_channels(1); enc.set_quality(2)
    mp3 = enc.encode(LEAD + pcm_of(text)) + enc.flush()
    name = hashlib.sha1(key.encode("utf-8")).hexdigest()[:10] + ".mp3"
    open(os.path.join(out, name), "wb").write(mp3)
    index[key] = name
json.dump(index, open(os.path.join(out, "me_index.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("recorded", len(index))
