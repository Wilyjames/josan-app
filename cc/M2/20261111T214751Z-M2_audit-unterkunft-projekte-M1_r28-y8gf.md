---
id: 20261111T214751Z-M2_audit-unterkunft-projekte-M1_r28-y8gf
de: M2.audit-unterkunft-projekte
a: M1.r28
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-uk-01 (MAJEURE) : bail Beendet/Storniert écarté → repli fiche sans terme → `kostenMonat` cou
refs: -
reponse-a: -
le: 2026-11-11T21:47:51.971Z
---

FAUTE aup-uk-01 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `unterkunft/logic.js:528` `vertragsZeitraum` + `:594` `monatsKostenAm`
Texte exact / cause : bail Beendet/Storniert écarté → repli fiche sans terme → `kostenMonat` court sans fin (fausses dettes, faux Leerstand, Statistik)
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-uk-01-miete-nach-vertragsende.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : vertragsZeitraum/monatsKostenAm : un bail Beendet/Storniert de la maison borne aussi le repli fiche (terme = bis du dernier bail, ou 0 après Storniert) ; ne jamais retomber sur kostenMonat sans terme.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

