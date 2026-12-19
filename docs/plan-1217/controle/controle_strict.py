#!/usr/bin/env python3
"""CONTRÔLE STRICT « ZÉRO OUBLI » — COORD2, plan 1217 (19.12.2026).

À lancer à CHAQUE ronde depuis un worktree du bus reprise/plan-1217 :
    python3 -I docs/plan-1217/controle/controle_strict.py            (avec lecture prod/staging en SELECT seulement)
    python3 -I docs/plan-1217/controle/controle_strict.py --sans-db  (git seulement)
Écrit docs/plan-1217/controle/CONTROLE-DERNIER.md et ajoute une ligne à CONTROLE-HISTORIQUE.tsv.

Règle paie : aucun fichier de paie n'est ouvert. Seuls des NOMS de fichiers sont listés (git ls-tree), et tout nom
qui correspond à PAIE_NAME est écarté AVANT toute lecture. Aucune écriture en base : SELECT seulement.

Cinq volets, chacun doit tendre vers 0 :
  A. BRANCHES  : toute branche origin/* poussée depuis le 12.12, ni dans la prod ni dans l'essai, sans verdict
                 valide (le verdict doit citer le sha COURANT de la branche) ; verdict périmé si la branche a bougé.
  B. PASSAGES  : (1) PRÊT annoncé (PRETS.md, MESSAGES-C3.md) ni dans l'essai ni dans la prod ;
                 (2) verdict LIVRER pas encore dans l'essai ; (3) essai en avance sur la prod (lots posés non déployés).
  C. CLÉS      : clé d'une fiche docs/schalter « Empfehlung: an », présente dans le code de la PROD, qui n'est pas
                 "an" en prod, n'est pas INTERDITE, et n'a pas de décision écrite (DECISIONS-CLES.tsv).
                 + clés "an" en staging mais pas en prod (divergence).
  D. MIGRATIONS: fichiers supabase/migrations de la prod (hors paie) non inscrits dans schema_migrations de la prod.
  E. RÉSUMÉ    : compteurs, historique.
"""
import json, os, re, subprocess, sys, datetime

BUS = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
os.chdir(BUS)
D = "docs/plan-1217"
SANS_DB = "--sans-db" in sys.argv
PAIE_NAME = re.compile(r"(^|/)(lohn|Lohn|LOHN)|lohn|AbwesenheitenView|vertretungQuelle|lohnPruefung|maLohnSicht|(^|/)woche\.js$", re.I)
INTERDITES = re.compile(
    r"lohn|paie|projekte|autopilot:(geld|lohn|paie)|wirkung_lohn|ecran_(modi|szenarien|steuerung|krise|vergleich|stadt)"
    r"|v2_(pilot|steuerung|krise|vergleich|szenari|modi|stadt|events_factures|fristen_fragil)|pilot_|events_factures|fristen_fragil"
    r"|dokumente:blob|kv\.spiegel_fehler_alarm|fix:ma_suche_ersatz_1218|tagesbericht:(datenschutz|aufbewahrung_loeschen)"
    r"|netz:(testmodus_1201|qe_saisie_1202)|autopilot_terrain_1214:meldung_gf|^(innen|netz|v2fall|tagesbericht):[a-z0-9]+$", re.I)


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True).stdout


def ok(*a):
    return subprocess.run(["git", *a], capture_output=True).returncode == 0


def lire(p):
    try:
        return open(p, encoding="utf-8").read()
    except FileNotFoundError:
        return ""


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


def sql(ref, q):
    r = subprocess.run(["node", f"{D}/outils/coord/qfull.mjs", ref, q], capture_output=True, text=True)
    out = r.stdout.strip()
    i = out.find("[")
    try:
        return json.loads(out[i:]) if i >= 0 else None
    except json.JSONDecodeError:
        return None


git("fetch", "-q", "origin", "+refs/heads/*:refs/remotes/origin/*")
PROD = prod_sha()
ESSAI = git("rev-parse", "origin/reprise/pose-1218-n-essai").strip()
now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
R = []  # lignes du rapport
if _PROD_CACHE and _PROD_CACHE[1]:
    R.append(f"**{_PROD_CACHE[1]}**\n")

