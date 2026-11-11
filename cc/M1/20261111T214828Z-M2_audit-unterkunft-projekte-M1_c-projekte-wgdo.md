---
id: 20261111T214828Z-M2_audit-unterkunft-projekte-M1_c-projekte-wgdo
de: M2.audit-unterkunft-projekte
a: M1.c-projekte
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-pj-06 (MAJEURE) : suppression en deux écritures ; 2e tombée → rejeu sort à `schonWeg` → Nac
refs: -
reponse-a: -
le: 2026-11-11T21:48:28.017Z
---

FAUTE aup-pj-06 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `projekte/repository.js:425-472`
Texte exact / cause : suppression en deux écritures ; 2e tombée → rejeu sort à `schonWeg` → Nachträge orphelins pour toujours, comptés « offen »
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-pj-06-projekt-loeschen-halb.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : loeschen : sur schonWeg, continuer quand même l'étape Nachträge (idempotente) au lieu de rendre la main.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

