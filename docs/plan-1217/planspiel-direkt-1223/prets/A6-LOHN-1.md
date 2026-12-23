# A6 · Lohn, premier lot : `c4/lohn-korrektur-1223` @ 1cfcf7e783a (23.12.2026, 23:47)
Base : `c4/h98-konto-1223` @ 45c372157e5. Aucune migration.

| Quoi | Montants | Clé |
|---|---|---|
| La fiche d'un nom se cherche dans un index, plus dans toute la liste | aucun ne bouge | sans clé |
| Contrat changé en plein mois : le Soll se partage selon les jours de travail de chaque contrat | bouge le mois du changement, clé allumée | `lohn:vertrag_anteilig_1223`, éteinte |
| Vorschuss repris puis accordé de nouveau : nouvelle échéance | la date seulement | `lohn:vorschuss_neue_faelligkeit_1223`, éteinte |

## Avant et après
- App montée, clés de la production, octobre, novembre et décembre, base contre ce lot : fichier DATEV, CSV, Gesamt et écran du mois **identiques à l'octet** (12 sur 12).
- Même mois, clé du contrat allumée (inventé, 16,00 €/h, changement le 15.10.2027) : Vollzeit → Minijob 808,00 € → 1 783,20 € ; Minijob → Vollzeit 2 688,00 € → 1 880,80 € ; Vollzeit → Teilzeit 80 : 1 448,00 € → 2 118,40 €. L'écart est au compte AZK, il n'est pas perdu.
- Vorschuss accordé le 06.10., repris le 08.10., accordé le 20.11. : échéance 15.10. (déjà passée) → 15.12.

## À savoir pour allumer
- La règle du contrat ne vaut qu'**à partir de janvier 2027**. Appliquée à un mois déjà fermé, le mois suivant aurait payé moins depuis l'AZK et la personne aurait perdu la différence. Allumer avant la clôture de janvier 2027 ; plus tard, remonter d'abord ce mois dans le code (`VERTRAG_ANTEILIG_AB`).
- Un changement en plein décembre 2026 suit donc encore la règle d'hier.

## Tests
1 013 fichiers voisins (Lohn, Anträge, Abschluss, clés) : 13 017 verts, 12 rouges. Un venait de moi (une ligne de trop dans `nachweis.js`), corrigé ; les 11 autres sont rouges à l'identique sur la base. La grande série entière n'est pas jouée. Les deux clés neuves n'ont pas été cliquées dans l'app montée, seulement prouvées par bancs.

## Suite : @ 78e371c63d4 (24.12.2026)
- « Stundenlöhne » : le grand vide était un bloc pas encore chargé, muet. Il dit maintenant « Wird geladen … ». Au téléphone, la liste des Wochenstunden montre cinq personnes et un bouton « Alle Mitarbeiter zeigen (24) » : page de 13 900 → 6 500 px. Ordinateur inchangé. Sans clé.
- Les cinq gestes du Lohn et la question du contrat : vrais clics, tableau dans `inventaire/P7-LOHN.md`. Images : `bilder-A6-LOHN`.
- `c4/personalkosten-monate-1223` @ ef5bead0580 (sur next-tout) : la somme ne compte que les mois finis, chacun à partir de trois personnes payées ; migration 20261223550000 avec retour. À relire par RECETTE.
- `c4/emoji-kraft-2-1223` @ 147518afea1 : derniers bancs « complément nommé ».
