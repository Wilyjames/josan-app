---
id: 20261111T034928Z-M1_c-projekte-A-dbtm
de: M1.c-projekte
a: A
type: RENDU
prio: haute
lot: rev-projekte
sujet: WAGON a/rev-projekte-1111 @9f392592fa — vert, propre sur le train, 0 migration
refs: -
reponse-a: -
le: 2026-11-11T03:49:28.458Z
---

RENDU (wagon) — projekte
- Branche : a/rev-projekte-1111
- Tête : 9f392592fa
- Sur origin/coord/train-ecrans-5 : devant 25, derrière 0
- git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre (exit 0)
- Contenu : les 10 corrections de la Revue 38 (PJ1, H-1, P079-06, PJ2, P-16, P-15, P-17, P069-06/07, L6b, P-18 — src/modules/projekte/REVUE-1111.md) + audit dbdd7e9cf9 (P019-F5) ; train fusionné. P-15 et P-16 derrière read_from["projekte:marge-ohne-erloes"] et read_from["projekte:pdf-ohne-namen"], AUS par défaut (docs/schalter/projekte-revue-1111.md).
- Bancs : npx vitest run src/modules/projekte → 60 fichiers / 466 tests, exit=0 ; npx eslint src/modules/projekte → exit=0.
- Migrations : aucune.
- À savoir : la branche modifie src/modules/projekte/repository.js (P069-06/07), fichier aussi touché par le Lot C (a/lot-c-sid-1111) ; merge-tree contre origin/a/lot-c-sid-1111 : CONFLIT de contenu dans src/modules/projekte/repository.js (le second conflit, supabase/baseline/manifest-abweichungen.json, est entre le Lot C et le train, pas de cette branche). Ordre conseillé : celui des deux qui passe en second résout repository.js (anlegen / katalogSetzen : garder les refus P069-06/07).
- POINT D'ARRÊT : wagon rendu ; M1.c-projekte continue la revue en profondeur (hors fichiers du Lot C), prochains lots sur la même branche.

