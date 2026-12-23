// ANCIENS LOTS (23.12.2026) — le plan à venir d'un projet et la trace d'un Nachtrag. Données inventées, aucune base réelle.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { PLAN_AB_MORGEN_SCHALTER as P, NACHTRAG_SPUR_SCHALTER as N, planAbMorgen, nachtragSpur } from "../spur1223.js";
import PlanAbMorgen, { NachtragSpur } from "../components/ProjektSpur1223.jsx";

const html = (x) => renderToStaticMarkup(x).replace(/<[^>]+>/g, "").replace(/\u00a0/g, " ");
const ist = { vorschau: { schichten: 4, stunden: 32, betrag: 1600 } };
const aend = (vorher, nachher, ts) => ({ von: "erfasst", nach: "erfasst", aktion: "geaendert", akteur: "Muster Erika", ts, aenderungen: { betrag: { vorher, nachher } } });
const n = { id: "n1", status: "storniert", verlauf: [{ nach: "erfasst" }, aend(100, 200, "2026-12-01T09:00:00Z"), aend(200, 350.5, "2026-12-02T09:00:00Z"),
  { von: "erfasst", nach: "storniert", akteur: "Muster Erika", notiz: "doppelt erfasst", ts: "2026-12-03T09:00:00Z" }] };
afterEach(() => _readFromFuerBank(null));

describe("AUS : rien", () => {
  it("les deux composants ne rendent rien", () => {
    _readFromFuerBank({});
    expect(html(<PlanAbMorgen ist={ist} />)).toBe(""); expect(html(<NachtragSpur n={n} />)).toBe("");
  });
});
describe("le plan à venir", () => {
  it("dit Schichten, heures, montant, et que cela ne compte pas comme Ist", () => {
    _readFromFuerBank({ [P]: "an" });
    const t = html(<PlanAbMorgen ist={ist} />);
    expect(t).toContain("Ab morgen geplant: 4 Schichten"); expect(t).toContain("32,0 h"); expect(t).toMatch(/1\.?600,00 €/); expect(t).toContain("zählt nicht als Ist");
  });
  it("sans prix : pas de « 0 € » ; sans plan : pas de ligne", () => {
    _readFromFuerBank({ [P]: "an" });
    const t = html(<PlanAbMorgen ist={{ vorschau: { schichten: 1, stunden: 8, betrag: 0 } }} />);
    expect(t).toContain("1 Schicht ·"); expect(t).not.toContain("€");
    for (const i of [null, {}, { vorschau: { schichten: 0, stunden: 0, betrag: 0 } }]) { expect(planAbMorgen(i)).toBe(null); expect(html(<PlanAbMorgen ist={i} />)).toBe(""); }
  });
});
describe("la trace d'un Nachtrag", () => {
  it("la Stornierung avec son motif, la dernière correction avant → après", () => {
    _readFromFuerBank({ [N]: "an" });
    const t = html(<NachtragSpur n={n} />);
    expect(t).toContain("Storniert · Muster Erika · 03.12.2026 — doppelt erfasst");
    expect(t).toContain("Geändert (2×) · Muster Erika · 02.12.2026 — Betrag: 200,00 € → 350,50 €");
  });
  it("un Nachtrag jamais corrigé, ou sans verlauf, ne dit rien ; une Stornierung ne se dit que si l'état est storniert", () => {
    _readFromFuerBank({ [N]: "an" });
    for (const x of [null, {}, { verlauf: [{ nach: "erfasst" }] }, { status: "erfasst", verlauf: [null] }]) expect(html(<NachtragSpur n={x} />)).toBe("");
    expect(nachtragSpur({ ...n, status: "pruefung" }).storniert).toBe(null);
  });
});
describe("les prises", () => {
  it("l'écran monte la ligne du plan une fois, la trace sur la carte et dans le modèle", () => {
    const q = readFileSync("src/modules/projekte/components/ProjekteBereich.jsx", "utf8");
    expect(q.split("<PlanAbMorgen ist={ist} weeks={weeks} />")).toHaveLength(2);
    expect(q.split("<NachtragSpur n={n} />")).toHaveLength(3);
  });
});
