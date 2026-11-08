// B3 · TankMa : l'écran converti lit les données réelles (useKraftstoff), pas la démo de la maquette.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
vi.mock("../../kraftstoff/hooks.js", () => ({ useKraftstoff: () => KF }));
vi.mock("../../kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/MeineAnfragen.jsx", () => ({ default: () => null }));
vi.mock("../../ma-design/ma-stil.js", () => ({}));
vi.mock("../../kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({
  useMeineWoche: () => ({ weeksQ: { isLoading: false, isError: false, data: null }, wochen: null, laedt: false, fehler: false, w: null, z: null }),
}));

import TankMa from "../TankMa.jsx";

const alt = (tage) => new Date(Date.now() - tage * 864e5).toISOString();
const frei = (id, tage, extra = {}) => ({
  id, status: "angenommen", besonderheit: false, schichtInfo: { baustelle: "BS-021 · Hafenblock", uhrzeit: "07:00 – 15:30" },
  betragFreigegeben: 68.4, transaktion: { betrag: 68.4, gesendetAm: alt(tage) }, createdAt: alt(tage), kmBerechnet: 352, hinRueck: true, beleg: { status: "fehlt" }, ...extra,
});
const html = () => renderToStaticMarkup(<TankMa me={{ id: "ma1" }} name="Test" />);

describe("TankMa", () => {
  it("sans donnée : aucun texte de démo de la maquette", () => {
    KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
    const h = html();
    expect(h).not.toContain("KA-118");
    expect(h).not.toContain("Hafenblock");
    expect(h).not.toContain("28,05");
    expect(h).not.toContain("Tankbeleg fehlt (");
    expect(h).toContain("Erst anfragen,");
    expect(h).toContain("Keine Woche im Plan.");
  });
  it("un Beleg manquant depuis 8 jours : carte « Tankbeleg fehlt (1) », relance d'une semaine, compteur 1", () => {
    KF = { laedt: false, anfragen: [frei("a1", 8)], saldo: -3.2, bewegungen: [] };
    const h = html();
    expect(h).toContain("Tankbeleg fehlt (1)");
    expect(h).toContain("Tankbeleg seit einer Woche offen");
    expect(h).toContain("BS-021");
    expect(h).toContain("Beleg offen");
    expect(h).toContain("md-neg");
  });
  it("une Anfrage en Prüfung est comptée « in Prüfung »", () => {
    KF = { laedt: false, anfragen: [{ id: "a2", status: "eingereicht", besonderheit: true, besonderheitGrund: "Werkstatt", createdAt: alt(1), betragVorschlag: 14.77 }], saldo: 0, bewegungen: [] };
    const h = html();
    expect(h).toContain("Besonderheit");
    expect(h).toContain("Vorschlag");
  });
});
