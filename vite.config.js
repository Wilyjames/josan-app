import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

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
  //  Commande de reference du verdict de deploiement : `npx vitest run`
  //  (sans throttling : brider les workers rendrait chaque verdict plus
  //  lent alors que le probleme n etait pas la charge mais l echeance).
  // ----------------------------------------------------------------
  test: {
    testTimeout: 20000,
    hookTimeout: 20000,
  },
})
