# Publishes Methuselah: one command after changing content, code or art.
#
#   python tools/publish.py "What changed"            check, test on GitHub, publish
#   python tools/publish.py "What changed" --apk      ...and build a new Android APK afterwards
#   python tools/publish.py "What changed" --audio    ...repack the voice clips first (../Methuselah-audio-src)
#   python tools/publish.py --dry-run                 only check and show what would be published
#
# What it does:
#  1. Turns Windows line endings (CRLF) into LF in the app's text files, so hashes match what GitHub serves.
#  2. Validates the content and rewrites content/manifest.json (new lessons, pieces, events, achievements).
#  3. Raises the offline cache name in sw.js when app files changed, so browsers drop the old copies.
#  4. Rewrites live/latest.json, the code update Android phones download without a new APK.
#  5. Commits, pushes to the branch publish-check and waits for the Check workflow: the site must open in
#     Chrome and run its code to the end. Only then main moves, which is what friends get.
#  6. Waits for GitHub Pages and checks every changed file is served with the expected hash.
#  7. With --apk, starts the Android APK workflow (build, emulator test, release).
#
# Needs git and the GitHub CLI (gh), logged in. Nothing here touches the signing key or the Firebase project.
import json, os, re, subprocess, sys, time, hashlib, urllib.request

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from build_www import app_files
import build_live

SITE = "https://italoomoura.github.io/methuselah/"
NATIVE = ["package.json", "capacitor.config.json", "tools/android-proguard.pro", ".github/workflows/android.yml"]
args = [a for a in sys.argv[1:] if not a.startswith("--")]
flags = {a for a in sys.argv[1:] if a.startswith("--")}
DRY, APK, AUDIO = "--dry-run" in flags, "--apk" in flags, "--audio" in flags

ENV = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}  # Windows: child scripts print UTF-8

def run(*cmd, check=True, quiet=False):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", env=ENV)
    if check and r.returncode:
        print(r.stdout, r.stderr, sep="\n"); sys.exit(f"Stopped: {' '.join(cmd)} failed")
    if not quiet and r.stdout.strip(): print(r.stdout.strip())
    return r.stdout.strip()

def step(t): print(f"\n== {t}")

