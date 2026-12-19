# État V2-SELBST (fenêtre V2-SELBST, session_016ocQJZ6TZzFfqxxtqqzf8L) — branche reprise/vitesse4-1218 (avant : reprise/vitesse3-1218, reprise/vitesse-1218, reprise/v2-selbst5-1218)

Mis à jour : 18.12.2026 (voir horodatage du commit).

## PASSÉ
- Départ : origin/reprise/v2-ecrans-1217 @ 1b1bd2249e. CONSTAT : la fenêtre V2 avait déjà livré un premier écran Selbst
  (V2Selbst.jsx, selbst.js, fiche, clé concept:v2_ecran_selbst_1217) avec Stopp GF, Lohn/Geld exclus, mais
  « beantwortet » / « mit Nachweis geschlossen » = « nicht gemessen » faute de source. Non refait. Coordination prévenue.
- cd0f8379ba (WIP) : migration 20261218150000_v2_selbst_faelle.sql ÉCRITE (lecture seule, GF seule) + inverse
  supabase/rollback/…_inverse.sql + liste NACH de vertretung-pglite ; src/modules/v2/ansicht/selbst/** (schalter, porten,
  faelle pur, SelbstFaelle.jsx, stil) ; clé concept:v2_selbst_faelle_1217 AUS + fiche + fichenIndex (script) ;
  montage : V2Selbst.jsx (fichier de V2) 1 ligne complétée + 1 import en bas.

- 79cdac7be7 : bancs écrits et VERTS en UTC (selbst-faelle-1217 27/27, -pglite 5/5 [aussi Berlin 5/5], -chromium 4/4) ;
  « von N » de la synthèse = dossiers des seuls domaines où la colonne est mesurée ; mise en page 390 resserrée ;
  captures docs/v2-1217/ecrans/captures/selbst-faelle-{390,1280}-{hell,dunkel}.png et selbst-stopp-*.png.

- LOT 1 PRÊT reprise/v2-selbst-1217 6be1845b2f ; fusionné par la coordination dans reprise/pose-1217-k (migration 150000 posée avec la pose k).
- LOT 2 (ordre coordination 18.12) sur reprise/v2-selbst2-1218 depuis origin/reprise/pose-1217-k :
  bd74d60d9f delta 20261218160000_v2_selbst_faelle_2.sql + inverse (remet 150000) + NACH ; 7e25f8302f écran (source/manque
  par domaine), captures. Traces trouvées : Kommunikation → tagesbericht_weitergaben (réponse de la personne) ;
  Verwaltung → event_log sicherheitsrisiko_gemeldet + zwilling_fakten fermé ; Ressourcen → event_log autopilot_ressourcen.
  Leistungsnachweise : aucun exécuteur ne lit autopilot:ln_1214 → rien ne part seul, dit à l'écran (pas de trace à écrire).

- LOT 2 PRÊT reprise/v2-selbst2-1218 a5ba9f5114 (delta 160000 + écran).
- LOT 3 (ordre coordination 18.12) sur reprise/v2-selbst3-1218 depuis origin/reprise/pose-1217-k : 5374fd907b
  v2/autonomie/zulaessigkeit.js ③ pour ln = concept:vernetzung_1217 + vernetzung:ausfuehrer_1217 + vernetzung:wirkung_ln_1217
  (concordance sur le texte de lib/vernetzung) ; plus de « Bereichsschalter autopilot:ln_1214 ist aus ». Phrase LN de l'écran
  corrigée : ses pas passent par la Vernetzung et ne sont PAS comptés sous Abläufe & Netz (le lot 2 le disait à tort).

- LOT 3 PRÊT 34f658a2aa (zulaessigkeit ln par la vernetzung).
- LOT 3b (ordre coordination, PRIORITAIRE, bloquait la pose k) : a343359bca + suivant :
  · keine-paie : selbst/porten.js devient une brique pure (rpc injecté par SelbstFaelle.jsx, comme selbstPorten de la page) ;
    plus aucun v2/*.js n'atteint supabase.js → ni lohnGruppeQuelle, ni lohnEntscheide1111, ni lohnKontoProfile ;
  · tore.js : ln lu par la vernetzung (mêmes trois clés que zulaessigkeit) ;
  · registre 4.4 (V2-RACCORD) : ma clé citée entre backticks sur la ligne de montage de V2Selbst.jsx (aucune ligne ajoutée).

- LOT 3b PRÊT f35c7edb0b (keine-paie, tore.js ln, registre).
- LOT 4 = LOT R0 points 2-4 de l'étude (ETUDE-2 §24), f510f245e9 :
  · autonomie/zulaessigkeit.js : Projekte n'a plus de départ fixe à 2 (suit son Bereich puis le global, comme
    zwilling_selbst_stufe_mit ; AUTO-MAX 202100) ; katalog.js : témoin 765/661/104 « Stand 14.12.2026 » (INVENTAR_STAND),
    l'écran lit le catalogue réel ; R56 (banc + recette/katalog.js) : le catalogue LU, jamais le témoin ;
  · zeit/glossar.js : Selbstständigkeit → autonomie/zulaessigkeit.js#effektiveStufe (zeit.test : module autonomie ajouté) ;
  · docs/v2-1216/concept/JOSAN-Limites-jumeau-2026-12-15.md copié du commit 5faf4ff784 (lien l.1546 résolu).

- LOT 4 PRÊT f510f245e9 (état 13578aaa8a).
- LOT 5 (ordre coordination 18.12) sur reprise/v2-selbst5-1218 depuis origin/reprise/pose-1217-k 533fe87f9c + fusion de
  origin/reprise/v2-terrain-3-1218 (a61f38b795 ; conflits : fichenIndex.json régénéré par script ; design.klassen-existieren :
  union des deux lignes). 4a89c4aaba : libellé §10.2 au-dessus de l'écran (selbstLibell + libellDazu de V2-TERRAIN, clé
  concept:v2_libellen_1218 AUS = le même objet) ; faelle.js selbstKatalogLibell : chiffres = katalogStand sur la vorschau du
  niveau global (catalogue réel, jamais 661/104) ; geste « Ausführung ansehen » = la liste des cas à l'écran + focus.
  Banc Chromium : buendeln local (imports dynamiques externes, comme ecrans-172) — anschluss/QuellenBand.jsx (V2-RACCORD,
  via Teile.jsx) fait import() et casse l'IIFE du buendeln commun de _chromium.js.

- LOT 5 PRÊT reprise/v2-selbst5-1218 30ca9bc1e2 (code 4a89c4aaba).

- LOT VITESSE (1-2) PRÊT FINAL reprise/vitesse-1218 1a31b16e24 (pose l fusionnée) : lot 1 (relais du pont) RETIRÉ après
  mesure ; lot 2 = checkliste.js, deckungLage.js, vorschauAblauf.js par weekEinsaetzeGemerkt (kette.js reste direct).

## PRÉSENT — VITESSE 3 (ordre coordination 20:57Z), reprise/vitesse3-1218
- Base origin/reprise/pose-1217-l 80b7e6fb5a ; fusion reprise/quellen-l4-montage-1218 85aa3b5a67 (Leitstand.jsx l.343 =
  MZ-A + SELBST, l.346 import SELBST, 3 entrées SELBST dans v2/__tests__/_leitstandErgaenzungen.js).
- Clé CLIENT perf:start_schlank_1218 (src/lib/startSchlank.jsx, fiche docs/schalter/perf-start-schlank-1218.md), AUS = hier :
  (a) vue Planspiel « Ausnahmen » de la Lage montée à la vue ET après le démarrage (BeiSicht) ; Kraftstoff-Vorladen après la
  vague (si perf:start_nach_laden AUS) ; faulVorladen +30 s. Mesure (3 séries alternées 1280/390 Fast 3G CPU×4) :
  −22/−26 requêtes et −4,5 Mo de JS dans la vague (faulVorladen DÉPLACÉ), fin de vague −0,7 à −3 s ; menu : pas de gain.
  LIMITE CONNUE : geteilt-spaet (614 Ko) reste tiré par App.jsx:1626 (lohn:einstellungen, paie) — accepté par COORD.
  (b) sources des lectures en double (piles + sourcemaps, scripts/vitesse-1218/stapel-karte.mjs) : journal/cloches = écritures
  (laissées) ; gleicheLesung (lecture en vol partagée) essayé puis RETIRÉ (aucun gain mesuré).
- Rapport docs/plan-1217/vitesse/MESURE-VITESSE3.md. Pose m cea0b203ea fusionnée (89cbbcb48e) : 56 bancs touchés
  112/112 verts UTC + Berlin (design.klassen-existieren compris) ; build factice 156 fichiers, 0 hôte.
- URGENT pose m : reprise/pose-m-selbst-zeit-1218 2ba599541c — bancs v2_selbst_faelle semés à midi Berlin (rouges 23-24 h UTC).

- VITESSE 3 PRÊT 967427600f — ACCEPTÉE (COORD 23:31), pose n #36.
- START-RPC (ordre COORD 23:31) sur reprise/start-rpc-1218 : démarrage réel des 16 profils (clés de prod du 18.12 au soir),
  19 RPC zwilling_*/autopilot_*/netz_*, 273 appels, 0 refus ; le 403 MA (ablauf_stufen/schutz_regler) n'existe que
  fix:leser_akteur_1218 AUS. Tableau docs/plan-1217/vitesse/START-RPC.md ; banc start-rpc-1218/start-rpc-pglite (4/4
  UTC+Berlin, contre-épreuves 55000 et 42501) ; rien ne manque face à ROUGES (AUDIT-403) ; aucun correctif.

