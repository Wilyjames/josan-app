#!/usr/bin/env python3
# Doublons entre les branches d'un même train (ZERO-ERREUR § 2). LECTURE SEULE : n'écrit rien, ne pousse rien.
# Usage : python3 -I doublons-branches.py <depot> <gel> [motif]
#   <depot> : chemin du dépôt local (ses origin/* doivent être à jour : git fetch d'abord)
#   <gel>   : le commit du gel ou du candidat courant (ex. le gel 39)
#   [motif] : filtre des branches, défaut 'm\d/t4[012]-.*-1114$'
#
# MÉTHODE, et pourquoi elle compte : on ne compare PAS chaque branche au gel.
# Pour chaque paire du même train on prend LEUR merge-base à elles, puis on croise
# ce que chacune a changé depuis. Sans ça, les commits du gel et les branches
# empilées (une fenêtre posée sur la branche d'une autre) ressortent en centaines
# de faux doublons — mesuré le 14.11 : 509 fausses lignes contre 167 vraies.
# Une paire dont l'une est l'ancêtre de l'autre est signalée comme EMPILÉE, pas comme doublon.
#
# Sorties : A. fichiers à jeton écrits en direct (ils doivent passer par travail/M4/lignes/)
#           B1. mêmes lignes, fenêtres indépendantes → à trancher, un seul écrivain
#           B2. même fichier neuf des deux côtés · B3. même fichier, lignes disjointes
import re, subprocess, sys, itertools
from collections import defaultdict

DEPOT, GEL = sys.argv[1], sys.argv[2]
MOTIF = sys.argv[3] if len(sys.argv) > 3 else r'm\d/t4[012]-.*-1114$'
JETON = {"src/legacy/App.jsx", "src/styles.js", "src/lib/roles.js", "src/lib/backup.js", "src/lib/echtzeitKarte.js"}


def g(*a):
    return subprocess.run(["git"] + list(a), cwd=DEPOT, capture_output=True, text=True).stdout


def ancetre(a, b):
    return subprocess.run(["git", "merge-base", "--is-ancestor", a, b], cwd=DEPOT).returncode == 0


brs = sorted(l.split("\t")[1].replace("refs/heads/", "") for l in g("ls-remote", "origin", "refs/heads/*").splitlines()
             if re.search(MOTIF, l.split("\t")[1].replace("refs/heads/", "")))
if not brs:
    sys.exit("aucune branche ne correspond au motif " + MOTIF)
sha = {b: g("rev-parse", "--short=10", "origin/" + b).strip() for b in brs}
train = lambda b: re.search(r"/t(4\d)-", b).group(1)
court = lambda b: b.split("/", 1)[1]
cache = {}


def part(base, b):
    """ce que la branche b a changé depuis base : fichiers, lignes touchées (côté base), fichiers neufs"""
    k = (base, b)
    if k in cache:
        return cache[k]
    lignes, neufs, cur = {}, set(), None
    for ln in g("diff", "-U0", base + "...origin/" + b).splitlines():
        if ln.startswith("+++ b/"):
            cur = ln[6:]
        elif ln.startswith("@@") and cur:
            m = re.match(r"@@ -(\d+)(?:,(\d+))? \+", ln)
            if m:
                d, n = int(m.group(1)), int(m.group(2) or 1)
                neufs.add(cur) if d == 0 and n == 0 else lignes.setdefault(cur, set()).update(range(d, d + max(n, 1)))
    cache[k] = (set(g("diff", "--name-only", base + "...origin/" + b).split()), lignes, neufs)
    return cache[k]


gelpart = {b: part(g("merge-base", GEL, "origin/" + b).strip(), b) for b in brs}
print("%d branches, gel %s. Gel fusionné dans : %s" % (
    len(brs), GEL[:10],
    ", ".join(court(b) for b in brs if g("merge-base", GEL, "origin/" + b).strip()[:10] == GEL[:10]) or "aucune"))

jeton = [(b, sorted(gelpart[b][0] & JETON)) for b in brs if gelpart[b][0] & JETON]
print("\n== A. FICHIERS À JETON ÉCRITS EN DIRECT ==")
print("   AUCUN" if not jeton else "\n".join("   - %s @%s : %s" % (b, sha[b], ", ".join(f)) for b, f in jeton))
print("   (une branche de candidat d'assemblage ressort ici à tort : vérifier son propre delta)")

res, empile = defaultdict(list), []
for a, b in itertools.combinations(brs, 2):
    if train(a) != train(b) or not (gelpart[a][0] & gelpart[b][0]):
        continue
    mb = g("merge-base", "origin/" + a, "origin/" + b).strip()
    if sha[a] == sha[b] or mb[:10] in (sha[a], sha[b]):
        empile.append((a, b, "jumelle ou ancêtre"))
        continue
    fa, la, na = part(mb, a)
    fb, lb, nb = part(mb, b)
    if not ancetre(mb, GEL):
        empile.append((a, b, "base commune après le gel (%s), %d fichiers encore en commun" % (mb[:10], len(fa & fb))))
    for f in sorted(fa & fb):
        res[(train(a), f)].append((court(a), court(b), sorted(la.get(f, set()) & lb.get(f, set())), f in na and f in nb))

print("\n== EMPILÉES / BASE COMMUNE (pas des doublons) : %d ==" % len(empile))
for a, b, q in empile:
    print("   - %s + %s : %s" % (court(a), court(b), q))
ml = {k: v for k, v in res.items() if any(x[2] for x in v)}
nf = {k: v for k, v in res.items() if k not in ml and any(x[3] for x in v)}
dj = {k: v for k, v in res.items() if k not in ml and k not in nf}
print("\n== B1. MÊMES LIGNES, FENÊTRES INDÉPENDANTES (%d fichiers) — À TRANCHER ==" % len(ml))
for (t, f), v in sorted(ml.items()):
    s = [x for x in v if x[2]]
    print("   | %s | %s | %s%s" % (t, f, " ; ".join("%s+%s l.%s" % (a, b, ",".join(map(str, i[:4]))) for a, b, i, _ in s[:3]),
                                   " …(+%d)" % (len(s) - 3) if len(s) > 3 else ""))
print("\n== B2. FICHIER NEUF DES DEUX CÔTÉS (%d) ==" % len(nf))
for (t, f), v in sorted(nf.items()):
    print("   | %s | %s | %s" % (t, f, "; ".join("%s+%s" % (a, b) for a, b, _, _ in v[:3])))
print("\n== B3. MÊME FICHIER, LIGNES DISJOINTES (%d) ==" % len(dj))
for (t, f), v in sorted(dj.items()):
    print("   | %s | %s | %d paires" % (t, f, len(v)))
