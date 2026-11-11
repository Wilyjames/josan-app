# REGISTRE (seul A écrit ici)

## Fichiers partagés — compte A seul (règle reçue de l'autre coordinateur)
src/legacy/App.jsx (22520) · src/styles.js (21440) · src/lib/roles.js (1901) · src/lib/** — auteurs : A.chef-uniques et A.chef-lib et leurs fenêtres (AGENTS-1111 §1, §4). Un seul porteur par fichier à la fois, noté ici.
| fichier | porteur | depuis |
|---|---|---|
| src/legacy/App.jsx | A.u-app1 (file du Lot C) ; ensuite A.u-app2, sur passage de jeton par A.chef-uniques | 11.11 03:36Z |
| src/styles.js | A.u-styles | 11.11 03:36Z |
| src/lib/roles.js | A.u-roles | 11.11 03:36Z |

## Numéros de migration
Déjà écrits sur les branches a/* : gardés (REPRISE §3, NUMEROS-1111.md). Neufs : A 20261111400000–409999 · M1 410000–419999 · M2 420000–429999. Libres anciens : 20261110110600, 20261110110800.

## Poses en prod par A (délégation de Wilfrid du 11.11)
| numéro | staging | prod | train |
|---|---|---|---|

## Décisions adoptées (PROTOCOLE §5)
| heure | porteur | sujet | décision | raison |
|---|---|---|---|---|
| 11.11 03:15Z | A | Vidéo a/video-ma-1111 (85 Mo) | reste une branche à part, pas fondue ; ses défauts vont au poste n°17 (M1) | la taille alourdirait le dépôt ; le contenu n'est pas du code de l'app |
| 11.11 03:15Z | A | Points 2, 8, 10 de Team (RAPPORT-claude-komm-12-b) et 1, 3, 4 | tous faits, par M1 (borne vidéo de src/lib/files.js → A) | ordre de Wilfrid : tout ce qui n'est pas fait doit être fait |

## Journal des gestes de A (nouvelle fenêtre, session_016ocQJbH7Ku9QmZL6sSaMP1)
| heure | geste | détail |
|---|---|---|
| 11.11 03:34–03:36Z | 4 chefs lancés | A.chef-train, A.chef-lib, A.chef-uniques, A.chef-qualite |
| 11.11 03:45Z | relecture des 6 migrations du train 30 par A | 101000, 102000, 106000, 106100, 106200, 106300 : aucun DELETE, aucun DROP de données, aucun droit retiré (revoke seulement sur fonctions neuves ou déjà fermées), tout derrière interrupteur AUS ; GO prod après deploy du train 30 + journaux staging |
