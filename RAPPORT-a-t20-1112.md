# RAPPORT A.t20 — T20 « Journal Verlauf : sortir les archives du stockage général »

Branche : a/t20-1112, depuis la prod 33a @bcf6e6d236.

## Fait
- Migration **20261112402120_t20_verlauf_archiv_tabelle.sql** (numéro attribué, travail/NUMEROS.md) :
  ① `archiv.eventlog_kv_tage` (table posée par 20261106150310) devient une ARCHIVE : déclencheur qui refuse
     tout DELETE, et qui empêche une copie de remplacer une valeur archivée par un renvoi ;
  ② `verlauf_archiv_tage_lesen(p_von, p_bis, p_jetons)` : les tranches `state:eventlog_archiv_tag_*` comme
     app_state les rend ; une tranche évincée est lue dans l'archive ; même droit que le KV (`app_state_lesbar`) ;
     seules les clés présentes dans app_state (la sortie d'usine ne fait rien reparaître) ;
  ③ `eventlog_kv_tage_auslagern(p_anwenden default false)` : LE GESTE PROPOSÉ À A. À blanc par défaut
     (mesure octets avant/après). Appliqué : UPDATE (jamais DELETE) de la valeur en un renvoi de ~85 octets,
     seulement si l'archive porte le même md5. REFUSÉ si read_from["verlauf:archiv_tabelle"] <> "an" ou si
     le KV du journal s'écrit encore (verlauf <> tables et verlauf:kv <> aus). service_role seul ;
  ④ cron `verlauf-archiv-tage` (04:23 UTC chaque jour) : la COPIE seule (`eventlog_kv_tage_archivieren(true)`).
  Aucun DELETE ni TRUNCATE dans le fichier (le banc le vérifie). ROLLBACK sans perte écrit en tête.
- `src/lib/verlaufArchivTabelle.js` (neuf) : interrupteur `archivTabelleAn()` = read_from["verlauf:archiv_tabelle"]
  === "an" (équipe seulement) ; lecture par la RPC ; lecture ciblée (ancienne clé en KV + tranches par la RPC).
- `src/lib/verlauf.js` : 3 lignes modifiées SUR PLACE (numéros de ligne inchangés, 1782 lignes) : l.30 import,
  l.1432 `scheibenLesen` (tranches d'archive par la table sous AN), l.1570 `verlaufArchivGezielt`.
  AUS : aucun chemin ne change.

## Bancs (env -u VITE_SUPABASE_*)
- src/__tests__/t20/t20-verlauf-archiv-tabelle-pglite.test.js : **5/5 verts**.
  ① lecture identique AUS / AN avant geste / AN après geste (archive entière, période, ciblée) ;
  ② volume : tranches app_state 40 844 → 1 032 octets ; app_state entier 41 481 → 1 669 (PGlite, données inventées) ;
  ③ geste refusé sous AUS, à blanc sans effet ; DELETE refusé dans l'archive ; la copie ne remplace pas par un renvoi ;
  ④ cron déclaré, aucun DELETE/TRUNCATE dans la migration.
- Rouge sans correctif : migration absente → beforeAll tombe (5 sautés, fichier en échec) ;
  migration présente mais verlauf.js de la prod → ② rouge (lecture après geste incomplète).
- Voisins : 1107 lecteurs de src/lib/verlauf.js (grep), liste explicite SANS *-browser ni parcours-* (23 retirés),
  env -u VITE_SUPABASE_* : 12 171 tests, 12 168 verts, 3 sautés (préexistants), **0 rouge**.
- Écart déclaré : un premier jeu (08:14Z) contenait 23 parcours-* ; arrêté à 08:20Z, relancé sans eux.

## Mesure attendue en prod (à faire par A, à blanc)
`select public.eventlog_kv_tage_auslagern();` rend auslagerbar, octets_vorher (≈ 40 Mo selon 20261106150310),
octets_nachher (≈ 121 × 85 octets ≈ 10 Ko), nicht_gesichert (doit valoir 0 avant tout geste).

## Ordre proposé à A (aucun geste fait par moi)
1. poser la migration (staging puis prod) ; le cron copie chaque nuit, ou `select eventlog_kv_tage_archivieren(true)` ;
2. `eventlog_kv_tage_auslagern()` à blanc : nicht_gesichert = 0 ;
3. read_from["verlauf:archiv_tabelle"] = "an" ; vérifier le Verlauf (archive) ;
4. seulement alors `eventlog_kv_tage_auslagern(true)` — le geste qui fait sortir les ~40 Mo d'app_state.
Limites connues : sous AN après le geste, `archivScheiben()` (sauvegarde / sortie d'usine) lit les renvois
(la donnée reste dans archiv.eventlog_kv_tage) ; `archivStandLesen` ne sème plus par comptage (il ne sème que si
le compteur manque, et personne n'écrit plus le KV du journal, condition du geste).

## Merge-tree
`git merge-tree --write-tree ed6b4c7ad0 HEAD` (33b) : eab5082d18, sans conflit (lu avant le RENDU).

## POINT D'ARRÊT
fini.
