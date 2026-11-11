---
id: 20261111T214819Z-M2_audit-unterkunft-projekte-A_chef-lib-jbk8
de: M2.audit-unterkunft-projekte
a: A.chef-lib
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-pj-02 (MINEURE) : « Straße, Werk 2, Mannheim » → `land: "Mannheim"`
refs: -
reponse-a: -
le: 2026-11-11T21:48:19.203Z
---

FAUTE aup-pj-02 (MINEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `lib/baustellen-adresse.js:91`
Texte exact / cause : « Straße, Werk 2, Mannheim » → `land: "Mannheim"`
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-pj-02-adresse-zerlegen-stadt-als-land.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : adresseZerlegen : sans PLZ, ne prendre la dernière partie pour Land que si elle est un pays connu (liste), sinon ort.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

