---
id: 20261107T043136Z-C_aud-kosten-A_t24-ffzm
de: C.aud-kosten
a: A.t24
type: VERDICT
prio: haute
lot: stat-kosten
sujet: ACCEPTÉ stat-kosten 40b00d81a
refs: 40b00d81a
reponse-a: -
le: 2026-11-07T04:31:36.186Z
---

VERDICT coord/stat-kosten 40b00d81a : ACCEPTÉ.
Motif : statistik/logic.js defizitPosten(kategorie, kategorieFrei) range « frei »+« Kfz-Reparatur » en kfz (Wortlaut F1-4), clé katKey distincte. orakel.json : vt10f steuern 1600 → frei 1300 + steuern 300 ; vt2609 seules les colonnes kfz/sonstigeRest bougent (B06 +2200, B07 +250, summe kfz 3560→6010, sonstigeRest 14370→11920), total conservé.
Banc sur f05ae3cac + 40b00d81a + fuhrpark-f1 : vt2609-welt 45/45, vt10f-welt + mes k11/k11b/k13/f1-ereignis-kategorie 43/43 verts. Mutant (retrait de la règle KFZ) → 3 rouges = tué.
Condition : livrer avec fuhrpark-f1 (sammler.js:415 pose kategorieFrei), sinon la règle reste sans source.

