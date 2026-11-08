// B3 · « Meine Woche » : VerbrauchMeineWoche (écran en place) et TankMa (maquette v22) lisent la MÊME ligne,
// par le MÊME hook, et affichent les mêmes chiffres.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const Z = {
  maId: "ma-1", name: "Test MA",
  schaetzung: { fahrten: 1, vollstaendig: true, offen: 0, eur: 28.05, km: 152, liter: 15.2 },
  verbrauch: { quelle: "keine" }, ausgezahlt: 40.5, ohneAuto: 7.25, ausserhalb: { summe: 12.4 },
  rest: -3.2, restSchaetzung: -12.45, restOhneBeleg: [{}],
};
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: { tag: "02.11-08.11.26" }, isLoading: false, isError: false }) }));
vi.mock("../../kraftstoff/hooks.js", () => ({
  useKraftstoff: () => ({ laedt: false, anfragen: [], saldo: 0, bewegungen: [] }),
  useFahrzeuge: () => ({ fahrzeuge: [], gelesen: true }),
  useVerbrauchsWochen: () => ({ wochen: [{ zeilen: [Z] }], laedt: false, fehler: false }),
}));
vi.mock("../../kraftstoff/verbrauchSchaetzung.js", async (orig) => ({ ...(await orig()), wochenTage: () => [], zeileDesMitarbeiters: (w) => w.zeilen[0] }));
vi.mock("../../../data/repositories/planung.js", () => ({ planungRepository: { listWeeks: async () => [], readWeek: async () => null } }));
vi.mock("../../kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/MeineAnfragen.jsx", () => ({ default: () => null }));

const { default: VerbrauchMeineWoche } = await import("../../kraftstoff/components/VerbrauchMeineWoche.jsx");
const { default: TankMa } = await import("../TankMa.jsx");
const { euro } = await import("../../../lib/format.js");
const { meineWocheKacheln, kwLabel } = await import("../../kraftstoff/meineWoche.js");

const euros = (h) => (h.match(/[−-]?\d+,\d\d\s?€/g) || []).map((x) => x.replace(/\s/g, ""));

describe("Meine Woche : écran en place = maquette", () => {
  const alt = renderToStaticMarkup(<VerbrauchMeineWoche me={{ id: "ma-1" }} name="Test MA" />);
  const neu = renderToStaticMarkup(<TankMa me={{ id: "ma-1" }} name="Test MA" />);
  it("les cinq montants de la ligne sont dans les deux écrans", () => {
    for (const e of [28.05, 40.5, 7.25, 12.4, -3.2].map((x) => euro(x).replace(/\s/g, ""))) {
      expect(euros(alt), "écran en place " + e).toContain(e);
      expect(euros(neu), "maquette " + e).toContain(e);
    }
  });
  it("les cases de la maquette viennent de la fonction pure", () => {
    const k = meineWocheKacheln(Z);
    expect(k.map((x) => x.key)).toEqual(["schaetz", "ausg", "ohne", "auss", "rest"]);
    expect(k[0].wert).toMatch(/28,05/);
    expect(k[4].neg).toBe(true);
    expect(k[4].sub).toBe("1 × Tankbeleg fehlt");
    expect(meineWocheKacheln(null)).toEqual([]);
  });
  it("KW", () => {
    expect(kwLabel("02.11-08.11.26")).toBe("KW 45");
    expect(kwLabel("KW46-2026")).toBe("KW 46");
  });
});
