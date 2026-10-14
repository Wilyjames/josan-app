// ============================================================
//  GLOBALSETUP · dist/ SE BÂTIT UNE FOIS PAR BANC, PAS UNE FOIS PAR SESSION
//  (14.10.2026 — lot ENV, LAUF 4)
//
//  MESURÉ ce soir (lot ENV, RAPPORTS/ENV.md TÂCHE 2) : le hook de démarrage
//  cloud fait `npm ci` SANS build, et `dist/` est gitignoré — donc TOUTE
//  session qui joue `src/__tests__/v10.oeil-sol-propre-port-libre.test.js`
//  récolte 3 FAUX ROUGES (« OEIL: dist/ absent. Lancer d'abord: npm run
//  build »), reproduit à la commande en déplaçant `dist/` puis en relançant
//  ce seul fichier. `npm run build` prend 4,4 s (vite) / ~5,4 s mesurées au
//  mur.
//
//  DEUX FORMES POSSIBLES DU REMÈDE, MESURÉES :
//   ① une ligne dans le hook de démarrage : paie 4,4 s à CHAQUE démarrage
//      de session, que cette session relance vitest une fois, cent fois,
//      ou jamais — et le hook n'est pas à ce lot (`.claude/` : à rendre à
//      la coordinatrice, jamais à poser soi-même).
//   ② ce globalSetup : il ne coûte RIEN à l'import (il ne s'exécute qu'une
//      fois par PROCESSUS vitest, avant la suite), et RIEN DU TOUT si
//      `dist/` existe déjà (un seul `existsSync`, de l'ordre du µs) — ce
//      qui est le cas sur toute course qui suit la première dans la même
//      session, puisque `dist/` survit entre deux `vitest run` tant que
//      personne ne le supprime. Le coût de 4,4 s n'est donc payé QUE par
//      la première course d'une session qui en a besoin, jamais par les
//      suivantes, et jamais par une session qui ne lance aucun test.
//  ② gagne sur TOUTE session qui relance le banc plus d'une fois (le cas
//  courant d'une fenêtre qui itère), et ne perd jamais face à ①. C'est la
//  forme posée ici — elle ne touche QUE la configuration du banc
//  (`vite.config.js`, section `test`), jamais `.claude/`.
// ============================================================
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export default function setup() {
  const dist = join(RACINE, "dist");
  if (existsSync(dist)) return;
  const t0 = Date.now();
  execFileSync("npm", ["run", "build"], { cwd: RACINE, stdio: "inherit" });
  console.log(`[globalSetup] dist/ absent, bâti en ${Date.now() - t0} ms (une fois, pas à chaque course)`);
}
