"""Aufruf : python3 -I eingang.py <quelle> <eingang>
Kopiert die Eingabe (Ordner mit Zips/Dateien) nach <eingang>, entpackt Zips (auch verschachtelte) und entfernt
DOPPELTE Dateien (gleicher sha256-Inhalt, z. B. dieselbe Zip zweimal hochgeladen) : die erste nach Pfad sortiert
bleibt. Schreibt <eingang>/../dubletten.json (nur Anzahl + relative Pfade) und druckt Zahlen, nie Inhalte."""
import hashlib, json, os, shutil, sys, zipfile

QUELLE, EIN = sys.argv[1], sys.argv[2]
os.makedirs(EIN, exist_ok=True)
for n in sorted(os.listdir(QUELLE)):
    s = os.path.join(QUELLE, n)
    (shutil.copytree if os.path.isdir(s) else shutil.copy2)(s, os.path.join(EIN, n))


def sicher(ziel, name):
    p = os.path.realpath(os.path.join(ziel, name))
    return p if p.startswith(os.path.realpath(ziel) + os.sep) else None


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()


def zips():
    return sorted(os.path.join(w, f) for w, _, ns in os.walk(EIN) for f in ns if f.lower().endswith(".zip"))


gesehen, weg = {}, []
while True:
    zs = zips()
    if not zs: break
    for z in zs:
        h = sha(z)
        if h in gesehen: weg.append(os.path.relpath(z, EIN)); os.remove(z); continue   # dieselbe Zip zweimal
        gesehen[h] = z
        ziel = z[:-4]
        with zipfile.ZipFile(z) as zf:
            for i in zf.infolist():
                p = sicher(ziel, i.filename)
                if p is None or i.is_dir(): continue          # kein Pfad aus dem Ordner heraus
                os.makedirs(os.path.dirname(p), exist_ok=True)
                with zf.open(i) as q, open(p, "wb") as o: shutil.copyfileobj(q, o)
        os.remove(z)
# doppelte Dateien (auch in verschiedenen Zips)
dateien = sorted(os.path.join(w, f) for w, _, ns in os.walk(EIN) for f in ns)
inhalt = {}
for p in dateien:
    h = sha(p)
    if h in inhalt: weg.append(os.path.relpath(p, EIN)); os.remove(p); continue
    inhalt[h] = p
json.dump({"anzahl": len(weg), "entfernt": weg}, open(os.path.join(os.path.dirname(os.path.abspath(EIN)), "dubletten.json"), "w"), ensure_ascii=False, indent=1)
print(f"eingang: {len(inhalt)} Dateien, {len(weg)} Dubletten (sha256) entfernt")
