// ============================================================
//  LAUF 4 · LA CONFIGURATION DE L'INSTRUMENT DE MESURE.
//
//  Elle REPREND celle de la maison (`vite.config.js` : le délai, les workers
//  bridés du défaut n°285, les deux fichiers de mise en place qui posent les
//  traductions et les gabarits) et n'en change qu'une chose : ce qu'elle joue.
//  `include` ne ramasse que les `*.mesure.mjs` de ce dossier, donc cet
//  instrument ne rejoint JAMAIS la suite qu'il mesure, et la suite de la maison
//  ne le ramasse pas non plus : son nom ne répond à aucun `include` par défaut.
//
//  Rien ici n'est un seuil de banc : l'instrument n'asserte rien.
// ============================================================
import { defineConfig, mergeConfig } from "vite";
import maison from "../../../../../vite.config.js";

export default mergeConfig(maison, defineConfig({
  test: {
    include: ["scripts/v10/lauf4/banc/mesure/**/*.mesure.mjs"],
    // En série : la mesure d'un coût ne se prend pas sous la charge d'une autre.
    fileParallelism: false,
  },
}));

// 15.10.2026 — CE FICHIER NE S APPELLE PAS `*.mesure.mjs`, ET C EST VOULU :
// l `include` ci-dessus l aurait ramasse LUI-MEME comme fichier d essai, et la
// course rendait « No test suite found in file … » avec un code de sortie 1
// alors que les six mesures etaient bonnes. Un outil de mesure qui se compte
// lui-meme dans ce qu il mesure est le defaut que ce dossier existe pour eviter.
