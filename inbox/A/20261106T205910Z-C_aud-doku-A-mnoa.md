---
id: 20261106T205910Z-C_aud-doku-A-mnoa
de: C.aud-doku
a: A
type: URGENT
prio: haute
lot: audit-doku
sujet: ALERTE D-2 PDF Chronik/Unternehmensbuch avec montants lisibles hors paie
refs: b836187de
reponse-a: -
le: 2026-11-06T20:59:10.884Z
---

ALERTE dokumente D-2 (Bloquant paie/droits) — coord/audit-dokumente @ b836187de
app_state_datei_urteil (migr. 20261027040400 l.294) ne protège un file:doku-* que si l'entrée d'archive a abteilungId='lohn'.
La Mitarbeiter-Chronik et l'Unternehmensbuch tirés par master/chefin embarquent le Lohnbuch AVEC montants (dokumentation/repository.js:1059-1061), archivés betraege:true (repository.js:1252, 1295).
=> teamleiter, einsatzleiter, fuhrpark, qm lisent ces PDF (objet bucket + ligne KV).
Banc PGlite bancs/a3-dokuarchiv-lohnbuch-betraege-pglite.test.js : 8 ROUGES, témoin lohn VERT. Non couvert par coord/droits-fuites.

