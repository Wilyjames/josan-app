#!/usr/bin/env python3
"""contamination.py <tete> : quels wagons ont une base ANTERIEURE aux retraits ?

Regle 11. Un wagon dont la base est pre-retraits porte encore les wagons sortis,
sans aucun conflit de code ni collision de migration : rev-chat n4 annulait neuf
retraits avec UN seul conflit, sur le registre. Le test le moins cher : comparer
les migrations du wagon a celles de la tete. S'il porte une migration qui est
ATTRIBUEE A UN AUTRE WAGON de la file, sa base est contaminee.
"""
import subprocess, sys, collections
TETE = sys.argv[1] if len(sys.argv) > 1 else "9c454eceb4"
W = [l.split(":", 1) for l in """
l-storage:d5986d3422
c-lohn1-w4:20e4055544
c-lohn2-w2:727a17d071
r29-FINAL:0444ff6f9f
r26-rev-ln:7befddd2db
rev-dokumentation:0c9a1c5ecc
diagnose-demo:898c1bb529
c-einsatz-n3:7b048964d2
rev-projekte:9245263aa3
rev-projekte-c:9f392592fa
rev-maheute:a9e086aa59
rev-mab3:4f7e72ad9d
rev-phasec:607cc04e65
rev-anschlaege:65507666d2
rev-gemeinsam:0512914331
rev-stammdaten:c200ebaad7
rev-rechte-54:54ff9a3473
rev-audit:714333d07f
rev-suche:78992bd016
rev-smart:7aeaf56ad8
rev-assistent:7e81955648
s-paie-234:470d4b2e21
s-edge-final:a68bd715a1
s-chantier-3:8a14bcb133
s-flotte-12:58d0048529
s-droits-1:6238799d6c
s-realtime-n1:75f173ee5a
s-index-n1:73b251375
s-komm-n1:e0ea2b1c4
u-styles-n4:df9a00b525
r27:5095b4489b
t-mateam:ef70e6e065
c-material-3:9146b55df2
rev-statistik-n5:75a62f2988
l-revue-a:8514356fda
l-revue-b:6c8807169
l-revue-d:141d219192
l-supakv:161e2ee6e
l-f12:b8898dc843
l-woche-57:c57aaf068d
lot-l-fl22:06c33dbabb
rev-chat-n4:9e86c70f99
rev-verlauf-f8:f8dad9fd57
lot-c:13ea8ecf1a
lot-g:eb8976231b
rev-dispoteam:a8927acd0e
rev-mateam-52:52c897589
lot-J:6694c0ac46
lot-L:730ac9c265
lot-K:cbbb445b38
q-waechter:a371baaf53
l-revue-c:b225fdefa2
c-zeit-w2:6a6d9a55da
c-zeit-w3:712c704f6a
c-zeit-w4:4e038fa73b
rev-verlauf-compl:03ecb615cd
rev-doku-compl:66aea971f6
l-revue-b-lot3:d4cf2bc61
l-revue-b-lot4:20c49fb43
u-app2-neuf:98ab0b4dcf
u-styles-neuf:67b35a848d
""".split()]
def git(*a):
    r = subprocess.run(["git"]+list(a), capture_output=True, text=True)
    return r.stdout
def migs(h):
    o = git("ls-tree","--name-only",h,"supabase/migrations/")
    return {l.split("/")[-1] for l in o.split("\n") if l.strip()}
MT = migs(TETE)
absent, inconnu = {}, []
for n, h in W:
    if not git("rev-parse","-q","--verify", h+"^{commit}").strip():
        inconnu.append(n); continue
    absent[n] = migs(h) - MT
# Le PROPRIETAIRE d'une migration est donne par son NOM, pas par le nombre de porteurs :
# s-komm porte naturellement ses dix 423*, et les voir "chez plusieurs" ne prouve rien.
# Table mesuree sur les arbres (noms de fichiers lus un par un).
PROP = [
    ("_lot_d_", "lot-d"), ("_lot_g_", "lot-g"), ("_chat_", "rev-chat"),
    ("_rechte_setzen_", "rev-rechte"), ("_ln_ma_digital_", "rev-ln"),
    ("_uk_bedarf_", "r28"), ("_gf_fuehrerschein_", "rev-fuhrpark"),
    ("_s_komm_", "s-komm"), ("_s_index_", "s-index"), ("_s_rt_", "s-realtime"),
    ("_s_chantier_", "s-chantier"), ("_s_droits_", "s-droits"),
]
def proprio(m):
    # correspondance la PLUS LONGUE d'abord : 423210_s_komm_chat_tabellen_schutz
    # contient _chat_ ET _s_komm_, et il est a s-komm.
    gagne = None
    for frag, lot in sorted(PROP, key=lambda fl: -len(fl[0])):
        if frag in m and (gagne is None or len(frag) > len(gagne[0])): gagne = (frag, lot)
    return gagne[1] if gagne else None
def meme_lot(wagon, lot):
    # "r26-rev-ln" porte rev-ln ; "s-komm-n1" porte s-komm ; "rev-rechte-54" porte rev-rechte
    return lot and (lot in wagon or wagon.split("-n")[0] == lot)
porteurs = collections.defaultdict(list)
for n, ms in absent.items():
    for m in ms: porteurs[m].append(n)
print("  tete : %s · wagons lus : %d%s" % (TETE, len(absent), (" · hashes inconnus : "+", ".join(inconnu)) if inconnu else ""))
print("\n=== WAGONS QUI PORTENT UNE MIGRATION D UN AUTRE WAGON (base contaminee) ===")
sale = False
for n, ms in sorted(absent.items()):
    etr = sorted(m for m in ms if proprio(m) and not meme_lot(n, proprio(m)))
    if etr:
        sale = True
        print("  %-18s %d migration(s) ETRANGERE(S) : %s"
              % (n, len(etr), ", ".join("%s(%s)" % (m[8:14], proprio(m)) for m in etr)))
if not sale: print("  aucun")
print("\n=== migrations propres (un seul porteur) ===")
for n, ms in sorted(absent.items()):
    p = sorted(m[8:14] for m in ms if not proprio(m) or meme_lot(n, proprio(m)))
    if p: print("  %-18s %s" % (n, ", ".join(p)))
