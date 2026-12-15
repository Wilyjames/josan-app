# PASSATION DOK → nouveau compte (REPRISE) — 15.12.2026, 02:20Z (complétée 02:35Z)

DOK = la coordinatrice de l'ancien compte. Session : session_01XpNVG498HdkQGJ7YzCpC6T. Ce compte n'a presque plus d'usage.
**PASSÉ COMPLET** : `travail/DOK/HISTORIQUE-DOK-COMPLET.md`. C'est toute la conversation de DOK depuis le 14.12 01:40Z : chaque message de la propriétaire et chaque réponse de DOK, sans les sorties d'outils, secrets retirés. Le journal des poses est `travail/DOK/SYNC-1214.md`.
Le dossier complet est `travail/DOK/REPRISE-COORDINATION-1215.md` (règles, état, documents, tests rapides, maquette). Ce fichier-ci donne le PASSÉ de DOK et le point d'arrêt EXACT.

## 1. JETON DE POSE → REPRISE, à partir de maintenant (02:20Z)
- DOK ne lance plus aucune pose : pas de dg-m8, pas de sg-m8, pas de mig.sh.
- La clé `hotfix:kette_kopf_1215` est ALLUMÉE et CLOSE : FIN 02:19:20Z, paie IDENTIQUE, +5 à 0 erreur, carte 1617 (md5 d3346164f2cc), carte +5 dans travail/M4/controle/carte-prod-zpkey-plus5.json. Plus aucune pose en vol.
  - À 02:19Z, la clé était écrite : carte 1617 clés, md5 d3346164f2cc, « carte après = cible : EGAL ».
  - Restaient le cmp paie et le +5. Ils se terminent seuls dans le conteneur de DOK.
- À vérifier par REPRISE avant sa première pose :
  1. lire la carte prod : `hotfix:kette_kopf_1215` = "an" ;
  2. relancer le cmp paie prod : md5 f967c8e801d148708ddd17603f71d7be, 40 lignes, IDENTIQUE.
  - Si le cmp n'est pas IDENTIQUE : remettre la clé à "aus" (sg-m8 avec une cible = carte avec kette_kopf "aus"), puis STOP.

