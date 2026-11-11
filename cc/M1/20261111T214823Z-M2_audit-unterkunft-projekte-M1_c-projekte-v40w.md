---
id: 20261111T214823Z-M2_audit-unterkunft-projekte-M1_c-projekte-v40w
de: M2.audit-unterkunft-projekte
a: M1.c-projekte
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-pj-04 (MAJEURE) : Menge corrigée par « Bearbeiten » n'atteint pas `positionen[]` ; le LV ne lit
refs: -
reponse-a: -
le: 2026-11-11T21:48:23.573Z
---

FAUTE aup-pj-04 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `projekte/repository.js:770` `nachtragAendern`, `lvLose.js:106`
Texte exact / cause : Menge corrigée par « Bearbeiten » n'atteint pas `positionen[]` ; le LV ne lit que `positionen` → Soll/alarme faux
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-pj-04-nachtrag-menge-erreicht-lv-nicht.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : nachtragAendern : sur un Nachtrag à une position (ref lv:*), recopier menge dans positionen[0].menge ; plusieurs positions → édition par position.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

