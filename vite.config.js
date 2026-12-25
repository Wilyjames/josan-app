import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cssKommentarePlugin } from './scripts/lib/css-kommentare.mjs'   // R3.5.5 EXT-27 P18 : les commentaires CSS de styles.js restent au dépôt, pas au paquet
import { workerOhneNetz } from './scripts/lib/worker-ohne-netz.mjs'
import { maVorrat, MA_FAUL, MA_WERKZEUG } from './scripts/lib/ma-vorrat.mjs'   // FAUL-HORS-LIGNE 06.11 : les écrans faul du MA, précachés par le SW (branché sur PLAN.plugin, hors des lignes de LENTEUR)
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import process from 'node:process'   // T44.16 : process importé (eslint no-undef, ASM qq9v)
import { chunkPlan, assetGrenze, maxAssetsAus } from './scripts/lib/chunk-plan.mjs'   // K4-GPT-PERF-BUNDLE 30.10.2026 : le découpage depuis le graphe
import { bancOhneProd } from './scripts/lib/banc-ohne-prod.mjs'; import { ocrDevPlugin } from './scripts/lib/ocr-dev.mjs'; import { faulKarte } from './scripts/lib/faul-karte.mjs'; import { bootWacheInline } from './scripts/lib/boot-wache-inline.mjs'   // LENTEUR 06.11 · B-1bis : les URL des écrans faul, écrites dans lib/faulVorladen.js (préchargement par fetch)
import { cssDateiPlugin } from './scripts/lib/css-datei-1223.mjs'; import { depotTuerPlugin, DEPOT_TUER_AN, DEPOT_VORRAT } from './scripts/lib/depot-tuer-1225.mjs'; import { cssStartPlugin } from './scripts/lib/css-start-1225.mjs'; import { cssEntfaltenPlugin } from './scripts/lib/css-entfalten.mjs'; import { maLeichtPlugin, MA_LEICHT_AN, MA_LEICHT_VORRAT, BUERO_VORRAT } from './scripts/lib/ma-leicht.mjs'; import { startKernPlugin } from './scripts/lib/start-kern.mjs'; import { importNamenPlugin } from './scripts/lib/import-namen-1225.mjs'; import { cssKritischPlugin } from './scripts/lib/css-kritisch-1221.mjs'; import { registerProjektionPlugin } from './scripts/lib/register-projektion.mjs'   // PERF 05.11.2026 : les registres de la Diagnose servis sans les champs que l'app ne lit jamais (build seulement)

// 19.11.2026 (T44.16, M6) : les interrupteurs de BUILD vivent dans build-schalter.json (suivi), posés au seul
// `vite build` (jamais sous vitest : les bancs gardent le défaut AUS). Une variable déjà dans l'environnement garde la main.
if (!process.env.VITEST && process.argv.includes('build')) {
  try {
    const bs = JSON.parse(fs.readFileSync(new URL('./build-schalter.json', import.meta.url), 'utf8'))
    for (const [k, v] of Object.entries(bs)) if (k.startsWith('VITE_') && process.env[k] === undefined) process.env[k] = String(v)
  } catch { /* fichier absent ou illisible : aucun interrupteur de build, comme avant */ }
}

// La racine que CE serveur sert, en barres obliques (les motifs de chokidar les veulent).
const RACINE = fileURLToPath(new URL('.', import.meta.url)).split('\\').join('/').replace(/\/$/, '')