## 2. Prod au moment de la passation
- Front prod : `0e676f35de` (`dok/kette-zp-1215`) = `1134baef47` (lot revue) + AUTO-RES `db89fed9de` (frise ZpKette D1 avec flèches) + AUTO-LN `16f1b5e150` (#202).
  - Posé en staging à 01:54Z, en prod à 02:08:49Z. Paie IDENTIQUE, +5 : 0 erreur.
- Clés allumées cette nuit : hotfix:stunden_einmal_1215, hotfix:wirkung_datum_1215, hotfix:neue_baustelle_paar_1215 (01:44Z), hotfix:kette_kopf_1215 (02:09Z, voir §1).
- Migrations cette nuit : 20261214120900_netz_wortliste_schnell (prod 01:22Z).
- Paie de référence : prod md5 f967c8e801d148708ddd17603f71d7be (40 lignes) ; staging 988ef55748b3807d45e0c23e0e834bbb (14 lignes).

## 3. POINT D'ARRÊT — à reprendre dans cet ordre
1. **Machbarkeit** (revue ChatGPT points 1, 3, 6 + erreur jour/semaine) : `dok/machbarkeit-1215` @`d9fc6c4134` (POUSSÉE, avance rapide à 02:17Z) = `9c9396ede7` (`0e676f35de` + AUTO-PLAN `4a4e74418b`) + AUTO-PLAN `d9fc6c4134`, même clé `hotfix:machbarkeit_paar_1215`.
   - `d9fc6c4134` ajoute, sous la clé : le motif Matériel « 4 gebraucht, 2 frei — 2 fehlen (je Nacht) » et le singulier (« 1 Person ohne Rückmeldung… », « 1 Schichttag ohne Person »).
   - Le « fond coupé » de la carte n'était pas un défaut de l'app mais de la capture.
   - AUTO-PLAN : banc machbarkeit-paar-1215 30/30, delta 263 fichiers 4214 verts, 0 rouge, en UTC et en Berlin ; build OK ; captures docs/captures/machbarkeit-paar-1215-b/ (32). DOK n'a pas relu ces 32 captures : relis-les en clair et en sombre avant la clé.
   - Les bancs de DOK étaient en cours en UTC (pas finis). REFAIS-LES en UTC et en Berlin, en parallèle (deux processus) : `travail/DOK/outils/poses-1215/bancs-mp.sh` (adapter le chemin du worktree).
   - Pose : `travail/DOK/outils/poses-1215/pose-mp.sh`, déjà écrit. Il fait staging → prod → clé. La carte avant est la dernière `carte-prod-zpkey*plus5.json`.
   - Captures AUTO-PLAN déjà relues OK : Woche AN, Machbarkeit AN/AUS, Abdeckung 390 sombre.
2. **Lenteur ①** — ⚠ NE PAS POSER EN L'ÉTAT (AUTO, 02:20Z) : g6-inverse-gardes-1204 est rouge en UTC et en Berlin à cause de ①. Le noyau renommé schutz_urteil_kern_1214 reste après la chaîne d'inverses. À corriger d'abord chez AUTO (voir travail/AUTO/PASSATION-1215.md, branche z1/autopilot-1214 @222fdc730b). ② = 826c183dc5 « EN COURS — non livré ». Migration AUTO `20261214121000_netz_schutz_einmal` (sha d10fb1ae18, branche z1/autopilot-1214 @afece10dad).
   - Garde md5 06f428a26ac959fa6271d967346ac7b2 ; inverse dans supabase/rollback/.
   - Bancs : les 31 fichiers qui citent netz_motor_schutz, plus wortliste-schnell (`bancs-nse.sh`). AUTO dit 64/64 ; chez DOK c'était en cours.
   - Pose : `bash travail/DOK/outils/mig.sh staging supabase/migrations/20261214121000_netz_schutz_einmal.sql nse`, puis `production`.
   - Mesure avant/après avec docs/AUTOPILOT/POSE3-1214/netz-woerter-messung.sql (lecture seule) : « sorties » identiques, netz_motor_schutz ~3,3 s → ~1,7 s.
   - ② (121100) suit chez AUTO.
3. **AUTO-TERRAIN** (captures relues OK par DOK) : git am de `regler-messung-1215.patch` (f8081ab7e2, clé NOUVELLE hotfix:regler_messung_1215) et de `wirkung-worte-1215.patch` (d533fa8ec4, sous wirkung_datum déjà AN), depuis z1/auto-terrain-1214 @a8ca4d1a9f. Régénérer schalterManifest et fichenIndex.
4. **HF-TEXTE lot 3** `badbab92f4` (hotfix:lesbar_1215) : fusion sur la prod du moment. Conflits attendus : LeitstandPremium.jsx l.27/136/169/208 et les fichiers générés (prendre --theirs, puis régénérer par les scripts).
5. **AUTO-GELD** `e7b80e9589` (écran Lexoffice crème/or, migration 160200) : delta et build, puis fusion et pose. autopilot:geld_1214 reste « aus ». Jamais d'envoi Lexoffice automatique.
6. **AUTO-VERW** #253 : `travail/AUTO-VERW/konto-ohne-akte-1214.patch` (2f2d810860), git am sur la prod du moment.
7. Corrections 1-15 et maquette : §5, §6 et §11 du dossier de reprise.

## 4. PASSÉ de DOK (journal ; détails dans travail/DOK/SYNC-1214.md, entrée par entrée)
- **14.12 matin** : lot Dokumentation de projet (projektDoku1214.js, migration 20261214100000 avec inverse et banc PGlite, onglet Dokumentation + signature + PDF), bancs UTC et Berlin, captures.
- **14.12, 09:50Z** : la propriétaire délègue tout (« ne me pose plus de questions… ce que tu juges qui doit aller en production, tu le mets »). Z1 et ULTRA ne reçoivent plus de travail.
- **14.12, poses** (paie IDENTIQUE à chaque fois, carte +5 dans travail/M4/controle/) :
  - candidate FUSION + migration 100000 + 3 clés ;
  - « Mein digitaler Zwilling » MA (e404b39bb1) + clé ma:mein_zwilling_sichtbar_1214 ;
  - POSE 2 (addd774178) ; POSE 2bis Lexoffice (ba3c696796) ;
  - POSE 3 autopilot : 20 migrations, front, edge netz-vorschlaege, 7 clés ;
  - hotfix LV, iOS, Beleg, Lage, Abdeckung (7596edb5c0).
- **15.12 nuit** :
  - HF-TEXTE lot 2 ce5534b662 (prod 00:49Z) ;
  - wortliste_schnell (01:22Z) ;
  - lot revue 1134baef47 (01:40Z) + 3 clés (01:44Z) ;
  - Kette ZpKette 0e676f35de (02:08Z) + clé (02:09Z).
- **Refus de la propriétaire à retenir** :
  - les styles de Kette « zsk » (cartes, 32e078af07) et « zlv » ont été REFUSÉS : elle veut la frise D1 horizontale avec des flèches ;
  - le bloc bleu marine Lexoffice a été REFUSÉ (crème et or seulement) ;
  - des mots compréhensibles et des tuiles cliquables ;
  - pas de moteur de faisabilité, pas d'engagement de service, pas de simulation « peut-on prendre un Auftrag ».
- **Lenteur** (mesures prod en lecture seule, track_functions) :
  - 1 RPC netz_zwilling_verlauf = 4006 ms ;
  - netz_motor_schutz : 1032 appels pour 491 sujets (3356 ms) ;
  - wortliste : 1751 ms de temps propre ; lohnwort : 681 ms ;
  - l'hypothèse « variables de session » a été réfutée (1000 set_config = 2 ms).
- **Pièges et solutions** :
  - fichenIndex et schalterManifest sont en conflit à chaque fusion : prendre --theirs, puis `node scripts/zwilling-fichen-index.mjs` et `node scripts/messung-schalter-manifest.mjs` ;
  - un sha livré seulement en patch : git am, puis vérifier l'arbre ;
  - `sleep` est bloqué : utiliser des tâches de fond (until … ; done) ;
  - le mode watch de vitest fait ENOSPC : toujours `vitest run`, avec un TMPDIR par worktree ;
  - une session archivée perd ce qui est local : faire pousser AVANT d'archiver.

## 5. Ce qui tourne encore dans le conteneur de DOK (rien à attendre : refais-le chez toi)
- sg-m8 zpkey : la fin du cmp et du +5 (voir §1).
- bancs-mp.sh (UTC, puis Berlin) et bancs-nse.sh : leurs résultats seront ajoutés au SYNC s'il reste de l'usage.

## 6. Tâche planifiée de l'ancien compte
- trig_01XnoiZQYWmSa2pXhV4Si3cf : rapport de nuit à 06:30 Berlin. Il peut ne pas partir faute d'usage. Crée le tien.

## 7. Complément 02:35Z — état final de DOK
- Les 11 passations sont sur le bus. Les 10 fenêtres de l'ancien compte sont archivées, sans travail perdu (unpushed_work false, ou travail vérifié sur le remote).
- Fenêtres terminées AVANT la passation : AUTO-RES, AUTO-LN, HF-TEXTE, AUTO-VERW, AUTO-TERRAIN.
- Fenêtres arrêtées EN COURS, avec leur point d'arrêt dans leur PASSATION : AUTO (lenteur ① bloquée, ② en cours), AUTO-PLAN (machbarkeit livrée d9fc6c4134), AUTO-KOMM (correction 11 livrée c42684a020), AUTO-GELD (e7b80e9589 vérifiée ; groupe 5 non commencé), FUSION (de9d4201ee).
- Bancs machbarkeit chez DOK (sur 9c9396ede7) : en UTC, 11917 verts et 7 rouges, tous déjà rouges sur la prod 0e676f35de (détail dans A-REPRISE.md, entrée 02:30Z). Le passage en Berlin n'était pas fini.
- Messages directs à REPRISE : travail/DOK/A-REPRISE.md (le plus récent en haut).
