// ============================================================
//  REVUE gemeinsam 11.11.2026 · R2 — aria-controls NE NOMME QUE CE QUI EXISTE.
//  La recherche du module (combobox) et le bouton « ⚙ Filter » du téléphone nommaient par
//  aria-controls une liste / un tiroir ABSENTS du document tant qu'ils sont fermés : un lecteur
//  d'écran annonce un lien mort, et les contrôles d'accessibilité (axe : aria-valid-attr-value)
//  le comptent comme une faute. Ouvert, le lien reste et pointe sur l'élément rendu.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ModulSuche from "../../modules/gemeinsam/ModulSuche.jsx";
import ModulNavigation from "../../modules/gemeinsam/ModulNavigation.jsx";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const controls = (html) => [...html.matchAll(/aria-controls="([^"]+)"/g)].map((m) => m[1]);
const nav = (sheetOffen) => ({ modulId: "t", schmal: true, sheetOffen, suche: "", filter: {}, aktiveFilter: 0,
  setSuche() {}, setFilter() {}, setSheetOffen() {}, zuruecksetzen() {} });
const filter = [{ id: "art", label: "Art", optionen: ["A", "B"] }];

describe("aria-controls", () => {
  it("ModulSuche fermée : aucun aria-controls vers une liste absente", () => {
    const h = renderToStaticMarkup(<ModulSuche modulId="fp" quellen={[]} label="Suchen" />);
    const fehlt = controls(h).filter((c) => !ids(h).has(c));
    expect(fehlt).toEqual([]);
  });
  it("ModulNavigation au téléphone, tiroir fermé : pas de lien mort ; ouvert : le lien vise le tiroir", () => {
    const zu = renderToStaticMarkup(<ModulNavigation nav={nav(false)} filter={filter} />);
    expect(zu).toContain("fsearch-fbtn");
    expect(controls(zu).filter((c) => !ids(zu).has(c))).toEqual([]);
    const auf = renderToStaticMarkup(<ModulNavigation nav={nav(true)} filter={filter} />);
    expect(controls(auf)).toEqual(["modnav-t-filter"]);
    expect(ids(auf).has("modnav-t-filter")).toBe(true);
  });
});

// Ouverte, dans un vrai Chromium : le combobox nomme la listbox rendue.
const SUCHE = `
import { createRoot } from "react-dom/client";
import ModulSuche from "src/modules/gemeinsam/ModulSuche.jsx";
const q = [{ id: "fz", titel: "Fahrzeuge", lesen: () => [{ id: 1, k: "GG-JS 214" }, { id: 2, k: "MA-XY 9" }], felder: (o) => [o.k], zeile: (o) => ({ titel: o.k }), schluessel: (o) => o.id, oeffnen() {} }];
createRoot(document.getElementById("wurzel")).render(<ModulSuche modulId="fp" quellen={q} label="Suchen" tastatur={false} />);
`;
describe("aria-controls · ouverte", () => {
  it("frappe « gg » : aria-controls vise la listbox présente ; sans résultat : plus de lien", async () => {
    const c = await chromiumOeffnen();
    expect(c.browser, c.grund).toBeTruthy();
    try {
      const page = await c.seite(await buendeln(SUCHE));
      await page.fill('[role="combobox"]', "gg");
      const ziel = await page.getAttribute('[role="combobox"]', "aria-controls");
      expect(ziel).toBeTruthy();
      expect(await page.evaluate((i) => (document.getElementById(i) || {}).getAttribute?.("role"), ziel)).toBe("listbox");
      await page.fill('[role="combobox"]', "zzzz");
      expect(await page.getAttribute('[role="combobox"]', "aria-controls")).toBeNull();
      expect(page.fehler).toEqual([]);
    } finally { await c.browser.close(); }
  }, 120000);
});
