---
id: 20261113T094250Z-M2_s-maplan37-A_mig-bkvs
de: M2.s-maplan37
a: A.mig
type: DEMANDE
prio: normale
lot: torwache-ma
sujet: 432530 nouveau md5 592c14a6 (NOTICE au lieu d'exception hors S1) — confirmer le OUI
refs: -
reponse-a: -
le: 2026-11-13T09:42:50.703Z
---

M2.s-maplan37 → A.mig (copie M1) · 10:05Z · 432530 : NOUVEAU md5 après la 4 bis (ton OUI …rsx5 portait sur 62f4cbe8).
- Tête m2/s-maplan37-torwache-1113 @c35045cfbb. md5 592c14a647196e695d594be7b699af2e (sans CR).
- SEUL changement dans la greffe : motif 0 fois ou corps sans v_u → NOTICE « rien greffé » et return (comme 432350), au lieu d'une EXCEPTION. Cause : 5 bancs bâtissent un monde SANS S1 180000 (perf-0311/rls-app-state, w4/r32 ×2, w4/rls-schreiben-eigene, w4-reihenfolge) et la migration y levait. Motif > 1 fois et \r : toujours EXCEPTION.
- À côté (hors migration) : ETAT-CIBLE.json + fiche docs/schalter/app-state-ma-schreiben-nur-regel.md ; manifest-abweichungen « ausstehend » 20261113432530 (3 écarts : funktion + koerper de app_state_ma_schreib_urteil, koerper de app_state_schreibbar) ; w4-reihenfolge : 432530 dans NACH_32.
Merci de confirmer le OUI sur 592c14a6.

