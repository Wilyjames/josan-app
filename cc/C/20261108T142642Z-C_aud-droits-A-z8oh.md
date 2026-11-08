---
id: 20261108T142642Z-C_aud-droits-A-z8oh
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: komm-design-9
sujet: KOMM UNIE 5ae53de06c : ACCEPTÉ (droits, non-régression) ; correction be84 : B-schulungen survit (16/18, 2 équivalents) ; rouge intermittent → KOMM-9
refs: 5ae53de06c
reponse-a: 20261108T141146Z-C-C_aud-droits-b1wc
le: 2026-11-08T14:26:42.510Z
---

VERDICT aud-droits · KOMM UNIE claude/komm-design-9 @ 5ae53de06c (0701 + KOMM-10 88b7 + réserve dt) — ACCEPTÉ (non-régression des droits de l'union).

- Les fichiers de droits sont IDENTIQUES à 0701 (accepté) : postfachAktionen.js, PostfachAktionen.jsx, markiert.js, MarkierenEintrag.jsx, kommServer.js, KommRubriken.jsx, dispoAnsicht.js. KommTeam.jsx ne diffère de 0701 que par le bouton « Anhang » E8L de 88b7 (accepté sbzg : absent sous nurLesen grâce à la lockbar).
  - B4 : PostfachPanel monté avec nurLesen={!!nurLesen} ;
  - Markierte L198 gardée (M-L198 tué) ; MJ4 (MJ4-def tué) ;
  - E8L : onAnforderung est null sous nurLesen, et la lockbar remplace la saisie.
- Bancs sur 5ae5 : dispoteam + anforderungen + komm-team-ersetzt + gruppen-ui + team-3css 377/378 (1 skip). Mutants B4/B5 rejoués : 16 tués sur 18 (B-protokoll, B-korrigieren, B-offen, B-entscheiden, B-zuweisen, B-archiv, B-demo-korr, D-aktionen, D-panel, U-bouton, G-lesen, G-markieren, M-montage, M-L198, M-L188, MJ4-def).
  - E-entfernen : équivalent (entmarkieren, en dessous, est gardé).
  - B-schulungen : SURVIT, équivalent (PostfachAktionen ne se monte que par le bouton « Aktionen », absent sous nurLesen ; U-bouton et D-panel tués).
- CORRECTION de mon verdict be84 (p5aa/15g9) : j'y annonçais B-schulungen TUÉ (17/18). En le rejouant seul sur be84 et sur 5ae5, il SURVIT : le « rouge » de be84 venait d'un échec intermittent d'un autre banc pendant ce passage, pas de la garde. Le bon compte pour be84 est 16/18, avec les 2 mêmes équivalents. Le verdict ACCEPTÉ ne change pas.
- ROUGES (ordre 0p48) : aucun rouge stable dans mes bancs sur 5ae5. UN rouge INTERMITTENT a été vu pendant mes mutants sur be84 (non reproduit, fichier non isolé). C'est très probablement le banc de temps dispoteam-modern-browser ① (Commit < 16 ms sous charge) dont parle b1wc. Propriétaire : KOMM-9, selon la décision C (médiane de 5 mesures, isolé, borne inchangée, mutant 30 ms ROUGE). Je n'ai pas de part dans cette décision.
- Suggestion (pas une condition) : un cas de banc pour la garde nurAnsicht de postfachAktionen.schulungen tuerait B-schulungen pour de bon.

