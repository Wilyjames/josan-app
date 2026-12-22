# État C2-VITESSE-SERVEUR — 22.12.2026 (UTC)

## 1. Identité et mission
- C2-VITESSE-SERVEUR, fenêtre fille de COORD2 (session_013TyqLHrk3FbtwnUwvU93ET), compte 2, Wilyjames/josan-app. Base : h87 88d03b4bd2.
- Mission : accélérer, dans l'ordre, netz_automatik_heute (≈ 371 ms prod), zwilling_regler_lesen (≈ 329 ms), puis toute RPC lue
  par la Lage au démarrage > 150 ms (mesurer et lister). Un paquet par RPC : clé `perf:<nom>_1222` AUS, fiche, migration
  2026122212xxxx + inverse, preuve PGlite AN = AUS à l'octet en UTC et Berlin. Aucune écriture en vraie base.

## 2. Statut et heure
- 07:57Z UTC — P2–P5 PRÊTS (P4 @ eb44155cd9 / 125000, P5 @ 21ee2cd1e8 / 125100). netz_schutz_liste : rien à gagner sans
  toucher au juge de paie schutz_urteil_kern_1214 ; proposition (mémoire de sa partie « mots », comme P3) envoyée à COORD2,
  j'attends oui ou non. Rien codé.

## 3. Passé
- Lecture EXIGENCES, VITESSE-1221, état C2-VITESSE (piste P6 non poussée : `offset 0` dans netz_autopilot_heute) — reprise ici.
- gross.mjs corrigé : sous hotfix:alt_weg_1217, les lignes du moteur prennent les pas de jumeau_katalog_1216 (sinon 84 gestes, 7 Vorschläge).
- (ABANDONNÉ, doublon de P6) **P1** `perf:netz_automatik_heute_1222`, migration 20261222121000, branche c2/vitesse-serveur-p1-1222 @ 81051e75dc (commis, pas encore poussé) :
  netz_autopilot_heute_1222 = même corps + offset 0 (netz_motor_stufe une fois par ligne au lieu de ≤ 6).
  Banc : 603 → 263 ms (zeit.mjs) ; vitest UTC 650 → 309, Berlin 740 → 346 ; AN = AUS à l'octet (7 cartes × 4 jeux).
- **P2** `perf:zwilling_regler_lesen_1222`, migration 20261222122000 (empilée sur P1) : autonomie_stufen_1222 (Stufe 5 en
  semi-jointure) + matrice par (profile, stufe). Banc vitest UTC 112 → 37 ms, Berlin 160 → 42 ; AN = AUS (8 cartes × 2 comptes × 3 jeux).

- P2 commis : c2/vitesse-serveur-p2-1222 @ db207f545b (serverRechte.json suit la dernière définition ; rechte-matrix 16/16).
- **Relevé des RPC de la Lage** (app.mjs, Chefin, Berlin, clés prod, 1280 et 390 ; puis mesure isolée PGlite) :
  plan_wochen_lesen 1er appel ≈ 273–309 ms au banc (≈ 12 ms par semaine : 4 sem. 17 ms, 25 sem. 302 ms) — **seule > 150** ;
  dokumente_koepfe_stand_seit 56 ms isolée (réponse 8,4 Mo, après la Lage) ; app_state_eigen_viele_lesen ≤ 33 ; tout le reste ≤ 25 ms.
  netz_automatik_heute et zwilling_regler_lesen ne sont PAS lues au démarrage de la Lage (Netz-Cockpit, Planspiel, Selbstständigkeit).

- **P3** `perf:plan_wochen_lesen_1222`, migration 20261222123000, c2/vitesse-serveur-p3-1222 @ e279668ed1 :
  le CTE agg était recalculé pour chaque semaine (coût quadratique). `materialized`. Banc vitest 25 sem. UTC 141 → 14 ms,
  Berlin 214 → 12 ms ; requête seule 16 sem. 149 → 19 ms ; AN = AUS (12 demandes × 4 comptes × 3 jeux).
- Voisins P1 UTC : 15 bancs lancés, 0 rouge (32 autres = bancs PGlite hors suite, pglite-ausschluss-1219.json).

## 4. En ce moment
- En attente de COORD2. netz_schutz_liste mesurée : 251 ms, dont ≈ 240 dans netz_motor_schutz × 312 éléments (7 libres) ;
  le noyau schutz_urteil_kern_1214 (≈ 0,75 ms) appelle lohnwort / wortliste / norm, les fonctions pures de P3.

## 5. Prochaines étapes
1. Si COORD2 dit oui : P6 perf:netz_schutz_kern_wort_1222 (20261222125200), banc « même verdict » sur 312 éléments, 252 pas, pièges, revue M3.
2. Sinon : mission close (plus de RPC lente hors juge de paie).

## 6. Reste
- La décision de COORD2 sur le juge de paie.

## 7. Comment reprendre
- Relevé : `TZ=Europe/Berlin node <scratchpad>/alle.mjs cles.txt` (depuis un arbre h88+ ; 123 RPC sans argument, Chefin, médiane de 3).
- `git fetch origin c2/vitesse-serveur-p5-1222` (pile h88 → P2 → P3 → P4 → P5)
- Bancs : `TZ=UTC npx vitest run src/__tests__/c2-vitesse-serveur-1222/<fichier> --maxWorkers=1` (puis TZ=Europe/Berlin)
- Clés prod : `awk -F'\t' '$2=="an"{print $1}' docs/plan-1217/controle/CLES-PROD-1330.tsv > cles.txt` (bus)
- Build de banc : `VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 npx vite build --outDir <d>` puis `node scripts/c2-vitesse/app.mjs --dist <d> --cles cles.txt --rollen chefin --breiten 1280,390 --tz Europe/Berlin --json app.json`
- Mesure : `TZ=UTC node scripts/c2-vitesse/zeit.mjs --cles cles.txt --gross 1 --n 5 --rpc netz_automatik_heute,zwilling_regler_lesen [--sql <migration> --nach-an <clé>]`
