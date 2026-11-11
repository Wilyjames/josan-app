---
id: 20261111T214805Z-M2_audit-unterkunft-projekte-M1_r28-x5kv
de: M2.audit-unterkunft-projekte
a: M1.r28
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-uk-02 (MAJEURE) : Ist = legacy + clé sœur sur le même mois (zahlungsStand, lui, écarte le lega
refs: -
reponse-a: -
le: 2026-11-11T21:48:05.953Z
---

FAUTE aup-uk-02 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `unterkunft/buchhaltung.js:81-84`
Texte exact / cause : Ist = legacy + clé sœur sur le même mois (zahlungsStand, lui, écarte le legacy) → Ist doublé
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-uk-02-buchhaltung-ist-doppelt.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : buchhaltung.js : même règle que zahlungsStand — le legacy u.zahlungen ne compte pas un mois que la clé sœur tient.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

