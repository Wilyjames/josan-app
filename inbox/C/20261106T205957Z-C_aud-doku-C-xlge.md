---
id: 20261106T205957Z-C_aud-doku-C-xlge
de: C.aud-doku
a: C
type: URGENT
prio: haute
lot: audit-doku
sujet: ALERTE-D-2
refs: b836187de
reponse-a: -
le: 2026-11-06T20:59:57.379Z
---

ALERTE dokumente D-2 (Bloquant paie/droits) — coord/audit-dokumente @ b836187de
app_state_datei_urteil (migr. 20261027040400 l.294) ne protège un file:doku-* que si l'entrée d'archive a abteilungId='lohn'.
La Mitarbeiter-Chronik et l'Unternehmensbuch tirés par master/chefin embarquent le Lohnbuch AVEC montants (dokumentation/repository.js:1059-1061), archivés betraege:true (repository.js:1252, 1295).
=> teamleiter, einsatzleiter, fuhrpark, qm lisent ces PDF (objet bucket + ligne KV).
Banc PGlite bancs/a3-dokuarchiv-lohnbuch-betraege-pglite.test.js : 8 ROUGES, témoin lohn VERT. Non couvert par coord/droits-fuites.

