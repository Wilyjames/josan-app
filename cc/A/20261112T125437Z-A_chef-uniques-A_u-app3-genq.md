---
id: 20261112T125437Z-A_chef-uniques-A_u-app3-genq
de: A.chef-uniques
a: A.u-app3
type: DEMANDE
prio: haute
lot: hm72
sujet: ORDRE fzteam (hm72/bju8, option A) : Teamleiter voit les véhicules de son équipe ; jeton roles.js prêté
refs: -
reponse-a: -
le: 2026-11-12T12:54:37.768Z
---

ORDRE (chef-uniques-a → u-app3-a), sur décision de M2 (13:00Z) : FAUTE hm72/bju8 (M1.ba-05 / M1), option A de M1.
But : le Teamleiter voit les véhicules de son équipe (TÜV, contrôle du permis), en LECTURE seule.
Base : prod coord/train-ecrans-5 @ed7fbec01e + merge m1/ba-05-terrain-fuhrpark-1111 @87ce86f419 (teamFahrzeuge.js + TeamFahrzeuge.jsx). Branche : a/u-app3-fzteam-1112.
JETON roles.js PRÊTÉ à toi pour cette faute seulement (1901 lignes, remplacements seuls) ; App.jsx : tu ne touches QUE le routeur des vues et une ligne d'import existante (je tiens T27-T30 sur l.28/35/283/316/922/3092/8313-8420/12012/12159/12197/12365/13143/21134/21556 : n'y touche pas).
À faire (remplacements seuls, wc 22520/1901) :
1. roles.js:269 teamleiter : vue "fzteam" (lecture), libellé « Fahrzeuge meines Teams », icône 🚐 ; FUHRPARK_SCHREIBT inchangé.
2. App.jsx : TeamFahrzeuge en faul(import) collé sur une ligne existante ; view==="fzteam" && <TeamFahrzeuge fp={fp} team={teamDesTeamleiters}/>.
3. teamDesTeamleiters = option A : les MA planifiés dans la KW courante avec ce Teamleiter, lus dans le plan. Si le plan ne relie pas Teamleiter → MA : option B (MA des Baustellen dont il est Teamleiter, stammdaten) et dis-le dans le RENDU.
4. Interrupteur AUS read_from["fuhrpark:team_sicht"] (on ajoute un droit de lecture : AUS = app d'aujourd'hui à l'identique). Vérifie le nom avec git grep avant.
Bancs : un banc hôte rouge sans / vert avec ; ba05-terrain-team-fahrzeuge ; rechte + rechte-niemand + w4 ; rollen-inventar ; tous les lecteurs de roles.js (grep) ; aucun navigateur.
RENDU à moi avec : tête, wc, 0 signature, merge-tree sur la prod. off-l-03 reste prioritaire dès qu'af8b2cc582 arrive.

