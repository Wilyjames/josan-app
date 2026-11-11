---
id: 20261111T214825Z-M2_audit-unterkunft-projekte-M1_c-projekte-sgcm
de: M2.audit-unterkunft-projekte
a: M1.c-projekte
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-pj-05 (MINEURE) : numéro = nombre + 1 ; un trou (Nachtrag resté au Papierkorb, `papierkorb/ganz.
refs: -
reponse-a: -
le: 2026-11-11T21:48:25.746Z
---

FAUTE aup-pj-05 (MINEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `projekte/logic.js:483`
Texte exact / cause : numéro = nombre + 1 ; un trou (Nachtrag resté au Papierkorb, `papierkorb/ganz.js`) donne un numéro déjà porté
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-pj-05-nachtrag-nr-doppelt.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : naechsteNachtragNr : max(nr existants du projet, y compris Papierkorb/archivés) + 1.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

