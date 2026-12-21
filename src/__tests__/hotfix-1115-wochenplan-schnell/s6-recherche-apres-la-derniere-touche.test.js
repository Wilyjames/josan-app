// ============================================================
//  HOTFIX 15.11.2026 · lenteur A3 — LA RECHERCHE DU WOCHENPLAN FILTRE APRÈS LA
//  DERNIÈRE TOUCHE (≈150 ms), plus à chaque lettre.
//   ① cinq lettres tapées vite : l'hôte reçoit UNE valeur, le mot entier, 150 ms
//      après la dernière ;
//   ② Entrée / champ vidé : tout de suite, et l'envoi en attente ne repart pas ;
//   ③ l'annulation (remise à zéro par l'hôte) : rien ne part après ;
//   ④ le champ rend un <input> avec la valeur de l'hôte et ses attributs ;
//   ⑤ App.jsx : le champ de recherche du plan est ce champ (ligne remplacée,
//      22520 lignes), et plus un <input> qui écrit `search` à chaque lettre.
//  ROUGE SANS LE FIX : le module n'existe pas, ⑤ trouve l'ancien champ.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const laden = async () => ({ ...(await import("../../lib/sucheSpaet.js")), ...(await import("../../components/SuchFeldSpaet.jsx")) });
afterEach(() => { vi.useRealTimers(); });

describe("hotfix 15.11 · A3 — la recherche du plan attend la fin de la frappe", () => {
  it("① cinq lettres vite : une seule valeur, le mot entier, 150 ms après la dernière", async () => {
    const { spaeter, SUCHE_SPAET_MS } = await laden();
    expect(SUCHE_SPAET_MS).toBe(150);
    vi.useFakeTimers();
    const vu = []; const sp = spaeter((v) => vu.push(v));
    for (const t of ["B", "Ba", "Bah", "Bahn", "Bahnh"]) { sp(t); vi.advanceTimersByTime(60); }
    expect(vu).toEqual([]);                      // 60 ms après la dernière touche : rien encore
    vi.advanceTimersByTime(89); expect(vu).toEqual([]);
    vi.advanceTimersByTime(1); expect(vu).toEqual(["Bahnh"]);
    vi.advanceTimersByTime(1000); expect(vu).toEqual(["Bahnh"]);
    expect(sp.wartet()).toBe(false);
  });

  it("② tout de suite (Entrée, champ vidé) : une fois, et l'envoi en attente ne repart pas", async () => {
    const { spaeter } = await laden();
    vi.useFakeTimers();
    const vu = []; const sp = spaeter((v) => vu.push(v));
    sp("Gle"); sp.sofort("Gleis");
    expect(vu).toEqual(["Gleis"]);
    vi.advanceTimersByTime(1000); expect(vu).toEqual(["Gleis"]);
  });

  it("③ annulé : rien ne part", async () => {
    const { spaeter } = await laden();
    vi.useFakeTimers();
    const vu = []; const sp = spaeter((v) => vu.push(v));
    sp("Sig"); expect(sp.wartet()).toBe(true); sp.ab();
    vi.advanceTimersByTime(1000); expect(vu).toEqual([]);
  });

  it("④ le champ rend la valeur de l'hôte et ses attributs", async () => {
    const { default: SuchFeldSpaet } = await laden();
    const html = renderToStaticMarkup(createElement(SuchFeldSpaet, { value: "Tor 3", onChange: () => {}, placeholder: "Suchen", "aria-label": "Suchen" }));
    expect(html).toMatch(/^<input /);
    expect(html).toContain('value="Tor 3"'); expect(html).toContain('placeholder="Suchen"'); expect(html).toContain('aria-label="Suchen"');
  });

  it("⑤ App.jsx : le champ de recherche du plan attend la fin de la frappe (ligne remplacée)", () => {
    const zeilen = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const feld = zeilen.filter((z) => z.includes("Suchen — Baustelle · A-Nr. · Mitarbeiter · Material · Treffpunkt · Funktion …") && z.includes("value={search}"));
    expect(feld.length).toBe(1);
    expect(feld[0]).toContain("<SuchFeldSpaet value={search} onChange={setSearch}");
    expect(feld[0]).not.toContain("onChange={e=>setSearch(e.target.value)}");
    expect(zeilen.some((z) => z.includes('import SuchFeldSpaet from "../components/SuchFeldSpaet.jsx"'))).toBe(true);
  });
});
