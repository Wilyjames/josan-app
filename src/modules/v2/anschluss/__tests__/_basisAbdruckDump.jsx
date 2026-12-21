// K-EMPREINTES — NE TOURNE PAS ICI : basisAbdruck (_basisAbdruck.js) le copie sous zz-basis-abdruck.test.jsx dans le worktree de la BASE,
// où il rend les scènes avec le code de la base (clé du lot absente) et écrit { scène: HTML } dans KR3_ABDRUCK_OUT.
import fs from "node:fs";
import { it, vi } from "vitest";

it("rend les scènes avec le code de la base", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const M = await import(/* @vite-ignore */ `./${process.env.KR3_SZENEN}`);
  const out = {};
  for (const n of Object.keys(M.SZENEN)) out[n] = await M.zeigen(n, {}, { stellen: (ms) => vi.setSystemTime(new Date(ms)), vorher: () => {} });
  vi.useRealTimers();
  fs.writeFileSync(process.env.KR3_ABDRUCK_OUT, JSON.stringify(out));
});
