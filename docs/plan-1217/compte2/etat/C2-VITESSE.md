# État C2-VITESSE — 22.12.2026 02:41Z UTC

## Mission reçue
Ordre du Chef via COORD2 : « la rapidité du serveur et de l'application ». D'abord mesurer, ensuite corriger, toujours avec des chiffres avant/après.
1. Serveur : les RPC lentes en prod (selbststaendigkeit 1390 ms, netz_eskalation 1011, autonomie_einheitlich 556, netz_automatik 371,
   regler_lesen 329) → migration idempotente + inverse, prouvée en PGlite (même octet, temps).
2. App : démarrage et Lage (390/1280) → correctifs sous clé perf:…_1221 AUS + fiche.
3. Relevé docs/plan-1217/compte2/VITESSE-1221.md.
Suite de COORD2 (h84) : ① SQL ohne_deckel dans supabase/migrations + banc ; ② netz_eskalation/automatik (cache du juge par pas) ; ③ démarrage de l'app.

## FAIT
- **P1** c2/vitesse-p1-1221 @ 7b2c4adecf, CONTROLE-OK, PRÊT (01:50Z) : clé serveur **perf:zwilling_satz_1221** (AUS, Empfehlung an),
  migration 20261222100000_perf_zwilling_satz_1221.sql + inverse. Banc : selbststaendigkeit 538→85 ms, einheitlich 326→109 ms, même octet.
  Posé dans h84 par COORD2, avec sa correction v_od (bf11e21aad).
- **P2** c2/vitesse-p2-1221 @ 41f04aad5d (base h84), CONTROLE-OK, PRÊT (02:30Z) : 20261221950000_autonomie_ohne_deckel_1221.sql
  (= besoins/20261221090000 ; renommages gardés par to_regprocedure, rejouable sur la prod) + inverse gardé ; ETAT-CIBLE (prod an) ;
  banc 10 cartes dont ohne_deckel AN, pose ×2 / inverse ×2 ; rechte-matrix-1215 recalé (rouge de h84 : +6 lignes dans 20261222100000).
- **P3** c2/vitesse-p3-1221 @ 4421d5acb9 (empilé sur P2), CONTROLE-OK, PRÊT (03:40Z) : clé serveur **perf:netz_wort_memo_1221**
  (AUS, Empfehlung an), migration 20261222110000 + inverse ; netz_eskalation_lesen 716→270 ms (banc), même verdict à l'octet.
- (A) démarrage mesuré au téléphone simulé : Lage 6,0–6,5 s après le clic ; découpage du build = −0,36 Mo seulement → rien livré ;
  leviers chiffrés dans VITESSE-1221.md §5.
- Relevé VITESSE-1221.md §0–§6 (bus et branches). Outils : scripts/c2-vitesse/{zeit,teile,gross,app,abhaengig}.mjs.

## EN COURS (02:41Z)
Ordre COORD2 02:33Z : trois leviers de démarrage, chacun un paquet avec une clé de build AUS et une mesure au téléphone simulé :
① catalogue V2 en asynchrone, puis ③ CSS-en-JS, puis ② écrans d'App.jsx en faul(). Les gardes d'épinglage sont retirées.
- Trace Chromium (390, CPU×4, 9000 kbit, 60 ms) : le chemin critique est le **réseau**. Après le clic, on attend environ 2,5 s
  la coque JS, téléchargée avant le clic. Ensuite geteilt-mz et geteilt-spaet (≈ 1,3 Mo gzip) ne sont demandés qu'après les
  données : 4,4 s → 6,2 s. Le JSON V2 ne pèse que 157 Ko gzip (≈ 0,15 s).
- Essai en cours : précharger geteilt-mz, -spaet et -ma dès le clic (`app.mjs --vorlade-klick`), 3 passages avant/après.
- Non commis : `scripts/c2-vitesse/app.mjs`, options --profil, --trace et --vorlade-klick (branche c2/vitesse-p3-1221).

## RESTE (dans l'ordre)
1. ① P4 catalogue V2 asynchrone ; ③ P5 CSS-en-JS ; ② P6 écrans d'App en faul(). Pour chacun : clé de build AUS, mesure 390/1280, bancs, PRÊT.
2. netz_automatik_heute et zwilling_regler_lesen : non traités.

## Décisions et pourquoi
- Correctifs serveur sous clé read_from (convention du dépôt) : clé AUS = corps d'hier à l'octet.
- Pas de cache du verdict entier du juge netz : sa fermeture lit profiles, role_permissions, rechte_je_konto, Vertretungen,
  auth.uid() et now(). Une péremption pourrait laisser passer un garde-fou de paie.
- Pas de correctif app livré : aucun candidat sous clé ne montre de gain chiffré.

## Pièges connus
- Banc app : il faut un build pour le double, avec VITE_SUPABASE_URL_STAGING=https://bank.supabase.co (le dist de session-start vise 127.0.0.1:9 → « Verbindung fehlt »).
- La plupart des bancs PGlite sont exclus de la suite (scripts/pglite-ausschluss-1219.json) : « No test files found » = exclu, pas rouge.
  La liste --pruefen est déjà en DÉRIVE sur la base (pas de notre fait).
- serverRechte.json (rechte-matrix-1215) cite fichier:ligne de la DERNIÈRE définition : il faut le recaler à toute redéfinition ou tout décalage de lignes.
- Monde de banc : scripts/c2-vitesse/gross.mjs (taille réaliste) ; clés de prod = CLES-PROD-1330.tsv « an » ∪ CLES-AN-PROD.txt.
