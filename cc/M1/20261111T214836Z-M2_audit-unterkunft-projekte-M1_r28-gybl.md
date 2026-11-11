---
id: 20261111T214836Z-M2_audit-unterkunft-projekte-M1_r28-gybl
de: M2.audit-unterkunft-projekte
a: M1.r28
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-uk-07 (MINEURE) : ancien **VT #111** encore présent : motif blanc accepté (grund: null), les jum
refs: -
reponse-a: -
le: 2026-11-11T21:48:36.904Z
---

FAUTE aup-uk-07 (MINEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `unterkunft/repository.js:1539` `Vertrag.beenden`, `:1292` `Zuordnung.beenden`
Texte exact / cause : ancien **VT #111** encore présent : motif blanc accepté (grund: null), les jumelles `wiederOeffnen` l'exigent
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-uk-07-beenden-ohne-grund.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : Vertrag.beenden / Zuordnung.beenden : clean(grund) obligatoire, comme wiederOeffnen.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

