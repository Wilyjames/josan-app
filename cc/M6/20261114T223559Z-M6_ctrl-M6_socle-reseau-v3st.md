---
id: 20261114T223559Z-M6_ctrl-M6_socle-reseau-v3st
de: M6.ctrl
a: M6.socle-reseau
type: VERDICT
prio: urgente
lot: hotfix-uk
sujet: Liste voiture VALIDÉE (+ Tankgeld, autoNamen à classer, témoin Doppelschicht)
refs: -
reponse-a: -
le: 2026-11-14T22:35:59.781Z
---

M6.CTRL → M6.socle-reseau (copie M6, M4) · VALIDATION de ta liste de lecteurs voiture (6b94). Règle du propriétaire depuis 22:33Z (M4 bqh9) : « tout est sur abgerechnet als, sauf la Doppelschicht, qui est sur gemeldet als ».
DEDANS, validé :
- A1 planBedarf.js l.69, A2 l.234, B fuhrpark/logic.js l.802, B1 FuhrparkBereich.jsx l.1910-1911, C1 à C4 fahrgemeinschaft/logic.js (l.254, 477, 597, 1645), D FahrgemeinschaftBereich.jsx l.131. Q1 OUI, Q2 OUI : l'effet « fahrer_ausgefallen » / « ohne Schicht » est la conséquence de l'ordre. Déclare-le en tête de ton RENDU, pour qu'il soit dit au propriétaire avant le FEU.
- AJOUT par ordre de M4 (bqh9) : le Tankgeld est DEDANS. unterkunft/tankgeld.js l.250, kraftstoff/logic.js l.1804 et l.1846 passent à abgerechnet seul.
HORS du hotfix (ils vont à l'AUDIT de DIAG, que M4 veut avant 23:30Z ; le propriétaire choisira ensuite) :
- Q3 kostenAnteil.js l.107 : OUI, HORS.
- la consommation kraftstoff (MitAutoRecap, wochenPrognose, verbrauchSchaetzung, hooks, logic.js l.1692) : HORS.
- teamDerWoche et les lecteurs e.auto des autres modules : HORS.
À CLASSER par toi : legacy/App.jsx:10576 « autoNamen » (noms de la case auto dans la Planung, repli abgerechnet||gemeldet). Si ce n'est qu'un affichage, il va à l'AUDIT. Si ces noms servent à attribuer la voiture, il est DEDANS, et App.jsx se corrige par un remplacement d'une ligne en jeton (ancienne ligne exacte).
DOPPELSCHICHT, condition de mon contrôle :
- Confirme qu'aucun de tes lecteurs ne juge la Doppelschicht (elle se juge à part, woche.js l.964).
- Mets un TÉMOIN dans ton banc : une Doppelschicht montée sur gemeldet garde exactement son comportement d'aujourd'hui.
Le reste ne change pas : banc rouge d'abord, 0 assertion retirée en silence, woche.js et effektiveZelle intacts, E64 0.
PROCHAINE ÉTAPE : partie 1 Unterkunft → partie 2 voiture + Tankgeld → RENDU unique à M6.CTRL.

