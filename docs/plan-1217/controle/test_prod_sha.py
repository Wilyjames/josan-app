"""Banc SANS RÉSEAU (ordre COORD3 13:06Z) : lot_fini.py et controle_strict.py lisent la prod = LIGNE 1 de PROD-SHA
SUR LE BUS (origin/reprise/plan-1217) ; origin injoignable → le fichier LOCAL avec un AVERTISSEMENT.

    python3 -I docs/plan-1217/controle/test_prod_sha.py        → « 8/8 OK », code 0 ; sinon la liste des échecs, code 1

L'« origin » est un dépôt nu dans un dossier temporaire (chemin local, aucun réseau). Aucun fichier de paie n'est lu.
"""
import os, shutil, subprocess, sys, tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
OUTILS = ["lot_fini.py", "controle_strict.py"]
SHA_BUS, SHA_LOCAL = "a" * 40, "b" * 40   # la vraie prod (bus) et un PROD-SHA local périmé
D = "docs/plan-1217"


def sh(*a, cwd):
    return subprocess.run(["git", "-c", "user.name=banc", "-c", "user.email=banc@local", *a], cwd=cwd, capture_output=True, text=True, check=True).stdout


def ecrire(chemin, texte):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    open(chemin, "w", encoding="utf-8").write(texte)


def lancer(clone, outil):
    r = subprocess.run([sys.executable, "-I", f"{D}/controle/{outil}", "--prod-sha"], cwd=clone, capture_output=True, text=True, timeout=60)
    return r.stdout.strip(), r.stderr


def main():
    echecs, n = [], 0
    with tempfile.TemporaryDirectory() as t:
        nu, clone = os.path.join(t, "origin.git"), os.path.join(t, "bus")
        subprocess.run(["git", "init", "-q", "--bare", nu], check=True)
        subprocess.run(["git", "init", "-q", clone], check=True)
        # PROD-SHA du bus : sha nu en LIGNE 1, puis commentaires datés, et une ANCIENNE prod en DERNIÈRE ligne (piège de 12:47Z)
        ecrire(f"{clone}/{D}/PROD-SHA", f"{SHA_BUS}\n# 2026-12-19T13:03Z prod {SHA_BUS[:10]}\n2026-12-19T10:30Z {'c' * 40} ancienne prod\n")
        os.makedirs(f"{clone}/{D}/controle", exist_ok=True)
        for o in OUTILS:
            shutil.copy(os.path.join(ICI, o), f"{clone}/{D}/controle/{o}")
        sh("add", "-A", cwd=clone)
        sh("commit", "-q", "-m", "bus", cwd=clone)
        sh("push", "-q", nu, "HEAD:refs/heads/reprise/plan-1217", cwd=clone)
        sh("remote", "add", "origin", nu, cwd=clone)
        # copie locale PÉRIMÉE (non commitée) : la ligne 1 locale ≠ celle du bus
        ecrire(f"{clone}/{D}/PROD-SHA", f"{SHA_LOCAL}\n")
        for o in OUTILS:
            out, err = lancer(clone, o)
            n += 1
            if out != SHA_BUS:
                echecs.append(f"{o} : origin joignable → attendu la ligne 1 du BUS {SHA_BUS[:10]}, lu {out[:10] or 'rien'}")
            n += 1
            if "AVERTISSEMENT" in err:
                echecs.append(f"{o} : origin joignable → aucun AVERTISSEMENT attendu")
        sh("remote", "set-url", "origin", os.path.join(t, "absent.git"), cwd=clone)   # origin injoignable
        for o in OUTILS:
            out, err = lancer(clone, o)
            n += 1
            if out != SHA_LOCAL:
                echecs.append(f"{o} : origin injoignable → attendu la ligne 1 LOCALE {SHA_LOCAL[:10]}, lu {out[:10] or 'rien'}")
            n += 1
            if "AVERTISSEMENT" not in err:
                echecs.append(f"{o} : origin injoignable → AVERTISSEMENT absent")
    print("\n".join(echecs) if echecs else f"{n}/{n} OK")
    return 1 if echecs else 0


if __name__ == "__main__":
    sys.exit(main())