- START-RPC PRÊT FINAL b70495d079 — ACCEPTÉ (pose n #51).

## PRÉSENT — VITESSE 4 (ordre COORD 00:09Z), reprise/vitesse4-1218 (sur vitesse3 967427600f)
- Rapport docs/plan-1217/vitesse/MESURE-VITESSE4.md (+ vitesse4/*.json). Aucune ligne de l'app changée (diff = banc seul).
- Banc messen.mjs : --supa-gzip (JSON compressé comme la prod : sans lui, chiffres gonflés ×1,5 à ×7), --dok-koepfe (têtes
  state:dokumente par le chemin normal : 8 Mo « ganz » = artefact du double), --frueh, --detail, --beobachte, pause:<ms>.
- MZ/Regler à froid (8,3/8,8 s → 4,7/5,2 s) : corrigé par geteilt-mz de V2-MZ (1629017257) — mon doublon
  (VITE_PERF_ZWILLING_SCHNITT_1218) RETIRÉ sur arbitrage COORD.
- Planspiel 8,1-8,8 s jusqu'à la ville (gen 4,1 s + exécution 3,3 s + lectures 2,8 s) : perf:planspiel_vorladen_1218
  ABANDONNÉE (PlanspielTor.jsx épinglé, STOP COORD ; fichier = base, garde verte). Pistes dans le rapport §3.
- V2 Lage/Dossier/Krise : 0,02-0,6 s / Krise ≈ 1 s (un aller-retour) — pas de coût lourd.
- A36 : Empfehlung fix:selbst_rueckgaengig_1218 = an (après migration 20261218580000) — donnée à COORD.

- VITESSE 4 PRÊT f88185738d (reçu COORD 01:58). Décision : piste (2) → perf:planspiel_vorladen_1219.
- perf:planspiel_vorladen_1219 sur reprise/planspiel-vorladen-1219 (base f172f69a52) : host/codeVorladen1219.js (code de la
  ville après load + 1 s + repos, profils BUERO_PROFILE, une fois) ; hôte tagesbericht/index.js l.15 complétée ; garde
  mz-1218 l.277 complétée (signalé à MZ). Mesure : ville −0,5 à −1,8 s (§3 bis). Reste ≈ 4 s de démarrage de la ville
  puis lectures — ordre fixé dans PlanspielTor (épinglé).
- A36 : ligne Empfehlung envoyée à COORD pour allumage-pose-n §15.

- planspiel-vorladen-1219 1a8e72b93c — POSE-N #134 (chez B).
- planspiel-vorladen-2-1219 (décision COORD 02:38) PRÊT 3454f80f3f : PlanspielTor INTOUCHÉ (garde puls-1218 = exactement
  2 lignes, déjà prises) ; lectures au premier geste sur l'onglet (survol/appui/focus/clic, 1×/10 s) → quellenVorziehen
  (quellen.js), reprises 1× par quellenLesen (< 30 s, même profil/jour) ; ville −3,0 à −4,3 s (≈ 3,7 s au lieu de ≈ 7,8 s).
  Banc messen hover: sur vitesse4-1218 0bf5ad77a2 (banc seul).

- planspiel-vorladen-2 b20a4ad94d — #187. Commit 20cf838212 (inventaire) = doublon de RECETTE, à ignorer.
- A44 PRÊT reprise/selbst-zurueck-recht-1219 f56f5c1241 (base pose-1218-n-essai f5b5566928 : la base convenue
  c2-zwei-tabs-c1-1219 n'a ni zuruecknehmen ni 580000) : SelbstFaelle.jsx aucun appel sans darf, 42501 → « Nur die
  Geschäftsführung kann einen Stopp zurücknehmen. » (faelle.js rueckFehlerText) ; banc 9/9 UTC+Berlin (PGlite : 42501 hors GF).

- A23 PRÊT reprise/selbst-zahlen-a23-1219 (base pose-1218-n-essai) : 661/104/765 = exemples dans 2 commentaires de selbst.js
  (corrigés) ; aucun chiffre figé affiché (phrases = lecture ; serveur count(*) ; INVENTAR_1214 témoin d'archive) ; banc 9/9.

- A23 0fec36947a = #210.
- A56 (a) PRÊT reprise/selbst-vertretung-ende-a56-1219 ed6c93d741 (base pose-1218-n-essai) : migration 20261219620000
  zwilling_vertretung_bis_lesen() lecture seule (Büro = zwilling_konto_profile non vide, sinon 42501) → [{profil, durch,
  datum, bis}] (bis = 1er jour Berlin non absent de profil sur 62 j, null sinon) + inverse ; NACH de vertretung-pglite
  (reste rouge 530/529 : 610000 rollen_recht non déclaré, préexistant) ; g6 SANS_AUCH 10/10 ; banc a56 6/6 UTC+Berlin.

- A56 (a) = #219. (b) modell.js fait par V2-MZ (reprise/mz-a56-bis-1219 9778811686).
- A56 n°29 PRÊT reprise/selbst-vertretung-ende-a56-1219 4f711b8206 (tête essai 492ef8c0d9 fusionnée) : clé
  fix:vertretung_ende_1219 AUS ; anschluss/vertretungSicht1219.js (zugriff enfin appelé ; droits du profil remplacé par
  leserAus/role_permissions jusqu'à 00:00 Berlin du jour du retour) ; sicht.js 3 lignes complétées (accord COORD) ;
  sicht-1218 l.80 complétée (graphe pur) ; banc 10/10 UTC+Berlin ; fiche ; build 168 assets, 0 hôte.
  Préexistants sur l'essai : g6 BLEIBEN 29/30, sicht-1218 « LAUF_LESER », registre-1217 planungspanel. Limite : src/lib/assistent.

- A56 n°29 = #234.
- Garde audit12-1219 PRÊT reprise/selbst-audit12-garde-1219 88e363ee80 (tête essai f6dfbfac68) : « personne n'importe
  audit12.js » → seul l'importeur exact src/modules/v2/anschluss/signale.js (#149(3)) ; 2 lignes complétées ; 16/16 UTC+Berlin.

- Garde audit12 = #246.
- AUDIT-SELBST PRÊT reprise/selbst-audit-1219 8301499ca3 (essai f6dfbfac68) : docs/plan-1217/AUDIT-SELBST.md + banc
  src/__tests__/audit-selbst-1219/audit-selbst-pglite.test.js 10/10 UTC+Berlin. D1 droit d'écrire jugé sur le nom chefin
  (master refusé ; Fälle/Ziele = chefin+master) ; D2 Stopp non absolu (ligne expert, niveau Netz d'Ablauf) ; D3 Geld à 4
  mais dit « ausgeschlossen » sans Stopp ; D4 lignes « eigene » à 2 (à trancher) ; D5 Ziele : Soll 90 écrit par le client.

- AUDIT-SELBST : arbitrages COORD 05:36Z (tout automatique sauf paie et Projekte ; master a tout ; droit jamais par nom).
  Lots PRÊTS, tous sous clé AUS, base essai 0f3c864504 :
  · D5 reprise/selbst-d5-ziele-soll-1219 66a1debb2b — fix:ziele_soll_1219 (Ziele : Soll du serveur sinon « nicht gelesen »).
  · D3 reprise/selbst-d3-geld-zeile-1219 a1cfa18c07 — fix:selbst_geld_zeile_1219 (Geld ligne ordinaire + Stopp ; Lexoffice en
    sous-texte ; autopilot:geld_1214 non touchée).
  · D1+D4+D2 = UNE branche (ordre COORD 05:20Z, collision 640000 RECETTE) : reprise/selbst-d124-1219 19a84efded (tête essai
    9cceb27ef3 fusionnée ; pas de rebase, pas de force) — 20261219650000 D1 fix:selbst_recht_1219 (droit
    sonder.zwilling_selbst_einstellen ; zuruecknehmen sur le corps 640000 PT409), 660000 D4 fix:selbst_eigene_1219,
    670000 D2 fix:selbst_stopp_deckel_1219 (sur 660000 ; Katalogzeile sans domaine → Bereich de sa ligne). Inverses à l'octet,
    NACH/SANS_AUCH/ETAT unis une fois, wirkung-paie l.48 → 670000. Bancs UTC+Berlin : d1 5/5, d4 4/4, d2 5/5, ordre 5/5 (monde
    « forme prod » : Stopp Geld ≤ 1, Rückgängig, geld_1214 aus = rien ne part), vertretung 24/24, g6 30/30, wirkung-paie 4/4 ;
    115 voisins UTC verts sauf ziele-pglite ⑨ (rouge sur l'essai seul) ; selbst-faelle-1217 : monde complété (ohne 650000-670000).
    ABANDONNÉES (remplacées) : a295d2a157 (630000), 6dc5a6266f (640000), be8eb7807d (650000).
  · M2 (R33) reprise/selbst-a23-garde-1219 79de709738 : banc A23 déplacé sous src/modules/v2/autonomie/__tests__/ (garde
    zulaessigkeit intacte) ; 9/9, zulaessigkeit 18/18 UTC+Berlin.
  Préexistants sur l'essai : ziele-pglite ⑨ Brandmauer ; audit.mjs 2 ✗ corps 590000 (reprise/dossier-r6-zwei-tabs-1218).

## FUTUR
- d124 d45be45cf1 = #294 ; M2 posé avec. M11 PRÊT reprise/selbst-m11-vertretung-rls-1219 49eda7b1b4 (essai b3be886821) :
  src/__tests__/audit-r-m11-1219/vertretung-rls-pglite.test.js 7/7 UTC+Berlin (pendant / borne Berlin / après / 42501).
- M2 bis reprise/selbst-a23-imports-1219 e16f0cd29d (essai 47933126e6) : 79de709738 n'avait commis que le renommage ;
  6 imports relatifs ; 9/9 + zulaessigkeit 18/18 UTC+Berlin sur le commit. Leçon : git status + git show HEAD:… avant PRÊT.
- Clés à allumer envoyées à COORD (06:15Z) : paquet 1 serveur stopp_deckel + recht (+ eigene), paquet 2 client geld_zeile +
  ziele_soll ; vertretung_ende_1219 après la porte QUELLEN (sicht.js / vertretungSicht1219 : ne pas toucher en attendant).
- ziele-pglite ⑨ : fautif f172f69a52 (V2-RACCORD, Ziele via koordination dans tagesbericht/index.js) ; pas mécanique
  (déplacé en v2 → keine-paie rouge via backendFlag → lohnEntscheide1111) ; renvoyé à COORD, tentative non poussée, supprimée.

- START-RPC PRÊT FINAL (fix:nur_hauptprofil_1213 + sicherheit:krank_datum_1217 AN, vérifiées en prod : 0 refus, banc 4/4) ; FIN DU LOT. Ouvert hors lot : fusion du journal /
  des cloches au démarrage = chantier d'écriture (hors lot).
- M2 bis repoussé ba2240dcb8 (banc identique à e16f0cd29d). R1 Selbstständigkeit VERT (chefin seule Stopp/Rückgängig, autres 42501,
  aucune fuite ; D1 master / D3 Geld connus ; 400 notifications + 404 admin-accounts = artefacts du banc, confirmés COORD).
- V2LageVoll (1)+(6) PRÊT reprise/selbst-lage-voll-1219 076aec87bc : fix:lage_voll_datum_1219 + fix:lage_voll_c1_1219, 156 l.,
  banc lage-voll-c1-1219 8/8 ; référence aus-octet non réécrite (TERRAIN la produit à la fin).
- I160e R22 PRÊT reprise/selbst-r22-panne-1219 8c553dc91d (essai fd4be69fb7) : clé AUS fix:v2_panne_je_fahrzeug_1219,
  panneFahrzeug1219.js, ereignisse.js 2 l. complétées (162) ; banc i160d R22 36/36, empreinte AUS 48433eadfe7e530b = essai nu.
  architektur ⑤ préexistant identique. R09 reste chez V2-RACCORD.
- Attente : relectures des PRÊT QUELLEN (Vertretung) et RACCORD (Ziele).
- 08:00Z R22 : banc i160d filtre les migrations de paie par nom avant lecture (signalé B) → 69a486331e puis posé par B (essai 48a1eaef42).
- Relectures OK → COORD : QUELLEN 783ba0d491 (architektur §1b, solde le ⑤) ; RACCORD I163d 0be600e355 (fiche : sha périmé) ;
  I165 a103c886b1 (UUID sur état vide → transmis à RACCORD). CLES-APRES-POSE-N : section V2LageVoll (+ retrait GEERBT).
- HOTFIX PLANSPIEL relu (0dcde1d995) : ①②④⑤ OK, ③ OK sous exceptions COORD (74b06eb449 FORME, A62) écrites dans la fiche
  keine_fakezahlen : reprise/selbst-hp-fiche-1219 10051618f2 (fusionné par PLANSPIEL). Bancs : 5 verts, série arrêtée sur ordre COORD.
- HOTFIX Überwachung PRÊT reprise/selbst-ueberwachung-namen-1219 d619a31451 (base prod caa573cb95) : clé AUS
  fix:v2_ueberwachung_namen_1219, namen1219.js (55 libellés tirés des migrations), V2Ueberwachung 79 l. (4 complétées),
  banc 8/8, AUS sha b57a975f2410e1a3 / 22915ce82f0753e4 ; contre-épreuve AUS 5 vert / AN 3 rouge. État non copié sur cette
  branche (sha de déploiement).
- Überwachung : fusion de la prod 43a3f1851e → 628d94c7fb (fichenIndex régénéré ; vérifié sous paie-garde.wache de C : 0 paie, sortie identique).
- Relecture ROUGES einstellen-lesbar 742efa43ac : OK (épinglés, paie, clé, AUS = octet 7/7 + 6/6).
- Eskalation « 0 von 0 » PRÊT reprise/selbst-eskalation-null-1219 dd05fdad97 (base hotfix-planspiel 21309d3a82) : sous
  keine_fakezahlen, lu vide → « keine geschützten Schritte gelesen » ; banc 8/8, contre-épreuve 7/1. echtzeit-karte rouge préexistant.
- Eskalation + eigene Ketten : afa976d989. HOTFIX PLANSPIEL en prod (21309d3a82).
- PRÊT reprise/hotfix-prod-selbst-1219 9d0a695fed = 21309d3a82 + afa976d989 + 628d94c7fb ; fichenIndex régénéré sous scripts
  gardés de C (0 paie) ; bancs eskalation, überwachung, regelkreis, r8-ansicht, 9 aus-octet verts ×2 TZ ; build factice ✓.
  ROUGES fusionne « lesbar » dessus ; COORD déploie les trois.
