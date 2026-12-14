// ============================================================
//  Z1 · V394 (13.12.2026) — Kraftstoff-Prognose de la semaine et puce « Anomalie » (écran Verlauf du legacy ;
//  kraftstoff/prognoseVerlauf.js) sous la clé zwilling:verlauf_ehrlich_1213. Cas : aucune semaine calculée, peu (1, 2), assez
//  (3) ; clé AUS = hier. src/legacy/App.jsx : quatre lignes MODIFIÉES, aucune ajoutée. Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { fuelPrognose } from "../../modules/kraftstoff/logic.js";
import { fuelPrognoseEhrlich, anomalieBasisReicht, KRAFTSTOFF_MINDEST_WOCHEN } from "../../modules/kraftstoff/prognoseVerlauf.js";
import { VERLAUF_EHRLICH_SCHALTER } from "../../lib/zwilling/verlaufEhrlichText.js";

const an = () => schalterLeserSetzen(() => ({ [VERLAUF_EHRLICH_SCHALTER]: "an" }));
const aus = () => schalterLeserSetzen(() => ({}));
afterEach(() => schalterLeserSetzen(null));
const DATA = { weeks: [{ tag: "2026-W50", monday: "07.12.2026", blocks: [] }] };
const wk = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`2026-W4${i}`, { n: 4, eur: 80, l: 50, km: 400 }]));
const pg = (n) => fuelPrognose(DATA, wk(n), "2026-W50");

describe("V394 · Kraftstoff · clé AUS = hier", () => {
  it("fuelPrognoseEhrlich rend le MÊME objet ; la puce « Anomalie » garde sa règle", () => {
    aus();
    for (const n of [0, 1, 2, 3]) { const p = pg(n); expect(fuelPrognoseEhrlich(p)).toBe(p); }
    for (const n of [0, 1, 2, 5]) expect(anomalieBasisReicht(n)).toBe(true);
    schalterLeserSetzen(null); const p = pg(1); expect(fuelPrognoseEhrlich(p)).toBe(p);
  });
});

describe("V394 · Kraftstoff · clé AN", () => {
  it("seuil 3 semaines", () => { expect(KRAFTSTOFF_MINDEST_WOCHEN).toBe(3); });
  it("aucune semaine : l'objet d'hier (l'écran dit déjà « Noch keine berechnete Woche »)", () => { an(); const p = pg(0); expect(fuelPrognoseEhrlich(p)).toBe(p); });
  it("1 semaine : aucun chiffre, la base est dite", () => {
    an(); const x = fuelPrognoseEhrlich(pg(1));
    expect(x.prognoseEur).toBe(null); expect(x.prognoseL).toBe(null);
    expect(x.verlauf.text).toBe("Noch zu wenig Verlauf: 1 berechnete Woche – Prognose ab 3. Berechne unten weitere Wochen.");
  });
  it("2 semaines : idem, au pluriel ; pas d'« Anomalie » sur deux semaines", () => {
    an(); expect(fuelPrognoseEhrlich(pg(2)).verlauf.text).toContain("2 berechnete Wochen"); expect(anomalieBasisReicht(2)).toBe(false);
  });
  it("3 semaines : la Prognose d'hier, et la puce", () => { an(); const p = pg(3); expect(fuelPrognoseEhrlich(p)).toBe(p); expect(anomalieBasisReicht(3)).toBe(true); });
  it("l'écran : quatre lignes modifiées, la phrase d'hier quand la liste ne porte pas `verlauf`", () => {
    const s = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(s).toContain("const pg=fuelPrognoseEhrlich(fuelPrognose(data,fuelwk,week&&week.tag));");
    expect(s).toContain('{pg.verlauf?<div className="hint" style={{marginTop:"var(--sp-2)"}} data-verlauf-ehrlich="zu_wenig">{tt(pg.verlauf.text)}</div>:!pg.hatBasis&&');
    expect(s).toContain("r.rec&&avg>0&&anomalieBasisReicht(known.length)&&r.rec.km>avg*1.3&&");
  });
});
