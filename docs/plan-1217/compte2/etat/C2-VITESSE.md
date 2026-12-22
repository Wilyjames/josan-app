# État C2-VITESSE — 22.12.2026 06:26Z UTC

## 1. Identité / mission
- **Nom** : C2-VITESSE, fenêtre fille de COORD2 (session COORD2 `session_013TyqLHrk3FbtwnUwvU93ET`).
- **Ma session** : `session_013TyqLHVYpwRigL3Fjgvi3G`.
- **Compte et dépôt** : compte 2, Wilyjames/josan-app.
- **Base de travail** :
  - P1 sur h81 36289ec230 ; P2/P3 sur h84 bf11e21aad ; P4/P5 sur h85 59a908adc3.
  - P4 est entré dans h88, avec VITE_PERF_CSS_KRITISCH_1221=an (COORD2, 04:25Z).
- **Mission reçue** (texte de l'ordre) :
  « Améliorer la rapidité du serveur et de l'app. D'abord mesurer, ensuite corriger ce qui est lent. Ne rien promettre sans
  chiffres avant/après.
  1. Serveur : les RPC lentes en prod (zwilling_selbststaendigkeit_lesen ≈ 1390 ms, netz_eskalation_lesen ≈ 1011,
     zwilling_autonomie_einheitlich ≈ 556, netz_automatik_heute ≈ 371, zwilling_regler_lesen ≈ 329). Trouver la cause en
     PGlite (monde inventé réaliste), migration idempotente + inverse, prouvée (même octet, temps avant/après).
  2. App : mesurer le démarrage et la Lage (390 et 1280), corriger sous une clé perf:…_1221 AUS + fiche docs/schalter.
  3. Relevé avant/après dans docs/plan-1217/compte2/VITESSE-1221.md. »
- **Règles** :
  - aucun test n'écrit en vraie base ; COORD2 pose les migrations ;
  - jamais de vrai nom ni de montant réel ; pas de <select>, pas de px sauf 1px ;
  - pas de git add -A, stash, --no-verify, force-push, PR, rebase ;
  - commits avec `git -c user.name=COMPTE2 -c user.email=compte2@bus commit` ;
  - chaque test lancé seul avec --maxWorkers=1, en UTC et en Berlin ;
  - à chaque lot : lot_fini → CONTROLE-OK, puis ligne PRÊT, puis send_message @parent.
- **Ordres suivants de COORD2** :
  - 01:44Z (A) découpage puis (B) mémo du juge ;
  - 02:33Z les trois leviers app ;
  - 02:48Z l'ordre ③ → ② → ① ;
  - 04:25Z chercher plus large pour le froid : ce qui, dans la coque d'App (repositories, logique), peut se charger après la Lage ;
  - état toutes les 10 min, avec 7 rubriques.

## 2. Statut + heure
06:26Z UTC — **P10 brotli-11 PRÊT** (c2/vitesse-p10-1221 @ 9ecd314d862, CONTROLE-OK) : froid 390 4,74 → 4,26 s, 1280 4,34 → 3,45 s au banc. Ensuite : le découpage de fond de la coque d'App (accord COORD2 04:26Z), en commençant par l'étude chiffrée.

## 3. Passé (fait)
- P1 `perf:zwilling_satz_1221` (serveur) : selbststaendigkeit 538 → 85 ms, einheitlich 326 → 109 ms. Posé dans h84.
- P2 : SQL ohne_deckel dans supabase/migrations, avec son inverse. PRÊT 02:30Z.
- P3 `perf:netz_wort_memo_1221` : netz_eskalation_lesen 716 → 270 ms. PRÊT 03:40Z, entre dans h86.
- Mesures app (390, Chefin, Berlin) :
  - à froid (CPU×4, 9000 kbit, 60 ms) : Lage 5,5–6,8 s, limitée par le réseau (≈ 5,9 Mo gzip de JS avant la Lage) ;
  - précharger les morceaux tardifs dès le clic est PIRE (7–8 s) ;
  - avec cache (CPU×4, réseau rapide) : 3,3–4,3 s.
- **P4 `perf:css_kritisch_1221`** (clé de build `VITE_PERF_CSS_KRITISCH_1221`, AUS), branche `c2/vitesse-p4-1221` @ 5ea12c502c (base h85), poussée :
  - Le premier écran reçoit une feuille critique de 1 315 règles (≈ 180 Ko de texte), au lieu de la feuille entière (21 700 règles, 2,44 Mo, qui devient un morceau à part, chargé par import()).
  - La feuille entière la remplace ensuite dans le même <style> : à l'écran + creux, à la première touche, ou au plus tard après 2,5 s.
  - AUS : dist identique à h85 (diff -rq).
  - Preuve navigateur : styles calculés feuille critique = feuille entière, 0 différence sur **45/45 écrans** (15 rôles Büro × 390/820/1280).
  - Banc vitest 18/18 UTC+Berlin. Voisins 32 fichiers UTC+Berlin verts, sauf verw-c-sondes.rouge (rouge aussi sur h85 : il exige SONDES_DIST).
  - Garde fermeture vite.config (R9) verte.
  - Essai : Lage avec cache 3,5 → 3,05 s (médianes).

- **P6** c2/vitesse-p6-1221 @ e615c83b5e1 (base h87), CONTROLE-OK, PRÊT 04:51Z. Migration 20261222120000 + inverse. netz_automatik_heute 329 → 174 ms, même sha.

- **P10** `perf:brotli_1221` c2/vitesse-p10-1221 @ 9ecd314d862 (base h88), CONTROLE-OK, PRÊT. Build .br (q11) + porte assets-tor, deux clés AUS.
- Outils de banc : c2/vitesse-p9-1221 @ 06e3e0c7f7c (non livré comme lot, en attente de COORD2).

## 4. En ce moment
- Rien de non commis. Worktree /home/user/josan-app sur c2/vitesse-p10-1221.

### Pour C2-VITESSE-SERVEUR — la méthode PGlite (demande COORD2 04:26Z)
- **Monde** : `scripts/r33/boot-bank/welt.mjs` grossi par `scripts/c2-vitesse/gross.mjs` (`weltGross(W, f)`), données inventées. Depuis h85, `hotfix:alt_weg_1217` refuse les lignes moteur des anciens Abläufe : gross.mjs (version P6) prend les pas de `jumeau_katalog_1216`. Clés de prod : `scratchpad/cles-prod.txt` (une par ligne).
- **Temps** : `node scripts/c2-vitesse/zeit.mjs --cles <f> --rpc a,b --n 7 [--sql <migration>] [--nach-an <clé>] [--json]` → médiane, min, max et sha256 du résultat (la preuve « même octet »).
- **Morceaux SQL** : `node scripts/c2-vitesse/teile.mjs --cles f --q "sql" …` ; `--def f1,f2` écrit les définitions.
- **Pièges vus** :
  - les fonctions SECURITY DEFINER ne sont jamais en ligne ;
  - `cross join lateral (select f(…) s)` est aplati, donc f() est recopié à chaque `s ->> …` (P6) : `offset 0` comme barrière ;
  - `count(*)` sur une fonction stable peut sauter l'appel (mesurer avec `sum(length(x::text))`) ;
  - le cache par appel dans une transaction (P3, `perf:netz_wort_memo_1221`).
- **Livraison serveur** :
  - migration idempotente avec garde `perf_…_an()` (read_from) et corps AUS identique à l'octet ;
  - inverse dans `supabase/rollback/` ;
  - ajout à la liste NACH de `vertretung-pglite.test.js`, à sa place triée et sur la même ligne ;
  - test PGlite : ① AN = AUS sur 8 cartes, ② le banc compare quelque chose, ③ AN plus rapide, ④ rejeu ×2 et inverse ×2.
- **Déjà fait** : P1 (selbststaendigkeit, einheitlich), P3 (eskalation), P6 (netz_automatik_heute). Le reste (zwilling_regler_lesen…) est à toi.

## 5. Prochaines étapes
1. Découpage de fond de la coque d'App (accord COORD2 04:26Z), par petits paquets sous clé de build AUS, avec mesure à froid et avec cache, et preuve de styles et rendus identiques. On commence par ce qui pèse le plus.
   - Leçons de P7 et P8 : un module sorti de la coque ne doit pas retomber dans un morceau que la Lage charge (geteilt-spaet, geteilt-mz).
   - Étape 1 : étude chiffrée de ce que la Lage exige vraiment, à partir de la couverture et du graphe h88.

## 6. Reste
- P5, P6.
- netz_automatik_heute et zwilling_regler_lesen : non traités.
- À froid sur 9 Mbit, < 3 s n'est pas atteignable avec ces leviers seuls.

## 7. Comment reprendre
- Branche P4 : `git fetch origin c2/vitesse-p4-1221`. Builds de banc : `scratchpad/bauen.sh <outDir> [VITE_…=an]` (double bank.supabase.co, aucun hôte réel).
- Mesure : `node scripts/c2-vitesse/app.mjs --dist <dist> --cles <clés prod> --breiten 390 --tz Europe/Berlin --drossel 4,9000,60 --laeufe 3`.
- Liste critique : `node scripts/c2-vitesse/css-kritisch.mjs --pruefen` (0 = à jour). Si la feuille a changé : `--erneuern`.
- Preuve : `app.mjs --css-pruefen scripts/lib/css-kritisch-1221.gen.json`. Couverture : `app.mjs --css-nutzung <dossier>/c.json`.

## Pièges connus
- Un pgrep -f dont le motif figure dans sa propre ligne de commande s'attend lui-même.
- Les comptes Mitarbeiter n'emploient pas la feuille de l'app (MaSchlank a la sienne).
- La couverture Chromium (ruleUsage) oublie des règles : on prend aussi les règles qui touchent un élément (querySelector dans la page).
- La fermeture de vite.config.js interdit import() calculé et process.env pris comme valeur (garde R9).
- La ligne `plugins:` de vite.config.js est figée (l1b-faul-vorladen) : brancher sur PLAN.plugin.
- serverRechte.json cite fichier:ligne de la dernière définition. La plupart des bancs PGlite sont exclus : « No test files found » = exclu.
