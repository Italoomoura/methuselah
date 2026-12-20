# Copies the files the app needs into www/, the folder Capacitor packs into the Android app.
# The repository root is also the GitHub Pages site, so it holds things the app must not carry (tools, assets, node_modules...).
# tools/build_live.py uses the same list for live code updates.
import os, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ["index.html", "boot.js", "app.js", "avatar.js", "manifest.webmanifest", "icon.svg", "edgar.png", "ophelia.png", "quill.png", "mina.png"]
DIRS = ["art", "audio", "content", "icons"]

def app_files():
    """Every file of the app, as paths relative to the repository root, with forward slashes."""
    out = list(FILES)
    for d in DIRS:
        for base, _, names in os.walk(os.path.join(ROOT, d)):
            for n in names:
                out.append(os.path.relpath(os.path.join(base, n), ROOT).replace(os.sep, "/"))
    return sorted(out)

if __name__ == "__main__":
    www = os.path.join(ROOT, "www")
    shutil.rmtree(www, ignore_errors=True)
    for f in app_files():
        dst = os.path.join(www, f)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(os.path.join(ROOT, f), dst)
    print(f"www/ ready: {len(app_files())} files")
