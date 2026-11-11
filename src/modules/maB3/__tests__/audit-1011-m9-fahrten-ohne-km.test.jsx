// Audit métier 10.11.2026 · tank-fuhrpark m9 — quand les km ne sont pas calculés (pas de Vorschlag), le nombre de
// trajets choisi (« 1 Tag · 2 Fahrten ») disparaissait : à l'étape ⑤ (lié à `betragJeFahrt != null`) et dans la
// liste du MA (lié au Vorschlag). Il s'affiche maintenant sans montant.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = dirname(fileURLToPath(import.meta.url));   // rev-mab3 : ESM, eslint no-undef

let KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
vi.mock("../../kraftstoff/hooks.js", () => ({ useKraftstoff: () => KF, useFahrzeuge: () => ({ fahrzeuge: [], gelesen: true }) }));
vi.mock("../useKaNummern.js", async (orig) => ({ ...(await orig()), default: (a) => a }));
vi.mock("../../kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/MeineAnfragen.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({
  useMeineWoche: () => ({ weeksQ: { isLoading: false, isError: false, data: null }, wochen: null, laedt: false, fehler: false, w: null, z: null }),
}));
const { default: TankMa } = await import("../TankMa.jsx");

const anfrageQuelle = readFileSync(resolve(__dirname, "../../kraftstoff/components/KraftstoffAnfrage.jsx"), "utf8");
const sid = (d) => `09.11-15.11.26_2_${d}_0`;
const jetzt = new Date().toISOString();

describe("audit 10.11 tank m9 — les trajets se voient sans km", () => {
  it("liste du MA : une demande sans Vorschlag dit encore ses jours et trajets", () => {
    KF = { ...KF, anfragen: [{ id: "m1", status: "eingereicht", besonderheit: false, schichtId: sid(0), createdAt: jetzt,
      schichtInfo: { baustelle: "BS-021", uhrzeit: "07:00" }, kmBerechnet: null, betragVorschlag: null,
      fahrten: [{ schichtId: sid(0), datumIso: "2026-11-09", wege: 2 }] }] };
    const h = renderToStaticMarkup(<TankMa me={{ id: "ma1" }} name="Test" />);
    expect(h).toMatch(/data-testid="mx-tk-fahrten">Mo 09\.11\. ×2 · 2 Fahrten/);
  });
  it("étape ⑤ : la ligne des trajets ne dépend plus d'un montant par trajet", () => {
    expect(anfrageQuelle).toMatch(/\{mehrfach && <div className="kf-vh" data-testid="kf-vorschlag-fahrten">\{wegeSumme\(fahrten\)\} \{tt\("Fahrten"\)\}\{betragJeFahrt != null \?/);
  });
});
