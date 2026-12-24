# App du Mitarbeiter, Heute et Plan : ce qui avait disparu (MA-1, 24.12.)

**Résultat : une chose était partie, elle est remise. Rien d'autre n'a disparu, rien n'est vide.**

AVANT : a638160e5ba, clés CLES-PROD-1222-0816 ; et ccb6a8debbd (14.12.) avec les mêmes clés. AUJOURD'HUI : 5377c162bdf, clés H96 plus COMPTE-CLES-1224, moins `css:info_unten_1223` et `planung:kasten_fluss_1121`, éteintes ce matin.
Même base inventée pour toutes, neuf comptes (Schicht du jour à confirmer, en cours, libre, nuit, conducteur, remplacement, horaire changé, nouveau, Sakra), au téléphone, 390 ; cinq d'entre eux aussi à 360.
Comparé : chaque texte et bouton visible, un par un ; puis la feuille d'une Schicht passée, du jour et à venir, la semaine d'avant, « Notfall », « Push aufs Handy », « Alles ansehen », et les liens de Heute vers Anträge, Team, Profil et Plan.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Plan › feuille d'une Schicht | « SAP-Nr. » et « Share-ID » pour tous, « — » quand le numéro manque | parties sans numéro, sauf chez le Sakra | mon lot du 23.12. (a52c8f4ad78) | **48af4fdcf21** (c4/ma-nummern-zurueck-1224), sans clé, sans migration |
| Plan › feuille d'une Schicht passée | « Kann nicht — Einsatzleitung informieren » | parti | D3 : on ne refuse pas une Schicht finie | laissé ainsi |
| Heute › « Alles ansehen » | les thèmes ouverts | en bas, derrière « Alles, was über dich läuft » | ordre du Chef, 23.12., 19:40 | laissé ainsi |
| Heute › carte de la Schicht | « Ich bin vor Ort » | « Vor Ort seit … », ou « Dein Team hat dich … vor Ort gemeldet » avec « Feierabend », si c'est déjà annoncé | l'état se lit | rien à faire |
| Heute › Sakra qui conduit demain | on lui demande « Fahrgemeinschaft: Ich komme? » | plus demandé : c'est lui qui conduit | question inutile | laissé ainsi |
| Heute et Plan › ligne J tout en bas | « Eine deiner Unterlagen ist abgelaufen », pour un papier valable encore dix jours | partie ; « SiPo-Schein erneuern » est en haut avec sa date | la phrase était fausse | rien à faire |

## Descendu : à trancher par COORD4
« Was sich für dich geändert hat », « Alles zur Schicht », « Diese Woche » et « Noch offen » sont 130 à 540 px plus bas qu'au 22.12. (à 390). Rien n'est replié. Au-dessus il y a maintenant « Als Nächstes », le soir « Morgen » et « Heute noch zu tun », et « Geändert seit deiner Bestätigung » quand un horaire a changé : ce sont des gestes à faire. Laissé ainsi.

## `ma:platz_1223` : à laisser éteinte
Elle n'est pas en production, mais COMPTE-CLES-1224 dit « ALLUMER ». Allumée au banc, elle descend « Mein digitaler Zwilling » de 1 300 à 2 350 px et réduit les jours finis du Plan à trois lignes (Funktion, Fahrzeug, collègues, Treffpunkt derrière un toucher). C'est ce que le Chef ne veut plus.

**Pas vu** : un vrai téléphone, Safari, le mode sombre, un compte sans fiche.
