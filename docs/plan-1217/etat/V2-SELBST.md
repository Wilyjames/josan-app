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

## PRÉSENT — LOT 1 PRÊT (rapporté à la coordination)
- Bancs, UTC ET Europe/Berlin, un fichier à la fois, --maxWorkers=1, contrôle grep -E 'failed|:: *$' = vide (0 rouge) :
  selbst-faelle-1217 27/27 · selbst-faelle-1217-pglite 5/5 · selbst-faelle-1217-chromium 4/4 · krise-selbst-1217 22/22 ·
  ecrans-172-1217 24/24 · vergleich-1217 15/15 · ecrans-172-1217-chromium 4/4 · design.klassen-existieren 7/7 ·
  f2b-leitstand-1213 16/16 · vertretung-pglite 24/24 · automatik-alle-1216-pglite 6/6.
- Build factice : 139 assets (≤ 400), 0 hôte prod/staging dans dist.
- À FAIRE PAR LA COORDINATION (pas par moi) : poser 20261218150000_v2_selbst_faelle.sql (staging → prod ; inverse
  supabase/rollback/20261218150000_v2_selbst_faelle_inverse.sql) ; clé concept:v2_selbst_faelle_1217 reste AUS jusqu'à la
  porte visuelle (elle n'agit qu'avec concept:v2_ecran_selbst_1217 AN). Fichier partagé touché : V2Selbst.jsx (fenêtre V2),
  1 ligne complétée + 1 import en bas.

## FUTUR
- Rien d'autre d'assigné. Pistes (non faites) : sources par dossier pour Leistungsnachweise / Ressources / Verwaltung
  (aujourd'hui « nicht gemessen ») ; « beantwortet » pour Planung/Terrain/Kommunikation (aucune trace de réponse).
