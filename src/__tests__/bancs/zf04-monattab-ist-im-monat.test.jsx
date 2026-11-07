// ZF-04 · train 24 (B.zf01, 07.11.2026) — MonatTab rendu AVEC une Ist-Zeit du mois.
// Le commit 68e10f891 avait collé `import { istUnentschieden }` derrière un commentaire de fin de ligne :
// l'import n'existait pas, et `offeneIstZeiten` levait une ReferenceError dès qu'une Ist-Zeit du mois
// était là. Ni le build ni la suite ne rendaient MonatTab avec une Ist-Zeit. Données inventées.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { MonatTab } from "../../modules/lohn/components/LohnBereich.jsx";

const heute = new Date();
const tag = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}-02`;
const ID = "zf04-t24-erfunden";
const einsaetze = [{ id: ID, date: tag, name: "Nora Falkenbach (erfunden)", von: "07:00", bis: "15:00", net: 450,
  status: "", funktion: "100 SI", baustelle: "Prüfstand (erfunden)" }];
const ist = { [ID]: { von: "07:00", bis: "19:00", st: "offen" } };
const rendern = () => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(MonatTab, { einsaetze, sd: { mitarbeiter: [] }, konfig: {}, ist, statusMap: new Map(), toast: () => {},
    drole: "lohn", suche: "", goto: () => {}, onZiel: () => {} })));

describe("ZF-04 · MonatTab avec une Ist-Zeit du mois (train 24)", () => {
  it("se rend sans ReferenceError", () => {
    expect(rendern).not.toThrow();
  });
  it("l'import d'istUnentschieden est du CODE, pas un commentaire", () => {
    const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    const zeile = src.split("\n").find((l) => l.includes('import { istUnentschieden }'));
    expect(zeile).toBeTruthy();
    expect(zeile.slice(0, zeile.indexOf('import { istUnentschieden }'))).not.toContain("//");
  });
  it("le fichier garde 2807 lignes (verrou b13)", () => {
    const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(src.split("\n").length - 1).toBe(2807);
  });
});
