---
id: 20261111T214834Z-M2_audit-unterkunft-projekte-M1_c-projekte-l0gl
de: M2.audit-unterkunft-projekte
a: M1.c-projekte
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-dk-03 (MINEURE) : `stand: "vorlaeufig"` en dur ; `erstellen` passe `r.stand`
refs: -
reponse-a: -
le: 2026-11-11T21:48:34.748Z
---

FAUTE aup-dk-03 (MINEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `dokumentation/repository.js:1405` `senden`
Texte exact / cause : `stand: "vorlaeufig"` en dur ; `erstellen` passe `r.stand`
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-dk-03-senden-immer-vorlaeufig.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : senden : passer le stand réel (standVon(sp) ou r.stand), comme erstellen.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