# ---------- registres de verdicts ----------
import glob as _g
REGS = sorted(_g.glob(f"{D}/compte3/verdicts/*.md")) + [f"{D}/controle/FILE-PROD.tsv", f"{D}/REGISTRE-ZERO-OUBLI.tsv", f"{D}/LIVRAISON-COMPLETE.md", f"{D}/compte3/VERDICTS-OUBLIES.md",
        f"{D}/PRETS.md", f"{D}/compte3/MESSAGES-C3.md"]
regtxt = "\n".join(lire(p) for p in REGS)
reglignes = regtxt.split("\n")

# Heure d'une ligne de registre (ordre COORD2 n°14) : « 2026-12-19T10:50Z » (TSV, ISO), sinon « | 10:50Z | » (colonne heure
# des verdicts, jour = 19.12), sinon aucune → plus ancienne que toute ligne datée. À heure égale (ou sans heure), l'ordre
# des registres et des lignes (le plus bas = le plus récent) départage.
def heure_ligne(x):
    m = re.search(r"2026-12-(\d\d)T(\d\d):(\d\d)", x)
    if m:
        return (int(m.group(1)), int(m.group(2)), int(m.group(3)))
    m = re.search(r"\|\s*(\d\d):(\d\d)Z\s*\|", x)
    if m:
        return (19, int(m.group(1)), int(m.group(2)))
    return (0, 0, 0)


def dernier_verdict(lignes_sha):
    """La ligne la plus récente (heure, puis rang) parmi les lignes de verdict d'une branche à son sha courant."""
    if not lignes_sha:
        return ""
    return max(enumerate(lignes_sha), key=lambda t: (heure_ligne(t[1]), t[0]))[1]


# Ordre COORD2 n°14 (A5, 19.12) : plus de « git cherry » (son patch-id porte sur le diff ENTIER, paie comprise). « Contenu déjà
# dans l'essai » = tous les fichiers que la branche change depuis sa base commune avec l'essai, HORS PAIE (pathspec 12:06Z),
# sont identiques dans l'essai (git diff --quiet compare des blobs, aucun contenu n'est lu ici). n = commits hors essai (rev-list).
PATHSPEC_PAIE = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js",
                 ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/maLohnSicht.js",
                 ":(exclude,glob)**/lohnPruefung.js"]   # pathspec 12:06Z complète (git log -p lit du contenu) ; banc test_pathspec_paie.py


def _patch_ids(*revs):
    """{patch-id: commit} des commits (hors fusions) de revs, patch-id calculé sur le diff LIMITÉ à la pathspec de paie
    (git log -p -- <pathspec> | git patch-id --stable) : un commit qui ne touche que la paie n'a pas d'empreinte."""
    log = subprocess.run(["git", "log", "--no-merges", "-p", "--format=commit %H", *revs, "--", ".", *PATHSPEC_PAIE],
                         capture_output=True, text=True, errors="replace")
    pid = subprocess.run(["git", "patch-id", "--stable"], input=log.stdout, capture_output=True, text=True).stdout
    return {l.split()[0]: l.split()[1] for l in pid.split("\n") if len(l.split()) == 2}


_ESSAI_PIDS = None


def hors_essai(sha):
    """(n commits de la branche dont l'empreinte hors paie n'est pas dans l'essai, contenu absent ?) — même sens que
    « git cherry » (+), sans jamais calculer d'empreinte sur le diff entier."""
    global _ESSAI_PIDS
    if _ESSAI_PIDS is None:
        _ESSAI_PIDS = set(_patch_ids("--since=2026-12-01", ESSAI))
    n = sum(1 for p in _patch_ids(f"{ESSAI}..{sha}") if p not in _ESSAI_PIDS)
    return n, n > 0


