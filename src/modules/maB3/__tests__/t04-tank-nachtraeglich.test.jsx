// T04 (12.11.2026, M1.ba-12) · Tank MA : les gestes neufs ne se montent que derrière
// read_from["kraftstoff:ma_nachtraeglich"] = "ein". AUS = l'écran d'aujourd'hui, au caractère près.
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

let KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
vi.mock("../../kraftstoff/hooks.js", () => ({ useKraftstoff: () => KF, useFahrzeuge: () => ({ fahrzeuge: [], gelesen: true }) }));
vi.mock("../useKaNummern.js", async (orig) => ({ ...(await orig()), default: (a) => a }));
vi.mock("../../kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/MeineAnfragen.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({
  useMeineWoche: () => ({ weeksQ: { isLoading: false, isError: false, data: null }, wochen: null, laedt: false, fehler: false, w: null, z: null }),
}));
import TankMa from "../TankMa.jsx";
import { TankBlattNotfall, TankMaAktionen } from "../TankNachtraeglich.jsx";

const offen = { id: "a1", maId: "ma1", status: "eingereicht", besonderheit: true, besonderheitGrund: "Materialabholung", betragVorschlag: 20, createdAt: new Date().toISOString() };
const zurueck = { ...offen, id: "a2", status: "abgelehnt", zurueckgezogen: { am: new Date().toISOString(), grund: "" } };
const html = () => renderToStaticMarkup(<TankMa me={{ id: "ma1" }} name="Test" />);
afterEach(() => _readFromFuerBank(null));

describe("T04 · Tank MA", () => {
  it("AUS (absent, « an ») : ni bouton Notfall, ni mot neuf — le texte d'aujourd'hui", () => {
    KF = { laedt: false, anfragen: [offen, zurueck], saldo: 0, bewegungen: [] };
    for (const karte of [null, { "kraftstoff:ma_nachtraeglich": "an" }]) {
      _readFromFuerBank(karte);
      const h = html();
      expect(h).not.toContain("tkNotfall");
      expect(h).not.toContain("korrigieren oder zurückziehen");
      expect(h).toContain("Eine gesendete Anfrage kann man nicht ändern.");
    }
  });
  it("EIN : « Ohne Anfrage getankt? » et la liste dit ce qui se corrige ; une demande retirée se lit « zurückgezogen »", () => {
    KF = { laedt: false, anfragen: [offen, zurueck], saldo: 0, bewegungen: [] };
    _readFromFuerBank({ "kraftstoff:ma_nachtraeglich": "ein" });
    const h = html();
    expect(h).toContain('data-a="tkNotfall"');
    expect(h).toContain("korrigieren oder zurückziehen");
    expect(h).toContain(">zurückgezogen<");
  });
  it("lecture seule (nurLesen) : rien de neuf, même EIN", () => {
    _readFromFuerBank({ "kraftstoff:ma_nachtraeglich": "ein" });
    expect(renderToStaticMarkup(<TankMa me={{ id: "ma1" }} name="Test" nurLesen />)).not.toContain("tkNotfall");
  });
  it("feuille Notfall : envoi fermé tant que ticket, montant, litres et motif manquent", () => {
    const h = renderToStaticMarkup(<TankBlattNotfall me={{ id: "ma1" }} name="Test" />);
    expect(h).toMatch(/data-a="tkNotfallSenden" disabled/);
    expect(h).toContain("Tankbelegs anhängen");
  });
  it("boutons : non traitée → Korrigieren / Zurückziehen ; traitée → rien", () => {
    const h = renderToStaticMarkup(<TankMaAktionen anfrage={offen} me={{ id: "ma1" }} />);
    expect(h).toContain('data-a="tkKorrigieren"');
    expect(h).toContain('data-a="tkZurueckziehen"');
    expect(renderToStaticMarkup(<TankMaAktionen anfrage={{ ...offen, status: "angenommen", bearbeiter: "KM" }} me={{ id: "ma1" }} />)).toBe("");
  });
  it("Beleg réclamé → « Beleg verloren » ; déjà déclaré → le mot, plus le bouton", () => {
    const fehlt = { ...offen, status: "ausgezahlt", bearbeiter: "KM", transaktion: { betrag: 20, gesendetAm: new Date(Date.now() - 5 * 864e5).toISOString() }, beleg: null };
    expect(renderToStaticMarkup(<TankMaAktionen anfrage={fehlt} me={{ id: "ma1" }} />)).toContain('data-a="tkBelegVerloren"');
    const h = renderToStaticMarkup(<TankMaAktionen anfrage={{ ...fehlt, belegVerlustGemeldet: { grund: "x" } }} me={{ id: "ma1" }} />);
    expect(h).not.toContain("tkBelegVerloren");
    expect(h).toContain("Beleg verloren gemeldet");
  });
});
