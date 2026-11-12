# PLAN — brancher les scripts navigateur sans garde sur gardeNavigateur() (M3.chef-perf, 12.11, RIEN LANCÉ)
Source : docs/AUDIT-sondes-sans-garde-1111.md (m2/chef-profils-2-1111 @491def0951), 95 scripts, lus sur la prod 33 @8ccb1e3112. Classement par grep : à confirmer script par script au moment du branchement.
Règle visée (A …1mqz) : (a) la garde @6dfaaf9adb est dans l'arbre ; (b) le script est lancé PAR VITEST, jamais par `node` ; (c) env -u des VITE_SUPABASE_* et clés bidon ; en plus, lanceur-piège M2 à N=0. Aucun dist/ servi.
Dépendance : l'« enveloppe commune » d'A.chef-lib. Ce plan s'y branche ; il ne la refait pas. Si l'enveloppe fournit déjà le lanceur décrit au §2, ce plan se réduit aux §3 et §4.

## 1. Familles (par mécanisme, pas par auteur)
| type | n | mécanisme | risque aujourd'hui | branchement |
|---|---|---|---|---|
| A | 73 | `chromium.launch()` (headless-shell) ; BASIS en argument → un vite dev lancé À LA MAIN (5173/5179…), `?dev=`/`?demo=` | le vite lancé à la main lit les vraies VITE_SUPABASE_* ; page.route absent ou HTTP seul ; WebSocket libres | lanceur vitest commun (§2) : il fournit BASIS (vite `createServer` + vite.config.js, donc plugin bancOhneProd) ; le script ne change que s'il rejette l'URL donnée |
| B | 18 | le script `spawn("npx", ["vite", …])` lui-même (maquette ×6, v10 ×7, r363 ×5) | même chose ; le vite enfant hérite de l'environnement | 1 ligne par script : honorer `process.env.SONDE_BASIS` (si posé, pas de spawn) ; le lanceur §2 le pose |
| C | 3 | `executablePath` → Chromium COMPLET (ext03, ext22, hotfix4) ; aussi 3 des r363 de type B | le Chromium complet sort tout seul vers Google (M2 n°1 ; vu ici : p047, N=39) → piège N≠0 | retirer `executablePath` (Playwright prend son headless-shell) ; aucune assertion touchée |
| D | 1 | scripts/hotfix-neu-laden/deploy-probe.mjs : sert des fichiers/un déploiement | sonde de DÉPLOIEMENT : contraire à « jamais le domaine de prod / jamais de dist servi » | ne PAS brancher ; reste interdit ; à archiver par son porteur (décision A) |

## 2. Le lanceur vitest commun (un seul fichier, aucun fichier d'A touché)
`src/__tests__/sondes-sous-garde/sonde.test.js`, joué UNIQUEMENT à la demande :
`SONDE=scripts/css-mobil/ma-c1-tap.mjs SONDE_ARGS="…" lanceur-sur.sh npx vitest run src/__tests__/sondes-sous-garde/sonde.test.js`
- Il est exclu du `vitest run` global : sans `SONDE`, le test se déclare sans objet. ⚠ Ce n'est PAS un skip de rouge. Sinon, entrée dans l'exclusion de la config : à décider par A, car vite.config.js est à A.
- `beforeAll` : `createServer({ configFile: vite.config.js, server: { host: "127.0.0.1", port: 0, hmr: false } })`, ce qui active le plugin bancOhneProd en `serve`. Puis `process.env.SONDE_BASIS = http://127.0.0.1:<port>` et l'argv du script reconstruit (BASIS en premier argument http, puis SONDE_ARGS).
- Le setup `setup-banc-ohne-prod.mjs` a DÉJÀ appliqué `gardeNavigateur(pw)` au module playwright. Comme `import { chromium } from "playwright"` donne le même objet, le script hérite de la coupure HTTP + WebSocket et de l'afterAll rouge.
- `vi.spyOn(process, "exit")` transforme `process.exit(c)` en code relevé : test rouge si c ≠ 0 (92 des 95 scripts appellent process.exit).
- `await import(pathToFileURL(SONDE) + "?lauf=" + Date.now())` : le script tourne dans le worker vitest. Ses fichiers de sortie (JSON/PNG) restent là où il les écrit déjà.
- `afterAll` : fermeture du serveur ; `ps` chrome = 0 ; suppression de tout dist/.
- Preuve par course, à écrire dans le RAPPORT de qui lance : `is-ancestor 6dfaaf9adb` OK, la commande exacte, env -u, « tentatives sortantes : 0 ».

