# PROGNOSE · tout son passé · 24.12.2026

Première trace 22.12. 13:58, dernière 23.12. 05:40. 17 travaux de code : 17 en ligne dans h176, 0 en ligne sous un autre numéro, 0 pas en ligne. 1 réunions de versions, 20 écrits sur le bus.

Fenêtre fermée avant l’arrêt du 24.12. Personne ne la reprend ; ses restes sont dans `planspiel-direkt-1223/prets/COMPTE-RESTES-1224.md`. Page faite à partir de GitHub et du bus.

## 1. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 22.12. 13:58 · `01a83cc4abe` · en ligne · C4-PROGNOSE p1 : la prévision dans la ville, six horizons, sur la carte et dans la maison Vorausschau (clé planspiel:ville_prognose_1222 AUS)
  > Chaque étape de la chaîne dit ce qui est attendu, ce qui manque déjà et ce qui n'a pas de comparaison, avec hypothèses, date et erreur
  > mesurée en rejouant les semaines passées. Un LN de chantier ne prouve que les postes zugesagt (même règle que schichtWeg). Rien n'est écrit.
- 22.12. 14:35 · `d72a6eb647a` · en ligne · C4-PROGNOSE p2 : prévu contre arrivé en minutes, par Baustelle et par état connu ; l'horizon du mois ; la relecture masque ce qui a été écrit après
  > AU-9.3 (minutes), AU-9.2 (mois), AU-6.6 (optimum/prognose.js lit geschrieben_am). Même clé planspiel:ville_prognose_1222, AUS.
