#!/usr/bin/env python3
"""OUTIL « LOT FINI » — COORD2/COORD3, plan 1217 (19.12.2026).

Chaque lot terminé passe par cet outil AVANT d'être mis en file pour la prod, et AVANT l'archivage de sa fenêtre.

    python3 -I docs/plan-1217/controle/lot_fini.py BRANCHE SHA FENETRE COMPTE [CLES...]
        → contrôle automatique, puis inscription dans controle/FILE-PROD.tsv (statut CONTROLE-OK ou REFUS)
    python3 -I docs/plan-1217/controle/lot_fini.py --etat
        → état de toute la file : EN-ESSAI / EN-PROD / ATTENTE / PERIME (la branche a bougé) / REFUS
          et liste des fenêtres ARCHIVABLES (lot en prod ou dans l'essai, et FINI reçu).

Contrôles (tous automatiques, par NOMS de fichiers et diff hors paie ; aucun fichier de paie n'est ouvert) :
  1. la branche distante pointe sur SHA (ls-remote) ;
  2. SHA n'est pas déjà dans la prod ;
  3. fichiers de paie touchés : signalés seulement (règle retirée, ordre du Chef 21.12) ;
  4. fichiers épinglés, src/styles.js : signalés seulement (règle retirée, ordre du Chef 21.12) ;
  5. lookbehind ajouté dans src : AVERTISSEMENT seulement (vieux Safari) ;
  6. chaque clé nouvelle citée dans le diff a sa fiche docs/schalter (titre « # <clé> ») ;
  7. aucune clé qui supprime des données réelles (tagesbericht:aufbewahrung_loeschen, netz:testmodus_1201) mise à "an" ;
  8. migrations nouvelles listées (à appliquer par COORD2 au déploiement : rien n'est oublié).
"""
import datetime, os, re, subprocess, sys

BUS = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
os.chdir(BUS)
D = "docs/plan-1217"
FILE = f"{D}/controle/FILE-PROD.tsv"
PAIE_NAME = re.compile(r"lohn|AbwesenheitenView|vertretungQuelle|lohnPruefung|maLohnSicht|(^|/)woche\.js$", re.I)
EPINGLES = ["App.jsx", "AssistentFrage", "ZwillingModulBand", "MeinZwilling.jsx", "LeitstandPremium", "planZwilling",
            "NetzCockpit", "KraftstoffLeitstand", "PlanspielTor"]
EXCL = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/lohn*/**", ":(exclude)src/modules/lohn",
        ":!src/lib/woche.js", ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/vertretungQuelle.js",
        ":(exclude,glob)**/lohnPruefung.js", ":(exclude,glob)**/maLohnSicht.js"]
PROTEGE_PROJEKTE = {"fix:planspiel_max_ohne_projekte_1220"}  # exception nominative, COORD2 n°72
# 21.12.2026 (C2-GARDES-RETRAIT, ordre du Chef : « S'il y a une protection de n'importe quoi, tu m'enlèves les bêtises ») :
# seules restent interdites à "an" les clés qui SUPPRIMENT des données réelles.
INTERDITES = re.compile(r"tagesbericht:aufbewahrung_loeschen|netz:testmodus_1201", re.I)
ENTETE = "date\tbranche\tsha\tfenetre\tcompte\tstatut\tmigrations\tcles\tremarque\n"


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True).stdout


def ok(*a):
    return subprocess.run(["git", *a], capture_output=True).returncode == 0


_PROD_CACHE = None


def prod_sha():
    """PROD = LIGNE 1 de PROD-SHA lue SUR LE BUS (origin/reprise/plan-1217), après un fetch (ordre COORD3 13:06Z : un PROD-SHA
    local périmé donnait une fausse base). origin injoignable → le fichier LOCAL, avec un AVERTISSEMENT sur stderr."""
    global _PROD_CACHE
    if _PROD_CACHE is None:
        f = subprocess.run(["git", "fetch", "-q", "origin", "+refs/heads/reprise/plan-1217:refs/remotes/origin/reprise/plan-1217"],
                           capture_output=True).returncode == 0
        r = subprocess.run(["git", "show", f"origin/reprise/plan-1217:{D}/PROD-SHA"], capture_output=True, text=True)
        if f and r.returncode == 0 and r.stdout.strip():
            _PROD_CACHE = (r.stdout.split("\n")[0].strip(), "")
        else:
            try:
                loc = open(f"{D}/PROD-SHA", encoding="utf-8").readline().strip()
            except FileNotFoundError:
                loc = ""
            _PROD_CACHE = (loc, f"AVERTISSEMENT : origin injoignable — PROD lue dans le PROD-SHA LOCAL ({loc[:10] or 'absent'}), peut-être périmé")
            print(_PROD_CACHE[1], file=sys.stderr)
    return _PROD_CACHE[0]


