// ============================================================
//  SMART v2 · LOT B — LA LAGE DU MITARBEITER, SECOND ÉTAGE : L'ÉCRAN RENDU.
//   ① les trois horizons et les instruments MESURABLES portent leurs ancres ;
//   ② le mot vient de la TABLE de l'hôte, le nombre est hors de la phrase ;
//   ③ une dimension NON LUE dit sa raison EN CLAIR (pas seulement au survol),
//     une ligne par raison ; sans source MA, elle ne se montre plus (T10) ;
//   ④ sans Lage : « nicht gemessen », jamais un écran vide ;
//   ⑤ le fichier de classes : chaque classe peinte a sa règle, aucune
//     couleur en dur, aucun accent grave (il sera posé dans styles.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import LageMitarbeiter from "../components/LageMitarbeiter.jsx";
import { lageMitarbeiter } from "../../../lib/smart/lageMitarbeiter.js";

// La table de l'hôte, au format de `lib/smart/dimensionen.js` (id, wort, ic, satz).
const TABELLE = ["zwilling", "vorschau", "assistent", "erfahrung", "kompass", "kette", "radar"]
  .map((id) => ({ id, wort: id[0].toUpperCase() + id.slice(1), ic: "◆", satz: "Satz " + id }));
const LUNDI = new Date("2026-10-05T00:00:00");
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const DATA = { weeks: [{ tag: "2026-W41", monday: LUNDI, blocks: [{
  titles: tage((d) => (d === 3 ? "Musterstadt Hbf" : "")),
  days: tage((d) => (d === 3 ? { uhrzeit: "22:00-06:00" } : {})),
  pers: [{ perDay: tage((d) => (d === 3 ? { gemeldet: "Erika Muster", funktion: "150 SA" } : {})) }] }] }] };
const lage = lageMitarbeiter({ data: DATA, person: { name: "Erika Muster" },
  jetzt: new Date("2026-10-06T08:00:00"), welt: null, dossiers: [], auftraege: [] });
const html = renderToStaticMarkup(createElement(LageMitarbeiter, { lage, dimensionen: TABELLE }));

describe("Lage MA · l'écran", () => {
  it("① les trois horizons et les instruments mesurables portent leurs ancres", () => {
    expect((html.match(/data-anker="lage-ma-horizont"/g) || []).length).toBe(3);
    expect((html.match(/data-anker="lage-ma-dimension"/g) || []).length, "T10 : les quatre sans source MA sont partis").toBe(3);
    for (const id of ["heute", "woche", "monat"]) expect(html).toContain(`data-horizont="${id}"`);
  });
  it("② le mot vient de la table, le nombre est à côté", () => {
    expect(html).toContain(">Assistent<");
    expect(html).toMatch(/lma-d-z">0</);
  });
  it("③ la raison d'un compte NON LU se lit en clair, une ligne par raison", () => {
    const lignes = html.match(/data-anker="lage-ma-grund"/g) || [];
    // T10 : une seule raison reste côté MA — la file non lue (Kompass).
    expect(lignes.length).toBe(1);
    expect(html, "l'excuse des quatre sans source MA est partie").not.toMatch(/Zwilling, Erfahrung, Kette, Radar/);
  });
  it("④ sans Lage : « nicht gemessen »", () => {
    const leer = renderToStaticMarkup(createElement(LageMitarbeiter, { lage: null, dimensionen: TABELLE }));
    expect(leer).toContain('data-anker="lage-ma-stumm"');
  });
  it("⑤ le fichier de classes tient la charte", () => {
    const css = readFileSync(new URL("../lage-ma.css.txt", import.meta.url), "utf8");
    const corps = css.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(corps, "aucune couleur en dur").not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    expect(css, "aucun accent grave").not.toContain(String.fromCharCode(96));
    expect(corps).not.toMatch(/!important|gradient/);
    const src = readFileSync(new URL("../components/LageMitarbeiter.jsx", import.meta.url), "utf8");
    const klassen = new Set([...src.matchAll(/["' ](lma-[a-z-]+)/g)].map((m) => m[1]));
    expect(klassen.size, "TÉMOIN : des classes sont bien lues").toBeGreaterThan(10);
    for (const k of klassen) expect(corps, "règle manquante : ." + k).toMatch(new RegExp("\\." + k + "[{ :,.>]"));
  });
});
