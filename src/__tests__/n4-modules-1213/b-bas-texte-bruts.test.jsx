// N4 (13.12) · app-B BAS — textes techniques bruts :
//  LexofficeAbgleich.jsx:39-41 (e.message resté à l'écran), KennzahlenSchirm.jsx:46 (uuid à la place d'un nom),
//  SpeicherView.jsx:116 (catch{} vide puis « vidé » annoncé).
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { hakenReact, haken } from "./_haken.js";
vi.mock("react", async (orig) => hakenReact(await orig()));
vi.mock("../../modules/kraftstoff/lexofficeStatus.js", async (orig) => ({ ...(await orig()),
  lexofficeZeilenLaden: async () => null, lexofficeAbonnieren: () => () => {} }));
const { default: Abgleich } = await import("../../modules/kraftstoff/components/LexofficeAbgleich.jsx");
const alle = (e, f, aus = []) => { if (Array.isArray(e)) { e.forEach((x) => alle(x, f, aus)); return aus; }
  if (!e || typeof e !== "object" || !e.props) return aus; if (f(e)) aus.push(e); alle(e.props.children, f, aus); return aus; };
const text = (e) => (Array.isArray(e) ? e.map(text).join("") : e == null || typeof e === "boolean" ? "" : typeof e !== "object" ? String(e) : text(e.props && e.props.children));

describe("LexofficeAbgleich · la meldung d'échec", () => {
  it("TypeError → « Nicht möglich — <phrase allemande> », jamais le texte technique", async () => {
    const toast = vi.fn();
    const h = haken(() => Abgleich({ toast, api: { abgleichen: async () => { throw new TypeError("Cannot read properties of null (reading 'rpc')"); } } }));
    const knopf = alle(h.wert, (e) => e.props["data-anker"] === "kraftstoff.lexoffice-abgleichen")[0];
    await knopf.props.onClick();
    const m = alle(h.render(), (e) => e.props["data-anker"] === "kraftstoff.lexoffice-abgleich-meldung")[0];
    expect(text(m)).toMatch(/^Nicht möglich — /);
    expect(text(m)).not.toMatch(/Cannot read|TypeError|rpc/);
  });
});

describe("Kennzahlen-Schirm · case sans nom", () => {
  it("un slot sans nom dit « benannt (Name fehlt) », jamais personId", () => {
    const s = readFileSync("src/modules/kennzahlenSchirm/KennzahlenSchirm.jsx", "utf8");
    expect(s).toContain('r.slot.name || tt("benannt (Name fehlt)")');
    expect(s).not.toContain("r.slot.personId");
  });
});

describe("Speicher · vider le cache", () => {
  it("un retrait qui échoue est compté et dit ; pas de rechargement annoncé comme réussi", () => {
    const s = readFileSync("src/modules/dateien/SpeicherView.jsx", "utf8");
    expect(s).not.toMatch(/localStorage\.removeItem\(k\);\}\);\}catch\{\}/);
    expect(s).toMatch(/catch\{nicht\+\+;\}/);
    expect(s).toMatch(/if\(nicht!==0\)\{toast\(/);
    expect(s).toContain("Einträge konnten nicht gelöscht werden — die Seite wurde nicht neu geladen.");
  });
});

describe("GfLeitlinien (remarque app-A) · champ éteint = motif dit", () => {
  it("chaque `disabled={!darf}` porte le title « Nur die Geschäftsführung kann das ändern »", () => {
    const s = readFileSync("src/modules/koordination/components/GfLeitlinien.jsx", "utf8");
    const aus = s.match(/<input[^>]*disabled=\{!darf\}[^>]*>/g) || [];
    expect(aus.length).toBeGreaterThan(0);
    for (const x of aus) expect(x).toContain('title={darf ? undefined : tt("Nur die Geschäftsführung kann das ändern")}');
  });
});