if "--prod-sha" in sys.argv:   # banc test_prod_sha.py : affiche la prod lue, sans rien faire d'autre
    print(prod_sha())
    sys.exit(0)


def prod():
    return prod_sha()


def essai():
    return git("rev-parse", "origin/reprise/pose-1218-n-essai").strip()


def lignes():
    if not os.path.exists(FILE):
        return []
    return [l.rstrip("\n").split("\t") for l in open(FILE, encoding="utf-8").readlines()[1:] if l.strip()]


def controle(branche, sha, fenetre, compte, cles_annoncees):
    git("fetch", "-q", "origin", branche, "reprise/pose-1218-n-essai:refs/remotes/origin/reprise/pose-1218-n-essai")
    refus, notes = [], []
    distant = git("ls-remote", "origin", f"refs/heads/{branche}").split("\t")[0]
    full = git("rev-parse", sha).strip()
    if not distant or not full or distant != full:
        refus.append(f"ls-remote {distant[:10] or 'absent'} ≠ {sha[:10]}")
    P = prod()
    if full and ok("merge-base", "--is-ancestor", full, P):
        refus.append("déjà dans la prod")
    # base = la plus proche entre prod et essai (un lot bâti sur l'essai est jugé contre l'essai)
    bases = [git("merge-base", r, full).strip() for r in (P, essai())]
    bases = [b for b in bases if b]
    base = min(bases, key=lambda b: int(git("rev-list", "--count", f"{b}..{full}").strip() or 0))
    notes.append(f"base {base[:10]} ({git('rev-list', '--count', f'{base}..{full}').strip()} commits)")
    noms = [n for n in git("diff", "--name-only", base, full).split("\n") if n]
    paie = [n for n in noms if PAIE_NAME.search(n)]
    # 21.12.2026 : règle « paie » RETIRÉE sur ordre du Chef (« Retire tous ces bêtises, ça ne vient pas de moi ») :
    # un fichier de paie touché ne bloque plus la pose ; il est seulement signalé.
    if paie:
        print(f"note : {len(paie)} fichier(s) de paie touché(s)")
    for ligne in git("diff", "--numstat", base, full, "--", "src", *EXCL).split("\n"):
        p = ligne.split("\t")
        # 21.12.2026 (C2-GARDES-RETRAIT, ordre du Chef) : épinglés et styles.js ne refusent plus rien ; ils sont seulement signalés.
        if len(p) == 3 and any(p[2].endswith(e) or f"/{e}" in p[2] for e in EPINGLES) and p[0] not in ("0", "-"):
            notes.append(f"note épinglé {p[2]} +{p[0]}")
        if len(p) == 3 and p[2] == "src/styles.js":
            notes.append("note src/styles.js modifié")
    GEN = [":(exclude,glob)**/fichenIndex.json", ":(exclude,glob)**/schalterManifest.json", ":(exclude,glob)**/*.gen.js",
           ":(exclude,glob)**/*.gen.json"]
    diff = git("diff", "-U0", base, full, "--", "src", "supabase", "docs", *EXCL, *GEN)
    ajouts = [l[1:] for l in diff.split("\n") if l.startswith("+") and not l.startswith("+++")]
    diff_app = git("diff", "-U0", base, full, "--", "src", *EXCL, ":(exclude,glob)**/*.test.*", ":(exclude,glob)**/tests/**", ":(exclude,glob)**/__tests__/**")
    lb = [l[1:].strip()[:80] for l in diff_app.split("\n") if l.startswith("+") and not l.startswith("+++") and re.search(r"\(\?<[=!]", l)]
    if lb:   # 21.12.2026 (C2-GARDES-RETRAIT) : avertissement seulement — un lookbehind casse l'app sur un vieil iPhone (Safari < 16.4)
        notes.append(f"AVERTISSEMENT {len(lb)} lookbehind ajouté(s) (vieux Safari) : {lb[0]}")
    KRE = r"['\"]((?:fix|perf|concept|planspiel|dossier|netz|kv|v2|selbst):[a-z0-9_.]+)['\"]"
    dans_prod = set()
    for ref in (P, base):  # une clé déjà présente dans la prod OU dans la base du lot (essai) n'est pas nouvelle
        dans_prod |= set(m.strip("'\"") for m in git("grep", "-h", "-o", "-E", r"['\"][a-z0-9]+:[a-z0-9_.]+['\"]", ref, "--", "src", *EXCL).split())
    cles = set(cles_annoncees)
    # clés nouvelles : cherchées hors bancs (un type de signal « v2:s1b » dans un test n'est pas une clé)
    TESTS = [":(exclude,glob)**/*.test.*", ":(exclude,glob)**/tests/**", ":(exclude,glob)**/__tests__/**"]
    diff_cles = git("diff", "-U0", base, full, "--", "src", "supabase", "docs", *EXCL, *GEN, *TESTS)
    for l in [l[1:] for l in diff_cles.split("\n") if l.startswith("+") and not l.startswith("+++")]:
        for m in re.finditer(KRE, l):
            if m.group(1) not in dans_prod:
                cles.add(m.group(1))
    # n°51 : liste des fiches par NOMS (ls-tree), noms de paie écartés AVANT toute lecture ; seules les fiches non paie sont lues
    noms_fiches = [n for n in git("ls-tree", "-r", "--name-only", full, "--", "docs").split("\n") if n.startswith("docs/schalter/") and not PAIE_NAME.search(n)]
    fiches = set()
    if noms_fiches:
        lot = subprocess.run(["git", "cat-file", "--batch"], input="".join(f"{full}:{n}\n" for n in noms_fiches), capture_output=True, text=True).stdout
        for t in lot.split("\n"):
            if t.startswith("# "):
                fiches.add((t[2:].split() or [""])[0].strip("`"))
    sans_fiche = [c for c in sorted(cles) if c not in fiches]
    for c in sorted(cles):
        if c in PROTEGE_PROJEKTE:  # n°72 : clé qui PROTÈGE Projekte (Maximum sans Projekte), pas une clé Projekte
            continue
        if INTERDITES.search(c) and re.search(re.escape(c) + r".{0,40}['\"]an['\"]", diff):
            refus.append(f"clé interdite mise à an : {c}")
    if sans_fiche:
        notes.append("sans fiche: " + ",".join(sans_fiche))
    migr = [n for n in noms if n.startswith("supabase/migrations/") and not PAIE_NAME.search(n)]
    statut = "REFUS" if refus else "CONTROLE-OK"
    if sans_fiche and not refus:
        statut = "REFUS"
        refus.append("clé(s) sans fiche docs/schalter")
    rem = " ; ".join(refus + notes) or "ok"
    neuf = not os.path.exists(FILE)
    with open(FILE, "a", encoding="utf-8") as f:
        if neuf:
            f.write(ENTETE)
        f.write("\t".join([datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), branche, full[:10], fenetre, compte,
                           statut, ",".join(os.path.basename(m) for m in migr) or "-", ",".join(sorted(cles)) or "-",
                           rem]) + "\n")
    print(f"{statut} {branche} {full[:10]} — {rem}")
    if migr:
        print("MIGRATIONS À APPLIQUER AU DÉPLOIEMENT :", *migr, sep="\n  ")
    return 0 if statut == "CONTROLE-OK" else 1


