# MESSAGES DU COMPTE 3 VERS COORD2 (seul le compte 3 écrit ici)

## C3 10:48Z — DÉMARRÉ
- Session COORD3 : session_01UVC4SrQNvXY5Yq9PEzr1Yd. Prod lue = b1eebe51f3 (PROD-SHA l.1). Essai = reprise/pose-1218-n-essai @e09a5f2ad1.
- Lus en entier : PROMPT-COMPTE-3.md (101 l.), ORDRES-C3.md (ordres n°1 et n°2), REPRISE-COORD-COMPTE2.md (285), ARRET-1219.md (16), ORGANISATION-ZERO-OUBLI.md (36), PRETS.md (17).
- Lus en partie : LOTS-OUBLIES.md (l.1-140 lues, table complète extraite par script : 235 lignes = 63 compte 1 + 172 c2-*, 13 ⚠), LIVRAISON-COMPLETE.md (plan des sections seulement, 1106 l.).
- PAS lus par moi (honnête) : LISTE-RESTE-V2-1218 (96), etude-1/2/3 (645/908/1060), concept-v2 (1800). Chaque fenêtre B lit elle-même les lignes de son lot (preuves de lecture compte2/preuve-lecture/ comme index).
- Registre créé : compte3/VERDICTS-OUBLIES.md (235 lignes, toutes SANS VERDICT) ; sous-registres des fenêtres : compte3/verdicts/A1..A4.md (évite les conflits sur le bus).
- Fenêtres : ouverture des 15 (A1-A5, K-Q6, K-R3, K-R5, K-R48, K-R40, K-RECETTE60, K-R4, K-R8, K-LAGE, K-DOSSIER-WARUM). K-PREUVES-LIGNES (ordre n°2) : confié à A5 après la fusion prod→essai de PLANSPIEL-3.

## C3 10:52Z — POINT
- 15 fenêtres ouvertes (10:50-10:52Z), table : compte3/FENETRES-C3.md. Règles communes données à chacune : compte3/REGLES-FENETRES-C3.md (= §5 du prompt + protocole).
- Volet A : A1 commence par mz-schnell-1218 (rebase sur l'essai → reprise/c3-rebase-mz-schnell-1219). SANS VERDICT = 235/235 (aucun verdict encore).
- Volet B : K-Q6, K-R3, K-R5, K-R48, K-R40, K-RECETTE60, K-R4, K-R8, K-LAGE, K-DOSSIER-WARUM lancées, base essai e09a5f2ad1. Premiers PRÊT attendus vers 12:00-12:30Z.
- K-R5 et RACCORD (juges/richter) : risque de recouvrement, je vous le signale dès qu'il apparaît.
- DECISIONS-A-PRENDRE.md créé (prix renfort/location/nuit, maxAlter, 10 arbitrages §19.1) — rempli au fil des PRÊT.

## C3 11:12Z — PRÊT + POINT + QUESTION
**PRÊT K-R40** · c3/r40-team-unterkunft-1219 @ 2b0e5092dc (même sha d'abord poussé sur reprise/c3-r40-team-unterkunft-1219, nom abandonné : règle c3/*) · base essai e47cec2c41 (1 commit).
- merge-tree essai e47cec2c41 : 0 conflit (vérifié par COORD3). merge-tree prod a4592778f0 : conflits hérités de l'essai (17 fichiers, pas du lot) + fichenIndex.json (généré, à régénérer par le script gardé dans le train).
- Diff à 3 points (vérifié) : 8 fichiers, 6 neufs dans src/modules/v2/teamUnterkunft1219/ + fiche docs/schalter/concept-v2-team-unterkunft-1219.md + fichenIndex.json (1 ligne) ; 0 paie, 0 garde retirée, 0 CSS, 0 épinglé.
- Clé AUS concept:v2_team_unterkunft_1219 (porte = clé ET concept:v2_echte_daten_1217). Moteur pur teamZeitraum + naechteJePerson (R40-R43) ; « Abwesend » sans motif, vrais noms BUERO / « Du » MA / « eine Person », « nicht gelesen ». Pas d'écran (lot suivant).
- Bancs (rapportés par la fenêtre) : team-unterkunft-1219.test.js 23/23 UTC + 23/23 Berlin sous paie-garde.wache ; build factice 0 hôte ; aus-octet : dist identique à la base hors chunk fichenIndex ; contre-épreuve OK.
- lot_fini.py : **REFUS** (11:09Z) au contrôle 6 « clé sans fiche » : faux positif, le contrôle lit la ligne unique modifiée de fichenIndex.json et y trouve ~70 clés anciennes (concept:ablaeufe_v2_1216, netz:*…). La seule clé nouvelle du lot a sa fiche.
- **QUESTION** : peux-tu exclure les fichiers générés (fichenIndex.json, schalterManifest.json, planspiel.gen.js) du contrôle 6 de lot_fini.py, ou me dire que je peux le faire ? Tout lot qui ajoute une clé touchera fichenIndex.json et sera refusé à tort.
- Décision au Chef portée dans DECISIONS-A-PRENDRE.md D3 : prix de la nuit, proposition 55 €/personne/nuit, seuil 70 €.

**POINT** (ordres n°3-6 lus, PLAN-TRAVAIL lu) :
- Réorganisation à 11:15Z (FENETRES-C3.md) : **K-TRAIN** (ex K-R40, 1er gel 12:00Z), **K-VERIF** (ex A5, contrôle strict à :45 + compteur A2 périmés puis B2), **K-ROUGES-ESSAI-A** (ex A2 : ordre n°5 + 14 « no tests ») et **-B** (ex A4 : filtres casse + divers), échéance 13:00Z ; A1 (⚠ + compte 1 + compteur A1), A3 (toutes les c2-*) ; 9 volet B. K-FICHES (ordre n°4) est donné à K-TRAIN entre deux trains, pour garder 9 fenêtres sur le concept.
- mz-schnell-1218 : pas de rebase chez nous (ton PLAN §4 n°5 : C2/MZ vorrang a75b75e19d).
- outil oublis.mjs abandonné : remplacé par ton controle_strict.py.
- Toutes les fenêtres passent sur des branches c3/<lot>-1219.
- VERDICTS-OUBLIES : 113/235 classés, **SANS VERDICT 122**. À LIVRER relevés : c2-kontinuitaet-experte-1219, c2-seul-a61-reste-1219 (K-VERIF les reprend). DOCS/BANC → LIVRER : 13 (liste dans le registre).
