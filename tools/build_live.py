# Writes live/latest.json: the code update the Android app downloads without a new APK.
#
# The app (app.js, "live code updates") reads it from GitHub Pages and hands its file list to the
# @capgo/capacitor-updater plugin. Each file has its SHA-256; the phone reuses every file it already has
# with that hash and downloads only the changed ones, straight from Pages, checking each hash.
#
# Run it after changing app files and before pushing:  python tools/build_live.py
# --check only says whether latest.json is up to date (exit code 1 if not).
#
# MIN_NATIVE: the oldest APK build (versionCode, the N in "1.0.N") that can run this code. Raise it to the
# coming APK's number whenever the code needs something only a new APK has (a new plugin, a new permission):
# older APKs then keep their code until the friend installs the new APK.
import hashlib, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_www import ROOT, app_files

MIN_NATIVE = 7  # first APK with the live update plugin
BASE = "https://italoomoura.github.io/methuselah/"
OUT = os.path.join(ROOT, "live", "latest.json")

def sha(path):
    # Hash the file as git stores it and GitHub Pages serves it: .gitattributes turns CRLF into LF in text files,
    # so a Windows copy with CRLF must not give a different hash.
    data = open(path, "rb").read()
    if b"\0" not in data[:8000]: data = data.replace(b"\r\n", b"\n")
    return hashlib.sha256(data).hexdigest()

def build():
    files = [{"file_name": f, "file_hash": sha(os.path.join(ROOT, f)), "download_url": f"{BASE}{f}"} for f in app_files()]
    for e in files: e["download_url"] += "?v=" + e["file_hash"][:12]  # skip stale CDN copies
    return files

def main():
    old = json.load(open(OUT, encoding="utf-8")) if os.path.exists(OUT) else {"serial": 0, "files": []}
    files = build()
    same = old.get("files") == files and old.get("minNative") == MIN_NATIVE
    if "--check" in sys.argv:
        print("live/latest.json is up to date" if same else "live/latest.json is OUT OF DATE: run python tools/build_live.py")
        sys.exit(0 if same else 1)
    if same:
        print(f"No change: live update stays {old['version']}"); return
    serial = old.get("serial", 0) + 1
    # Higher than every APK's own version (1.0.N), as the plugin refuses bundles below the built-in one.
    data = {"version": f"1.{serial}.0", "serial": serial, "minNative": MIN_NATIVE, "url": BASE + "live/latest.json", "files": files}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8", newline="\n") as f: json.dump(data, f, indent=1); f.write("\n")
    print(f"Live update {data['version']}: {len(files)} files, needs APK build {MIN_NATIVE} or newer")

if __name__ == "__main__":
    main()