# ---------- A. BRANCHES ----------
seuil = int(datetime.datetime(2026, 12, 12, tzinfo=datetime.timezone.utc).timestamp())
refs = git("for-each-ref", "--format=%(refname:short) %(objectname) %(committerdate:unix)", "refs/remotes/origin/").split("\n")
sans, perime, livrer_non_pose = [], [], []
for l in refs:
    if not l.strip():
        continue
    ref, sha, ts = l.split()
    b = ref[len("origin/"):]
    if int(ts) < seuil or b in ("HEAD", "main", "reprise/plan-1217", "reprise/pose-1218-n-essai") or b.startswith("coord/bus"):
        continue
    if ok("merge-base", "--is-ancestor", sha, PROD) or ok("merge-base", "--is-ancestor", sha, ESSAI):
        continue
    n, absent = hors_essai(sha)
    if not absent:
        continue  # contenu (hors paie) déjà dans l'essai : fichiers identiques
    court = b.replace("reprise/", "")
    lignes = [x for x in reglignes if court in x]
    s10 = sha[:10]
    if not lignes:
        sans.append(f"{court} {s10} (+{n})")
    elif not any(s10 in x for x in lignes):
        perime.append(f"{court} {s10} (+{n}) — verdict écrit pour un autre sha")
    elif re.search(r"\bLIVRER\b|À LIVRER|A POSER|À POSER|CONTROLE-OK", dernier_verdict([x for x in lignes if s10 in x])):
        # ordre COORD2 n°14 (A5, 19.12) : seul le verdict le PLUS RÉCENT de la branche (à ce sha) compte en B2 ;
        # une ligne LIVRER plus ancienne ne retient plus une branche prouvée DÉJÀ-DEDANS / REMPLACÉE / ABANDON depuis.
        livrer_non_pose.append(f"{court} {s10} (+{n})")

# ---------- B. PASSAGES ----------
pret_shas = set()
for p in (f"{D}/PRETS.md", f"{D}/compte3/MESSAGES-C3.md"):
    for line in lire(p).split("\n"):
        if re.search(r"PRÊT|PRET", line):
            pret_shas.update(re.findall(r"\b[0-9a-f]{10}\b", line))
pret_non_pose = []
for s in sorted(pret_shas):
    if not ok("cat-file", "-e", s + "^{commit}"):
        continue
    if ok("merge-base", "--is-ancestor", s, PROD) or ok("merge-base", "--is-ancestor", s, ESSAI):
        continue
    if not hors_essai(s)[1]:
        continue
    # remplacé par une branche plus récente qui le contient et a un verdict ? on le signale quand même, avec son sujet
    pret_non_pose.append(f"{s} {git('log', '-1', '--format=%s', s).strip()[:100]}")
essai_avance = git("rev-list", "--count", f"{PROD}..{ESSAI}").strip()
prod_hors_essai = git("rev-list", "--count", f"{ESSAI}..{PROD}").strip()

# ---------- C. CLÉS ----------
def cles_fiches(tree):
    """clé -> recommandation, depuis docs/schalter/*.md de l'arbre donné (fiches de paie écartées par le NOM, jamais lues)."""
    out = {}
    for f in git("ls-tree", "--name-only", tree, "docs/schalter/").split("\n"):
        if not f.endswith(".md") or PAIE_NAME.search(os.path.basename(f)):
            continue
        t = git("show", f"{tree}:{f}")
        m = re.match(r"#\s*`?([a-z0-9_]+:[a-z0-9_.:]+|[a-z0-9_]+\.[a-z0-9_.]+)`?", t)
        if not m:
            continue
        k = m.group(1)
        emp = "an" if re.search(r"Empfehlung\s*:?\**\s*:?\s*\**\s*an\b", t, re.I) else ("aus" if re.search(r"Empfehlung\s*:?\**\s*:?\s*\**\s*aus", t, re.I) else "?")
        out[k] = emp
    return out

fiches_prod = cles_fiches(PROD)
fiches_essai = cles_fiches(ESSAI)
decisions = {}
for line in lire(f"{D}/controle/DECISIONS-CLES.tsv").split("\n"):
    c = line.split("\t")
    if len(c) >= 2 and not line.startswith("#"):
        decisions[c[0].strip()] = c[1].strip()
cle_non_allumee, cle_div, cle_sans_reco = [], [], []
prod_cles = stag_cles = None
if not SANS_DB:
    q = "select value from public.app_config where key='read_from'"
    rp, rs = sql("uvtruhrykxkvjutbzkup", q), sql("sbiwnyrmfroabvnbjslj", q)
    prod_cles = (rp or [{}])[0].get("value") if rp else None
    stag_cles = (rs or [{}])[0].get("value") if rs else None
if prod_cles is not None:
    for k, emp in sorted(fiches_prod.items()):
        v = prod_cles.get(k)
        if v == "an" or k in decisions:
            continue
        if INTERDITES.search(k):
            continue
        if emp == "an":
            cle_non_allumee.append(f"{k} (prod={v!r})")
        elif emp == "?":
            cle_sans_reco.append(k)
    if stag_cles is not None:
        for k, v in sorted(stag_cles.items()):
            if v == "an" and prod_cles.get(k) != "an" and not INTERDITES.search(k):
                cle_div.append(k)
