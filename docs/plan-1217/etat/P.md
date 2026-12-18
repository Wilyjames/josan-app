# État P (fenêtre P, pupitre Planspiel 1217) — 17.12.2026, 14:55 UTC

Branche : reprise/p1-pupitre-1217, depuis reprise/pose-1217-i (f0f94a710b). Sha : voir `git log -1` de la branche (commit WIP P1 qui suit ce fichier).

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

## PRÉSENT (18.12, 13:35 UTC — fenêtre P relancée, session_016ocQJbcY8Busuxhj93vzqZ)
- Fusion de origin/reprise/pose-1217-j (de7348af1b) : 461c85f5f8 (sans conflit).
- PURGE v1 côté hôte : fe817761fd — PlanspielTor.jsx `altLaden(an)` (exporté) : clé pupitre AN → import() de
  src/lib/altWeg1217.gen.json → app.ohneAlt = Set(.alt) AVANT planspielStarten ; clé AUS → rien chargé, rien posé.
  Banc pupitre-1217 ④ : 10/10 UTC et Berlin. Fiche P1 complétée (0089267189).
- ROUGE TROUVÉ (scène navigateur, clé AN) : la couche « netz » de la ville tombait (console « Cannot read … 'a' ») : les
  Züge d'exemple (ZUEGE, schicht-netz.js) visent des Abläufe v1 retirés. CORRIGÉ dans la SOURCE
  docs/planspiel-1215/stadt/schicht-netz.js (ZUEGE = ZUEGE_ALLE filtré sur N.abl dans lesen ; AUS = identité) ;
  planspiel.gen.js régénéré (`node scripts/planspiel-1215/app-bauen.mjs src/modules/planspiel1215/host/planspiel.gen.js`
  — ce script n'a PAS de --check : l'argument est le fichier de sortie).
- Banc planspiel-1215-sicherheit ÉTENDU : test « chefin · pupitre AN » (scène ?pult=1 ; parcours entier ; erreurs de console
  comptées ; aucun abl.<ancien> dans PL.ids()). Le banc avait tourné 15 min en UTC sur l'ancien code : arrêté (pas de
  résultat), à relancer en entier UTC puis Berlin.
- P2 écrit (WIP 9f631f5adb) : clé planspiel:pupitre_regeln_1217 (AUS) ; host/pupitre/regeln.js (plan pur : par Ablauf 0…plafond
  ≤ 4, Bereich 1…4 par le geste selbst, « Alles auf Maximum (außer Lohn) », jamais baisser un Bereich, Geld sans Bereich,
  arrêt au 1er refus, Rückgängig) ; PultRegler.jsx (barre « Einstellen », aperçu + « Ja, anheben (n) », boutons de Stufe) ;
  zwillingRegler/vernetzung/pultPorten.js (zwilling_ablauf_stufe_setzen + selbstPorten ; hors planspiel1215 à cause de la
  garde H4 ③ figée à 6346443653) ; fiche docs/schalter/planspiel-pupitre-regeln-1217.md ; index/manifest régénérés.
  Bancs : pupitre-regeln-1217 17/17 UTC+Berlin ; pupitre-1217 10/10 UTC+Berlin ; gardes planspiel-1215-garde 8/8 fichiers UTC (9f631f5adb).
- Captures (scène navigateur, données inventées) faites dans le scratchpad : P1 et P2, 390/1280, clair/sombre ; parcours
  P2 vérifié : « Alles auf Maximum » → 78 réglages → Rückgängig remet les Bereiche (plan 2, verw 3, res 2).

## FUTUR
1. P1 fin : purge v1 (hôte + banc), build factice, sicherheit 8/8 UTC+Berlin, captures, « P LOT 1 PRÊT <sha> ».
2. P2 : par Ablauf, boutons 0..plafond (≤ 4 ; Stufe 5 non construite ; au-dessus : Schloss), Grund obligatoire, porte
   zwilling_ablauf_stufe_setzen (module de ports voisin de KettenRegler, hors planspiel1215) ; par domaine et « Alles auf
   Maximum » = maximumPlan() (paie exclue, « Lohn: manuell ») appliqué Ablauf par Ablauf, arrêt au premier refus serveur,
   relecture ensuite ; boutons seulement si darf (serveur) et profil chefin ; Selbstständigkeit du Bereich par le geste selbst.
3. P3 : moteur — Netz-Motor (geste netz : simulation puis anwenden), Fristen (geste fristen), Soll/Ziele (geste soll),
   Daueraufträge et Kanäle des signaux : portes existantes à identifier (smart_dauerauftrag_setzen, netz_motor_einstellungen).
