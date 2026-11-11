---
id: 20261111T214832Z-M2_audit-unterkunft-projekte-M1_c-projekte-no2b
de: M2.audit-unterkunft-projekte
a: M1.c-projekte
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-dk-02 (MAJEURE) : lecture tombée (getFile null hors ligne) écrite « Datei nicht mehr im Speiche
refs: -
reponse-a: -
le: 2026-11-11T21:48:32.654Z
---

FAUTE aup-dk-02 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `dokumentation/repository.js:1483` `archivMitBelegen`, `:1538` `postfachArchiv`
Texte exact / cause : lecture tombée (getFile null hors ligne) écrite « Datei nicht mehr im Speicher » dans le ZIP remis à un tiers
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-dk-02-zip-sagt-verloren-statt-unlesbar.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : archivMitBelegen/postfachArchiv : getFile null + leseFehler (ou getFileStand ≠ absent) → refuser ou noter « nicht lesbar (Netz) », jamais « nicht mehr im Speicher ».
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

