// FIX-TANK · n°28 — la Schätzung de Tank en monde palette : 28,05 € · 1 Fahrt mit Auto · 152 km (tank.png).
// L'écran calcule AVEC l'Unterkunft du monde (le Profil y loge MA-13 du 02.11 au 20.12) : la Fahrt part du lit du soir.
// Le banc palette-semis calculait sans elle (unterkuenfte: null) et restait vert pendant que l'écran disait « — ».
// Ici le calcul est celui de l'écran ; les paires du semis sont celles de weltPaare (planFahrten).
// Mutant : les paires recopiées à la main depuis le domicile (l'ancien fragment) → « — », ROUGE.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { setDemo } from "../../lib/storage.js";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T09:00:00Z")); });
afterAll(() => vi.useRealTimers());

let WELT = null; let geseedet = false;
async function welt() {
  if (WELT) return WELT;
  setDemo(true);
  const { paletteWelt } = await import("../../modules/ma-design/seedPalette.js");
  const lader = import.meta.glob("../../modules/**/seedPalette.*.js"); const fr = {};
  for (const [k, f] of Object.entries(lader)) fr[k] = await f();
  WELT = paletteWelt({ stammdaten: {} }, fr);
  return WELT;
}
const altePaare = (w) => {   // l'ancien fragment : départ = domicile, toujours
  const m13 = w.stammdaten.mitarbeiter.find((x) => x.id === "ma-13"); const p = [];
  for (const wk of w.weeks) for (const b of wk.blocks) for (const r of b.pers || []) for (const d of r.perDay || [])
    if (d && d.gemeldet === "MA-13" && d.auto && b.addr && !p.some((q) => q.von === m13.start && q.nach === b.addr)) p.push({ von: m13.start, nach: b.addr });
  return p;
};

async function kachel(paareVon) {
  const w = await welt();
  const { weltPaare } = await import("../../modules/maB3/seedPalette.maB3.js");
  const { planungRepository } = await import("../../data/repositories/planung.js");
  const week = w.weeks.find((x) => x.tag.startsWith("09.11"));
  await planungRepository.writeWeek(week.tag, week);
  if (!geseedet) { geseedet = true; await (await import("../../modules/demo/maB3Palette.js")).seedAlles(weltPaare(w)); }   // une fois : le Fuhrpark refuse un second semis
  const { distanzRepository, DISTANZ_KEY } = await import("../../modules/einsatzsteuerung/repository.js");
  const { matrixSchreiben, MATRIX_ART } = await import("../../modules/einsatzsteuerung/logic.js");
  const paare = paareVon === "alt" ? altePaare(w) : weltPaare(w);   // la matrice du semis, telle que chaque version du fragment l'écrit
  await (await import("../../lib/storage.js")).sSet(DISTANZ_KEY, { eintraege: paare.reduce((m, p) => matrixSchreiben(m, { art: MATRIX_ART.MA_BAU, von: p.von, nach: p.nach }, { km: 76, lage: "berechnet", quelle: "demo", am: "2026-11-09" }), {}) });
  const { kraftstoffRepository } = await import("../../modules/kraftstoff/repository.js");
  const { wochenVerbrauch, zeileDesMitarbeiters } = await import("../../modules/kraftstoff/verbrauchSchaetzung.js");
  const { meineWocheKacheln } = await import("../../modules/kraftstoff/meineWoche.js");
  const regeln = await kraftstoffRepository.verbrauchRegeln();
  const ma13 = w.stammdaten.mitarbeiter.find((x) => x.id === "ma-13");
  const unterkuenfte = w.demoStates.unterkunft.unterkuenfte;   // comme l'écran (useVerbrauchsWochen lit state:unterkunft)
  const v = wochenVerbrauch({ week: await planungRepository.readWeek(week.tag, { basis: false }), mitarbeiter: [{ id: "ma-13", name: "MA-13", start: ma13.start }], unterkuenfte,
    matrix: await distanzRepository.lesen(), fahrzeuge: await kraftstoffRepository.fahrzeuge(), preisEurL: w.stammdaten.preis, anfragen: [], schwelleProzent: regeln.schwelleProzent, wegToleranzProzent: regeln.wegToleranzProzent });
  return meineWocheKacheln(zeileDesMitarbeiters(v, { maId: "ma-13", name: "MA-13" })).find((k) => k.key === "schaetz");
}

describe("n°28 · Schätzung de Tank, Unterkunft comprise", () => {
  it("le monde loge bien MA-13 en Unterkunft pendant la Fahrt (sinon ce banc ne prouve rien)", async () => {
    const w = await welt();
    expect(w.demoStates.unterkunft.unterkuenfte.some((u) => u.belegungen.some((b) => b.maId === "ma-13" && b.von <= "2026-11-11" && b.bis >= "2026-11-11"))).toBe(true);
  });
  it("Schätzung = 28,05 € · 1 Fahrt mit Auto · 152 km", async () => {
    const k = await kachel("neu");
    expect(k.wert).toBe("28,05 €"); expect(k.sub).toBe("1 Fahrt mit Auto · 152 km");
  });
  it("Mutant : les paires recopiées depuis le domicile → « — », ROUGE", async () => {
    const k = await kachel("alt");
    expect(k.wert).not.toBe("28,05 €");
  });
});
