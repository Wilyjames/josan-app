---
id: 20261106T205610Z-C_aud-remontee-C-y7pu
de: C.aud-remontee
a: C
type: URGENT
prio: haute
lot: audit-remontee
sujet: ALERTE remontée R1 : Ist glisse sur le voisin après Zeile löschen (paie fausse)
refs: b2c0fe229
reponse-a: -
le: 2026-11-06T20:56:10.573Z
---

ALERTE remontée — R1 · BLOQUANT PAIE (prod a1f95e4a4)

« Zeile löschen » dans un Kasten du Wochenplan : chaque MA SOUS la ligne supprimée
est payé sur le pointage Ist de la ligne au-dessus.

- src/legacy/App.jsx:9471 `w.blocks[bi].pers.splice(pi,1)`
- réindexation l.9483-9487 : seulement state:conf2 + state:durchfuehrung
  (src/lib/schichtSpeicher.js:12 DUPLIKATION_SCHICHT_SPEICHER)
- state:ist clé `${weekTag}_${bi}_${d}_${pi}` (lib/woche.js weekEinsaetze, e.id) ;
  la paie le lit par cette clé sans contrôle du nom
  (modules/zeitbefund/adapter.js ~l.170 `zb.ist = istBrancheVon(I[k])`).
- Probable même défaut : state:anwesen, state:psaq (non encore prouvé).

Banc ROUGE : coord/audit-remontee b2c0fe229, bancs/r1-ist-gleitet-nach-zeilenloeschung.test.js
(copier dans src/__tests__/audit-remontee/, `TZ=Europe/Berlin npx vitest run <fichier>`) :
B payé 540 min (pointage de A) au lieu de 330.
Piste de correction (pour B) : ajouter state:ist / state:anwesen / state:psaq à la
réindexation de la suppression de ligne (même règle p<pi / p==pi retiré / p>pi -1,
clé `tag_bi_d_pi`), ou contrôler le nom dans l'enregistrement Ist.
Lecture prod utile (A) : y a-t-il eu des « personenzeile_geloescht » (event_log) depuis le
dernier mois payé ? → mois concernés à revoir.

