# État V2-SELBST (fenêtre V2-SELBST, session_016ocQJZ6TZzFfqxxtqqzf8L) — branche reprise/v2-selbst-1217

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

## PRÉSENT — LOT 3 PRÊT
- 22 fichiers v2 (autonomie, selbst, et ceux qui importent l'autonomie), UTC ET Berlin : 21 verts ; 1 ROUGE HÉRITÉ
  v2/zeit/__tests__/zeit.test.js (1/33 « aucun fichier hors v2 n'importe v2 ») : design.klassen-existieren.test.js et
  lib/assistent/wissen/stellen.js importent v2 DÉJÀ sur pose-1217-k (non touchés ici, hors périmètre).
  Nouveau : zulaessigkeit-ln-vernetzung-1218 7/7 ; zulaessigkeit 17/17 ; selbst-faelle 28/28 ; selbst-faelle-chromium 4/4.
- Build factice 139 assets, 0 hôte.

## FUTUR
- Signalé, non fait : v2/ausfuehrung/tore.js lit aussi autopilot:ln_1214 de façon générique (même confusion possible) ;
  compter les dossiers LN de la Vernetzung dans v2_selbst_faelle (ordres du Zwilling) ; le rouge zeit.test (garde v2).
