---
id: 20261111T214814Z-M2_audit-unterkunft-projekte-M1_r28-oytt
de: M2.audit-unterkunft-projekte
a: M1.r28
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE aup-uk-06 (MAJEURE) : 2e « Haus zuordnen » après succès : clef neuve, `ausserHaus` ignore la maiso
refs: -
reponse-a: -
le: 2026-11-11T21:48:14.868Z
---

FAUTE aup-uk-06 (MAJEURE) — audit M2.audit-unterkunft-projekte, prod 32i @c15b37dde7.

Fichier:ligne : `unterkunft/sucheUnterbringung.js:41`, `components/UnterkunftSucheAufgaben.jsx:59-78`
Texte exact / cause : 2e « Haus zuordnen » après succès : clef neuve, `ausserHaus` ignore la maison même → second séjour identique, sans question
Banc rouge qui la prouve : src/__tests__/audit-1111-uk-pj/aup-uk-06-haus-zuordnen-zweimal.rouge.test.js (branche m2/audit-unterkunft-projekte-1111 @84c8156733 ; rouge sur 32i).
Correction proposée : hausZuordnenAblauf : un séjour du même kopf déjà posé dans la maison choisie sur ces nuits = « schon dort » (question ou refus) ; ou garder la clef tant que la ligne n'est pas couverte.
Rapport : docs/AUDIT-1111/unterkunft-projekte.md (même branche). Données inventées seulement.

