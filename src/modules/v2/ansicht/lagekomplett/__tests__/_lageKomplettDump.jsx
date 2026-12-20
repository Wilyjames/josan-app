// K-EMPREINTES-2 — NE TOURNE PAS ICI : avantRendern (src/__tests__/_avantLot1219.js) le copie sous zz-avant-dump.test.jsx dans le worktree
// de l'AVANT (HEAD moins les blocs du lot) ; il y rend les 5 scénarios, clé du lot absente, et écrit { scénario: HTML } dans AVANT_OUT.
import fs from "node:fs";
import { it } from "vitest";
import { rendern, BASIS } from "./_lageKomplettSzenen.jsx";

it("rend les scénarios avec le code d'avant", () => {
  fs.writeFileSync(process.env.AVANT_OUT, JSON.stringify(rendern(BASIS)));
});