## 3. Ordre de branchement proposé
1. Lanceur §2 + sentinelle : un script A connu (css-mobil/bureau-ziel-44) doit sortir N=0 et 0 tentative Supabase. Un script piégé (goto vers *.supabase.co) doit rougir.
2. css-mobil (61, type A) : aucun changement de script, sauf ceux qui refusent une BASIS 127.0.0.1:port quelconque (port en dur) → 1 ligne.
3. maquette (10) et v10 (7) : honorer SONDE_BASIS (type B).
4. r363 (5), ext03, ext22, hotfix4 : SONDE_BASIS et retrait d'`executablePath`.
5. recette, suche-module, r35 : type A, comme css-mobil.
6. deploy-probe : non branché (D).

## 4. Hors de ce plan
Les porteurs : M2 dit « la plupart à M3 » (css-mobil, maquette) ; v10, r363, ext*, hotfix*, recette, suche-module sont à confirmer par A. Le plan ne déplace et ne supprime aucun script. Un script qui n'a plus de porteur et ne sert plus s'ARCHIVE sur décision d'A ; on ne le supprime pas.

## 5. Liste (type, chemin)
- A · scripts/css-mobil/a-checkliste-quer-tastatur.mjs
- A · scripts/css-mobil/a-sonde-blatt-kopf.mjs
- A · scripts/css-mobil/a-suche-quer-tastatur.mjs
- A · scripts/css-mobil/bureau-kontrast-dunkel.mjs
- A · scripts/css-mobil/bureau-titel-320.mjs
- A · scripts/css-mobil/bureau-ziel-44.mjs
- A · scripts/css-mobil/komm-dt-panel-tastatur.mjs
- A · scripts/css-mobil/ma-antrag-pille.mjs
- A · scripts/css-mobil/ma-bestaetigen-zahl.mjs
- A · scripts/css-mobil/ma-blatt-kreuz-44.mjs
- A · scripts/css-mobil/ma-c1-tap.mjs
- A · scripts/css-mobil/ma-c1-unterkunft.mjs
- A · scripts/css-mobil/ma-c1-zustaende.mjs
- A · scripts/css-mobil/ma-c2-tap.mjs
- A · scripts/css-mobil/ma-c2-zustaende.mjs
- A · scripts/css-mobil/ma-chat-plus-kontrast.mjs
- A · scripts/css-mobil/ma-chat-plus-rangee.mjs
- A · scripts/css-mobil/ma-chat-plus-responsive.mjs
- A · scripts/css-mobil/ma-chat-plus-tap.mjs
- A · scripts/css-mobil/ma-heute-glocke.mjs
- A · scripts/css-mobil/ma-heute-kontakte-av.mjs
- A · scripts/css-mobil/ma-heute-lage.mjs
- A · scripts/css-mobil/ma-heute-unterwegs.mjs
- A · scripts/css-mobil/ma-heute-weitere.mjs
- A · scripts/css-mobil/ma-heute-woche-tage.mjs
- A · scripts/css-mobil/ma-heute-woche.mjs
- A · scripts/css-mobil/ma-josan-gouttiere.mjs
- A · scripts/css-mobil/ma-ln-blatt.mjs
- A · scripts/css-mobil/ma-material-leer.mjs
- A · scripts/css-mobil/ma-material-pastille.mjs
- A · scripts/css-mobil/ma-plan-bureau.mjs
- A · scripts/css-mobil/ma-plan-ende.mjs
- A · scripts/css-mobil/ma-plan-gold-kontrast.mjs
- A · scripts/css-mobil/ma-plan-ikonen.mjs
- A · scripts/css-mobil/ma-plan-leerwoche.mjs
- A · scripts/css-mobil/ma-plan-notfall-112.mjs
- A · scripts/css-mobil/ma-plan-psa-knoepfe.mjs
- A · scripts/css-mobil/ma-plan-psa-summary.mjs
- A · scripts/css-mobil/ma-plan-woche-heute.mjs
- A · scripts/css-mobil/ma-plan-wochenpfeile.mjs
- A · scripts/css-mobil/ma-plan-ziel-kunde.mjs
- A · scripts/css-mobil/ma-profil-finitions.mjs
- A · scripts/css-mobil/ma-sakra-zeitfeld.mjs
- A · scripts/css-mobil/ma-seitenleiste-logo.mjs
- A · scripts/css-mobil/ma-seitenleiste.mjs
- A · scripts/css-mobil/ma-stunden-leer.mjs
- A · scripts/css-mobil/ma-stunden-monate.mjs
- A · scripts/css-mobil/ma-stunden-urlaub.mjs
- A · scripts/css-mobil/ma-tank-anfrage.mjs
- A · scripts/css-mobil/ma-tank-rest-kontrast.mjs
- A · scripts/css-mobil/ma-team-kanaele-tap.mjs
- A · scripts/css-mobil/ma-urlaub-blatt.mjs
- A · scripts/css-mobil/ma-urlaub-escape.mjs
- A · scripts/css-mobil/ma-v22-k5-nachweise-app.mjs
- A · scripts/css-mobil/ma-ziel-44.mjs
- A · scripts/css-mobil/reaktionen-responsive.mjs
- A · scripts/css-mobil/sonde.mjs
- A · scripts/css-mobil/t2a-team-fab.mjs
- A · scripts/css-mobil/team-gruppen-responsive.mjs
- A · scripts/css-mobil/team-v39-responsive.mjs
- A · scripts/css-mobil/v31-antrag-responsive.mjs
- A · scripts/maquette/komm-abteilung-ikonen.mjs
- A · scripts/maquette/komm-antraege-team.mjs
- A · scripts/maquette/komm-mitteilungen-team.mjs
- A · scripts/maquette/komm-team-paritaet.mjs
- A · scripts/r35/cockpit-heute/bank.mjs
- A · scripts/recette/ecrans-ma-komm.mjs
- A · scripts/recette/tank-kraftstoff-banc.mjs
- A · scripts/suche-module/filter-schirm.mjs
- A · scripts/suche-module/inventar.mjs
- A · scripts/suche-module/ln-schirm.mjs
- A · scripts/suche-module/modul-schirm.mjs
- A · scripts/suche-module/personal-schirm.mjs
- B · scripts/maquette/team-breiten.mjs
- B · scripts/maquette/team-k9-ziele.mjs
- B · scripts/maquette/team-palette-1920-sombre.mjs
- B · scripts/maquette/team-palette-porte.mjs
- B · scripts/maquette/team-porte.mjs
- B · scripts/maquette/team-taps.mjs
- B · scripts/r363/css-qualitaet-bank.mjs
- B · scripts/r363/ln-eingang-fotos.mjs
- B · scripts/r363/ma-start-premium-bank.mjs
- B · scripts/r363/unterkunft-navi-fotos.mjs
- B · scripts/r363/wochenplan-schirm-bank.mjs
- B · scripts/v10/komm-team-groessen.mjs
- B · scripts/v10/ma-13-groessen.mjs
- B · scripts/v10/ma-fuer-dich-messen.mjs
- B · scripts/v10/ma-gesendet-messen.mjs
- B · scripts/v10/ma-groessen.mjs
- B · scripts/v10/ma-plan-karte-messen.mjs
- B · scripts/v10/ma-plan-woche-messen.mjs
- C · scripts/ext03/qm-oeffnen-ohne-schreiben.mjs
- C · scripts/ext22/scroll-sonde.mjs
- C · scripts/hotfix4/sakra-pad-360x740.mjs
- D · scripts/hotfix-neu-laden/deploy-probe.mjs
