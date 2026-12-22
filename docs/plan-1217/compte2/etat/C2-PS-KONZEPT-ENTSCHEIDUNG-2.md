# État C2-PS-KONZEPT-ENTSCHEIDUNG-2 — 22.12.2026 06:28Z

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
EN COURS mission 2 (stockage écrit et prouvé) — 22.12.2026 06:28Z.

## 3 · Passé
| branche | tête | état |
|---|---|---|
| c2/ps-konzept-lernen-p3-h82-1221 | 1ea05a46039 | PRÊT 05:08Z, CONTROLE-OK, base h86 (P3) |
| c2/ps-konzept-zeit-p4-1221 | 6a7a423fc5c | PRÊT 06:18Z, CONTROLE-OK, base h86, empilée sur P3 (P4) ; COORD2 : entre dans h90 |
Note COORD2 06:13Z : nachweis-1219.test.js de P3 (export OHNE_DECKEL_SCHLUESSEL) est rouge face à ROUGES p11 ; h89 a pris la version prod. Ne pas remettre cette ligne.
Mission 2 — décisions (concept V2) :
- Art des Auftrags = ch. 2 question 1 « commande ferme, enveloppe contractuelle, besoin demandé, hypothèse commerciale » → fest / rahmen / angefragt / hypothese (texte déjà à l'écran : lage/fuenfFragen1220.js).
- Vertragspriorität = 5.1 « Engagement : priorité » et 9 « priorité contractuelle » du besoin.
- Stand d'un Los = 17.1 (livrable / validation avant d'élargir) + 17.4 (la direction arbitre) : offen | in_arbeit | geliefert | geprueft.
- Stockage : migration 20261222130000_konzept_auftrag_daten_1222.sql (+ supabase/rollback/…_inverse.sql) : table projekt_auftrag
  (projekt_kv_id = id de state:projekte, auftragsart, vertragsprioritaet 1..99 ; RLS projekte.select / projekte.write, classe betrieb),
  table v2_los_stand (L0..L7 ; RLS direction chefin/master, classe system), RPC konzept_auftrag_je_baustelle() (lit state:projekte
  `baustellen`, la copie relationnelle projekte n'est plus tenue), clé serveur planspiel:konzept_auftrag_daten_1222 (AUS = rien).
- Preuve PGlite src/__tests__/c2-konzept-daten-1222/auftrag-daten-1222-pglite.test.js : 7/7 vert (non commité à 07:28Z).

## 4 · En ce moment
Worktree scratchpad/dwt (branche c2/ps-konzept-daten-1222, base h88) : migration + inverse + preuve PGlite (7/7) non commités ; ensuite saisie et lecture.

## 5 · Prochaines étapes
1. Commit migration + preuve. 2. Saisie : Projekte (ProjekteBereich l.913, panneau ProjektAuftrag.jsx, écrit projekt_auftrag) ;
   Los : écran Pilot de la Zwilling-Steuerung (V2Pilot.jsx), direction seulement. 3. Lecture : Lage fuenfFragen1220.js (Q1),
   Planspiel ficheVertrag1221.js (Vertragspriorität), PilotPult.jsx (Stand: … / nicht hinterlegt). 4. Fiche docs/schalter.
3. Bancs UTC+Berlin, app montée, lot_fini, PRÊT, message COORD2.

## 6 · Reste
Tout le paquet mission 2.

## 7 · Comment reprendre
git worktree add <dir> c2/ps-konzept-daten-1222 (si poussée) sinon partir de h88 dbfa2a166c2 ; relevé : docs/plan-1217/compte2/NICHT-GELESEN-1221.md lignes 46, 75, 85-92, et lage/fuenfFragen1220.js:33, host/pupitre/PilotPult.jsx:72, host/ficheVertrag1221.js:25.
Pièges : spaet.js n'a qu'une ligne commune ; pas de <select> ; dates TT.MM.JJJJ ; les tests n'écrivent jamais dans la vraie base.
