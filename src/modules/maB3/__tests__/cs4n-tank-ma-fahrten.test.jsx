// cs4n (09.11.2026, le propriétaire) — « le MA voit ce qui est accordé et pour
// quels jours ». Une Anfrage ancienne (1 jour, 1 trajet) s'affiche comme avant.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fahrtenText } from "../../kraftstoff/logic.js";

let KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
vi.mock("../../kraftstoff/hooks.js", () => ({ useKraftstoff: () => KF, useFahrzeuge: () => ({ fahrzeuge: [], gelesen: true }) }));
vi.mock("../useKaNummern.js", async (orig) => ({ ...(await orig()), default: (a) => a }));
vi.mock("../../kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/MeineAnfragen.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({
  useMeineWoche: () => ({ weeksQ: { isLoading: false, isError: false, data: null }, wochen: null, laedt: false, fehler: false, w: null, z: null }),
}));
import TankMa from "../TankMa.jsx";

const sid = (d) => `09.11-15.11.26_2_${d}_0`;
const jetzt = new Date().toISOString();
const basis = { id: "m1", status: "angenommen", besonderheit: false, schichtId: sid(0), createdAt: jetzt,
  schichtInfo: { baustelle: "BS-021", uhrzeit: "07:00" }, betragFreigegeben: 9, transaktion: { betrag: 9, gesendetAm: jetzt },
  kmBerechnet: 30, beleg: { status: "fehlt" } };
const html = () => renderToStaticMarkup(<TankMa me={{ id: "ma1" }} name="Test" />);

describe("cs4n · le MA voit les jours accordés", () => {
  it("fahrtenText : jours, trajets, et rien pour 1 jour à 1 trajet", () => {
    expect(fahrtenText([{ datumIso: "2026-11-09", wege: 1 }, { datumIso: "2026-11-10", wege: 2 }])).toBe("Mo 09.11., Di 10.11. ×2 · 3 Fahrten");
    expect(fahrtenText([{ datumIso: "2026-11-09", wege: 1 }])).toBeNull();
    expect(fahrtenText([{ datumIso: "2026-11-09", wege: 1 }], { immer: true })).toBe("Mo 09.11. · 1 Fahrt");
  });
  it("Freigabe partielle : « Freigegeben … — für Di 10.11. · 1 Fahrt »", () => {
    KF = { ...KF, anfragen: [{ ...basis, fahrten: [{ schichtId: sid(0), datumIso: "2026-11-09", wege: 1 }, { schichtId: sid(1), datumIso: "2026-11-10", wege: 1 }],
      fahrtenFreigegeben: [{ schichtId: sid(1), wege: 1 }] }] };
    expect(html()).toMatch(/Freigegeben 9,00\s*€ — für Di 10\.11\. · 1 Fahrt/);
  });
  it("Anfrage ancienne : l'affichage d'avant, sans « für »", () => {
    KF = { ...KF, anfragen: [basis] };
    const h = html();
    expect(h).toMatch(/Freigegeben 9,00\s*€/);
    expect(h).not.toContain("— für");
  });
});
