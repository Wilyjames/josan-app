// cs4n (09.11.2026, le propriétaire) — l'écran du Manager : n'accorder qu'une partie
// (jours ou trajets), le montant suit. Décision nommée : défaut = tout ce qui
// est demandé ; le montant proposé = betragJeFahrt × Σ accordés (sinon prorata
// du Vorschlag) ; l'écran ENVOIE toujours la liste accordée pour une Anfrage
// multi-jours.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import FreigabeFahrten from "../components/FreigabeFahrten.jsx";
import { betragFuerWahl } from "../logic.js";

const QUELLE = readFileSync(fileURLToPath(new URL("../components/LeitstandAnfragen.jsx", import.meta.url)), "utf8");
const sid = (d) => `09.11-15.11.26_2_${d}_0`;
const A = { id: "a", status: "eingereicht", schichtId: sid(0), betragVorschlag: 13.5, betragJeFahrt: 4.5,
  fahrten: [{ schichtId: sid(0), datumIso: "2026-11-09", wege: 1 }, { schichtId: sid(1), datumIso: "2026-11-10", wege: 2 }] };

describe("cs4n · Leitstand", () => {
  it("le montant suit les trajets accordés", () => {
    expect(betragFuerWahl(A, { [sid(0)]: 1, [sid(1)]: 2 })).toBe(13.5);
    expect(betragFuerWahl(A, { [sid(0)]: 0, [sid(1)]: 1 })).toBe(4.5);
    expect(betragFuerWahl({ ...A, betragJeFahrt: null }, { [sid(1)]: 2 })).toBe(9);   // prorata 2/3 de 13,50
  });
  it("montre chaque jour demandé, coché, avec ses trajets, et la somme", () => {
    const h = renderToStaticMarkup(<FreigabeFahrten anfrage={A} wahl={{ [sid(0)]: 1, [sid(1)]: 1 }} onChange={() => {}} />);
    expect(h).toContain("Mo 09.11.");
    expect(h).toContain("Di 10.11.");
    expect((h.match(/type="checkbox" checked=""/g) || []).length).toBe(2);
    expect(h).toMatch(/2 \/ 3 Fahrten · Vorschlag 9,00/);
  });
  it("rien pour une Anfrage ancienne", () => {
    expect(renderToStaticMarkup(<FreigabeFahrten anfrage={{ id: "x", schichtId: sid(0), status: "eingereicht" }} wahl={{}} onChange={() => {}} />)).toBe("");
  });
  it("l'écran envoie la liste accordée, défaut = tout ce qui est demandé", () => {
    expect(QUELLE).toContain("useState(() => Object.fromEntries(fahrtenDerAnfrage(a).map((f) => [f.schichtId, f.wege])))");
    expect(QUELLE).toContain("fahrtenFreigegeben: a.fahrten && a.fahrten.length ? Object.entries(fahrtWahl).filter(([, w]) => +w > 0)");
    expect(QUELLE).toContain("<FreigabeFahrten anfrage={a} wahl={fahrtWahl}");
  });
});
