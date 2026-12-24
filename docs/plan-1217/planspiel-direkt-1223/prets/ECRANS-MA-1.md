# App du Mitarbeiter, Heute et Plan : ce qui avait disparu (MA-1, 24.12.)

**Résultat : deux choses étaient parties (SAP-Nr. et Share-ID ; « Fahrgemeinschaft: Ich komme? » pour le conducteur) et l'ordre de Heute avait changé. Les trois sont réparées.**

AVANT : a638160e5ba, clés CLES-PROD-1222-0816 ; et ccb6a8debbd (14.12.) avec les mêmes clés. AUJOURD'HUI : 5377c162bdf, clés H96 plus COMPTE-CLES-1224, moins `css:info_unten_1223` et `planung:kasten_fluss_1121`, éteintes ce matin.
Même base inventée pour toutes, neuf comptes (Schicht du jour à confirmer, en cours, libre, nuit, conducteur, remplacement, horaire changé, nouveau, Sakra), au téléphone, 390 ; cinq d'entre eux aussi à 360.
Comparé : chaque texte et bouton visible, un par un ; puis la feuille d'une Schicht passée, du jour et à venir, la semaine d'avant, « Notfall », « Push aufs Handy », « Alles ansehen », et les liens de Heute vers Anträge, Team, Profil et Plan.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Plan › feuille d'une Schicht | « SAP-Nr. » et « Share-ID » pour tous, « — » quand le numéro manque | parties sans numéro, sauf chez le Sakra | mon lot du 23.12. (a52c8f4ad78) | **48af4fdcf21** (c4/ma-nummern-zurueck-1224), sans clé, sans migration |
| Plan › feuille d'une Schicht passée | « Kann nicht — Einsatzleitung informieren » | parti | D3 : on ne refuse pas une Schicht finie | laissé ainsi |
| Heute › « Alles ansehen » | les thèmes ouverts | en bas, derrière « Alles, was über dich läuft » | ordre du Chef, 23.12., 19:40 | laissé ainsi |
| Heute › carte de la Schicht | « Ich bin vor Ort » | « Vor Ort seit … », ou « Dein Team hat dich … vor Ort gemeldet » avec « Feierabend », si c'est déjà annoncé | l'état se lit | rien à faire |
| Heute › Sakra qui conduit demain | on lui demande « Fahrgemeinschaft: Ich komme? » | plus demandé | retiré avec les questions au conducteur | **36290fc2cb5** (c4/ma-fahrt-frage-zurueck-1224), sans clé, sans migration ; la réponse arrive au serveur |
| Heute et Plan › ligne J tout en bas | « Eine deiner Unterlagen ist abgelaufen », pour un papier valable encore dix jours | partie ; « SiPo-Schein erneuern » est en haut avec sa date | la phrase était fausse | rien à faire |

## L'ordre de Heute : comme le 22.12. (tranché par COORD4)
**740abb6dc00** (c4/ma-heute-reihe-1224), sans clé, sans migration. Hauteur en px, clés de production, compte avec une Schicht aujourd'hui, 19:00, 390 :

| Bloc | 22.12. | h109 | maintenant |
|---|---|---|---|
| Mein digitaler Zwilling | 431 | 629 | 399 |
| Was sich für dich geändert hat | 939 | 1277 | 882 |
| Alles zur Schicht | 1562 | 1900 | 1505 |
| Diese Woche | 2010 | 2382 | 1987 |
| Noch offen | 2173 | 2544 | 2149 |
| Als Nächstes | (urgences seulement) | 1022 | 2644 |
| Morgen | n'existait pas | 399 | 2827 |

Vu aussi : 09:00 à 390 et 360, Sakra, nuit, jour libre, et 1440 ; rien de trop large. Un papier ou un trajet urgent de sa chaîne reste en haut, comme le 22.12.
**Reste en haut, à dire par COORD4** : « Geändert seit deiner Bestätigung », ajouté le 23.12., seulement quand l'horaire d'une Schicht déjà confirmée a changé. Avec lui, la suite est environ 270 px plus bas.

## `ma:platz_1223` : à laisser éteinte
Allumée avec h104 (06:57), éteinte à 09:21. Allumée, elle descendait « Mein digitaler Zwilling » de 1 300 à 2 350 px et réduisait les jours finis du Plan à trois lignes.
Clé éteinte, avec c246dc4469d de MA-3 réuni, à 390 et 360 : Tank, Material et Stunden ont tous les textes du 22.12., dans le même ordre, les titres en haut, rien de replié.

**Pas vu** : un vrai téléphone, Safari, le mode sombre, un compte sans fiche.
