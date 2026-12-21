// P-INNEN-SIGNALE · 20.12.2026 (ordre n°102) — GÉNÉRATEUR de la référence AUS : joué sur la prod af681c95c5 (worktree), il écrit
// le rendu des 15 intérieurs de la scène (src/modules/planspiel1215/host/__tests__/_signale1220Szene.js) dans REF_OUT.
// Sans REF_OUT : ne fait rien (n'est pas un banc).
import { it } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";
import { karteVon, quellenVon, moduleLaden, meldungenVon, allesRendern } from "../../src/modules/planspiel1215/host/__tests__/_signale1220Szene.js";

it("référence AUS", async () => {
  if (!process.env.REF_OUT) return;
  const karte = karteVon();
  schalterLeserSetzen(() => karte);
  const q = quellenVon(karte);
  const ohne = await allesRendern(q, karte);
  const mit = await allesRendern({ ...q, meldungen: meldungenVon(await moduleLaden(), q.baustellen[0].id) }, karte);
  const html = (o) => Object.fromEntries(Object.entries(o).map(([d, v]) => [d, v.html]));
  fs.writeFileSync(process.env.REF_OUT, JSON.stringify({ basis: "af681c95c5", ohneMeldungen: html(ohne), mitMeldungen: html(mit) }, null, 1) + "\n");
}, 300000);
