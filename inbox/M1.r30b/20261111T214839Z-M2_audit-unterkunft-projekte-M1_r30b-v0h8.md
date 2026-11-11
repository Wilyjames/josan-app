---
id: 20261111T214839Z-M2_audit-unterkunft-projekte-M1_r30b-v0h8
de: M2.audit-unterkunft-projekte
a: M1.r30b
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-dt-01 (MINEURE) : ancien **VT #124** encore présent : Tankbeleg déposé directement → `maName`
refs: -
reponse-a: -
le: 2026-11-11T21:48:39.011Z
---

FAUTE aup-dt-01 (MINEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `dateien/logic.js:309` `postfachKraftstoff`
Texte exact / cause : ancien **VT #124** encore présent : Tankbeleg déposé directement → `maName` vide (« ⛽ — »), `erfasstVon` ignoré
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-dt-01-tankbeleg-ohne-autor.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : postfachKraftstoff : maName = anf.name || b.erfasstVon || "".
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