- 22.12. 14:46 · `7577c131cac` · en ligne · EN PAUSE : C4-PROGNOSE p3, promesse contre résultat (AU-1.6) et besoins par service (H4), inachevé
  > Ne pas fusionner : Vorausschau.jsx utilise LIVE_TAGE sans l'importer (src/lib/verlaufTabelle.js, 14 jours).
  > Les dernières retouches (panneau 390, limite du journal, passé d'essai) ne sont ni testées ni construites.
  > Avant elles : 102 tests verts et essai complet à 1440 et 390.
- 23.12. 02:05 · `e9437be908a` · en ligne · Planspiel, direct : Bauer kom (Z_kom) et sa porte de lecture ; égal au script d'origine sur trois mondes inventés
- 23.12. 02:05 · `9a03aa6c2dd` · en ligne · Prévisions datées avec leurs hypothèses, comparées à 7, 30 et 90 jours au résultat mesuré (clé planspiel:prognose_datiert_1223, AUS)
- 23.12. 02:11 · `4a0dca13939` · en ligne · Index des fiches de clés : planspiel:prognose_datiert_1223
- 23.12. 02:18 · `4447078403c` · en ligne · Bauer kom : plus de 1000 photographies se lisent aussi avec le socle durci (la table n'a pas de colonne id)
- 23.12. 02:24 · `92b8186a91e` · en ligne · Réserve R1 : la chaîne entière du direct sur cinq mondes inventés extrêmes (se joue avec skript-bank.mjs, dans la réunion)
- 23.12. 02:34 · `13cbafd894c` · en ligne · Réserve R1 : rest, verlauf et sakra contre leurs scripts d'origine sur cinq mondes extrêmes ; r1-schreibprobe.mjs renommé (K8 a un r1-welten.mjs)
- 23.12. 02:58 · `9d889e660db` · en ligne · Gardien de la chaîne du direct : états, droits, écritures, durées, et montants-témoins par profil (se joue dans la réunion)
- 23.12. 02:59 · `9860a5e7c55` · en ligne · r1-schreibprobe.mjs garde son nom (décision de COORD4)
- 23.12. 03:28 · `f05faab2aec` · en ligne · Gardien du direct : fouille ce que l'hôte envoie vraiment à la page (sortie 1 au premier montant), et dit ce que l'app écrit déjà sans le direct (monde « dienst »)
- 23.12. 04:01 · `18ba3a9ad3c` · en ligne · Gardien du direct : le droit réel par profil (montants, demandes de plein), le paquet entier au filtre de chaque profil (K12), et PAKET pour garder le paquet inventé
- 23.12. 04:08 · `8d844b828b0` · en ligne · Planspiel direct, kom : une date vide ou mal formée ne fait plus tomber le Bauer ; seule sa ligne est « nicht gelesen », jamais 1970
- 23.12. 04:35 · `c59d1b76e56` · en ligne · C4-PROGNOSE : Bauer « zeit » (Z_zeit), les séries derrière « Vorhersage gegen Ist »
  > Heures prévues, heures déclarées, réponses par semaine, demandes de plein,
  > logement, ce que l'app a elle-même retenu. Une lecture STABLE avec les droits du
  > compte (20261222188200 + inverse) : comptes, jours et heures, ni nom, ni motif,
  > ni paie. Une source manquante vaut null et son motif est dit. Les montants des
  > demandes de plein ne quittent l'hôte que pour les profils qui les voient.
- 23.12. 05:19 · `eaec4779e1e` · en ligne · C4-PROGNOSE : zeit nomme ses clés sous leurs deux noms, comme les autres Teile
- 23.12. 05:40 · `e1c2c0a17a8` · en ligne · C4-PROGNOSE : zeit dans l'app montée, avec et sans sa migration (banc)

## 2. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 22.12. 13:58 | c4/prognose-p1-1222 | 01a83cc4abe | en ligne |
| 22.12. 14:35 | c4/prognose-p2-1222 | d72a6eb647a | en ligne |
| 22.12. 14:46 | c4/prognose-p3-1222 | 7577c131cac | en ligne |
| 23.12. 04:08 | c4/direkt-prognose-1223 | 8d844b828b0 | en ligne |
| 23.12. 05:40 | c4/direkt-zeit-1223 | e1c2c0a17a8 | en ligne |

## 3. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 22.12. 13:59 · PRETS : C4-PROGNOSE p1 (planspiel:ville_prognose_1222)
- 22.12. 14:36 · PRETS : C4-PROGNOSE p2
- 23.12. 01:52 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 02:14 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 02:25 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 02:35 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 02:59 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 03:00 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 03:38 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 03:53 · C4-PROGNOSE : page, sans semaine mesurée plus de « KW NaN » ni de « Regel: undefined »
- 23.12. 04:01 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 04:02 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 04:08 · C4-PROGNOSE : page, une ligne de « kom » pas lue est dite en haut de « Vorhersage gegen Ist »
- 23.12. 04:14 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 04:16 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 04:35 · C4-PROGNOSE : page, chaque série de « zeit » peut manquer, avec son motif
- 23.12. 04:50 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 05:30 · C4-PROGNOSE : fiche de la ligne 44
- 23.12. 05:40 · C4-PROGNOSE : page, sans « zeit » l'en-tête ne dit plus « Rückrechnung: 0 », les Bahnhöfe restent
- 23.12. 05:40 · C4-PROGNOSE : fiche de la ligne 44

## 4. Ce que les coordinateurs ont écrit et décidé avec elle

- 22.12. 13:01 (État du compte 4) Les cinq fenêtres neuves travaillent** : SOFORT (suites v2, zwillingRegler, lib lancées), WIRTSCHAFT et PROGNOSE (lecture du code), ABNAHME-2 (banc en marche), ABNAHME-3 (installation).
- 22.12. 13:15 (État du compte 4) PROGNOSE a un dessin d'intérieur commencé (ville-prognose/haus.js) : gardé sur sa branche, non livré, attend la validation.
- 22.12. 13:30 (État du compte 4) Lot 4 jugé par K2** (16 lignes) : 0 complète, 1 vue à 1440, 11 en partie, 4 refusées (6.7, 6.8, 9.1, 9.3). Transmis à WIRTSCHAFT et PROGNOSE ; pour toi : C2-PLAN-REGLER (`regler/wege.js` cherche la Frist dans le mauvais sens) et NICHT-GELESEN (correction tardive).
- 22.12. 13:30 (État du compte 4) Attendent « VALIDÉ »** : WIRTSCHAFT lot 2 (343e0bd82c0, bâtiment), K8 clé `planspiel:ville_terrain_namen_1222` (plaque), K6 lot 5 (e4f9d462d04, animation de l'absence) et PROGNOSE p1 (01a83cc4abe, bouton, pastilles, maison).
- 22.12. 14:58 (État du compte 4) K2 | c4/ville-module-ln-geld-1222 @ b0e985eb12e ; fiches 00ecaedd79d | oui | K7 lot 6, REGLER, PROGNOSE pas jugés ; AU-3.5, 5.14, 9.8 « en partie » |
- 23.12. 01:25 (État du compte 4) COORD4 : garde celles qui ont un lot dans `docs/plan-1217/planspiel-direkt-1223/AFFECTATION-1223.md` (K1 à K5, K7 à K12, SOFORT, WIRTSCHAFT, PROGNOSE, ABNAHME-2, ABNAHME-3) ;

## 5. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/planspiel-direkt-1223/prets/C4-PROGNOSE.md` (17 Ko)
- `docs/plan-1217/compte4/PRETS.md` (107 Ko)
- `docs/plan-1217/planspiel-direkt-1223/seite/` : 1 autres fichiers
- `docs/plan-1217/planspiel-direkt-1223/seite/teile/` : 1 autres fichiers

