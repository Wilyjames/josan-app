// K-EMPREINTES (compte 3, 19.12.2026) — le « avant » d'aus-octet-global est CALCULÉ, jamais figé.
// Enfant node lancé avec cwd = racine d'un worktree de la base : il assemble la scène (BUEHNE) avec LE code de cette base
// (le buendeln du worktree lui-même) et écrit le script. Arguments : <racine> <fichier-scène> <fichier-sortie>.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const [wurzel, szene, aus] = process.argv.slice(2);
process.chdir(wurzel);
const { buendeln } = await import(pathToFileURL(path.join(wurzel, "src/__tests__/mod-gemeinsam-1111/_chromium.js")).href);
writeFileSync(aus, await buendeln(readFileSync(szene, "utf8")));
