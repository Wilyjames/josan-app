// P-INNEN-SIGNALE · 20.12.2026 (ordre n°102) — les pages des captures AUS / AN (scène inventée du banc) : écrit <CAP_OUT>/<domaine>-<aus|an>.html.
// Sans CAP_OUT : ne fait rien (n'est pas un banc). Les PNG : scripts/c3-innen-signale-1220/captures.mjs.
import { it } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";
import { karteVon, quellenVon, moduleLaden, meldungenVon, allesRendern } from "../../src/modules/planspiel1215/host/__tests__/_signale1220Szene.js";
import { INNEN_SIGNALE_1220_SCHALTER } from "../../src/modules/planspiel1215/host/innenSignale1220.js";

it("pages", async () => {
  const out = process.env.CAP_OUT; if (!out) return;
  for (const [name, plus] of [["aus", []], ["an", [INNEN_SIGNALE_1220_SCHALTER]]]) {
    const karte = karteVon(plus); schalterLeserSetzen(() => karte);
    const q = quellenVon(karte);
    const r = await allesRendern({ ...q, meldungen: meldungenVon(await moduleLaden(), q.baustellen[0].id) }, karte);
    for (const [d, v] of Object.entries(r)) if (v.html) fs.writeFileSync(`${out}/${d}-${name}.html`, `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#0b1220">${v.html}</body>`);
  }
  schalterLeserSetzen(null);
}, 300000);
