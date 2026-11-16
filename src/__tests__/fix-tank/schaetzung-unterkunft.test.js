// FIX-TANK · n°28 — la Schätzung de Tank en monde palette : 28,05 € · 1 Fahrt mit Auto · 152 km (tank.png).
// L'écran calcule AVEC l'Unterkunft du monde : quand MA-13 y dort pendant la Fahrt, la Fahrt part du lit du soir.
// Le défaut (08.11, Belegung 02.11–20.12) : les paires du semis, recopiées depuis le domicile, ne connaissaient pas ce départ → « — ».
// Le banc palette-semis calculait sans Unterkunft (unterkuenfte: null) et restait vert pendant que l'écran disait « — ».
// Depuis le train (MA-DESIGN-2c, 17:01Z), le séjour du monde commence le 23.11 : la Fahrt du 11.11 part du domicile. Le banc garde
// donc DEUX choses : ① le monde tel quel donne 28,05 € ; ② un monde où MA-13 dort en Unterkunft pendant la Fahrt donne aussi 28,05 €
// avec les paires de weltPaare (planFahrten) — et « — » avec les anciennes paires recopiées (mutant, ROUGE).
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { setDemo } from "../../lib/storage.js";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T09:00:00Z")); });
afterAll(() => vi.useRealTimers());

let WELT = null; let geseedet = false;
const mitBettWaehrendFahrt = (w) => {   // le monde, avec MA-13 logé du 02.11 au 20.12 (l'état du défaut)
  const v = structuredClone(w);
  for (const u of v.demoStates.unterkunft.unterkuenfte) for (const b of u.belegungen) if (b.maId === "ma-13") b.von = "2026-11-02";
  return v;
};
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

async function kachel(paareVon, variante = (x) => x) {
  const w = variante(await welt());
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
  it("① le monde tel quel : Schätzung = 28,05 € · 1 Fahrt mit Auto · 152 km", async () => {
    const k = await kachel("neu");
    expect(k.wert).toBe("28,05 €"); expect(k.sub).toBe("1 Fahrt mit Auto · 152 km");
  });
  it("② MA-13 en Unterkunft pendant la Fahrt (sinon ce banc ne prouve rien) : la variante loge bien le 11.11", async () => {
    const v = mitBettWaehrendFahrt(await welt());
    expect(v.demoStates.unterkunft.unterkuenfte.some((u) => u.belegungen.some((b) => b.maId === "ma-13" && b.von <= "2026-11-11" && b.bis >= "2026-11-11"))).toBe(true);
  });
  it("② … et les paires de weltPaare donnent 28,05 € · 152 km", async () => {
    const k = await kachel("neu", mitBettWaehrendFahrt);
    expect(k.wert).toBe("28,05 €"); expect(k.sub).toBe("1 Fahrt mit Auto · 152 km");
  });
  it("Mutant : les paires recopiées depuis le domicile → « — », ROUGE", async () => {
    const k = await kachel("alt", mitBettWaehrendFahrt);
    expect(k.wert).not.toBe("28,05 €");
  });
});
