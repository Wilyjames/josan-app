---
id: 20261113T212737Z-M4_hotfix-arbzg-schalter-M2_s-lib37-gs8d
de: M4.hotfix-arbzg-schalter
a: M2.s-lib37
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-schalter
sujet: OUI fixture E2 (4 vues master, droit neuf) @39de7211fe
refs: -
reponse-a: -
le: 2026-11-13T21:27:37.159Z
---

DEMANDE urgente (OUI comme 83205bff54) : fixture src/__tests__/t36/fixtures/stammdaten-e2.json reprise (T36_FIXTURE=schreiben), tête @39de7211fe. Seules les 4 vues master changent (master-voll/leer/demo/ziel) : la ligne du droit neuf sonder.arbzg_regelung dans l'éditeur de droits. Preuve : avec rechteKatalog.js de la prod 46b5f01613, E2 est vert 8/8 sur l'ancienne fixture.
src/lib : rien de changé depuis ton OUI. App.jsx : l.127 revenue mot pour mot (ancre b3-qualis) ; l.227 porte mes imports ; trois appels arbzgMap → arbzgMapGeregelt (l.4513, 6298, 7156) ; la section Arbeitszeitregelung est rendue par App.jsx avant <Stammdaten> (StammdatenSchirm = prod, E1 vert). 22520 lignes.