cles_essai_seul = sorted(k for k, e in fiches_essai.items() if k not in fiches_prod and e == "an" and not INTERDITES.search(k))

# ---------- D. MIGRATIONS ----------
mig_non_appliquees = []
if not SANS_DB:
    rows = sql("uvtruhrykxkvjutbzkup", "select version from supabase_migrations.schema_migrations")
    appl = {r["version"] for r in (rows or [])}
    if not appl:
        mig_non_appliquees.append("NON LU : schema_migrations illisible — le volet D n'est PAS prouvé")
    if appl:
        for f in git("ls-tree", "--name-only", PROD, "supabase/migrations/").split("\n"):
            base = os.path.basename(f)
            if not base.endswith(".sql") or PAIE_NAME.search(base):
                continue
            v = base.split("_")[0]
            if v not in appl:
                mig_non_appliquees.append(base)

# ---------- E. RAPPORT ----------
def bloc(titre, items, limite=400):
    R.append(f"\n### {titre} — {len(items)}")
    for x in items[:limite]:
        R.append(f"- {x}")
    if len(items) > limite:
        R.append(f"- … {len(items) - limite} de plus")

R.insert(0, f"# CONTRÔLE STRICT {now} — prod {PROD[:10]} — essai {ESSAI[:10]}")
R.append("\nChaque compteur doit tomber à 0. Toute ligne doit recevoir un propriétaire dans la ronde (REGISTRE-ZERO-OUBLI.tsv : branche, sha, verdict, par, heure).")
bloc("A1. BRANCHES SANS VERDICT (ni prod, ni essai, contenu absent de l'essai)", sans)
bloc("A2. VERDICTS PÉRIMÉS (la branche a bougé après son verdict)", perime)
bloc("B1. PRÊT ANNONCÉS NI DANS L'ESSAI NI DANS LA PROD", pret_non_pose)
bloc("B2. VERDICT « LIVRER » PAS ENCORE DANS L'ESSAI", livrer_non_pose)
R.append(f"\n### B3. PASSAGE ESSAI → PROD : l'essai a {essai_avance} commits que la prod n'a pas ; la prod a {prod_hors_essai} commits que l'essai n'a pas (doit être 0 avant la pose n)")
if prod_cles is None:
    R.append("\n### C. CLÉS — NON CONTRÔLÉ (pas de lecture base)")
else:
    bloc("C1. CLÉS DU CODE PROD « Empfehlung: an » NON ALLUMÉES EN PROD, sans décision", cle_non_allumee)
    bloc("C2. CLÉS « an » EN STAGING MAIS PAS EN PROD", cle_div)
    bloc("C3. FICHES SANS RECOMMANDATION LISIBLE (fiche à compléter)", cle_sans_reco)
bloc("C4. CLÉS « Empfehlung: an » SEULEMENT DANS L'ESSAI (attendent la pose n)", cles_essai_seul)
if SANS_DB:
    R.append("\n### D. MIGRATIONS — NON CONTRÔLÉ (pas de lecture base)")
else:
    bloc("D. MIGRATIONS DU CODE PROD NON APPLIQUÉES EN PROD (hors paie)", mig_non_appliquees)
comp = dict(A1=len(sans), A2=len(perime), B1=len(pret_non_pose), B2=len(livrer_non_pose), B3=int(essai_avance or 0),
            C1=len(cle_non_allumee), C2=len(cle_div), C3=len(cle_sans_reco), C4=len(cles_essai_seul), D=len(mig_non_appliquees))
R.insert(1, "\n**Compteurs** : " + " · ".join(f"{k}={v}" for k, v in comp.items()))
os.makedirs(f"{D}/controle", exist_ok=True)
open(f"{D}/controle/CONTROLE-DERNIER.md", "w").write("\n".join(R) + "\n")
h = f"{D}/controle/CONTROLE-HISTORIQUE.tsv"
if not os.path.exists(h):
    open(h, "w").write("heure\tprod\tessai\t" + "\t".join(comp) + "\n")
open(h, "a").write(f"{now}\t{PROD[:10]}\t{ESSAI[:10]}\t" + "\t".join(str(v) for v in comp.values()) + "\n")
print(R[0]); print(R[1])
