// ============================================================
//  REV-FUHRPARK 4 (11.11.2026, n° 11 de l'audit) — la liste des protocoles
//  s'arrête aux 60 plus récents ; au-delà, les plus anciens disparaissaient
//  SANS UN MOT. Elle dit désormais combien ne sont pas montrés. Rendu réel
//  de l'écran « fzprotokoll », sans DOM. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import FuhrparkBereich from "../../modules/fuhrpark/components/FuhrparkBereich.jsx";

const pv = (i) => ({ id: "pv" + i, fahrzeugId: "fz1", kennzeichen: "XX-P 1", art: i % 2 ? "rueckgabe" : "uebernahme",
  maName: "Testfahrer", km: 1000 + i, tank: "voll", ts: new Date(Date.UTC(2026, 0, 1) + i * 3600e3).toISOString(), unterschriftId: "sig" + i });
const schirm = (n) => {
  queryClient.setQueryData(["fuhrpark", "uebersicht"], {
    fahrzeuge: [{ id: "fz1", kennzeichen: "XX-P 1", typ: "auto", status: "verfuegbar", mitarbeiterId: null }],
    zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
    fuehrerscheine: {}, protokolle: Array.from({ length: n }, (_, i) => pv(i)), dokumente: [], fahrzeugAnfragen: [] });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(FuhrparkBereich, { view: "fzprotokoll", mitarbeiter: [], data: {}, toast: () => {}, drole: "fuhrpark" })));
};
const zeilen = (html) => (html.match(/data-fuhrpark-key="pv\d+"/g) || []).length;

describe("REV-FUHRPARK 4 · la liste des protocoles dit ce qu'elle ne montre pas", () => {
  it("63 protocoles → 60 lignes, les plus récents, et « 3 weitere, ältere Protokolle »", () => {
    const html = schirm(63);
    expect(zeilen(html)).toBe(60);
    expect(html).toContain('data-fuhrpark-key="pv62"');
    expect(html).not.toContain('data-fuhrpark-key="pv2"');
    expect(html).toContain("3 weitere, ältere Protokolle sind hier nicht aufgeführt");
  });
  it("61 → le singulier", () => {
    expect(schirm(61)).toContain("1 weiteres, älteres Protokoll ist hier nicht aufgeführt");
  });
  it("témoin · 60 → aucune ligne « weitere »", () => {
    const html = schirm(60);
    expect(zeilen(html)).toBe(60);
    expect(html).not.toContain("fp.protokolle-weitere");
  });
});
