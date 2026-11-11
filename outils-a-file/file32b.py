#!/usr/bin/env python3
"""file32b.py <base> : collisions deux a deux et contamination, sur une liste d arguments.

Usage : file32b.py <base> nom:hash nom:hash ...
Deux mesures, pour une base donnee :
  COLLISIONS  : fichiers touches par deux wagons a la fois (hors artefacts refabriques
                par la chaine, qui collisionnent toujours et ou le train gagne), puis
                merge-tree deux a deux pour savoir si la collision est un vrai conflit.
  CONTAMINATION : regle 11. Un wagon dont la base est anterieure aux retraits rapporte
                les wagons SORTIS sans aucun conflit. Le test le moins cher : les
                migrations que le wagon AJOUTE a la base. Si l une appartient a un
                wagon sorti ou a un autre wagon de la file, sa base est contaminee.
                Reference du diff : regle 14 -- merge-base(base, wagon) pour un wagon
                non fondu ; la base du train pour un wagon sorti (son merge-base est
                lui-meme). Ici on ne compare que des ARBRES, jamais des diffs : un
                arbre ne depend pas de la reference.
"""
import subprocess, sys, re, itertools

# Artefacts refabriques par la chaine : ils collisionnent toujours et le train gagne.
# Le dossier docs/AUTOPILOT/<campagne>/<lauf>/ en est plein (ANCRES-PAR-VUE, ANKER-LECTEUR-*,
# LESEPLAN-*, LIENS-*, PORTES-TABLES, PROFIL-TAGE, JOUBAR-TABELLE) : 13 des 14 conflits de
# lot-j-doku-n1 contre mig32-pret etaient la, et aucun n'etait du code (regle 21).
ART = re.compile(r'(^|/)(LIENS-LAUF-4\.json|gate-sweep\.json|JOUBAR-TABELLE\.json|'
                 r'manifest-abweichungen\.json|PORTE-LETZTER-LAUF\.json)$|(^|/)drehbuch/|'
                 r'^docs/AUTOPILOT/.*\.json$|'
                 r'\.kontrolle\.json$|^RAPPORT-|^RENDU-')

def g(*a):
    r = subprocess.run(["git"] + list(a), capture_output=True, text=True)
    return r.stdout

def migs(h):
    return set(g("ls-tree", "--name-only", h, "supabase/migrations/").split())

def touches(base, h):
    mb = g("merge-base", base, h).strip() or base
    return set(x for x in g("diff", "--name-only", mb, h).split() if not ART.search(x))

base = sys.argv[1]
wag = [a.split(":", 1) for a in sys.argv[2:]]
mbase = migs(base)

# wagons SORTIS de la base 32a, pour la contamination (tetes reelles, regle 8)
SORTIS = {"rev-rechte": "ca7709ef22", "lot-d": "ae368f2b0b", "lot-L": "d593353820",
          "s-realtime": "0f0abbcc77", "s-flotte": "d8c5d1274d",
          "rev-verlauf": "a1b35206fd", "rev-fuhrpark": "24cf919747"}

print("=== MIGRATIONS AJOUTEES A LA BASE ===")
add = {}
for n, h in wag:
    add[n] = sorted(migs(h) - mbase)
    court = " ".join(re.sub(r'^supabase/migrations/20261111', '', m)[:6] for m in add[n])
    print("  %-20s %s" % (n, court or "-"))

print("\n=== CONTAMINATION (regle 11) ===")
owner = {}
for n, h in SORTIS.items():
    for m in migs(h) - mbase:
        owner.setdefault(m, []).append("SORTI:" + n)
for n, h in wag:
    for m in add[n]:
        owner.setdefault(m, []).append(n)
sale = False
for n, h in wag:
    etr = []
    for m in add[n]:
        # proprietaire = celui qui la porte, hors ce wagon ; on ne retient que les SORTIS
        o = [x for x in owner.get(m, []) if x != n and x.startswith("SORTI:")]
        # un wagon sorti qui est LUI-MEME dans la file porte ses propres migrations
        o = [x for x in o if x[6:] != n]
        if o:
            etr.append(re.sub(r'^supabase/migrations/20261111', '', m)[:6] + "=" + ",".join(o))
    if etr:
        sale = True
        print("  %-20s PORTE DES MIGRATIONS DE WAGONS SORTIS : %s" % (n, " ".join(etr)))
if not sale:
    print("  aucune : aucun wagon ne porte la migration d un wagon sorti")

print("\n=== COLLISIONS DEUX A DEUX ===")
t = {n: touches(base, h) for n, h in wag}
hs = dict(wag)
vu = False
for (a, b) in itertools.combinations([n for n, _ in wag], 2):
    com = t[a] & t[b]
    if not com:
        continue
    if subprocess.run(["git", "merge-tree", "--write-tree", hs[a], hs[b]],
                      capture_output=True).returncode == 0:
        verdict = "propre"
    else:
        # On ne compte QUE les conflits hors artefacts de chaine : le train les gagne.
        # Sans ce filtre, lot-j-doku-n1 contre mig32-pret annonce 14 conflits dont 13 sont
        # des docs/AUTOPILOT/*.json et aucun n'est du code (regle 21).
        cf, art = [], 0
        for l in g("merge-tree", "--write-tree", hs[a], hs[b]).splitlines():
            if not l.startswith("CONFLICT"):
                continue
            m = re.search(r'(?:Merge conflict in |\): )([^ ]+?)(?: deleted in|$)', l)
            (art := art) if False else None
            if m and ART.search(m.group(1)):
                art += 1
            else:
                cf.append(l)
        verdict = ("propre/%dart" % art) if not cf else "CONFLIT x%d%s" % (
            len(cf), ("+%dart" % art) if art else "")
    vu = True
    print("  %-18s %-18s %2d fichier(s) %-10s %s" %
          (a, b, len(com), verdict, " ".join(sorted(com)[:4])))
if not vu:
    print("  aucune")
