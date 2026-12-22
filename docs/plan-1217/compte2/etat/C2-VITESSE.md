# État C2-VITESSE — 22.12.2026 05:56Z UTC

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
05:56Z UTC — **P8 `perf:boot_ohne_spaet_1221` en mesure** : la Lage ne tire plus geteilt-spaet (3,7 Mo bruts), un essai a donné Lage 2,41 s et script 1,26 s ; banc AUS/AN de 5 passages × 5 scénarios en cours. P7 (arêtes en faul()) mesuré **perdant**, non livré.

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

## 4. En ce moment
- Worktree `/home/user/josan-app`, branche locale **`c2/vitesse-p8-1221`** (base h88 dbfa2a166c2), non commis :
  - `scripts/lib/chunk-plan.mjs` : clé de build `VITE_PERF_BOOT_OHNE_SPAET_1221`, AUS par défaut.
    - ① `lohn/einstellungen/repository.js` passe dans HUELLE_DAZU (App l'importe au démarrage sans geste : P1 P49).
    - ② La règle des noms `planspiel1215/lesen/innen/_innen.js` (chargée par kennungNamen.js, carte Leitung) et sa coque libre vont dans leur propre morceau `geteilt-namen` (564 Ko), placé avant geteilt-spaet.
    - Avant, chacun de ces deux import() tirait tout geteilt-spaet après le clic.
  - `src/__tests__/c2-vitesse-1221/boot-ohne-spaet-1221.test.js` : 11 verts (UTC).
  - `scripts/c2-vitesse/app.mjs` : options de banc `--br`, `--tippen`, `--vorlade-login`, `cpu`, `verpasst`, et `--wer-laedt <chunk>` (pile JS au moment où le `<link>` est posé).
- Banc `scratchpad/messen-p8.sh` (journaux `m8-*.log`, fin signalée par `m8-fertig`) : dist-h88 (AUS) contre dist-p8an (AN), 5 passages. Scénarios :
  - froid avec frappe, à 390 et 1280 ;
  - froid avec clic immédiat, à 390 ;
  - réseau rapide, à 390 et 1280.
- **P7 `perf:app_kanten_1221` (arêtes en faul()) : non livré.**
  - Mesure : Lage 2,47 → 2,84 s, script 1,27 → 1,44 s.
  - Cause : les modules sortis de la coque retombent dans geteilt-spaet et geteilt-mz, que la Lage charge après le clic.
  - Le plugin est gardé dans `scratchpad/app-kanten-1221.mjs.verworfen`.
- **(b) préchargements : non livrés, sans gain** (voir 05:26Z).

## 5. Prochaines étapes
1. Lire `m8-*`. Si le gain est mesuré :
   - fiche `docs/schalter/perf-boot-ohne-spaet-1221.md` ;
   - régénérer fichenIndex et manifest ;
   - preuve AUS : build AUS comparé à h88 avec `vgl.sh`, seule l'entrée fichenIndex doit différer ;
   - preuve AN : mêmes appels RPC ;
   - voisins (chunk-plan, k4, r35, huelle-leitstand, geteilt-mz, l1b, gardes) en UTC et Berlin ;
   - commit, push, lot_fini, PRÊT, message.
2. Ensuite : geteilt-mz (1,9 Mo, dont 0,22 Mo utilisés avant la Lage) est tiré statiquement par tagesbericht, même famille de cause.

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
