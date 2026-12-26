// A1 26.12.2026 : eine Materialbuchung berichtigen, eine Rückgabe zurücknehmen. Erfundene Namen.
import { beforeEach, describe, expect, it, vi } from "vitest";
const MEM = vi.hoisted(() => ({ q: null, ruf: [] }));
vi.mock("../../modules/assistent/voll1224/rsLesen.js", async (o) => ({ ...(await o()), holen: async () => ({ q: MEM.q }), frisch: async () => ({ q: MEM.q }) }));
vi.mock("../../modules/material/repository.js", () => ({ materialRepository: {
  rueckgabeNeuEntscheiden: async (a) => { MEM.ruf.push(["neu", a.id, a.status, a.grund]); }, bewegungLoeschen: async (id, von, grund) => { MEM.ruf.push(["weg", id, von, grund]); }, bewegungBuchen: async (a) => { MEM.ruf.push(["buchen", a.artikelId, a.menge, a.clientRequestId]); return { id: "neu" }; } } }));
const { MATERIALKORR_GESTEN, materialKorrTueren, passtName, MENGE_FORM, RUECK_FORM } = await import("../../modules/assistent/voll1224/materialKorr1226.js"), { zahlWort } = await import("../../modules/assistent/voll1224/fehltRest1226.js");
const jetzt = new Date("2026-12-26T08:00:00Z"), [MENGE, RUECK] = MATERIALKORR_GESTEN, o = (satz, drole = "material") => ({ satz, jetzt, kontext: { drole }, welt: { data: { stammdaten: {} } } }), ts = (t) => `2026-12-${t}T09:00:00Z`;
const aus = (id, menge, empfaenger, tag, extra = {}) => ({ id, typ: "ausgabe", artikelId: "a1", menge, baustelle: "Probeheim", empfaenger, ts: ts(tag), ...extra });
beforeEach(() => { MEM.ruf = []; MEM.q = { inventar: [{ id: "a1", name: "Leitbake", bestand: 100 }, { id: "a2", name: "Absperrgitter", bestand: 40 }], verbrauch: [], bewegungen: [aus("b1", 14, "Max Muster", "22"), aus("b2", 6, "Ada Probe", "23"), { id: "r9", typ: "rueckgabe", artikelId: "a1", menge: 3, baustelle: "Probeheim", wer: "Ada Probe", ts: ts("24") }, { id: "r8", typ: "rueckgabe", artikelId: "a1", menge: 2, baustelle: "Probeheim", wer: "Max Muster", quelle: "rueckgabe_pruefung", rueckgabeId: "g1", ts: ts("24") }], rueckgaben: [{ id: "g1", status: "akzeptiert", artikelId: "a1", menge: 2, baustelle: "Probeheim", maId: "m1", maName: "Max Muster", pruefTs: ts("24") }] }; });
describe("Wörter", () => {
  it.each([["vierzehn", "14"], ["fünfundzwanzig", "25"], ["4", "4"], ["elf", "11"], ["dreißig", "30"], ["paar", null]])("%s", (a, b) => expect(zahlWort(a)).toBe(b));
  it("der Name", () => { expect(passtName("Leitbake", "Baken")).toBe(true); expect(passtName("Leitbake (Kunststoff)", "Leitbake")).toBe(true); expect(passtName("Absperrgitter", "Baken")).toBe(false); });
});
describe("die Menge", () => {
  it("ohne Grund : fragt nach dem Grund, die Knöpfe führen weiter", async () => {
    const r = await MENGE.lesen(o("Berichtige die Buchung von 14 Baken auf 4")); expect(r.schritt).toBeUndefined(); expect(r.halt).toContain("Warum"); const f = r.weiter.vorschlaege[0].frage; expect(MENGE.re.test(f)).toBe(true);
    const z = await MENGE.lesen(o(f)); expect(z.halt).toBeUndefined(); expect(z.schritt).toMatchObject({ porte: "ausgabeMengeSetzen", args: { id: "b1", menge: 4, vorher: 14, grund: "Falsch gezählt" } }); expect(MEM.ruf).toEqual([]);
  });
  it("mehrere : wählen, und jede Wahl findet genau eine", async () => {
    MEM.q.bewegungen.push(aus("b3", 14, "Ada Probe", "21")); const r = await MENGE.lesen(o("Berichtige die Buchung von 14 Baken auf 4: Vertippt")); expect(r.schritt).toBeUndefined(); expect(r.weiter.vorschlaege).toHaveLength(2);
    const ids = []; for (const c of r.weiter.vorschlaege) ids.push((await MENGE.lesen(o(c.frage))).schritt.args.id); expect(ids).toEqual(["b1", "b3"]);
  });
  it("nichts gefunden : sagt, was gebucht ist", async () => { const r = await MENGE.lesen(o("Berichtige die Buchung von 15 Baken auf 4: Vertippt")); expect(r.schritt).toBeUndefined(); expect(r.halt).toContain("finde ich nicht"); expect(r.zeilen.length).toBeGreaterThan(1); });
  it("Umlagerung, Storno und Stücke mit Nummer bleiben draußen", async () => { MEM.q.bewegungen = [aus("x", 14, "", "20", { transferId: "t" }), aus("y", 14, "", "20", { storniert: true }), aus("z", 14, "", "20", { einheitNr: 2 })]; expect((await MENGE.lesen(o("Berichtige die Buchung von 14 Baken auf 4: Vertippt"))).schritt).toBeUndefined(); });
});
describe("die Rückgabe", () => {
  it("geprüfte Rückgabe : wird abgelehnt, und zurück wieder angenommen", async () => {
    const r = await RUECK.lesen(o("Die Rückgabe durch Max Muster war falsch")); expect(r.halt).toContain("Warum"); const f = r.weiter.vorschlaege[0].frage; expect(RUECK.re.test(f)).toBe(true); const z = await RUECK.lesen(o(f)), t = materialKorrTueren();
    expect(z.schritt.args).toMatchObject({ id: "g1", geprueft: true }); expect((await t.rueckgabeFalsch1226({ ...z.schritt.args, von: "Eva Test" })).ok).toBe(true); expect((await t.rueckgabeFalsch1226Zurueck({ ...z.schritt.args, von: "Eva Test" })).ok).toBe(true);
    expect(MEM.ruf.map((x) => x.slice(0, 3))).toEqual([["neu", "g1", "abgelehnt"], ["neu", "g1", "akzeptiert"]]);
  });
  it("direkt gebuchte Rückgabe : wird entfernt, und zurück neu gebucht", async () => {
    const z = await RUECK.lesen(o("Die Rückgabe durch Ada Probe war falsch: Falsch gebucht")), t = materialKorrTueren(); expect(z.schritt.args).toMatchObject({ id: "r9", geprueft: false }); await t.rueckgabeFalsch1226({ ...z.schritt.args, von: "Eva Test" }); await t.rueckgabeFalsch1226Zurueck({ ...z.schritt.args, von: "Eva Test" });
    expect(MEM.ruf[0]).toEqual(["weg", "r9", "Eva Test", "Falsch gebucht"]); expect(MEM.ruf[1].slice(0, 3)).toEqual(["buchen", "a1", 3]);
  });
  it("ohne Person : wählen", async () => { const r = await RUECK.lesen(o("Die Rückgabe war falsch: Falsch gebucht")); expect(r.schritt).toBeUndefined(); expect(r.weiter.vorschlaege).toHaveLength(2); for (const c of r.weiter.vorschlaege) expect((await RUECK.lesen(o(c.frage))).schritt).toBeTruthy(); });
  it("geändert, ohne Recht oder nicht mehr im Lager : nichts", async () => {
    const z = await RUECK.lesen(o("Die Rückgabe durch Ada Probe war falsch: Falsch gebucht")), t = materialKorrTueren(); expect((await t.rueckgabeFalsch1226({ ...z.schritt.args, profil: "kraftstoff" })).ok).toBeFalsy(); MEM.q.bewegungen[2].menge = 5; expect((await t.rueckgabeFalsch1226(z.schritt.args)).ok).toBeFalsy();
    MEM.q.bewegungen[2].menge = 3; MEM.q.inventar[0].bestand = 16; expect((await RUECK.lesen(o("Die Rückgabe durch Ada Probe war falsch: Falsch gebucht"))).halt).toContain("Im Lager"); expect(MEM.ruf).toEqual([]);
  });
  it("die Formen", () => { expect(RUECK_FORM.test("Die Rückgabe von 3 Leitbake durch Ada Probe für Probeheim vom 24.12.2026 war falsch")).toBe(true); expect(MENGE_FORM.test("Berichtige die Buchung von 14 Leitbake auf 4 an Max Muster für Probeheim vom 22.12.2026")).toBe(true); });
});
