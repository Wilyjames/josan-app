// K7 26.12 : zwei Fragen, aus denen ein Auftrag wurde (« Mahne die fehlenden Leistungsnachweise an », « Frist auf 30 Tage »).
import { it, describe, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "lohn:ausfall_motive_1224": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
beforeEach(() => schalterLeserSetzen(() => KARTE)); schalterLeserSetzen(() => KARTE);
const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js");
const NAMEN = ["Cleo Musterfeld", "Dario Beispiel", "Elif Übungsberg", "Bruno Probst-Probe", "Arvid Brachfeld", "Joris Fernbach", "Linus Tannreich", "Piet Entwurf", "Enno Sandmark", "Alba Testmann", "Sverre Morgental", "Hanno Scheinbar", "Falk Demowski"], t7 = (x) => Array.from({ length: 7 }, () => x), JETZT = new Date("2026-12-24T09:00:00Z");
const WELT = { wissen: {}, data: { weeks: ["2026-12-21", "2026-12-28"].map((monday, i) => ({ tag: `w${i}`, monday, blocks: ["Musterstadt Gbf", "Modellingen Hbf", "Testdorf BÜ", "Probeheim Strecke", "Beispielhausen Bf"].map((o) => ({ titles: t7(o), days: t7({ uhrzeit: "07:00-15:00" }), pers: [] })) })), stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: `m${i}`, name })), kunden: [] } } };
const k = (drole) => ({ welt: WELT, jetzt: JETZT, kontext: { drole } }), ordre = (d) => (s) => bueroBefehl(s, k(d)), id = (b) => (b ? (b.buero ? b.buero.id : b.titel) : null);
const sagt = (d, q) => { const u = unterwegs(q, { ...k(d), faden: [], ordre: (s) => !!ordre(d)(s), karte: (s) => ((ordre(d)(s) || {}).buero || {}).id || null }); return u ? u.satz || JSON.stringify(u) : id(ordre(d)(q)) || ""; };
describe("Fragen bleiben Fragen", () => {
  for (const p of ["chefin", "einsatzleiter"]) it(p, () => {
    for (const s of ["in modell ingen welche papiere fehlen mir denn da noch für die baustelle", "welche Leistungsnachweise fehlen mir denn da noch"]) expect(sagt(p, s), s).not.toMatch(/Mahne die fehlenden/);
    expect(sagt(p, "Welche Nachweise laufen in den nächsten 30 Tagen ab?")).not.toMatch(/Frist für/);
  });
  it("der Auftrag bleibt einer", () => expect(sagt("chefin", "da fehlen noch leistungsnachweise, mach denen mal druck")).toMatch(/Mahne die fehlenden/));
});
