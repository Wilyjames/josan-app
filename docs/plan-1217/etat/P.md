# État P (fenêtre P, pupitre Planspiel 1217) — 17.12.2026

Branche : reprise/p1-pupitre-1217, depuis reprise/pose-1217-i (f0f94a710b).

## Mission
Le Planspiel (src/modules/planspiel1215/**) devient le PUPITRE du jumeau, derrière la clé neuve
`planspiel:pupitre_1217`, livrée AUS (AUS = app identique à l'octet).
- P1 VOIR : par Ablauf des 10 domaines (verw, plan, terrain, res, komm, netz, geld, ln, projekte, notation ; lohn à part) :
  niveau réglé / plafond ; ce qui tourne seul (ereignis, kette, luecken, Rückgängig, attente de Ja) ; signaux et destinataires.
  Sources : RPC existants + src/lib/vernetzung/**. « nicht gemessen » si non lu. Coordination avec V2 (lecteur « tourne seul »).
- P2 RÉGLER par Ablauf / domaine / « Alles auf Maximum » (Lohn: manuell), borné au plafond, portes existantes, chefin seule.
- P3 RÉGLER le moteur (Netz-Motor, Daueraufträge, Fristen, Soll/Ziele, Kanäle) par les portes existantes.

## Étape exacte (14:25 UTC)
LOT P1 (VOIR) écrit, non commité ; bancs en cours (gardes + sicherheit, UTC puis Berlin).
TRANCHÉ :
- panneau « Steuerpult des Zwillings » SOUS la ville, onglet Planspiel, clé planspiel:pupitre_1217 (PlanspielTor.jsx → PultPlatz,
  import() de host/pupitre/Pupitre.jsx = SON morceau : clé AUS rien téléchargé ; build factice 140 assets, 0 hôte réel) ;
- relevé généré scripts/pupitre-1217/bauen.mjs [--check] → lesen/pupitre.gen.json (700 Abläufe, plafonds par pas via
  gesteDeckel, Türen AUS/AN, chaînes, suites V7, trous V8, forme du signal + destinataires) ;
- lecteur pur lesen/pupitre.js (stufeFuer du lecteur unique) ; lectures host/pupitre/pupitreDaten.js par `tor`
  (zwilling_ablauf_stufen_lesen, autopilot_stufen_lesen), AUFTRAG_PORTEN.lesen, steuerungRepository.verlauf.
- P2 prévu : zwilling_ablauf_stufe_setzen (par Ablauf, borné au plafond côté client ; le serveur refuse la paie),
  par domaine / Alles auf Maximum = suite de ces appels, Grund obligatoire, chefin (darf du serveur).

## Fichiers non commités
src/modules/planspiel1215/host/{PlanspielTor.jsx,schalter.js}, host/pupitre/{Pupitre.jsx,pupitreDaten.js,__tests__/pupitre-1217.test.jsx},
lesen/{pupitre.js,pupitre.gen.json,__tests__/pupitre.test.js}, scripts/pupitre-1217/bauen.mjs

## Suite
Bancs verts → fiche docs/schalter/planspiel-pupitre-1217.md + index des fiches → commit LOT 1 → captures → « P LOT 1 PRÊT ».
