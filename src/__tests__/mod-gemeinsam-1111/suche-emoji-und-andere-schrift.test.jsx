// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G10 — UNE FRAPPE QUI NE SE PLIE À RIEN N'EST PAS UNE FRAPPE VIDE.
//  Le pli de recherche de la maison (suchFalten, lib/maSuche.js) ne garde que a–z et 0–9. Une frappe en
//  emoji (« 🚧 »), en alphabet non latin (« Иван ») ou d'un signe seul (« § ») se pliait donc en chaîne
//  vide, et « vide » voulait dire « tout passe » : la recherche de la navigation commune montrait TOUTES
//  les lignes avec la croix × allumée ; le filtre de liste restait éteint ; la recherche du module ne
//  cherchait pas. Voulu : une telle frappe se cherche telle quelle (sans casse) ; la frappe vraiment vide,
//  et toute frappe qui se plie, gardent exactement la grammaire d'avant.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { suchPasst, treffer } from "../../modules/gemeinsam/modulNavigation.js";
import { suchGewicht, modulSuchen, listePasst, listeAktiv, suchAktiv } from "../../modules/gemeinsam/modulSuche.js";
import { buendeln, chromiumOeffnen } from "./_chromium.js";
import { css } from "../../styles.js";

const LISTE = [{ id: 1, was: "Absperrgitter", wo: "Bf Landau" }, { id: 2, was: "🚧 Warnbake", wo: "Mannheim Rbf" }, { id: 3, was: "Handlampe", wo: "Иван Петров" }];

describe("navigation commune (suchPasst / treffer)", () => {
  it("emoji, cyrillique, signe seul : seules les lignes qui les portent passent", () => {
    expect(treffer(LISTE, { suche: "🚧" }, { felder: ["was", "wo"] }).map((e) => e.id)).toEqual([2]);
    expect(treffer(LISTE, { suche: "иван" }, { felder: ["was", "wo"] }).map((e) => e.id)).toEqual([3]);
    expect(treffer(LISTE, { suche: "§" }, { felder: ["was", "wo"] })).toEqual([]);
    expect(suchPasst({ a: "Lager" }, "😀", ["a"])).toBe(false);
  });
  it("témoins : vide ou blancs → tout ; latin → la grammaire d'avant (accents, ordre libre, ß)", () => {
    for (const leer of ["", "   ", null, undefined]) expect(treffer(LISTE, { suche: leer }, { felder: ["was", "wo"] }).length).toBe(3);
    expect(treffer(LISTE, { suche: "landau absperr" }, { felder: ["was", "wo"] }).map((e) => e.id)).toEqual([1]);
    expect(suchPasst({ a: "Straße" }, "STRASSE", ["a"])).toBe(true);
    expect(treffer(LISTE, { suche: "Иван hand" }, { felder: ["was", "wo"] }).map((e) => e.id)).toEqual([3]);   // mixte : le mot qui se plie décide, comme avant
  });
});

describe("recherche du module et filtre de liste (modulSuche.js)", () => {
  const quelle = { id: "q", titel: "Q", lesen: () => LISTE, felder: (o) => [o.was, o.wo], zeile: (o) => ({ titel: o.was }), schluessel: (o) => o.id };
  it("la recherche du module trouve l'emoji et le nom cyrillique", () => {
    expect(modulSuchen([quelle], "🚧")[0].treffer.map((t) => t.schluessel)).toEqual(["2"]);
    expect(modulSuchen([quelle], "Петров")[0].treffer.map((t) => t.schluessel)).toEqual(["3"]);
    expect(suchAktiv("🚧")).toBe(true);
    expect(modulSuchen([quelle], "§§")).toEqual([]);
  });
  it("le filtre de liste s'allume et filtre", () => {
    expect(listeAktiv("🚧")).toBe(true);
    expect(LISTE.filter((o) => listePasst([o.was, o.wo], "🚧")).map((o) => o.id)).toEqual([2]);
    expect(LISTE.filter((o) => listePasst([o.was, o.wo], "Ив")).map((o) => o.id)).toEqual([3]);
    expect(listePasst([undefined, null, 7], "Ж")).toBe(false);
  });
  it("témoins : rien ne change pour le latin, le vide et la frappe trop courte", () => {
    expect(suchGewicht(["GG-JS 214"], "gg js214")).toBe(4);
    expect(suchGewicht(["Jörg Müller"], "mü jö")).toBe(2);
    expect([suchAktiv(""), suchAktiv(" "), suchAktiv("g"), suchAktiv("gg"), suchAktiv("Ж")]).toEqual([false, false, false, true, false]);
    expect([listeAktiv(""), listeAktiv("  "), listeAktiv("g")]).toEqual([false, false, true]);
    expect(listePasst(["abc"], "")).toBe(true);
    expect(modulSuchen([quelle], "g")).toEqual([]);
  });
});

const BUEHNE = `
import { createRoot } from "react-dom/client";
import { useMemo } from "react";
import ModulSuche from "src/modules/gemeinsam/ModulSuche.jsx";
import ListenFilter from "src/modules/gemeinsam/ListenFilter.jsx";
import { useListenFilter } from "src/modules/gemeinsam/useListenFilter.js";
const L = ${JSON.stringify(LISTE)};
const felder = (o) => [o.was, o.wo];
function App() {
  const quellen = useMemo(() => [{ id: "q", titel: "Material", lesen: () => L, felder, zeile: (o) => ({ titel: o.was }), schluessel: (o) => o.id, oeffnen: () => {} }], []);
  const lf = useListenFilter(L, felder);
  return <div><ModulSuche modulId="s" quellen={quellen} label="Suchen" /><ListenFilter lf={lf} label="Filtern" /><ul id="liste">{lf.liste.map((o) => <li key={o.id}>{o.was}</li>)}</ul></div>;
}
createRoot(document.getElementById("wurzel")).render(<App />);
`;
let c, page;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) page = await c.seite(await buendeln(BUEHNE), { css }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("à l'écran (Chromium)", () => {
  it("« 🚧 » dans le filtre de liste : 1 / 3 et la croix ; dans la recherche du module : une ligne et « 1 Treffer »", async () => {
    if (!page) { throw new Error("[mod-gemeinsam] kein Chromium — ce banc ne prouve rien sans navigateur (CHROME_PATH ou /opt/pw-browsers/chromium) : " + c.grund); }
    await page.fill("[data-listenfilter] input", "🚧");
    expect(await page.locator("#liste li").allTextContents()).toEqual(["🚧 Warnbake"]);
    expect(await page.locator(".lfilter-n").textContent()).toBe("1 / 3");
    expect(await page.locator("[data-listenfilter] .fsearch-x").count()).toBe(1);
    await page.fill("[data-modulsuche] input", "🚧");
    expect(await page.locator(".msuche-o").allTextContents()).toEqual(["🚧 Warnbake"]);
    expect(await page.locator("[data-modulsuche] [role=status]").textContent()).toBe("1 Treffer");
    expect(page.fehler).toEqual([]);
  }, 60000);
});
