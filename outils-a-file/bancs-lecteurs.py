#!/usr/bin/env python3
"""bancs-lecteurs.py <tete> : pour les wagons qui touchent un fichier PARTAGE,
quels bancs du depot LISENT ce fichier ?

Autorise par le chef, et LIMITE : seulement src/lib/**, src/data/**,
src/components/**, src/legacy/App.jsx, src/styles*, supabase/migrations.
Pas pour les wagons confines a leur module.

Pourquoi : l-woche et u-app2 ont ete sortis du 31 SANS AUCUN CONFLIT, pour des
bancs voisins. La mesure de fusion ne voit pas ce risque ; seule la liste des
lecteurs le voit. On resout les chemins d'import (regle 9).
"""
import re, subprocess, sys, posixpath, collections
TETE = sys.argv[1] if len(sys.argv) > 1 else "40295b7045"
BASE = "fddbebab1e"
PARTAGE = re.compile(r"^(src/lib/|src/data/|src/components/|src/legacy/App\.jsx$|src/styles|supabase/migrations/)")
EST_BANC = re.compile(r"(^|/)__tests__/|\.test\.(js|jsx|mjs)$|\.test\.tsx?$")
IMP = re.compile(r"""(?:from|import|require\()\s*["'](\.[^"']+)["']""")
LIT = re.compile(r"""["']([^"']*(?:src/(?:lib|data|components|legacy|styles)|supabase/migrations)[^"']*)["']""")
EXT = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx", "/index.mjs"]
W = [l.split(":",1) for l in """
l-storage:d5986d3422
c-lohn1-w4:20e4055544
c-lohn2-w2:727a17d071
r29-FINAL:0444ff6f9f
rev-ln:57a0da56da
rev-dokumentation:0c9a1c5ecc
c-einsatz-n3:7b048964d2
rev-maheute:a9e086aa59
rev-mab3:4f7e72ad9d
rev-stammdaten:c200ebaad7
rev-audit:714333d07f
rev-suche:78992bd016
rev-smart:7aeaf56ad8
rev-assistent:7e81955648
u-styles-n4:df9a00b525
r27:5095b4489b
t-mateam:ef70e6e065
c-material-3:9146b55df2
l-revue-a:8514356fda
l-revue-b:6c8807169
l-revue-d:141d219192
l-supakv:161e2ee6e
l-f12:b8898dc843
l-woche:c57aaf068d
u-app2:4f40f5414e
s-paie:470d4b2e21
s-edge:a68bd715a1
s-chantier:8a14bcb133
s-flotte:58d0048529
s-droits:6238799d6c
s-komm:e0ea2b1c4
s-index:73b251375
s-realtime:75f173ee5a
lot-d:ae368f2b0b
lot-g:eb8976231b
lot-h:e6b35ddcbc
r28:37d6294bc6
rev-rechte:ca7709ef22
rev-fuhrpark:24cf919747
rev-ma-design:7a09d56683
rev-notifications:81237a0a5d
rev-todo:25e755ef63
rev-verlauf:2af3435417
c-antraege2:c2f5b6f124
""".split()]
def git(*a):
    return subprocess.run(["git"]+list(a), capture_output=True, text=True).stdout
# 1) quels wagons touchent un fichier partage ?
touche = {}
for n,h in W:
    if not git("rev-parse","-q","--verify",h+"^{commit}").strip(): continue
    mb = git("merge-base",BASE,h).strip()
    fs = sorted({f for f in git("diff","--name-only",mb,h).split("\n") if f and PARTAGE.match(f)})
    if fs: touche[n] = (h, fs)
print("  tete : %s" % TETE)
print("  wagons qui touchent un fichier PARTAGE : %d / %d" % (len(touche), len(W)))
for n,(h,fs) in sorted(touche.items(), key=lambda kv: -len(kv[1][1])):
    mig = sum(1 for f in fs if f.startswith("supabase/migrations/"))
    src = len(fs)-mig
    print("    %-18s %-12s %2d fichier(s) partage(s)%s" % (n, h, len(fs), (" (dont %d migrations)" % mig) if mig else ""))
import json, io
io.open(sys.argv[2] if len(sys.argv)>2 else "/dev/null","w").write(json.dumps({n:[h,fs] for n,(h,fs) in touche.items()}))
