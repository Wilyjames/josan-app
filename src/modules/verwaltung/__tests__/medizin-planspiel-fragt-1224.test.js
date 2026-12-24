// A4 · 24.12 — planspiel:alles_lesen_1223 : im Motor des Planspiels geht die Frage « planbar? » auch für ein Profil ohne eines der sechs Rechte an den Server (20261223149100 öffnet sie
// dort). Sonst stand bei Fuhrpark und LN-Management « Nachweise der Personen: nicht gelesen », wo die Geschäftsführung « Nichts » liest. In der App: wie bisher keine Frage.
import { describe, it, expect, afterEach, vi } from "vitest";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { medizinAbwarten, medizinFenster, medizinGesperrt, medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen, urteilLesen, MEDIZIN_FRAGE_RECHTE } from "../medizinUrteil.js";
const rechte = () => setRechteZeilen(MEDIZIN_FRAGE_RECHTE.map((permission) => ({ rolle: "administrator", permission })));
const frage = () => ({ maId: "m1", datum: medizinFenster().von });
afterEach(() => { medizinZuruecksetzen(); setRechteZeilen(null); });
describe("die Frage im Planspiel", () => {
  it("App: gesperrt, keine Frage", async () => {
    rechte(); const ruf = vi.fn(async (l) => l.map(() => ({ planbar: true, gruende: [] }))); medizinProfilSetzen("fuhrpark"); medizinRpcSetzen(ruf);
    expect(medizinGesperrt()).toBe(true); expect(urteilLesen(frage()).stand).toBe("fehler"); await medizinAbwarten(); expect(ruf).not.toHaveBeenCalled();
  });
  it("Motor mit « alles lesen »: die Frage geht, die Antwort gilt", async () => {
    rechte(); const ruf = vi.fn(async (l) => l.map(() => ({ planbar: true, gruende: [] }))); medizinProfilSetzen("fuhrpark", { serverFragen: () => true }); medizinRpcSetzen(ruf);
    urteilLesen(frage()); await medizinAbwarten(); expect(ruf).toHaveBeenCalledTimes(1); expect(urteilLesen(frage())).toMatchObject({ stand: "da", urteil: { planbar: true } });
  });
  it("der Server sagt trotzdem nein: danach keine Frage mehr", async () => {
    rechte(); const ruf = vi.fn(async () => { throw Object.assign(new Error("nein"), { code: "42501" }); }); medizinProfilSetzen("fuhrpark", { serverFragen: () => true }); medizinRpcSetzen(ruf);
    urteilLesen(frage()); await medizinAbwarten(); expect(medizinGesperrt()).toBe(true); expect(urteilLesen(frage()).stand).toBe("fehler");
  });
});