def changed_files():
    # -z: raw paths, no quoting; each entry is "XY path" (renames add the old path as the next entry)
    out = subprocess.run(["git", "status", "--porcelain", "-z", "--untracked-files=all"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout
    items, files, skip = out.split("\0"), [], False
    for it in items:
        if skip: skip = False; continue
        if len(it) < 4: continue
        files.append(it[3:])
        if it[0] in "RC": skip = True
    return files

if not args and not DRY:
    sys.exit('Say what changed: python tools/publish.py "New Renaissance lessons"')
if run("git", "rev-parse", "--abbrev-ref", "HEAD", quiet=True) != "main":
    sys.exit("Switch to the main branch first.")

step("Line endings")
fixed = 0
for f in app_files() + ["sw.js", "README.md", "firestore.rules"] + ["tools/" + n for n in os.listdir(os.path.join(ROOT, "tools"))]:
    p = os.path.join(ROOT, f)
    if not os.path.isfile(p): continue
    b = open(p, "rb").read()
    if b"\0" in b[:8000] or b"\r\n" not in b: continue
    if not DRY: open(p, "wb").write(b.replace(b"\r\n", b"\n"))
    fixed += 1; print("LF:", f)
print(f"{fixed} file(s) fixed" if fixed else "All LF")

if AUDIO:
    step("Voice clips")
    run(sys.executable, "tools/pack_audio.py")

step("Content")
# The hidden pages are sealed from a private source kept beside the repository, when this machine has it.
if not DRY and os.path.exists(os.path.join(ROOT, "..", "Methuselah-audio-src", "lore", "lore.txt")):
    run(sys.executable, "tools/build_lore.py")
if DRY:
    keep = open(os.path.join(ROOT, "content", "manifest.json"), "rb").read()
    run(sys.executable, "tools/build_content.py")  # it rewrites the manifest: put the old one back
    open(os.path.join(ROOT, "content", "manifest.json"), "wb").write(keep)
else:
    run(sys.executable, "tools/build_content.py")

changes = changed_files()
app_set = set(app_files())
app_changes = [f for f in changes if f in app_set and f != "content/manifest.json"]
native_changes = [f for f in changes if f in NATIVE or f.startswith("assets/")]

step("Offline cache (sw.js)")
sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
m = re.search(r'methuselah-v(\d+)', sw)
last = re.search(r'methuselah-v(\d+)', run("git", "show", "HEAD:sw.js", check=False, quiet=True) or "")
if app_changes and last and m.group(0) == last.group(0):   # not raised by hand since the last commit
    new = f"methuselah-v{int(m.group(1)) + 1}"
    print(f"{m.group(0)} -> {new}")
    if not DRY: open(os.path.join(ROOT, "sw.js"), "w", encoding="utf-8", newline="\n").write(sw.replace(m.group(0), new))
else:
    print(f"stays {m.group(0)}")

step("Live code update (Android)")
if DRY:
    run(sys.executable, "tools/build_live.py", "--check", check=False)
else:
    run(sys.executable, "tools/build_live.py")
live = json.load(open(build_live.OUT, encoding="utf-8"))

if native_changes:
    step("Native app files changed")
    print("Changed:", ", ".join(native_changes))
    print("These only reach phones with a new APK. If the code now needs them (a new plugin or permission),")
    print(f"raise MIN_NATIVE in tools/build_live.py (now {build_live.MIN_NATIVE}) to the coming APK number first.")
    if not APK: print("Add --apk to build the APK after publishing.")

changes = changed_files()
run("git", "fetch", "-q", "origin", "main")
unpushed = run("git", "log", "--oneline", "origin/main..HEAD", quiet=True)
step("Changes")
if unpushed: print("Commits not live yet:\n  " + unpushed.replace("\n", "\n  "))
if not changes and not unpushed and not APK:
    print("Nothing to publish."); sys.exit(0)
for f in changes: print(" ", f)
if DRY:
    print("\nDry run: nothing committed or pushed."); sys.exit(0)

if changes:
    step("Commit")
    run("git", "add", "-A")
    run("git", "commit", "-q", "-m", args[0] if args else "Publish")
sha = run("git", "rev-parse", "HEAD", quiet=True)

step("Test on GitHub before going live")
run("git", "push", "-q", "--force", "origin", "HEAD:refs/heads/publish-check")
run_id = None
for _ in range(40):
    out = run("gh", "run", "list", "--commit", sha, "--json", "databaseId,workflowName,event", quiet=True)
    run_id = next((r["databaseId"] for r in json.loads(out or "[]") if r["workflowName"] == "Check" and r["event"] == "push"), None)
    if run_id: break
    time.sleep(3)
if not run_id: sys.exit("Stopped: the Check workflow did not start. Nothing went live; main is unchanged on GitHub.")
print(f"Check running: https://github.com/Italoomoura/methuselah/actions/runs/{run_id}")
subprocess.run(["gh", "run", "watch", str(run_id), "--interval", "5"], cwd=ROOT, capture_output=True, env=ENV)
result = json.loads(run("gh", "run", "view", str(run_id), "--json", "conclusion", quiet=True))["conclusion"]
if result != "success":
    print(run("gh", "run", "view", str(run_id), "--log-failed", check=False, quiet=True)[-3000:])
    sys.exit("\nStopped: the check failed, so nothing went live. Fix it and run publish again "
             "(your commit is still here; the next publish adds the fix on top).")
print("Check passed")

step("Go live")
run("git", "push", "-q", "origin", "main")
for _ in range(60):
    st = run("gh", "api", "repos/Italoomoura/methuselah/pages/builds/latest", "--jq", '.status+" "+.commit', check=False, quiet=True)
    if st == f"built {sha}": break
    time.sleep(5)
else:
    print("GitHub Pages is slow today; it will publish on its own.")
time.sleep(15)
bad = []
for e in live["files"]:
    if e["file_name"] not in app_changes and e["file_name"] not in ("content/manifest.json", "index.html", "app.js"): continue
    try:
        if hashlib.sha256(urllib.request.urlopen(e["download_url"], timeout=30).read()).hexdigest() != e["file_hash"]: bad.append(e["file_name"])
    except Exception as x: bad.append(f"{e['file_name']} ({x})")
print("Site files match" if not bad else f"Not served yet or different: {bad} (Pages caches up to 10 minutes; check again later)")

if APK:
    step("Android APK")
    run("gh", "workflow", "run", "android.yml")
    print("Building: build, emulator test, release (about 10 minutes).")
    print("Follow it at https://github.com/Italoomoura/methuselah/actions/workflows/android.yml")

content = json.load(open(os.path.join(ROOT, "content", "manifest.json"), encoding="utf-8"))
print(f"\nDone. Site: {SITE}\nContent version {content['version']} · live code {live['version']} (Android phones switch at their next restart)")
