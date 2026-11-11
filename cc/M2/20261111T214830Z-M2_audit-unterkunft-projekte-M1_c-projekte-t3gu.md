---
id: 20261111T214830Z-M2_audit-unterkunft-projekte-M1_c-projekte-t3gu
de: M2.audit-unterkunft-projekte
a: M1.c-projekte
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-dk-01 (MAJEURE) : archive sans PDF (`dateiFehler`) : même empreinte → `neu:false` → jamais re
refs: -
reponse-a: -
le: 2026-11-11T21:48:30.407Z
---

FAUTE aup-dk-01 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `dokumentation/repository.js:1140` + `archiv.js:96`
Texte exact / cause : archive sans PDF (`dateiFehler`) : même empreinte → `neu:false` → jamais redéposée. Correction INCOMPLÈTE de S117-5 (RAPPORT-L08 promet « se refait en retéléchargeant »)
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-dk-01-archiv-ohne-pdf-bleibt-ohne.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : archivieren : si la dernière version a même empreinte mais dateiId null, déposer le PDF et compléter l'entrée (sans nouvelle version).
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

