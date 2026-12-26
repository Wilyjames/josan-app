// 25.12.2026 — « ↶ Rückgängig » nimmt eine eben angelegte Baustelle zurück, obwohl die Tür danach « wer, wann » auf ihre Tage stempelt. Erfundene Daten.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { ergebnisText } from "../../modules/wilyChat1225/post.js";
import { emptyBlock } from "../../lib/woche.js";
import { PLAN_WIRKUNG_SCHALTER, planWirkungMerken, planWirkungRueckgaengig, _planWirkungZuruecksetzen } from "../../lib/planung/planWirkung.js";

const TAG = "28.12-03.01.27", block = (n) => { const b = emptyBlock(); b.titles[0] = n; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" }; return b; };
function spiel(spaeter) { _planWirkungZuruecksetzen();
  const alt = { tag: TAG, blocks: [block("Musterstadt Gbf")] }, neu = { ...alt, blocks: [...alt.blocks, block("Testdorf BÜ")] }; let jetzt = null;
  const doc = globalThis.document; globalThis.document = { querySelector: () => ({}), body: null };
  try { planWirkungMerken({ i: 0, alt, neu, zurueck: (_t, mut) => { mut(jetzt); } }); } finally { if (doc === undefined) delete globalThis.document; else globalThis.document = doc; }
  jetzt = JSON.parse(JSON.stringify(neu)); spaeter(jetzt.blocks[1]); expect(planWirkungRueckgaengig()).toBe(true); return jetzt.blocks.map((b) => b.titles[0]);
}
it("im Plan zurückgenommen : Wily schlägt kein « Erledigt » mehr vor", () => {
  const q = { text: "Wir müssen Testdorf BÜ planen", um: 1000 }, plan = { befehl: true, stand: "getan", titel: "Im Plan ausführen" };
  expect(ergebnisText(q, plan, 500)).toEqual({ text: "Erledigt: „Wir müssen Testdorf BÜ planen“" }); expect(ergebnisText(q, plan, 2000)).toBe(null); expect(ergebnisText(q, { ...plan, titel: "Fahrzeug zuweisen" }, 2000)).not.toBe(null);
});
describe("eine neue Baustelle zurücknehmen", () => {
  beforeEach(() => { F._readFromFuerBank({ [PLAN_WIRKUNG_SCHALTER]: "an" }); _planWirkungZuruecksetzen(); });
  afterEach(() => { _planWirkungZuruecksetzen(); F._readFromFuerBank({}); });
  it("der Stempel « wer, wann » hält sie nicht fest", () => { expect(spiel((b) => { b.days[0].stand = { am: "2026-12-25T10:00:00.000Z", von: "P" }; })).toEqual(["Musterstadt Gbf"]); });
  it("hat jemand inzwischen etwas eingetragen, bleibt sie stehen", () => {
    expect(spiel((b) => { b.days[0].uhrzeit = "08:00-16:00"; })).toEqual(["Musterstadt Gbf", "Testdorf BÜ"]);
    expect(spiel((b) => { b.days[0].stand = { am: "2026-12-25T10:00:00.000Z", von: "P", mehr: 1 }; })).toEqual(["Musterstadt Gbf", "Testdorf BÜ"]);
  });
});
