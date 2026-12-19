"""Banc SANS RÉSEAU (ordre COORD3 13:55Z, constat A9) : les pathspecs de paie de lot_fini.py (EXCL) et de controle_strict.py
(PATHSPEC_PAIE) ne laissent JAMAIS passer un nom fabriqué « …lohn… » au milieu (src/a/bLohnC.js), ni src/modules/lohn/**,
ni src/lib/woche.js, ni les fichiers nommés — ni dans git grep (lot_fini), ni dans git log -p / git diff (controle_strict).

    python3 -I docs/plan-1217/controle/test_pathspec_paie.py        → « N/N OK », code 0 ; sinon la liste des échecs, code 1

Les listes sont prises dans le SOURCE des deux outils (aucun import : rien n'est exécuté). Le dépôt est fabriqué dans un dossier
temporaire ; aucun vrai fichier de paie n'existe ni n'est lu.
"""
import os, re, subprocess, sys, tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
PAIE = ["src/a/bLohnC.js", "src/a/LOHNx.js", "src/x/lohnkosten/a.js", "src/modules/lohn/a.js", "src/lib/woche.js",
        "src/v/AbwesenheitenView.jsx", "src/v/vertretungQuelle.js", "src/v/maLohnSicht.js", "src/v/lohnPruefung.js"]
SAIN = ["src/a/ok.js"]


def liste(outil, nom):
    src = open(os.path.join(ICI, outil), encoding="utf-8").read()
    m = re.search(rf"^{nom} = \[.*?\]", src, re.S | re.M)
    if not m:
        return None
    ns = {}
    exec(m.group(0), ns)   # une simple liste de chaînes littérales
    return ns[nom]


def git(*a, cwd):
    return subprocess.run(["git", "-c", "user.name=banc", "-c", "user.email=banc@local", *a], cwd=cwd, capture_output=True, text=True).stdout


def main():
    echecs, n = [], 0
    specs = {"lot_fini.py EXCL": liste("lot_fini.py", "EXCL"), "controle_strict.py PATHSPEC_PAIE": liste("controle_strict.py", "PATHSPEC_PAIE")}
    with tempfile.TemporaryDirectory() as t:
        git("init", "-q", cwd=t)
        git("commit", "-q", "--allow-empty", "-m", "base", cwd=t)
        for f in PAIE + SAIN:
            os.makedirs(os.path.join(t, os.path.dirname(f)), exist_ok=True)
            open(os.path.join(t, f), "w").write("'fix:marque_1219'\n")
        git("add", "-A", cwd=t)
        git("commit", "-q", "-m", "lot", cwd=t)
        for nom, spec in specs.items():
            n += 1
            if not spec or not all(isinstance(x, str) and x for x in spec):
                echecs.append(f"{nom} : liste absente ou vide")
                continue
            vus = {
                "git grep": git("grep", "-l", "fix:marque", "HEAD", "--", "src", *spec, cwd=t),
                "git log -p": git("log", "-p", "--format=", "HEAD~1..HEAD", "--", ".", *spec, cwd=t),
                "git diff --name-only": git("diff", "--name-only", "HEAD~1", "HEAD", "--", ".", *spec, cwd=t),
            }
            for cmd, out in vus.items():
                for f in PAIE:
                    n += 1
                    if f in out:
                        echecs.append(f"{nom} · {cmd} : {f} LISTÉ")
                n += 1
                if SAIN[0] not in out:
                    echecs.append(f"{nom} · {cmd} : {SAIN[0]} absent (pathspec trop large : le banc ne prouverait rien)")
    print("\n".join(echecs) if echecs else f"{n}/{n} OK")
    return 1 if echecs else 0


if __name__ == "__main__":
    sys.exit(main())
