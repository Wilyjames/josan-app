import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// La racine que CE serveur sert, en barres obliques (les motifs de chokidar les veulent).
const RACINE = fileURLToPath(new URL('.', import.meta.url)).split('\\').join('/').replace(/\/$/, '')

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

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
    // 15.10.2026 (K1, mesure du LAUF 4, feu de la coordination) — CE QU UN BANC
    // VERT IMPRIME DOIT SE LIRE. Mesure : sonde d une ligne, un test qui PASSE
    // avec un `console.log`, sortie redirigee — ZERO occurrence. Seuls les
    // tests ROUGES parlaient. Or la campagne a pris l habitude de NOMMER un
    // ecart au lieu de rougir (liens.test.js (2), (3), (7), (8), (9), et les
    // temoins d autres lots qui disent « nomme sans rougir ») : tout cela se
    // disait dans le vide. Un ecart qui ne se lit nulle part ne mesure rien.
    // `onConsoleLog: () => true` ne suffit pas (mesure : toujours zero) ; c est
    // l interception elle-meme qui retient la sortie d un test vert. Cote a
    // payer, dit ici : plus de prefixe « stdout | fichier > test », et les
    // lignes des 4 workers peuvent s entrelacer.
    disableConsoleIntercept: true,
    testTimeout: 20000,
    hookTimeout: 20000,
    maxWorkers: 4,
    // 13.09.2026 — les traductions ne partent plus au démarrage de l'app (841 ko
    // sur le fil, cinq langues dont chacun n'en lit qu'une, et zéro pour un
    // lecteur allemand). Dans un navigateur elles arrivent par
    // `uebersetzungenLaden(langue)` ; ici elles sont posées d'avance, par la
    // MÊME fonction et dans le MÊME ordre, pour que les quarante-huit bancs qui
    // appellent `ttFor("fr", …)` mesurent ce que l'écran affiche vraiment.
    setupFiles: ["./src/__tests__/setup-uebersetzungen.mjs", "./src/__tests__/setup-vorlagen.mjs"],
    // 10.09.2026 (VT10F) : les COPIES de dépôt posées à la racine
    // (_staging-prod-mirror-*, .codex_*) portent leurs propres bancs, sur du
    // code périmé — la suite les rejouait (12 rouges fantômes, temps doublé).
    // La liste par défaut de vitest est reprise telle quelle, puis étendue.
    exclude: [
      '**/node_modules/**', '**/dist/**', '**/cypress/**',
      '**/.{idea,git,cache,output,temp}/**',
      '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build,eslint,prettier}.config.*',
      '_staging-prod-mirror-*/**', '.codex_*/**', '.claude/**',
    ],
  },
})
