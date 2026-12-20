# Copies the files the app needs into www/, the folder Capacitor packs into the Android app.
# The repository root is also the GitHub Pages site, so it holds things the app must not carry (tools, assets, node_modules...).
import os, shutil
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
www = os.path.join(root, "www")
FILES = ["index.html", "boot.js", "app.js", "avatar.js", "manifest.webmanifest", "icon.svg", "edgar.png", "ophelia.png", "quill.png", "mina.png"]
DIRS = ["art", "audio", "content"]
shutil.rmtree(www, ignore_errors=True); os.makedirs(www)
for f in FILES: shutil.copy2(os.path.join(root, f), www)
for d in DIRS: shutil.copytree(os.path.join(root, d), os.path.join(www, d))
n = sum(len(fs) for _, _, fs in os.walk(www))
print(f"www/ ready: {n} files")
