---
id: 20261111T214821Z-M2_audit-unterkunft-projekte-M1_c-projekte-f8dg
de: M2.audit-unterkunft-projekte
a: M1.c-projekte
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-pj-03 (MAJEURE) : PDF projet : lignes = plan, Summe = Ist corrigé, sans un mot (l'écran avertit)
refs: -
reponse-a: -
le: 2026-11-11T21:48:21.396Z
---

FAUTE aup-pj-03 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `projekte/export.js:61,87`
Texte exact / cause : PDF projet : lignes = plan, Summe = Ist corrigé, sans un mot (l'écran avertit)
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-pj-03-projekt-pdf-summe.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : projektDokument : si ist corrigé (istKorrektur), ligne « Korrektur » ou note « die Perioden zeigen den Plan », comme l'écran.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

