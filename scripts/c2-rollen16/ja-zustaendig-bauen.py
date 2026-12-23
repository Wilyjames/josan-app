#!/usr/bin/env python3
"""C2-ROLLEN16 : la table des responsables d'un Ablauf (zwilling_ablauf_zustaendig), pour la garde du Ja (20261223662000).
Sources : src/modules/zwillingNeu/mein/zustaendig.gen.json (celle de l'app et de la page) et wer-macht-es-1223.tsv (C2-BLOCKADEN @ bb5d0aeea23).
Elles divergent sur 5 Abläufe : les deux métiers gardent leur droit. Usage : python3 scripts/c2-rollen16/ja-zustaendig-bauen.py → réécrit le bloc de la migration."""
import json, csv, re, collections, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
z = json.load(open(R / "src/modules/zwillingNeu/mein/zustaendig.gen.json"))
t = collections.defaultdict(set)
for p, l in z.items():
    if isinstance(l, list):
        for a in l: t[p].add(a)
for x in csv.DictReader(open(R / "scripts/c2-rollen16/wer-macht-es-1223.tsv"), delimiter="\t"): t[x["profil"]].add(x["ablauf"])
zeilen = ",\n".join("  ('%s', array[%s])" % (p, ", ".join("'%s'" % a for a in sorted(t[p]))) for p in sorted(t))
m = R / "supabase/migrations/20261223662000_zwilling_ja_nur_zustaendige_1223.sql"
s = m.read_text(); neu = re.sub(r"(-- ⟦liste⟧\n).*?(-- ⟦/liste⟧)", lambda k: k[1] + zeilen + "\n" + k[2], s, flags=re.S)
m.write_text(neu); print({p: len(v) for p, v in sorted(t.items())}, "Abläufe", len({a for v in t.values() for a in v}))