// 28.10.2026 (EXT-34) : les bancs de coût (millisecondes mesurées) — voir `projects` plus bas.
const ZEITBAENKE = [
  'src/__tests__/**/*-perf-pglite.test.js', 'src/__tests__/audit.last-200.test.js', 'src/__tests__/w4/r34-ma-dokumente-linear-pglite.test.js', 'src/__tests__/lot-g2/spiegel-inkrementell-pglite.test.js', 'src/modules/projekte/__tests__/r35-akte-anlegen-server-pglite.test.js', 'src/__tests__/srv-app-state-declencheurs/schreibmatrix-dispomsgs-pglite.test.js',   // ZÉRO ROUGE 12.11 (train 34, A.chef-lib) : trois bancs CHRONOMÉTRÉS (audit.last-200 ⑤ et r34 ③ : seuils en ms ; lot-g2 : total_time des déclencheurs, pg_stat_xact_user_functions, comme son jumeau r332) jouent seuls, après le reste — aucune borne ni délai touchés · ZÉRO ROUGE 12.11 (train 35, A.zero35) : + r35-akte-anlegen-server-pglite et schreibmatrix-dispomsgs-pglite (balayages lourds de src, décision A 09:54Z) jouent seuls — aucune borne ni délai touchés
  'src/__tests__/ext19/dokumente-schrumpf-wache-pglite.test.js',
  'src/__tests__/ext17/dokumente-koepfe-ein-parse-pglite.test.js',
  'src/__tests__/w4/r332-spiegel-inkrementell-pglite.test.js',
  'src/__tests__/ext03/dokumente-wache-kosten-pglite.test.js',
  'src/__tests__/r3638/tempo-mat-*.test.{js,jsx}',   // r3638 TEMPO-MAT : CPU-Zeit-Bänke Material/Konditionen
  'src/__tests__/perf-0511/*-zeit.test.{js,jsx}',   // PERF 05.11 (revue train 16) : les gains chronométrés de perf-0511
  'src/modules/dispoteam/__tests__/dispoteam-modern-browser.test.js',   // KOMM-9 08.11 (règle C) : « Commit < 16 ms » au navigateur — seul, après le reste
]
// Z5 24.12 · TEMPO : 2 300 chemins exclus un par un = 2 300 comparaisons pour CHACUN des 25 000 fichiers du dépôt : une demi-minute à chaque
// lancement de vitest, avant le premier essai. Les mêmes chemins, réunis en quelques motifs « {a,b,c} » : la même sélection, à un fichier près.
// (picomatch refuse un motif de plus de 65 536 signes.) Un nom qui porterait un signe de motif reste seul. BANK_AUSSCHLUSS_EINZELN=an : un par un.
export const gebuendelt = (pfade, max = 20000) => {
  if (process.env.BANK_AUSSCHLUSS_EINZELN === 'an') return pfade
  const einzeln = pfade.filter((p) => !/^[\w./-]+$/.test(p)), gruppen = []; let g = [], n = 0
  for (const p of pfade) if (/^[\w./-]+$/.test(p)) { if (g.length && n + p.length > max) { gruppen.push(g); g = []; n = 0 } g.push(p); n += p.length + 1 }
  if (g.length) gruppen.push(g)
  return [...einzeln, ...gruppen.map((x) => (x.length === 1 ? x[0] : `{${x.join(',')}}`))]
}
const AUSSCHLUSS = [...String(process.env.BANK_AUSSCHLUSS || '').split(',').map((m) => m.trim()).filter(Boolean),   // n°164 (21.11) : les projects remplacent l'exclude de la CLI — BANK_AUSSCHLUSS="motif,motif" exclut des deux projects ; absente : la liste d'hier
      '**/node_modules/**', '**/dist/**', '**/cypress/**',
      '**/.{idea,git,cache,output,temp}/**',
      '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build,eslint,prettier}.config.*',
      '_staging-prod-mirror-*/**', '.codex_*/**', '.claude/**',
      'scripts/couverture-1218/cles.test.mjs',   // K-PREEX-5 (20.12) : banc node:test (« node --test », 3/3 vert), pas un banc vitest — ramassé par erreur (« No test suite found »)
      ...gebuendelt(JSON.parse(fs.readFileSync(new URL('./scripts/pglite-ausschluss-1219.json', import.meta.url), 'utf8')).pfade),   // n°48 (19.12) : bancs PGlite hors suite, TOUJOURS (liste générée, NON PROUVÉ (PGlite) ; la garde les refuse si on les lance)
      ...gebuendelt(JSON.parse(fs.readFileSync(new URL('./scripts/serveur-ausschluss-1219.json', import.meta.url), 'utf8')).pfade),   // n°52 (19.12) : NON PROUVÉ (serveur sans bouchon, n°52) — toutes les classes A, B, C, D, N, sauf exceptions prouvées (P « serveur possible » comprise), liste générée (scripts/serveur-ausschluss-1219.mjs)
]

