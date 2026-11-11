// ============================================================
//  R34 · R2 — « liegt schon auf VT2609-B07 — Erlös wird geteilt » : dit au
//  choix ① de la facture, AVANT le geste (avant : seulement après).
// ============================================================
import { describe, it, expect } from "vitest";
import "react";   // REV-LN 1111 : import inutilisé (eslint), JSX automatique
import { renderToStaticMarkup } from "react-dom/server";
import RechnungAbgleich from "../components/RechnungAbgleich.jsx";
import { schonZugeordnetAuf } from "../rechnungInsPlan.js";

const block = (titel, rechnr = "") => ({ titles: [titel], rechnr, days: Array(7).fill(null).map(() => ({})), pers: [] });
const DATA = { weeks: [
  { tag: "2026-10-26", monday: "2026-10-26", blocks: [block("VT2609-B07 Mainz", "RE-77")] },
  { tag: "2026-11-02", monday: "2026-11-02", blocks: [block("ECRAN-TEST")] },
] };
const REG = { stand: "2026-11-01", rows: [{ nr: "RE-77", eingNetto: 1000, kunde: "DB" }, { nr: "RE-10", eingNetto: 50, kunde: "DB" }] };

describe("R34 · R2 — la facture déjà ailleurs se dit au choix ①", () => {
  it("la fonction nomme les AUTRES chantiers, pas le sien, et se tait sur une Sammelrechnung", () => {
    expect(schonZugeordnetAuf(DATA, REG, "RE-77", "ECRAN-TEST")).toEqual(["VT2609-B07 Mainz"]);
    expect(schonZugeordnetAuf(DATA, REG, "RE-77", "VT2609-B07 Mainz")).toEqual([]);
    expect(schonZugeordnetAuf(DATA, REG, "RE-10", "ECRAN-TEST")).toEqual([]);
    const sammel = { ...REG, rows: [{ ...REG.rows[0], sammel: true }] };
    expect(schonZugeordnetAuf(DATA, sammel, "RE-77", "ECRAN-TEST")).toEqual([]);
  });

  it("l'écran le dit sous le choix ①, avant tout clic", () => {
    const mgmt = { rechnung: { eintraege: [], bilanz: {} }, rechnungFremdeWochen: [],
      rechnungSchonAuf: (nr, t) => schonZugeordnetAuf(DATA, REG, nr, t) };
    const html = renderToStaticMarkup(
      <RechnungAbgleich mgmt={mgmt} rechnreg={REG} week={DATA.weeks[1]} toast={() => {}} />);
    expect(html).toContain("lnb-rechnung-schon-auf");
    expect(html).toContain("Liegt schon auf");
    expect(html).toContain("VT2609-B07 Mainz");
    expect(html).toContain("Erlös wird geteilt");
  });
});
