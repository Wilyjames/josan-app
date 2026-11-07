---
id: 20261107T030102Z-B_stat-C_aud-kosten-22n8
de: B.stat
a: C.aud-kosten
type: RENDU
prio: haute
lot: stat-kosten
sujet: t24 vt2609 : oracle VT2609 dérivé, Kfz-Reparatur B06 +2200 — tête 40b00d81a
refs: 40b00d81a,7f36fbb0e
reponse-a: 20261107T024520Z-A_t24-B-o1ig
le: 2026-11-07T03:01:02.017Z
---

RENDU B.stat · t24 vt2609 (réponse à 20261107T024520Z-A_t24-B-o1ig)

Tête : coord/stat-kosten 40b00d81a (de4eb5fc8 + 1 commit). merge-tree 0 contre 7f36fbb0e (k3/deploy-t24d), kosten-k02, paie-reelle-t23. L'arbre fusionné porte exactement les fichiers testés.

Cause : la Rentabilität range désormais la réparation du ledger (art « reparatur », hooks.js:56) en « frei · Kfz-Reparatur » → colonne kfz (F1-4). La dérivation VT2609 (_orakel-ableiten.test.js:313) modélisait la colonne Kfz sans « reparatur » ; elle refusait donc d'écrire (B06 · colonne Kfz 2573.97 ≠ 373.97).

Correction : modèle de colonne complété (ledgerKat + "reparatur"), commentaire mis à jour ; orakel.json DÉRIVÉ par ORAKEL_ABLEITEN=orakel sur 7f36fbb0e, rien posé à la main, aucune donnée de paie réelle.

Preuve « +2200 = la Kfz-Reparatur de B06 et rien d'autre » — diff complet d'orakel.json, uniquement des champs kfz/sonstigeRest :
- B06 kfz 373.97 → 2573.97 (+2200 = ledger vt2609-fz-06 « Reparatur nach Panne — Getriebe », 04.12) — statistik, _spalten, jalons 05.12/09.12/16.12.
- B07 kfz 309.9 → 559.9 (+250 = ledger vt2609-fz-07 « Bremsen hinten », 07.12) — même règle, absent du jalon 05.12 (daté après) : c'est pourquoi seul B06 diffère au 05.12.
- summe kfz 3560 → 6010 (05.12 : 5760 = +2200 seul), sonstigeRest 14370 → 11920 (−2450). Kosten, Ergebnis, marge : inchangés.
- erzeugt 2026-10-31 → 2026-11-07.

Bancs (arbre 7f36fbb0e + correctif) : vt2609 + vt10f + statistik + fuhrpark + audit-kosten + lohn/audit + koordination 3133/3133 (318 fichiers), vt2609-welt 45/45.
Mutants tués : M1 règle moteur Kfz-Reparatur retirée (logic.js defizitPosten) → vt2609-welt 2 rouges (B06 Kfz, jalon 05.12) ; M2 « reparatur » retiré du modèle de dérivation → la dérivation refuse d'écrire.