// 30.10.2026 (K4-GPT-PERF-BUNDLE, #43 6517876057 P7) : un seul plan, partagé par le plugin et les groupes.
const PLAN = chunkPlan()
PLAN.plugin = [].concat(PLAN.plugin, cssStartPlugin(), maVorrat(MA_LEICHT_AN() ? [...MA_FAUL, ...MA_WERKZEUG, ...MA_LEICHT_VORRAT, ...(DEPOT_TUER_AN() ? DEPOT_VORRAT : [])] : undefined, MA_LEICHT_AN() ? BUERO_VORRAT : []), ocrDevPlugin())   // audit 10.11 tank m11 : /ocr/ servi en dev (apply serve) · FAUL-HORS-LIGNE 06.11 : scripts/lib/ma-vorrat.mjs écrit la liste dans dist/sw.js
PLAN.plugin = [].concat(PLAN.plugin, bootWacheInline(), cssKritischPlugin()); PLAN.plugin.push(...cssEntfaltenPlugin()); PLAN.plugin.push(...cssDateiPlugin({ textPlugins: () => [cssKommentarePlugin(), ...cssEntfaltenPlugin()] })); PLAN.plugin.push(...depotTuerPlugin(), ...maLeichtPlugin(), ...startKernPlugin(), importNamenPlugin())   // 12.11.2026 PR-off-l-04 : au build, public/boot-wache.js part inline dans dist/index.html (le build s'arrête si son empreinte manque dans public/_headers)
const MAX_ASSETS = maxAssetsAus(fs.readFileSync(new URL('./public/sw.js', import.meta.url), 'utf8'))

