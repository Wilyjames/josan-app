// ============================================================
//  SMART CH7 · 12.11.2026 — la vue « Ketten » de la Lage, rendue.
//  AUS (read_from["smart.kette_kompass"] absent) : la Lage d'avant, sans la
//  vue ; EIN : « läuft », la ligne qui attend ce profil, « seit ».
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../components/Lage.jsx";
import { lageFuer } from "../../../lib/smart/lage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const JETZT = "2026-11-12T08:00:00.000Z";
const KETTEN = [{
  id: "neuer_auftrag:a1", kette: "neuer_auftrag", kontext: { baustelle: "Bank-Baustelle", auftragId: "a1" },
  eroeffnetAm: "2026-11-10T08:00:00.000Z", eroeffnetRolle: "einsatzleiter", abgebrochen: null, stand: "vorbereitet",
  schritte: ["baustelle_anlegen", "machbarkeit_entscheiden", "posten_eroeffnen", "material_planen", "unterkunft_pruefen", "einweisung_vorbereiten"]
    .map((code) => ({ code, stand: "offen", rang: 0, freigabe: null, ergebnis: null, refus: null, versuche: 0 })),
}];
const html = (drole, ketten) => renderToStaticMarkup(createElement(Lage, {
  drole, jetzt: JETZT,
  lage: lageFuer(drole, { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage", "projekte"], quellen: { ketten } }),
}));
afterEach(() => _readFromFuerBank({}));

describe("CH7 · la vue Ketten de la Lage", () => {
  it("AUS : aucune vue Ketten", () => {
    _readFromFuerBank({});
    expect(html("einsatzleiter", KETTEN)).not.toContain('data-anker="lage.ketten"');
  });
  it("EIN : läuft, la ligne de l'Einsatzleitung, seit", () => {
    _readFromFuerBank({ "smart.kette_kompass": "an" });
    const h = html("einsatzleiter", KETTEN);
    expect(h).toContain('data-anker="lage.ketten"');
    expect(h).toContain("1 läuft");
    expect(h).toContain('data-schritt="baustelle_anlegen"');
    expect(h).toContain("wartet auf dein Ja");
    expect(h).toContain("seit 10.11.2026");
  });
  it("EIN : un profil qui n'est pas attendu le lit, sans ligne", () => {
    _readFromFuerBank({ "smart.kette_kompass": "an" });
    const h = html("material", KETTEN);
    expect(h).toContain('data-anker="lage.ketten.leer"');
    expect(h).toContain('data-anker="lage.ketten.andere"');
  });
  it("EIN : magasin muet → « nicht gelesen », aucun chiffre", () => {
    _readFromFuerBank({ "smart.kette_kompass": "an" });
    const h = html("einsatzleiter", null);
    expect(h).toContain('data-anker="lage.ketten.nicht-gelesen"');
    expect(h).not.toContain('data-anker="lage.ketten.laeuft"');
  });
});
