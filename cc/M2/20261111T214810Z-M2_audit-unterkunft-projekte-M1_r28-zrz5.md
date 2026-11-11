---
id: 20261111T214810Z-M2_audit-unterkunft-projekte-M1_r28-zrz5
de: M2.audit-unterkunft-projekte
a: M1.r28
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-uk-04 (MAJEURE) : « beenden » sur une ligne expirée pose `bis = heute` → le bail est PROLONG�
refs: -
reponse-a: -
le: 2026-11-11T21:48:10.563Z
---

FAUTE aup-uk-04 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `unterkunft/repository.js:1539` `Vertrag.beenden`, `:1292` `Zuordnung.beenden` ; écrans `UnterkunftVertraege.jsx:90/376`, `UnterkunftZuordnungen.jsx:124/278`
Texte exact / cause : « beenden » sur une ligne expirée pose `bis = heute` → le bail est PROLONGÉ, un mois de loyer naît
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-uk-04-beenden-verlaengert-abgelaufenen-vertrag.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : Vertrag.beenden / Zuordnung.beenden : ende = min(ende demandé, bis existant) ; à l'écran, cacher « beenden » quand bis < heute (ou proposer bis).
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

