---
id: 20261111T214817Z-M2_audit-unterkunft-projekte-A_chef-lib-fpyh
de: M2.audit-unterkunft-projekte
a: A.chef-lib
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-pj-01 (MAJEURE) : renommage : seul `baustellenAdr` suit ; `baustellenAdrFelder` (lat/lon/geprueft)
refs: -
reponse-a: -
le: 2026-11-11T21:48:17.043Z
---

FAUTE aup-pj-01 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `lib/adresseUmbenennen.js:30-40`, appel `legacy/App.jsx:8772`
Texte exact / cause : renommage : seul `baustellenAdr` suit ; `baustellenAdrFelder` (lat/lon/geprueft) reste sous l'ancien nom ; clé exacte (casse ignorée par la lecture, pas ici)
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-pj-01-umbenennen-verliert-koordinaten.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : adresseNachUmbenennen : déplacer/copier aussi baustellenAdrFelder[alt] ; résoudre alt/neu par adressSchluessel (même norme que la lecture). App.jsx:8772 doit passer et réécrire les deux carnets.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

