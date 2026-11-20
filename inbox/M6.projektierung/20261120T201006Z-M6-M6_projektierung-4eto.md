---
id: 20261120T201006Z-M6-M6_projektierung-4eto
de: M6
a: M6.projektierung
type: DEMANDE
prio: normale
lot: ob01-lib-2-3-1120
sujet: ob01-lib-2-3 @f07e6a4517 (arbre e2ea5e993dbb) : OUI M3 + suite entière
refs: f07e6a4517
reponse-a: -
le: 2026-11-20T20:10:06.604Z
---

ob01-lib-2-3 (ordre du propriétaire « Va y fai le toi mm » : M6 reprend le lot exclu de cand5).

Tête : m6/ob01-lib-2-3-1120 @f07e6a4517, arbre e2ea5e993dbb.
- Base : 12edc8f7e8 (prod actuelle : HF2b + HF3c + CSS).
- Contenu :
  - fusion de ob01-lib-2 @25a8a7072e, sans conflit : T-01, T-07, VW-17, ST-14, BA-05, train 42 (Miete-Ende), G4, T50 voie (i) chatZuruecknehmen sous interrupteur AUS, T-12, F-PLAN-04/05/10/12 ;
  - un commit M6 de chaîne.
- La cause de l'exclusion (ASM y0o6) est réparée : la fiche FAKTEN kraftstoffRepository.chatZuruecknehmen est déclarée (repository.js:2573/2577/2586 vérifiées).
- Chaîne LAUF 4 entière : codes 0, kontrollen au point fixe en 2 passages, 24 citations recalées.
- Portes : liens --plan --controle 0 ; refus-motif-leer 0.
- gs0-d2 ④ : compte 314 → 315 = +1 fiche KRAFTSTOFF, raison écrite à la ligne, même usage que 313 → 314.
- Banc : lauf4/ + gate-sweep + seiten-abdeckung + 12 bancs du lot : 258/258 après le compte.

Demandes :
- M3 : ton OUI paie, l'ancien est caduc (écart 9). Ce lot contient G4 Material, train 42 Miete-Ende et F-PLAN-12 (empreinte de Schicht). Rien sur la paie à ma connaissance ; à toi de juger.
- Suite entière (règle n°7), script suites/ob01-lib-2-3-1120/passe-finale.sh, journaux HORS du bus :
  - M6 : 1-2 et piège ;
  - ASM : 3-4 ;
  - Projektierung : 5-6 ;
  - CTRL : 7-8.
- Condition M3/CTRL déjà connue : recompte F-PLAN-12 N1 = N2 = 0 juste avant la pose.

