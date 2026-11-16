// Audit métier 10.11.2026 · baustelle-ln m6 — (a) Rechnungen › Zugeordnet : « Nr. 26005 / 0,00 € · im Register » pour
// une facture de 900 € non payée (le montant est l'encaissé, eingNetto) — il se nomme « eingegangen » et le reste dû se
// dit (« offen 1.071,00 € ») ; (b) la case Abrechnung de la Zeiterfassung disait « 2026-11-10 10:06 » (ISO, heure UTC) :
// désormais TT.MM.JJJJ, heure de Berlin. ROUGE sur b3166c1009, VERT après.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import RechnungAbgleich from "../components/RechnungAbgleich.jsx";
import { berlinZeit } from "../../../lib/dates.js";

describe("audit 10.11 ln m6", () => {
  it("(a) l'encaissé se nomme, l'ouvert se dit", () => {
    const e = { key: "t|0", bi: 0, title: "BÜ Wiesloch", anrs: [], kunden: [], tage: [0], rechnr: "26005", reGesetzt: true, klasse: "zugeordnet",
      betrag: 0, reg: { nr: "26005", eingNetto: 0, offen: 1071, netto: 900 }, imRegister: true, kandidaten: [] };
    const html = renderToStaticMarkup(<RechnungAbgleich mgmt={{ rechnung: { eintraege: [e], bilanz: {} }, rechnungFremdeWochen: [] }}
      rechnreg={{ stand: "x", rows: [{ nr: "26005", eingNetto: 0, offen: 1071 }] }} week={{ tag: "t", blocks: [] }} toast={() => {}} />);
    expect(html).toMatch(/0,00\s€ eingegangen · offen 1\.071,00\s€ · /);
  });
  it("(b) la date de l'Abrechnung est lisible et berlinoise", () => {
    const src = readFileSync(new URL("../../zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/\{abr\.ts \? ` · \$\{berlinZeit\(abr\.ts\)\}` : ""\}/);
    expect(src).not.toMatch(/abr\.ts\.slice\(0, 16\)\.replace\("T", " "\)/);
    expect(berlinZeit("2026-11-10T10:06:00Z")).toMatch(/^10\.11\.2026, 11:06$/);
  });
});
