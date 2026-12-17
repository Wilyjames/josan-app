# État P (fenêtre P, pupitre Planspiel 1217) — 17.12.2026, 14:55 UTC

Branche : reprise/p1-pupitre-1217, depuis reprise/pose-1217-i (f0f94a710b). Sha branche reprise/p1-pupitre-1217 : fcb7809cf3 (WIP P1, ls-remote = local).

## Mission
Le Planspiel (src/modules/planspiel1215/**) devient le PUPITRE du jumeau, clé neuve `planspiel:pupitre_1217` (AUS par défaut).
P1 VOIR · P2 RÉGLER par Ablauf / domaine / « Alles auf Maximum » (Lohn: manuell), borné au plafond, chefin seule · P3 RÉGLER le moteur.

## PASSÉ
- 08f59e707a : branche + état ; ad057753ad, 2fd513e992 : états.
- Lu : PlanspielTor.jsx (non épinglé), gardes H4 (_regeln.js : .rpc limité au relevé 6346443653, lecteurs purs, UI, épinglés,
  AUS-octet), gestes existants (autonomie/selbst/netz/soll/fristen), gestenBruecke A3, appDaten.jsx, quellen*.js ;
  src/lib/vernetzung (stufe.js lecteur unique, leser.js clés V2–V8, gesten.js plafonds gesteDeckel, ausfuehren.js ordres
  zwilling_auftraege, lauf.js, ketten/ereignisse/luecken .gen, wirkung/* 10 domaines), KettenRegler.jsx
  (zwilling_ablauf_stufe_setzen / zwilling_kette_stufe_setzen : chefin, Grund 3–300, refuse la paie, NE borne PAS au plafond),
  migrations 120300/120400, KATALOG.json (700 Abläufe), état de B (LOT 36–49 plafonds par domaine).
- Décisions : panneau « Steuerpult des Zwillings » SOUS la ville (onglet Planspiel), SON morceau par import() (clé AUS : rien
  téléchargé) ; relevé généré scripts/pupitre-1217/bauen.mjs → lesen/pupitre.gen.json ; lecteur pur lesen/pupitre.js ;
  lectures par `tor` / AUFTRAG_PORTEN / steuerungRepository (RPC existants, servant déjà KettenRegler et appDaten).
- Écrit (commit WIP P1) : host/PlanspielTor.jsx (PultPlatz), host/schalter.js (PUPITRE_SCHALTER, pupitreAn),
  host/pupitre/{Pupitre.jsx, pupitreDaten.js, __tests__/pupitre-1217.test.jsx}, lesen/{pupitre.js, pupitre.gen.json,
  __tests__/pupitre.test.js}, scripts/pupitre-1217/bauen.mjs, docs/schalter/planspiel-pupitre-1217.md, fichenIndex.json et
  schalterManifest.json (régénérés par leurs scripts).
- Vérifié : bancs pupitre 11+8 verts ; gardes planspiel-1215-garde 8 fichiers verts UTC et Berlin ; build factice 140 assets,
  0 hôte réel ; morceau spaet (chargé clé AUS) inchangé en taille ; générateur --check à jour ; echtzeit-karte et rassembler --check OK.

## PRÉSENT
P1, étape : banc planspiel-1215-sicherheit (navigateur) à relancer seul (coupé à 600 s, sans verdict) en UTC et Berlin ;
puis captures Playwright (1440×900 et 390, clé AN/AUS) ; puis « P LOT 1 PRÊT ». Aucun fichier non commité après le WIP.
Note : 140 assets = plafond atteint (le pupitre a son morceau) — à signaler à la coordination.

## FUTUR
1. P1 fin : sicherheit 8/8 UTC+Berlin, captures, message. « Purge des Modelle v1 de planspiel.gen.js » : demandée par la
   coordination, périmètre à préciser (planspiel.gen.js est GÉNÉRÉ depuis la maquette V23 : purge par son générateur, pas à la main).
2. P2 : par Ablauf, boutons 0..plafond (≤ 4 ; Stufe 5 non construite ; au-dessus : Schloss), Grund obligatoire, porte
   zwilling_ablauf_stufe_setzen (module de ports voisin de KettenRegler, hors planspiel1215) ; par domaine et « Alles auf
   Maximum » = maximumPlan() (paie exclue, « Lohn: manuell ») appliqué Ablauf par Ablauf, arrêt au premier refus serveur,
   relecture ensuite ; boutons seulement si darf (serveur) et profil chefin ; Selbstständigkeit du Bereich par le geste selbst.
3. P3 : moteur — Netz-Motor (geste netz : simulation puis anwenden), Fristen (geste fristen), Soll/Ziele (geste soll),
   Daueraufträge et Kanäle des signaux : portes existantes à identifier (smart_dauerauftrag_setzen, netz_motor_einstellungen).
