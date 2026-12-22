# État C2-PS-KONZEPT-ENTSCHEIDUNG-2 — 22.12.2026 09:33Z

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
EN COURS mission 2 (suites) — 22.12.2026 09:33Z.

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
  table v2_los_stand (L0..L7 ; RLS direction chefin/master, classe system), RPC konzept_auftrag_je_projekt() (projets non archivés de state:projekte + numéros ;
  rattachement = la règle de l'app einsatzProjekt.js : Los, Projekt-Nr, A-Nr, nom ; sans projekte.select → 42501), clé serveur planspiel:konzept_auftrag_daten_1222 (AUS = rien).
- Preuve PGlite src/__tests__/c2-konzept-daten-1222/auftrag-daten-1222-pglite.test.js : 7/7 vert.
- Saisie : Projekte › détail › « AUFTRAG — ART UND VERTRAGSPRIORITÄT » (projekte/components/ProjektAuftrag.jsx, auftragDaten1222.js ;
  greffe ProjekteBereich l.913, même ligne) ; Zwilling › Pilot › « Stand der Lose L0–L7 » (v2/ansicht/pilot/losStand1222.jsx ; greffe V2Pilot).
- Lecture : Lage Fünf Fragen Q1 (v2/ansicht/lage/auftragArt1222.js + FuenfFragen.jsx), fiche Planspiel Vertragspriorität
  (planspiel1215/host/vertragPrioritaet1222.js + ficheVertrag1221.js), PilotPult (host/pupitre/losStandLesen1222.js).
- Fiche docs/schalter/planspiel-konzept-auftrag-daten-1222.md (Empfehlung: an). Banc écrans ecrans-1222.test.jsx 13/13.
- Commits poussés sur origin c2/ps-konzept-daten-1222 : stockage 6385bab06e5, écrans 81ea203cfed, générés 0248a165a00, refus RPC + banc app dba2b692a74, écran Pilot en lecture seule dans le Planspiel f3b491027f7.

## 4 · En ce moment
App montée : chefin 1280 AUS/AN, 390 AN, verwaltung vertes, AUS = prod h88 OUI (1208, 0 écart). Einsatzleitung : attente du banc corrigée (pas de vue Projekte), à rejouer avec Teamleiter (--laeufe einsatzleiter:390:an,teamleiter:1280:an). Suites en cours : kette2.sh (n-UTC.txt, n-Berlin.txt, g-UTC.txt).

## 5 · Prochaines étapes
1. Suites voisines (planspiel1215, v2, projekte) + bancs gardes liés (scratchpad auswahl.txt), UTC puis Berlin ; corriger tout rouge. 2. Banc app montée (echt.mjs) avec une pruefung neuve
   (pruefung-daten.mjs) : clé AN + concept:v2_fuenf_fragen_1220, planspiel:fiche_vertrag_1221, planspiel:v2_pilot_pult_1221 ;
   AUS = prod. 3. lot_fini, PRÊT, message COORD2.
3. Bancs UTC+Berlin, app montée, lot_fini, PRÊT, message COORD2.

## 6 · Reste
Suites UTC/Berlin, banc app montée, lot_fini, PRÊT. Non fait (hors mission) : le moteur V2 ne lit pas encore ces valeurs pour protéger un engagement (modellLesung.auftraege reste null).

## 7 · Comment reprendre
git worktree add <dir> c2/ps-konzept-daten-1222 (si poussée) sinon partir de h88 dbfa2a166c2 ; relevé : docs/plan-1217/compte2/NICHT-GELESEN-1221.md lignes 46, 75, 85-92, et lage/fuenfFragen1220.js:33, host/pupitre/PilotPult.jsx:72, host/ficheVertrag1221.js:25.
Pièges : spaet.js n'a qu'une ligne commune ; pas de <select> ; dates TT.MM.JJJJ ; les tests n'écrivent jamais dans la vraie base.
