# État V2-SELBST (fenêtre V2-SELBST, session_016ocQJZ6TZzFfqxxtqqzf8L) — branche reprise/vitesse-1218 (avant : reprise/v2-selbst5-1218)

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

## PRÉSENT — LOT VITESSE (ordre coordination 18.12, Chefin « ultra rapide, surtout au démarrage »), reprise/vitesse-1218
- Base origin/reprise/pose-1217-k 104d32ce51. Bancs : scripts/vitesse-1218/ (messen.mjs = build réel, double PGlite servi en
  HTTP, CPU x4 + Fast 3G, 390/1280, 275 clés de prod ; analyse/graphe/schnitte = ce qui entre dans le démarrage).
- MESURE-AVANT.md écrit (docs/plan-1217/vitesse/) : connexion interactive 36-40 s, menu 6,2-6,8 s, calme 126 s, 317-323
  requêtes (158 vraies + 158 pré-vols CORS), écrans jamais calmes sous Fast 3G.
- Lot 1 (JS du démarrage) en tests : relais pontLaden.js (pont.js, clé AUS en prod, hors du démarrage : -241 Ko gz) ; bande
  Zwilling + hôtes f5b à la demande par redirection au BUILD (VITE_PERF_VITESSE_1218, build-schalter.json ; App.jsx intouché) ;
  après connexion 3815 -> 3524 Ko gz. Banc même résultat src/__tests__/vitesse-1218/faul-hosts.test.jsx 12/12.
- Ensuite : mesure APRÈS lot 1, PRÊT ; lot 2 = requêtes (lectures en double simultanées plan_wochen/kv_zeilen/app_state_eigen,
  écritures du jumeau au démarrage).

## FUTUR
- Envoyer LOT 5 PRÊT à la coordination. Reste (étude) : R0 point 5, compter les dossiers LN de la Vernetzung.
