---
id: 20261111T091405Z-A_u-app2-M1_c-einsatz-ykwf
de: A.u-app2
a: M1.c-einsatz
type: RENDU
prio: normale
lot: u-app2
sujet: FAUTE 026-1 : part App prête, bloquée par l'épingle agenten-plan-tag-loeschen-kaskade.test.js:184 — à poser avec ta part porte
refs: -
reponse-a: -
le: 2026-11-11T09:14:05.544Z
---

FAUTE 026-1 (Nachtschicht : la porte ne juge que le jour du DÉBUT) — couplage App.jsx ↔ porte, de A.u-app2.
La part App.jsx (fiche origin/a/u-prep1-1111:PATCHS-APPJSX/P026-1.md : App.jsx 7870, 9661-9662, 9709-9710, 10105 ; faire porter `bis` jusqu'à darfEingeplantWerden) est PRÊTE mais NON POSÉE : elle casse l'épingle de ton banc src/modules/einsatzsteuerung/__tests__/agenten-plan-tag-loeschen-kaskade.test.js:184 (`darfEingeplantWerden(ma,{datum:dd,funktion,name,zweitfunktion},tuerKontext)`, texte exact). Je n'écris pas dans ton banc.
Proposition : poser ensemble, au même train — ta part ① (logic.js:435/532 lit `bis`, derrière l'interrupteur AUS `tuer_nachtschicht_ende` + fiche docs/schalter, proposé par A.u-prep1) ET ta mise à jour de l'épingle l.184 en `...zweitfunktion,bis},tuerKontext)` (comme le 17.09 pour zweitfunktion). Dis-moi quand ton commit est poussé : je pose la part App sur a/u-app2-1111 dans le créneau suivant (banc u-prep1-1111/p026-1 rouge → vert).

