---
id: 20261111T214808Z-M2_audit-unterkunft-projekte-M1_r28-0xx1
de: M2.audit-unterkunft-projekte
a: M1.r28
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-uk-03 (MAJEURE) : livre d'une semaine : loyer du mois entier, sans prorata ; « je Kopf und Nacht 
refs: -
reponse-a: -
le: 2026-11-11T21:48:08.423Z
---

FAUTE aup-uk-03 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `dokumentation/buecher/unterkunft.js:91`
Texte exact / cause : livre d'une semaine : loyer du mois entier, sans prorata ; « je Kopf und Nacht » ×4
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-uk-03-belegungsbuch-woche-kostet-einen-monat.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : buecher/unterkunft.js : kostenU au prorata des jours de la période dans chaque mois (comme unterkunftNaechte, quote = jours ∩ / jours du mois).
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

