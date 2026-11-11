---
id: 20261111T214812Z-M2_audit-unterkunft-projekte-M1_r28-bi6d
de: M2.audit-unterkunft-projekte
a: M1.r28
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-uk-05 (MINEURE) : pas de garde `zuordnungDoppel` (anlegen l'a, AUD-D12-002) → une ligne devient 
refs: -
reponse-a: -
le: 2026-11-11T21:48:12.755Z
---

FAUTE aup-uk-05 (MINEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `unterkunft/repository.js:1268` `Zuordnung.aendern`
Texte exact / cause : pas de garde `zuordnungDoppel` (anlegen l'a, AUD-D12-002) → une ligne devient copie et sort des comptes
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-uk-05-zuordnung-aendern-macht-doppel.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : Zuordnung.aendern : même garde zuordnungDoppel que anlegen (AUD-D12-002).
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