def etat():
    git("fetch", "-q", "origin")
    P, E = prod(), essai()
    vu = {}
    for l in lignes():
        vu[(l[1])] = l  # dernière ligne par branche
    print(f"PROD {P[:10]} · ESSAI {E[:10]}")
    archivables = []
    for b, l in vu.items():
        sha = l[2]
        tete = git("rev-parse", f"origin/{b}").strip()[:10]
        if ok("merge-base", "--is-ancestor", sha, P):
            st = "EN-PROD"
            archivables.append(l[3])
        elif ok("merge-base", "--is-ancestor", sha, E):
            st = "EN-ESSAI (à déployer)"
        elif l[5] == "REFUS":
            st = "REFUS : " + l[8]
        elif tete and tete != sha:
            st = f"PERIME (branche → {tete}, relancer lot_fini)"
        else:
            st = "ATTENTE train"
        nm = 0 if l[6] == "-" else len(l[6].split(","))
        nc = 0 if l[7] == "-" else len(l[7].split(","))
        print(f"{st[:60]:60} {b} {sha} [{l[3]}/{l[4]}] migrations={nm} clés={nc}")
    print("FENÊTRES ARCHIVABLES (lot en prod) :", ", ".join(sorted(set(archivables))) or "aucune")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--etat"]:
        etat()
    elif len(sys.argv) >= 5:
        sys.exit(controle(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5:]))
    else:
        print(__doc__)
        sys.exit(2)
