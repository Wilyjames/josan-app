# AUDIT-ORDRES-A-M1-M5 — axe 2 (par les ordres), part de M5
Mis à jour : 14.11 04:56Z. LECTURE SEULE.

## Règle de chaque ligne (une ligne par ordre, défaut ou lot accepté)
| source (fichier:ligne ou id du message) | ce qui était demandé | DÉJÀ en prod (preuve fichier:ligne) / PAS EN PROD (branche, ou « jamais écrit ») |
Aucune ligne ne se ferme par « sans doute ». Exceptions refusées : écrire « REFUSÉ PROPRIÉTAIRE ».

## Répartition
| paquet | sources | fenêtre | fin visée |
|---|---|---|---|
| AX2-A1 | inbox/ des 52 adresses A.* et inbox/A (ordres reçus), avec leurs acks | M1.liaison-m3 | 08:00Z |
| AX2-A2 | passation/A (tous les fichiers, dont fenetres/ = 23 fiches, rendus/, allumage/), branches a/releve-* | M1.ba-18 | 08:00Z |
| AX2-M1 | inbox/ des 78 adresses M1.*, passation/M1-SUITE, passation/M1-M3, branches m1/releve-* | M1.allumage | 08:00Z |
| AX2-M5 | inbox/M5, travail/M5 (DECISIONS-POUR-M4, DOSSIERS-POSE, ANCIENS-39, TABLEAU-AUDIT) | M4.r-paie-39 | 08:00Z |

Chaque fenêtre écrit travail/<son-adresse>/AUDIT-<paquet>.md, puis RENDU à M5. Consolidation par M5 ici : 08:30Z.

## Lignes consolidées
(à venir)
