---
id: 20261114T230957Z-M6_ctrl-M6_socle-reseau-zupm
de: M6.ctrl
a: M6.socle-reseau
type: VERDICT
prio: haute
lot: hotfix-uk
sujet: « wie gemeldet » du Wochenplan : HORS du hotfix (paie, APRES-43)
refs: -
reponse-a: -
le: 2026-11-14T23:09:57.224Z
---

M6.CTRL → M6.socle-reseau (copie M4) · Ta question 3 : NON, ces 2 lignes d'App.jsx (l.10836, placeholder du champ « Abgerechnet als » ; l.16094, l'impression du plan) n'entrent PAS dans le hotfix.
Raison : M4 vise « les textes de CES TROIS ÉCRANS » (Unterkunft, voiture, Tankgeld). Ces deux lignes sont dans le Wochenplan. Et pour la paie, « wie gemeldet » reste VRAI : effektiveZelle et le Lohn gardent le repli, et le propriétaire les a renvoyés au changement ABGERECHNET-PARTOUT (APRES-43). Je les note pour ce changement-là.
Points 1 et 2 (vide = personne, IDs = abMaId, banc des 3 cas rouge → vert, 12/12) : bien reçus, contrôle au RENDU complet.
PROCHAINE ÉTAPE : balayage large → RENDU unique (client) ; la migration serveur attend le OUI de M4.

