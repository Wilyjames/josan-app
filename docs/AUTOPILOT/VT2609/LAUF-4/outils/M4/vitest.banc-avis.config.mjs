// ============================================================
//  LAUF 4 · LOT M4 · LA CONFIGURATION QUI SORT `m4-avis-les-six` DE LA SUITE
//  SANS LE SORTIR DE LA MAISON
//
//  POURQUOI ELLE EXISTE, ET LA DÉCISION N'EST PAS DE MOI. La coordination a
//  tranché l'option 2 : ce banc coûte 540 s et 1 973 gestes rejoués, il sort
//  donc de l'`include` par défaut pour ne plus peser sur le chemin de tous les
//  lots — **mais il garde un nom, une commande, et une place à la quittance.**
//  « Un contrôle qu'on abandonne est un contrôle qui n'existe pas » : celui-ci
//  n'est pas abandonné, il est NOMMÉ.
//
//  POURQUOI UNE CONFIGURATION ET PAS UN `--include`. Mesuré : `vitest run` de
//  cette maison **n'a pas d'option `--include`** (`CACError: Unknown option`),
//  et `vitest list --include` non plus. Le fichier est donc renommé en
//  `.banc.mjs` — hors du motif `**/*.{test,spec}.?(c|m)[jt]s?(x)` — et c'est
//  cette configuration qui le désigne. Je ne touche pas à l'`exclude` de
//  `vite.config.js` : c'est le fichier de tout le monde, et un lot qui s'y
//  ajoute une ligne enlève à tous les autres la lecture de ce qui s'y passe.
//
//  CE QU'ELLE N'EST PAS : une façon d'échapper à la règle. La suite complète
//  reste LA règle avant signal ; ce banc s'inscrit à côté d'elle dans la liste
//  d'avant-quittance, portée par la coordination.
// ============================================================
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { defineConfig, mergeConfig } from "vitest/config";
import base from "../../../../../../vite.config.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "..", "..");

export default mergeConfig(base, defineConfig({
  root: RACINE,
  test: { include: [
    "src/__tests__/lauf4/m4-avis-les-six.banc.mjs",
    // La garde du monde, jouée AVEC le banc et nulle part ailleurs —
    // voir son en-tête : elle ne doit pas rougir la suite des autres lots.
    "docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/monde-du-banc.banc.mjs",
  ] },
}));
