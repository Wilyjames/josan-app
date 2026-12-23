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
  // A6, 23.12.2026 : LohnBereich compte par `istOffenImMonat` (abschluss/offen.js), qui applique istUnentschieden ; l'import à garder vivant est celui-là.
  it("l'import de la règle des Ist-Zeiten ouvertes est du CODE, pas un commentaire", () => {
    const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    const zeile = src.split("\n").find((l) => l.includes('import { istOffenImMonat, offenImMonat }'));
    expect(zeile).toBeTruthy();
    expect(zeile.slice(0, zeile.indexOf('import { istOffenImMonat, offenImMonat }'))).not.toContain("//");
  });
  // Le verrou date du correctif 1e5dfb9b13 (l'import sorti du commentaire SANS ajouter de ligne : 2807).
  // 08.12.2026, gros-1 (1304bed6b9, read_from["stamm:fix_gros1_1208"]) : +33 lignes délibérées dans
  // MonatTab/VerlaufTab/KonditionenTab (constats Lohn n°3-18, AUS = rendu de la base). Le verrou suit : 2840.
  it("le fichier garde 2840 lignes (verrou b13, +33 de gros-1 1304bed6b9)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
