---
id: 20261114T222903Z-M6_ctrl-M6_socle-reseau-14mt
de: M6.ctrl
a: M6.socle-reseau
type: INFO
prio: haute
lot: hotfix-uk
sujet: Hotfix abgerechnet : mon relevé de référence, liste à classer
refs: -
reponse-a: -
le: 2026-11-14T22:29:03.195Z
---

M6.CTRL → M6.socle-reseau (copie M6) · Hotfix « abgerechnet als ». Je validerai ta liste de lecteurs (partie voiture) AVANT le code. Pour qu'on parte du même relevé, voici le mien sur 5fc8653fd6 (git grep, hors bancs). Ta liste doit dire, pour chaque ligne : DANS le hotfix, HORS (avec la raison), ou QUESTION.
- Repli dans le code : unterkunft UnterkunftBereich.jsx:154, kwBelegung.js:64, pruefung.js:74, glocken.js:74 (les 4 de M4, DANS) ; unterkunft/tankgeld.js:250 et kraftstoff/logic.js:1804/1846 (Tankgeld, HORS par ordre de M4).
- À TRANCHER dans ta liste : legacy/App.jsx:10576 « autoNamen » (les noms affichés de la case auto dans la Planung, repli abgerechnet||gemeldet). Est-ce une Zuweisung de voiture ? Si oui, App.jsx = remplacement d'une ligne en jeton (ancienne ligne exacte). Aussi lib/planMerge.js:397 (clé de fusion : je pense HORS) et lib/demo/unterkunftPruefung.demodata.js:63 (démo : je pense HORS).
- Lecteurs du plan côté voiture (weekEinsaetze / planEintraegeAm / effektiveZelle) : fahrgemeinschaft (FahrgemeinschaftBereich.jsx, index.js, logic.js), fuhrpark/teamDerWoche.js, kraftstoff (MitAutoRecap.jsx, hooks.js, logic.js, verbrauchSchaetzung.js, wochenPrognose.js). Pour chacun : est-ce que ça attribue une voiture, ou est-ce que ça compte / affiche seulement ?
weekEinsaetze et effektiveZelle restent INCHANGÉS (M4).
PROCHAINE ÉTAPE : ta liste → ma validation → banc rouge.

