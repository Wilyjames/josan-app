// « Rechenweg drucken » : seulement ce calcul, avec le plan dont il vient ; après l'impression, l'écran est comme avant. Monde INVENTÉ.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RechenwegAbschnitt } from "../components/RechenwegAbschnitt.jsx";
import { NUR_SEITE, NUR_STIL, NUR_STIL_ID, NUR_TEIL, nurDrucken } from "../../../lib/export/nurDrucken.js";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { schulfall } from "./siplaFixture.js";

afterEach(() => vi.unstubAllGlobals());
/** Le strict nécessaire d'une page : attributs, <head>, écouteurs. */
function seite() {
  const el = () => { const a = new Map(); return { setAttribute: (k, v) => a.set(k, v), removeAttribute: (k) => a.delete(k), hat: (k) => a.has(k) }; };
  const wurzel = el(), teil = el(), kopf = [], hoert = {}, druck = { mal: 0, dabei: null };
  const stand = () => [teil.hat(NUR_TEIL), wurzel.hat(NUR_SEITE), kopf.some((s) => s.id === NUR_STIL_ID)];
  vi.stubGlobal("document", { documentElement: wurzel, head: { appendChild: (s) => kopf.push(s) }, createElement: () => { const s = { remove: () => kopf.splice(kopf.indexOf(s), 1) }; return s; },
    getElementById: (id) => kopf.find((s) => s.id === id) || null, querySelectorAll: () => (teil.hat(NUR_TEIL) ? [teil] : []) });
  vi.stubGlobal("window", { addEventListener: (n, f) => { hoert[n] = f; }, print: () => { druck.mal++; druck.dabei = stand(); } });
  return { teil, stand, hoert, druck };
}

describe("Rechenweg drucken", () => {
  it("während gedruckt wird, ist nur dieser Teil markiert ; danach ist alles weg", () => {
    const s = seite(); nurDrucken(s.teil); expect(s.druck).toEqual({ mal: 1, dabei: [true, true, true] });
    s.hoert.afterprint(); expect(s.stand()).toEqual([false, false, false]);
  });
  it("ohne Element druckt die Seite wie bisher", () => { const s = seite(); nurDrucken(null); expect(s.druck).toEqual({ mal: 1, dabei: [false, false, false] }); });
  it("der Stil gilt nur auf dem Papier", () => { expect(NUR_STIL.startsWith("@media print{")).toBe(true); expect(NUR_STIL.trim().endsWith("}")).toBe(true); });
  it("das Papier sagt, aus welchem Plan die Rechnung kommt ; ohne Dossier nur die Nummer", () => {
    const modell = siplaModell(schulfall({})), plan = planen(modell, {}), h = (dossier) => renderToStaticMarkup(createElement(RechenwegAbschnitt, { modell, plan, optionen: {}, dossier }));
    expect(h({ version: 3 })).toContain(`<p class="print-title" data-anker="projektierung-rechenweg-kopf">Sicherungsplan ${modell.kopf.nummer} · Projektierung Version 3</p>`); expect(h(null)).toContain(`Sicherungsplan ${modell.kopf.nummer}</p>`);
  });
});
