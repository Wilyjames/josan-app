// 24.12.2026 · Lohn-Lektüre, Fehler 10 : 50 € freigegeben, Beleg 40 € (10 € Schuld am Konto), 40 € zurückgefordert. « Beleg
// ablehnen » buchte die 10 € zurück : nur noch 40 € statt 50 € offen.
import { describe, it, expect, beforeEach, vi } from "vitest";
const rpc = vi.fn(async () => ({ data: { id: "p1", am: "2026-12-24T08:00:00.000Z" }, error: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...x) => rpc(...x) } }));
const { kraftstoffRepository: ks } = await import("../repository.js");
const { KF, S, fordern, saldo, vorschuss, weltNeu } = await import("./paie-1224-helfer.js");

beforeEach(() => { weltNeu({ "kraftstoff:beleg_ablehnen": "an" }); rpc.mockClear(); });
const protokolliert = () => rpc.mock.calls.filter((c) => c[0] === "kraftstoff_beleg_ablehnen_protokollieren").length;
const ablehnen = (id) => ks.belegAblehnen({ belegId: id, grund: "unleserlich", kommentar: "Der Beleg ist nicht lesbar", ...KF });
const beleg = async (tx, betrag) => (await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: betrag })).beleg.id;

describe("Beleg ablehnen, wenn der Vorschuss schon zurückgefordert ist", () => {
  it("Absage vor dem Protokoll, nichts geschrieben", async () => {
    const { a, tx } = await vorschuss(); const b = await beleg(tx, 40); await fordern(a, 40);
    const vorher = JSON.stringify(await S());
    await expect(ablehnen(b)).rejects.toThrow(/schon zurückgefordert.*prüfen/);
    expect(protokolliert()).toBe(0);
    expect(JSON.stringify(await S())).toBe(vorher);
  });
  it("der genannte Weg geht : prüfen ändert das Konto nicht", async () => {
    const { a, tx } = await vorschuss(); const b = await beleg(tx, 40); await fordern(a, 40);
    await ks.belegPruefen({ belegId: b, betragFinal: 0, ...KF });
    expect(await saldo()).toBe(-10);
  });
  it("ohne Schuld aus dem Beleg oder ohne Forderung wie gestern", async () => {
    const { a, tx } = await vorschuss(); const b = await beleg(tx, 50); await fordern(a, 50);
    await ablehnen(b);
    expect(protokolliert()).toBe(1);
    weltNeu({ "kraftstoff:beleg_ablehnen": "an" });
    const v2 = await vorschuss(); await ablehnen(await beleg(v2.tx, 40));
    expect(await saldo()).toBe(0);
  });
});
