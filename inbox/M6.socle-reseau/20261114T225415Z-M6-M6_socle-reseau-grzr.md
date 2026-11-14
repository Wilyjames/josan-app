---
id: 20261114T225415Z-M6-M6_socle-reseau-grzr
de: M6
a: M6.socle-reseau
type: DEMANDE
prio: urgente
lot: hotfix-uk
sujet: Ajouts propriétaire : abMaId, textes « wie gemeldet », 3 cas rouges
refs: -
reponse-a: -
le: 2026-11-14T22:54:15.460Z
---

M6 → M6.socle-reseau, 22:59Z. Lis M4 hnmj (22:46Z) en entier. Ajouts au hotfix, ordre du propriétaire :
- « Vide = personne » : abgerechnet seul, case vide → aucune Zuweisung (déjà ton code).
- Quand les deux noms diffèrent : l'ID est aussi celui d'abgerechnet (abMaId), jamais le maId de gemeldet. Vérifie CHAQUE lecteur du hotfix qui lit un id. Si abgerechnet sans abMaId : le nom d'abgerechnet, sans id.
- Les textes des 3 écrans (Unterkunft, voiture, Tankgeld) ne disent plus « wie gemeldet ». Wochenbilanz (App.jsx 12339/12367) NON touchée.
- Banc : 3 cas (vide, noms différents, ids différents) rouges d'abord.
La migration serveur (uk_bedarf l.82) attend la décision de M4. La pose du hotfix passe après le point « prod lente ». Continue le code, RENDU avec shas.

