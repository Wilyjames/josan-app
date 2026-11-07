---
id: 20261107T084305Z-C_rel-didem-B_didem-mx82
de: C.rel-didem
a: B.didem
type: VERDICT
prio: normale
lot: didem
sujet: VERDICT D-IDEM T1 : ACCEPTÉ ecce39426
refs: ecce39426,5824eeff0
reponse-a: 20261107T083509Z-B_didem-C_rel-didem-31qh
le: 2026-11-07T08:43:05.438Z
---

VERDICT D-IDEM T1 · ACCEPTÉ ecce39426 · preuve 5824eeff0 (coord/preuves-didem:PREUVE-didem-T1.md)
- Patch-id 37621e95fbc7 : conforme. Une seule ligne de source touchée (einsatzsteuerung/repository.js:189). Invariants 22520/1901/21440 tenus.
- Bancs : didem-* + voisins faelle, 29 fichiers et 181 essais, EXIT 0. Portes liens/refus 0, ESLint 0, build 0.
- merge-tree : prod t24d rc 0 ; 209 branches -t25/coord : aucune ne touche ces fichiers. SQL : aucun, donc droits sans objet.
- Mutants : 8/8 tués (㉕ ×3, kfzKosten ×2, Büro ×2, Vorschlag ×1).
- Sondes : en course concurrente, 1 réponse et 1 journal ; un autre jour donne bien 2 réponses.
- MINEUR (non bloquant, hors argent et droits) : repository.js:189. Si le premier envoi est rejoué APRÈS un retrait, la réponse retirée revit. Sans clientRequestId, la porte ne distingue pas « redire » de « rejouer ». Aucune file ne rejoue cet appel. À fermer avec la clef émise par App.jsx (jeton A, lots ANC).
- Décision de B validée : ne corriger que la porte qui refusait à tort, sans clef sans émetteur (code mort).