// https://vite.dev/config/
export default defineConfig({
  plugins: [bancOhneProd(), react(), cssKommentarePlugin()].concat(registerProjektionPlugin(), PLAN.plugin, assetGrenze(MAX_ASSETS), faulKarte()),   // 12.11 · GARDE NAVIGATEUR : aucun serveur vite de banc ne parle à un Supabase réel ; 05.11 : registerProjektionPlugin (build seulement) sert les registres Diagnose sans les champs que l'app ne lit pas
  // HOTFIX chunk-geteilt-leger (20.12.2026) : react-router 7 n'exporte que dist/development (avertissements, contrôles de dev) ; au seul `vite build`, la copie dist/production du MÊME paquet (même API). Jamais sous vitest ni sous le serveur de dev.
  ...(!process.env.VITEST && process.argv.includes('build') ? { resolve: { alias: [{ find: /^react-router$/, replacement: fileURLToPath(new URL('./node_modules/react-router/dist/production/index.mjs', import.meta.url)) }] } } : {}),

  // ----------------------------------------------------------------
  //  01.10.2026 · Wortlaut 329 — LE SERVEUR LOCAL NE RÉPONDAIT PLUS.
  //  Mesuré : une minute par fichier servi, la racine sans réponse en 30 s.
  //  Cause : `.claude/worktrees` porte cent dix arbres d'agents, chacun une
  //  copie entière de `src`. Sans réglage, Vite les SURVEILLE tous et les
  //  PARCOURT tous pour chercher ses points d'entrée. La suite de bancs les
  //  écartait déjà (`test.exclude` ci-dessous) ; le serveur, non.
  //  Le serveur ne regarde donc que l'arbre qu'il sert, et l'optimiseur
  //  part du seul `index.html` de la racine.
  // ----------------------------------------------------------------
  server: {
    // Les motifs partent de la RACINE SERVIE, jamais de « ** » : une fenêtre qui
    // travaille dans `.claude/worktrees/<x>` sert son propre arbre, dont le
    // chemin CONTIENT `.claude`. Avec `**/.claude/**`, son serveur ne voyait
    // plus aucune de ses propres écritures (constat du 01.10 au soir : six
    // règles commitées absentes de la feuille servie).
    watch: { ignored: ['.claude', '_staging-prod-mirror-*', '.codex_*', 'dist', 'docs'].map((d) => `${RACINE}/${d}/**`) },
  },
  optimizeDeps: { entries: ['index.html'] },

  // ----------------------------------------------------------------
  //  R3.5 · 28.10.2026 (perf login, Staging : menu à 7–9 s, banc à 2,5 s).
  //  Mesuré (boot-bank, statiques sous le modèle réseau 250 ms / 2 Mo/s /
  //  6 connexions) : le découpage par défaut servait 134 morceaux AVANT le
  //  menu (177 jusqu'au repos, 4,0 Mo gz) — chacun un aller-retour, en
  //  cascade d'imports. Menu à 8,7–9,6 s. Trois groupes :
  //    · start   — ce que l'entrée charge d'office ($initial) ;
  //    · vendor  — node_modules partagés par ≥ 2 morceaux ;
  //    · geteilt — src partagé par ≥ 2 morceaux (l'app, que AuthGate
  //                précharge déjà pendant la connexion).
  //  Mesuré après : 13 requêtes statiques, même 4,0 Mo gz, menu à 2,6 s,
  //  formulaire de connexion inchangé (0,99 s). Les écrans à la demande
  //  restent à la demande ; `chunkFehler.js` ne dépend d'aucun nom.
  //  Banc : src/__tests__/r35-chunk-gruppen.test.js
  // ----------------------------------------------------------------
  worker: { plugins: () => [workerOhneNetz(), cssKommentarePlugin()] },   // ce qu'un Worker peut faire (réseau, session, morceaux) : scripts/lib/worker-ohne-netz.mjs
  build: {
    // HF-IOS 30.11.2026 — « l app doit corriger toutes les version de iphone et de safari ». Sans cible, Vite 8 compile
    // pour 'baseline-widely-available' = safari16.4 / ios16.4 : les champs et méthodes privés (#x, Safari 15) partaient
    // tels quels dans vendor-start (chargé au démarrage). Cible JS : iOS/Safari ≥ 14 (les aides de compilation vont dans
    // vendor/vendor-start, scripts/lib/chunk-plan.mjs : 140 fichiers, comme avant). Le CSS garde l'ancienne cible : sa
    // sortie reste octet pour octet celle d'hier. Les regex à lookbehind ne se compilent pas : elles sont réécrites dans
    // src (banc src/__tests__/hf-ios/). pdf.worker (copie de pdfjs-dist) reste hors de cette cible.
    // HF-1130-FIX (30.11, « toute l'app sur iPhone ET Android ») : plancher Android = Chrome / WebView 87 et Samsung Internet 14
    // (Chromium 87). Seul effet mesuré : le chaînage optionnel `?.` est abaissé (V8 < 91, table oxc) ; même 140 fichiers, +0,1 %.
    target: ['safari14', 'ios14', 'chrome87', 'edge88', 'firefox114', 'samsung14'],
    cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    rolldownOptions: {
      output: {
        codeSplitting: {
          // 30.10.2026 (K4-GPT-PERF-BUNDLE, audit 34 n° 1/3/4) : six groupes, calculés depuis
          // le graphe des modules — voir scripts/lib/chunk-plan.mjs (start = $initial + rechte.js ;
          // vendor-start et stil gardent leur empreinte d'un train à l'autre ; geteilt-spaet =
          // le partagé que seuls les écrans à la demande chargent). Banc : k4-chunk-plan.test.js
          groups: PLAN.gruppen,
        },
      },
    },
  },

  // ----------------------------------------------------------------
  //  DEFAUT n°271 — le banc rougissait sous contention, sur un fichier
  //  different a chaque course.
  //
  //  Ce fichier n avait AUCUNE section `test` : la suite entiere tournait
  //  donc sur le testTimeout de 5 s par defaut, une valeur pensee pour un
  //  test unitaire, pas pour cette suite-ci.
  //
  //  Mesure du 19.08 (4e course) : 11 rouges sur 8148, dont DIX
  //  « Test timed out in 5000ms », entre 5.3 s et 6.3 s — tous a quelques
  //  centaines de ms de la ligne. Le jeu de fichiers rouges etait
  //  ENTIEREMENT different des trois courses precedentes : ce n est pas
  //  une flakiness par fichier, c est un seuil global dont la victime est
  //  tiree au sort.
  //
  //  La cause commune est le COUT D IMPORT, pas la logique metier — la
  //  meme course annonce « import 1860.74s » pour 177 s de tests :
  //    - six bancs d analyse statique lisent l arbre des sources
  //      (readFileSync/readdirSync : n124, n171, n173, design.schrift,
  //       interaktion.backup-portee, interaktion.cloche-tous-profils) ;
  //    - interaktion.kollision-cas simule chaque onglet par
  //      `import("../lib/storage.js?kollision=" + Math.random())`, donc un
  //      graphe de modules transforme A NEUF par onglet — d ou le fait que
  //      seuls les cas a 5 et 8 onglets tombent, jamais ceux a 2 ;
  //    - n170 ⑥⑦ importe a froid le graphe des Antraege, horloge feinte
  //      posee — d ou le symptome « setSystemTime sans effet » : le test
  //      est avorte en plein vol, pas dementi.
  //
  //  Relever le delai ne masque AUCUN rouge : une assertion fausse reste
  //  fausse, seul le temps accorde change. Un vrai blocage echoue en 20 s
  //  au lieu de 5 s — on paie 15 s pour ne plus jamais confondre « lent »
  //  et « faux ». Le pire cas mesure a ce jour est 12.8 s (n163).
  //
  //  Commande de reference du verdict de deploiement : `npx vitest run`.
  //
  // ----------------------------------------------------------------
  //  DEFAUT n°285 — le n°271 avait raison sur le mecanisme, tort sur le
  //  levier. Et la phrase qui tenait ici a empeche la contre-mesure
  //  pendant deux jours.
  //
  //  Ce bloc portait, jusqu au 20.08 : « sans throttling : brider les
  //  workers rendrait chaque verdict plus lent alors que le probleme n
  //  etait pas la charge mais l echeance ». C etait une HYPOTHESE ecrite
  //  au present de l indicatif. Elle est REFUTEE par la mesure.
  //
  //  Ce qui a suivi le n°271 : relever l echeance de 5 s a 20 s n a PAS
  //  empeche les rouges (19.08 — deux morts a 32 929 ms et 28 359 ms,
  //  sous une echeance de 20 000 ms). Mettre l arbre des sources en cache
  //  n aurait rien rapporte : mesure du 20.08, ~4 s recuperables sur un
  //  test mort a 32,9 s — et les deux victimes portaient DEJA ce cache.
  //
  //  Le vrai levier, mesure le 20.08, trois courses de la suite complete
  //  sur la meme machine, sonde memoire a chaque passe :
  //
  //    pool          Duration   import cumule   memoire libre   lecture
  //                                              (plancher)     d arbre
  //    ------------  ---------  --------------  -------------  ---------
  //    defaut (15)   106,20 s      1069,43 s       0,033 Go     20 956 ms
  //    maxWorkers 4   72,06 s       146,92 s       0,224 Go        331 ms
  //    maxWorkers 2   99,94 s        94,24 s       0,325 Go        246 ms
  //
  //  Brider ne coute pas : a 4 workers le verdict est rendu 34 s PLUS
  //  VITE qu en pool libre. Et la lecture d arbre — une operation d E/S
  //  pure, 46 ms machine au repos — passait a 20 956 ms sous le pool
  //  libre, soit 455x, sans qu un octet de travail change. Ce n etait pas
  //  une depense, c etait une famine.
  //
  //  LA VALEUR QUE PERSONNE NE LISAIT (famille ii) : cette machine porte
  //  16 CPU logiques pour 7,2 Go de RAM. vitest dimensionne son pool sur
  //  les CPU seuls et lance jusqu a CPU-1 processus ; le plafond memoire
  //  est un fait disponible, et aucun reglage ne le consultait.
  //
  //  4 est retenu parce que c est le plus grand pool MESURE sain ici.
  //  Le relever sans nouvelle mesure rejouerait exactement la faute que
  //  ce defaut sanctionne : ecrire une hypothese de charge comme un fait.
  //  Garde : src/__tests__/n285-der-pool-den-niemand-begrenzte.test.js
  // ----------------------------------------------------------------
  test: {
    testTimeout: 20000,
    hookTimeout: 20000,
    maxWorkers: 4,
    // 26.10.2026 — plus de fichier de traductions à poser d'avance : la maison ne
    // parle qu'allemand (`setup-uebersetzungen.mjs` et `i18n.auto.js` sont supprimés).
    // 22.10.2026 (SIM5, lot A) — LA SERRURE DU RESEAU, posee AVANT tout banc.
    // R26 ⒣ etait « instable sous charge » : une passe de ce seul banc emettait
    // SEIZE requetes HTTP reelles vers l'hote que `src/supabase.js` l.40 nomme
    // PRODUKTION, et une requete qui PEND tuait les cinq tests a 20 s pile — le
    // `testTimeout` ci-dessus. La serrure rend a toute sortie vers un hote non
    // local l'echec IMMEDIAT d'un pare-feu (`TypeError: fetch failed`), c'est-a-dire
    // mot pour mot ce que rendait la machine ou ces bancs paraissaient sains.
    // Elle ne touche ni localhost ni les bancs qui posent leur propre bouchon
    // (le leur vient APRES le setup). Sentinelle : src/__tests__/netzsperre.test.js.
    // GARDE DE PAIE RETIRÉE (21.12.2026, ordre du Chef : « Retirez-moi cette garde. Je n'ai jamais mis de garde. ») — plus de
    // bouchon paieBouchonVite, plus de setup-paie-wache, plus de filtre de pile ; les fichiers de la garde restent, débranchés.
    // (ancien : onStackTrace: paieStackFilter) C 1219d (COORD2 11:35Z) : aucun cadre d'erreur (ni ligne ni code) d'un fichier de paie n'est imprimé
    setupFiles: ["./src/__tests__/setup-vorlagen.mjs",
      "./src/__tests__/setup-netzsperre.mjs", "./src/__tests__/setup-banc-ohne-prod.mjs"],
    // 11.11.2026 (LOT H) — LA BASE MODÈLE DES BANCS PGLITE : ~580 bancs rejouaient chacun décor + ~730 migrations
    // (5 à 8 s par base sous charge). `new PGlite()` des bancs passe par src/__tests__/_pglite-modell.js : même
    // suite de textes → image de la grappe rechargée, sinon tout se joue en vrai comme avant. PGLITE_MODELL=aus l'éteint.
    alias: [{ find: /^@electric-sql\/pglite$/, replacement: fileURLToPath(new URL('./src/__tests__/_pglite-modell.js', import.meta.url)) },
      // Z5 24.12 — les gros scripts des bancs de navigateur se chargent par une adresse locale (3 s → 1 s par page).
      { find: /^playwright$/, replacement: fileURLToPath(new URL('./src/__tests__/_playwright-schnell.js', import.meta.url)) }],
    // 10.09.2026 (VT10F) : les COPIES de dépôt posées à la racine
    // (_staging-prod-mirror-*, .codex_*) portent leurs propres bancs, sur du
    // code périmé — la suite les rejouait (12 rouges fantômes, temps doublé).
    // La liste par défaut de vitest est reprise telle quelle, puis étendue.
    exclude: AUSSCHLUSS,
    // 28.10.2026 (EXT-34, 3.5.5) — LES BANCS DE COÛT NE TOURNENT PLUS EN PARALLÈLE D'AUTRES FICHIERS.
    // Dans un seul `vitest run` (suite complète, shard) les 4 workers jouent d'autres fichiers pendant que ces bancs
    // mesurent des millisecondes : ext19 ④, ext13 ①, r332, ext17 rougissaient en collectif, verts seuls. Un projet à
    // part les joue APRÈS le reste (groupOrder), un fichier à la fois (maxWorkers 1, fileParallelism false). Aucun
    // banc n'est retiré ni sauté : le projet `baenke` exclut exactement ce que `zeitbaenke` inclut. Sans effet entre
    // PLUSIEURS processus `vitest run` simultanés (c'est le noyau qui partage alors le processeur).
    projects: [
      { extends: true, test: { name: 'baenke', exclude: [...AUSSCHLUSS, ...ZEITBAENKE] } },
      { extends: true, test: { name: 'zeitbaenke', include: ZEITBAENKE, exclude: AUSSCHLUSS, fileParallelism: false, maxWorkers: 1, sequence: { groupOrder: 1 } } },
    ],
  },
})
