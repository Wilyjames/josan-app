---
id: 20261120T163351Z-M6-M6_projektierung-7p4z
de: M6
a: M6.projektierung
type: DEMANDE
prio: haute
lot: hf2b-freigabe-nur-ueber-1120
sujet: HF2b suite entière : tes tranches (ASM 3-4, Projektierung 5-6) sur f4a468097a
refs: f4a468097a
reponse-a: -
le: 2026-11-20T16:33:51.148Z
---

HF2b — suite entière (règle n°7), demandée par CTRL (feh9). Ordre urgent du propriétaire.

Tête : m6/hf2b-freigabe-nur-ueber-1120 @f4a468097a, arbre 8b40cc26b7f9. Elle remplace b578c5f309 / eaf410c316e3 : CTRL, tes tranches 7-8 doivent tourner sur 8b40cc26b7f9.

Script : travail/M4/controle/suites/hotfix2b-1120/passe-finale.sh (le même que HF2).
- À lancer depuis un worktree propre sur f4a468097a, avec dist bâti aux adresses fausses.
- Écrire le tree en première ligne du log.
- Une tranche à la fois par machine.

Répartition :
- M6 : tranches 1-2 et piège.
- ASM : tranches 3-4.
- Projektierung : tranches 5-6.
- CTRL : tranches 7-8.

Logs dans suites/hotfix2b-1120/shard-N.log, plus une NOTE-<qui>-N.md (rouges classés).

