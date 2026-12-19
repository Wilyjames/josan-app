# REMISE C → relève (19.12.2026, ~13:45Z) — lot 1219e (garde de paie, PRIORITÉ 1 des deux comptes)

Branche : reprise/c-paie-scripts-1219e (base 1219d a37538a667, qui contient l'essai 898946c6b2). Surveillant : copier
scripts/paie-garde.mjs, paie-garde.wache.mjs, paie-garde.hooks.mjs de CETTE branche dans un dossier du scratchpad ;
TZ=<tz> node --import <dossier>/paie-garde.wache.mjs node_modules/.bin/vitest run <fichier> --maxWorkers=1. Pas plus de 2 à 3
bancs en parallèle (un processus a déjà été tué faute de mémoire à 4).

## FAIT dans 1219e
- ⑥ Hook .claude/hooks/session-start.sh : le build (vite build + ocr-assets + sw-version) tourne SOUS le surveillant
  (NODE_OPTIONS=--import scripts/paie-garde.wache.mjs, hérité par les fils). Vérifié : 4 processus « [wache] N lectures, 0 paie », rc 0.
- (d) Les 2 hôtes supabase de mes builds 1219d venaient de MA commande (seules VITE_SUPABASE_URL/ANON_KEY forcées). Avec la
  commande de la règle (VITE_SUPABASE_URL/KEY_PRODUKTION et _STAGING forcées, comme le hook) : seul https://faux.supabase.co, 0 hôte réel.
- ⑤ welt.mjs : migrations déjà sous anwendenOhneLesen (1219d, l.73/76).

## À FAIRE (ordre COORD2 13:30Z), avec un banc « lohn au milieu du nom » (bLohnC.js, x-lohn-y.md, austrittLohnGlocke.js) pour chacun
1. paie-garde.mjs : détection /lohn/i sur le CHEMIN ENTIER (+ AbwesenheitenView, vertretungQuelle, maLohnSicht, lohnPruefung, woche.js).
   PIÈGES relevés :
   - istPaie sert aussi à CACHER aux parcours (setup, gardeFs) et au bouchon vite : exclure supabase/(migrations|rollback)/ de la
     règle large (elles restent à istPaieMigration + anwendenOhneLesen), sinon les mondes PGlite perdent leur schéma.
   - setup-paie-wache.mjs : `aktiv = !istPaie(fichier du banc)` EXEMPTE un banc de paie. Avec la règle large, tout banc dont le nom
     contient « lohn » serait exempté = AFFAIBLISSEMENT. Garder l'exemption sur l'ANCIENNE règle étroite (la copier en PAIE_REGEL_ENG).
   - paie-wache.test.js l.66 affirme que docs/schalter/statistik-lohnkosten-server.md n'est PAS de la paie : à inverser (durcissement).
   - le bouchon vite stubbera de nouveaux modules (austrittLohnGlocke.js…) : mesurer les bancs qui les chargent.
   - même règle dans scripts/paie-attrappe/noms.mjs (copie de PAIE_REGEL, dans l'essai depuis ab09e0cd4f).
2. scripts/zwilling-fichen-index.mjs:17 NIE_LESEN = /^lohn/i → /lohn/i sur le chemin AVANT lecture (14 fiches docs/schalter
   « …lohn… »). fichenIndex.json change : voir s'il a une part figée comme le manifeste (l.35 lohnFichen).
3. scripts/messung-schalter-manifest.mjs : PAIE_PFAD (l.27) → large ; schluesselSammeln lisait les migrations *lohn* (leur nom ne
   commence pas par lohn). La part de paie est FIGÉE dans scripts/messung-schalter-manifest.gesperrt.json (paieNamen 203 noms,
   schalterPlus, ohneFicheWeg/Dazu, ohneRueckwegWeg/Dazu) ; le script S'ARRÊTE si la liste des noms de paie change. Il faut
   RENOUVELER l'instantané sans ouvrir la paie : manifeste committé (src/modules/zwillingRegler/messung/schalterManifest.json, non-paie)
   moins la sortie non-paie avec la règle large ; le `schluessel` d'une entrée Dazu se retrouve par empreinte sha1[0..10] parmi les
   chaînes KEY des fichiers NON-paie (voir einfuegen l.92). Résultat attendu : manifeste IDENTIQUE à l'octet.
4. scripts/c2-fichen/pruefen.mjs --alle : LOHN_PFAD sans /i et ancré → large /i.
5. welt.mjs importe packWeek de src/lib/woche.js (l.23) : sous le surveillant le chargement lève (refus = déjà effectif). Pour que MZ
   prouve namen.mjs --anonym sous wache, il faut une packWeek sans woche.js : format à déduire des IMPORTEURS non-paie et de la
   fonction SQL plan_woche_schreiben (migration non-paie), jamais de woche.js. Sinon : NON PROUVÉ.

## Réponses déjà données / à redonner à COORD2
- « function is not iterable » (sentinelle.js:253) : réglé dans 1219d a37538a667 (bouchon par forme : MAJUSCULES → [] gelé ;
  streng lève pour les fonctions). Ni 5bb8f167b0 ni l'opt-in e71a3b2b14 ne sont nécessaires. Le bouchon I164e sans weekEinsaetze :
  le bouchon de C tire les noms des importeurs ; si post-pose garde son propre paieBouchon, il doit ajouter weekEinsaetze.
- Pathspec : la version COORD2 actuelle (**/*lohn*, **/*lohn*/**, src/modules/lohn, woche.js) couvre les dossiers de bancs de paie ;
  mon remarque visait l'ancienne (**/lohn*, **/lohn*/**) qui laissait passer src/__tests__/app-audit-lohn-1128/ et
  src/__tests__/m2-zero-lohn-srv/. Le contrôle du surveillant (grepPathspecsOk) exige **/lohn* + **/*lohn*/** + woche.js.
- 27 rouges-garde de 1219d → compte 3 (liste + appelant dans docs/plan-1217/AUDIT-BANCS-1219d.md).
- 18 bancs : essayer l'attrape (scripts/paie-attrappe, essai ab09e0cd4f) avant de conclure NON PROUVÉ — pas fait.
