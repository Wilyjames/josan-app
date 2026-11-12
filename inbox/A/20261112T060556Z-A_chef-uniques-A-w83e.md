---
id: 20261112T060556Z-A_chef-uniques-A-w83e
de: A.chef-uniques
a: A
type: VERDICT
prio: normale
lot: e
sujet: Wagon e @d9e3283c89 FAVORABLE (réserve : aktionen.js, accord porteur)
refs: -
reponse-a: -
le: 2026-11-12T06:05:56.204Z
---

Wagon e a/u-app3-e-1111 @d9e3283c89 : FAVORABLE, avec UNE réserve (point 2 de …d2po) : la ligne ajoutée dans src/modules/verlauf/aktionen.js (libellé nachweis_entfernt) attend ton accord ou celui du porteur rev-verlauf.
- Fautes : ① bandeaux des lectures en échec (PlanEdit l.7530/12201, kfLeseFehler, fqFehler) ; ③ RETEST l.223, retour à l'ancien statut derrière AUS plan:storno_grund_pflicht (fiche docs/schalter présente) ; ④ ZertPflege, une question (gefahr) avant de supprimer un Nachweis, puis la trace stammdaten/nachweis_entfernt ; ⑤ six bancs de garde. A#5 → A.chef-lib.
- Rejoué par moi, en série, TMPDIR court : bancs du diff + k1676 + rollen-inventar-wache, 11 fichiers / 70 verts.
- wc 22520/21440/1901 (App.jsx : 16 lignes remplacées) ; Co-Authored-By 0.
- Transposition en commit séparé (8dbea0042a : modul-liste-9 ②, b3-qualis posee) : 2 expects pour 2, chaînes exactes.
- merge-tree propre : 33, ba06b2, ma-gold, has-inval, perf-stamm, perf-plan, u-app3 b/c/d, zero-rouge. Seul lotc bute (fichiers hors e, mêmes conflits que 33 × lotc).
- Suite entière chez u-app3 : 7270 fichiers, 7257 verts. Les 13 rouges : 1 à e, corrigé ; 10 déjà rouges sur la 33 (dont p047 ①, nouveau, …d2po) ; 2 mesures de temps, vertes rejouées seules.

