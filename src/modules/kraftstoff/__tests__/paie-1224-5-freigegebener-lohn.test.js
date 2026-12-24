// 24.12.2026 · Lohn-Lektüre, Fehler 5 und 7 : ein bestätigter Abzug wurde nach der Lohn-Freigabe storniert (1.990 € → 2.000 €,
// die Freigabe blieb gültig) ; und wer die Freigabe nicht lesen darf, bekam « nicht freigegeben ».
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const rpc = vi.fn();
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...x) => rpc(...x) } }));
const { kraftstoffRepository: ks } = await import("../repository.js");
const { setDemo } = await import("../../../lib/storage.js");
const { KF, MONAT, S, fordern, lohnFrei, vorschuss, weltNeu } = await import("./paie-1224-helfer.js");
const { FREIGABE_UNGELESEN_TEXT, lohnFreigabeStand, lohnzeileNeuSperre, lohnzeileZurueckSperre } = await import("../lohnFreigabeStand1224.js");

const LOHN = { bearbeiter: "Lohn", rolle: "lohn" };
beforeEach(() => { weltNeu(); rpc.mockReset(); });

async function abzug() {
  const { tx } = await vorschuss();
  await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 40 });
  const v = await ks.lohnabzugVorschlagen({ maId: "ma-x", maName: "Test Person", ...KF });
  await ks.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn", monat: MONAT });
  return (await S()).lohnabzuege[0];
}

describe("Lohn freigegeben : eine gebuchte Lohnzeile bleibt", () => {
  it("Lohnabzug stornieren : Absage mit Weg ; nach zurückgenommener Freigabe geht es", async () => {
    const l = await abzug();
    await lohnFrei(l.monat);
    const vorher = JSON.stringify(await S()), sto = () => ks.lohnabzugStornieren({ id: l.id, grund: "falsch", ...LOHN });
    await expect(sto()).rejects.toThrow(/Freigabe zurücknehmen/);
    expect(JSON.stringify(await S())).toBe(vorher);
    await lohnFrei(l.monat, "ma-x", "zurueckgenommen");
    expect((await sto()) != null).toBe(true);
    expect((await S()).lohnabzuege[0].status).toBe("storniert");
  });
  it("Freigabe einer anderen Person stört nicht", async () => {
    const l = await abzug(); await lohnFrei(l.monat, "ma-y");
    await ks.lohnabzugStornieren({ id: l.id, grund: "falsch", ...LOHN });
    expect((await S()).lohnabzuege[0].status).toBe("storniert");
  });
  it("mit Lohn aufgerechnete Rückzahlung wieder öffnen : Absage ; bar bezahlt : weiter möglich", async () => {
    const { a } = await vorschuss(); const rz = await fordern(a);
    await ks.rueckzahlungErledigen({ id: rz.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    await lohnFrei((await S()).lohnabzuege[0].monat);
    await expect(ks.rueckzahlungWiederOeffnen({ id: rz.id, grund: "Irrtum", ...KF })).rejects.toThrow(/Freigabe zurücknehmen/);
    weltNeu();
    const v2 = await vorschuss(); const r2 = await fordern(v2.a);
    await ks.rueckzahlungErledigen({ id: r2.id, art: "zurückgezahlt", ...KF }); await lohnFrei(MONAT);
    expect((await ks.rueckzahlungWiederOeffnen({ id: r2.id, grund: "Irrtum", ...KF })).status).toBe("offen");
  });
});

describe("Freigabe nicht lesbar : das wird gesagt", () => {
  const alt = globalThis.window;
  const server = (get) => { setDemo(false); globalThis.window = { storage: { get, set: async () => ({}), delete: async () => ({}) } }; };
  afterEach(() => { setDemo(true); if (alt === undefined) delete globalThis.window; else globalThis.window = alt; });

  it("leer und kein Leserecht = verdeckt ; leer mit Leserecht = offen ; keine Antwort = ungelesen", async () => {
    server(async () => null);
    rpc.mockResolvedValue({ data: false, error: null });
    expect(await lohnFreigabeStand(MONAT, "ma-x")).toBe("verdeckt");
    expect(await lohnzeileNeuSperre(MONAT, "ma-x")).toMatch(/nicht lesen.*Lohnbüro/);
    expect(await lohnzeileZurueckSperre(MONAT, "ma-x")).toMatch(/nicht lesen/);
    rpc.mockResolvedValue({ data: true, error: null });
    expect(await lohnFreigabeStand(MONAT, "ma-x")).toBe("offen");
    rpc.mockResolvedValue({ data: null, error: { message: "Netz" } });
    expect(await lohnzeileNeuSperre(MONAT, "ma-x")).toBe(FREIGABE_UNGELESEN_TEXT);
  });
  it("Lesung gefallen = ungelesen, nicht « nicht freigegeben »", async () => {
    server(async () => { throw new TypeError("Failed to fetch"); });
    expect(await lohnFreigabeStand(MONAT, "ma-x")).toBe("ungelesen");
    expect(rpc).not.toHaveBeenCalled();
  });
});
