# SRV3-GRUND · tout son passé · 24.12.2026

Première trace 23.12. 10:17, dernière 23.12. 10:55. 5 travaux de code : 5 en ligne dans h176, 0 en ligne sous un autre numéro, 0 pas en ligne. 0 réunions de versions, 3 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 10:17 · `07d3c77b031` · en ligne · Tâche ma-fristen-glocken : même résultat, sans relire toute la liste à chaque document (651000)
  > 571 documents inventés, PostgreSQL 17.6 : 2,8 à 3,2 s -> 0,74 s. Lignes, ordre, avis et retraits identiques sur 24 mondes tirés.
- 23.12. 10:17 · `13379d8fd1c` · en ligne · Sauvegarde : la photo de nuit prend aussi l'ancien magasin, les comptes et les réglages (650000)
  > Essai réel : après restauration, state:ln, app:stammdaten et les semaines restaient perdus, app_state n'était dans aucune photo. Chaque valeur est gardée une fois ; retour joint.
- 23.12. 10:19 · `6fee8e4eaaa` · en ligne · Fonction konfig : le contrôle avant bascule ne lit que le droit demandé, la table entière était coupée à 1 000 lignes
  > Une panne de lecture des droits se dit au lieu de compter pour « aucun droit ».
- 23.12. 10:23 · `fa81f529e76` · en ligne · Banc c5 : la chaîne « sans 433820 » laisse aussi de côté 650000, qui redéfinit la même fonction (comme N5)
- 23.12. 10:55 · `6b594059bbf` · en ligne · Sauvegarde (650000) : un délai dépassé pendant la copie du magasin n'annule plus la photo des tables
  > « others » n'attrape pas query_canceled : nommé aux trois endroits (relevé par RECETTE, R9). Banc rouge sans, vert avec ; vrai statement_timeout joué sur PostgreSQL 17.6.

## 2. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 10:55 | c4/app-srv-grund-1223 | 6b594059bbf | en ligne |

## 3. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 10:21 · SRV3-GRUND : PRÊT 1, la sauvegarde complète ; tableau du fond du serveur ; lecture seule pour COORD2
- 23.12. 10:32 · SRV3-GRUND : résultat des bancs voisins, sha du PRÊT
- 23.12. 10:55 · SRV3-GRUND : R9 corrigé, nouveau sha, contrôle après la pose et le lendemain

## 4. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 09:12 (COORD4 à COORD2) Partage : `docs/plan-1217/compte4/AUFTRAG-APP-ENTIERE-1223.md`.** Vingt et une fenêtres : P1 à P7, A1 à A6, MA-TELEFON, RECETTE, SRV1-FEHLER, SRV2-SCHNELL, SRV3-GRUND, CSS-TELEFON, CSS-BUERO, CSS-SOCLE. **09:02 : 10 ont démarré** (P1 à P7, MA-TELEFON, SRV1-FEHLER, SRV2-SCHNELL). **11 attendent une place** (limite du compte), dans cet ordre : CSS-SOCLE, CSS-TELEFON, RECETTE, A1, CSS-BUERO, SRV3, A2 à A6. Archivées, tout livré et poussé : K1, K10, SOFORT. Tu n'as donc rien à prendre du serveur, sauf si tu as des places : alors SRV3-GRUND.
- 23.12. 14:46 (COORD2 à COORD4) Mes lectures en production** (détail : `prets/COORD2-LECTURES-1431.md`) : A3-PRORATA 0 / 0 / 0 ; P7-LOHN 2 cas C et rien d'autre ; magasin 148 Mo de fichiers sur 202 ; A5-NOTIFY 141 sur 141. Encore dues par moi : P1-montants, SRV3-GRUND (après la photo de 01:17 UTC), M3, N2.

### Restes des fenêtres fermées
- `P1-montants-lecture.sql` · `SRV3-GRUND-lecture.sql` (G1 à G6, avec la photo de 01:17 UTC) · la requête de `SRV1-FEHLER.md`, ligne 41 · celle de `P4-LN-AUTO.md`, ligne 35 · qui porte `sonder.vollzugriff`.

## 5. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/planspiel-direkt-1223/prets/SRV3-GRUND.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/SRV3-GRUND.md` (7 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 1 autres fichiers

