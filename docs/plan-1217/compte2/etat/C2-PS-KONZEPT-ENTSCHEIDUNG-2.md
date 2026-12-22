# État C2-PS-KONZEPT-ENTSCHEIDUNG-2 — 22.12.2026 06:19Z

## 1 · Identité et mission
Fenêtre fille de COORD2 (compte 2, session parent session_013TyqLHrk3FbtwnUwvU93ET ; moi session_013TyqLJmFR5evGV5Q3RPQxj).
Mission 1 (finie) : P3 concept ch. 15 (clé planspiel:konzept_lernen_1221), P4 ch. 13 (clé planspiel:konzept_zeit_1221).
Mission 2 (reçue 06:16Z, texte de COORD2) : « trois données que le concept demande n'existent nulle part en base (relevé de
C2-NICHT-GELESEN, compte2/NICHT-GELESEN-1221.md) : « Stand » d'un Los (PilotPult L0 à L7) ; « Art des Auftrags » ;
« Vertragspriorität » du contrat client. Pour chacune, trouve dans le concept (V1/V2) ce qu'elle doit être, puis crée : le
stockage (migration + inverse, ligne tabellen_klassen, RLS sur le modèle des tables voisines, preuve PGlite) ; la saisie là où
le concept la place, et la lecture là où l'écran dit aujourd'hui « keine Quelle » / « nicht gelesen ». Le tout sous une clé AUS.
Aucune donnée réelle inventée : une valeur vide reste « nicht hinterlegt ». Base : h88 dbfa2a166c. Migrations après
20261222124100. État toutes les 10 min. »
Base de travail : h88 dbfa2a166c2, branche c2/ps-konzept-daten-1222 (worktree scratchpad/dwt).

## 2 · Statut et heure
EN COURS mission 2 (lecture du concept et du schéma) — 22.12.2026 06:19Z.

## 3 · Passé
| branche | tête | état |
|---|---|---|
| c2/ps-konzept-lernen-p3-h82-1221 | 1ea05a46039 | PRÊT 05:08Z, CONTROLE-OK, base h86 (P3) |
| c2/ps-konzept-zeit-p4-1221 | 6a7a423fc5c | PRÊT 06:18Z, CONTROLE-OK, base h86, empilée sur P3 (P4) ; COORD2 : entre dans h90 |
Note COORD2 06:13Z : nachweis-1219.test.js de P3 (export OHNE_DECKEL_SCHLUESSEL) est rouge face à ROUGES p11 ; h89 a pris la version prod. Ne pas remettre cette ligne.
Mission 2 — décisions (concept V2) :
- Art des Auftrags = ch. 2 question 1 « commande ferme, enveloppe contractuelle, besoin demandé, hypothèse commerciale » → fest / rahmen / angefragt / hypothese (texte déjà à l'écran : lage/fuenfFragen1220.js).
- Vertragspriorität = 5.1 « Engagement : priorité » et 9 « priorité contractuelle » du besoin.
- Stand d'un Los = 17.3 phases (Referenz, Vergleich, Pilot auf Lesen, Vorbereitung, Ausweitung) + décision de passage (direction).

## 4 · En ce moment
Exploration du schéma (tables projet/contrat, RLS, tabellen_klassen) dans le worktree scratchpad/dwt (h88). Rien de commité.

## 5 · Prochaines étapes
1. Lire le modèle des tables voisines (projets/contrats, RLS, tabellen_klassen, preuves PGlite).
2. Migration(s) + inverses, preuves PGlite, lecteurs purs, saisie, lecture à l'écran, clé AUS + fiche.
3. Bancs UTC+Berlin, app montée, lot_fini, PRÊT, message COORD2.

## 6 · Reste
Tout le paquet mission 2.

## 7 · Comment reprendre
git worktree add <dir> c2/ps-konzept-daten-1222 (si poussée) sinon partir de h88 dbfa2a166c2 ; relevé : docs/plan-1217/compte2/NICHT-GELESEN-1221.md lignes 46, 75, 85-92, et lage/fuenfFragen1220.js:33, host/pupitre/PilotPult.jsx:72, host/ficheVertrag1221.js:25.
Pièges : spaet.js n'a qu'une ligne commune ; pas de <select> ; dates TT.MM.JJJJ ; les tests n'écrivent jamais dans la vraie base.
