// ============================================================
//  R3.4 · PERF (27.10.2026) — « Stundenlöhne » : une ligne de Mitarbeiter
//  ne pose ses champs que quand elle approche de l'écran (SichtbarZeilen).
//   ① sans IntersectionObserver (vieux navigateur, banc) : posé comme avant ;
//   ② avec IntersectionObserver, avant d'être vue : une ligne vide de même
//     largeur (colSpan = toutes les colonnes), AUCUN champ ;
//   ③ impression (beforeprint) : tout est posé ;
//   ④ App.jsx (LohnSaetze) passe par SichtbarZeilen, avec 4 colonnes fixes
//     + une par Funktion (ROUGE SANS LE CORRECTIF).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const zeile = (Z) => renderToStaticMarkup(h("table", null, h("tbody", null,
  h(Z, { spalten: 7 }, h("tr", null, h("td", null, "Anna Muster"), h("td", null, h("input", { className: "inp cell lohn", defaultValue: "15" })))))));

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("R3.4 · loehne : lignes posées à l'approche", () => {
  it("① sans IntersectionObserver : la ligne entière, comme avant", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { default: Z } = await import("../../components/SichtbarZeilen.jsx");
    const html = zeile(Z);
    expect(html).toContain("Anna Muster");
    expect(html).toContain("<input");
    expect(html).not.toContain("data-platzhalter");
  });

  it("② avec IntersectionObserver, avant d'être vue : une ligne vide, aucun champ", async () => {
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
    const { default: Z } = await import("../../components/SichtbarZeilen.jsx");
    const html = zeile(Z);
    expect(html).not.toContain("<input");
    expect(html).not.toContain("Anna Muster");
    expect(html).toContain('colSpan="7"');
    expect(html).toContain('aria-hidden="true"');
  });

  it("③ impression : tout est posé", async () => {
    const hoerer = {};
    vi.stubGlobal("window", { addEventListener: (t, f) => { hoerer[t] = f; } });
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
    const { default: Z } = await import("../../components/SichtbarZeilen.jsx");
    expect(typeof hoerer.beforeprint).toBe("function");
    hoerer.beforeprint();
    expect(zeile(Z)).toContain("<input");
  });

  it("④ App.jsx LohnSaetze passe par SichtbarZeilen", () => {
    const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain('import SichtbarZeilen from "../components/SichtbarZeilen.jsx";');
    // 28.10.2026 · EXT-06b (Koordinator #23) : la colonne « DATEV-PNr. » s'ajoute — 5 cellules avant les fonctions.
    expect(APP).toContain('return(<SichtbarZeilen key={m.id} spalten={5+FUNKTIONEN.length}><tr><td className="b">{m.name}');
    expect(APP).toContain("</SichtbarZeilen>);})}</tbody></table></div></Sec>");
    expect(APP).not.toContain('return(<React.Fragment key={m.id}><tr><td className="b">{m.name}');
  });
});
