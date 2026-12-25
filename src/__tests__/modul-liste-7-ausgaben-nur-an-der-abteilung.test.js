// ============================================================
//  27.10.2026 — LISTE DES MODULES DE PROPRIETAIRE, n°7 : la même dépense avait
//  deux portes d'entrée. « Kosten & Erlöse › Stammdaten › AUSGABEN (real) »
//  prenait PSA, Kfz, Personal… à la main, pendant que les Abteilungen
//  (Personal › Kosten, PSA & Kleidung, Fuhrpark › Kosten) et « Eigene
//  Kosten » de la Statistik les prenaient déjà : une facture saisie aux deux
//  endroits comptait deux fois.
//
//  Choix de Proprietaire : « Saisie aux Abteilungen ». Le bloc devient une
//  lecture : les lignes déjà saisies restent visibles et comptent toujours
//  (aucune n'est effacée, plus de ×), et il mène aux quatre écrans de saisie.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const FIN = APP.slice(APP.indexOf("function FinanzenView({"), APP.indexOf("function ZertPflege({"));

describe("n°7 — Ausgaben werden an der Abteilung erfasst", () => {
  it("Kosten & Erlöse nimmt keine Ausgabe mehr an und löscht keine", () => {
    expect(FIN.length).toBeGreaterThan(5000);
    expect(FIN).not.toContain("const addA=");
    expect(FIN).not.toContain('{tt("+ Ausgabe")}');
    expect(FIN).not.toContain("setFin({...F,ausgaben:");
  });

  it("die alten Ausgaben bleiben lesbar, und der Weg zur Abteilung ist da", () => {
    expect(FIN).toContain('t="Ausgaben (real)"');
    expect(FIN).toContain("liste={F.ausgaben}>{(sicht)=>sicht.slice().sort(");   // 25.12.2026 (Chef : « changer les dates ») : die Liste folgt der gewählten Zeit, « Alle Monate zeigen » gibt alles zurück
    expect(FIN).toContain('data-testid="finanzen-ausgaben-nur-lesen"');
    for (const v of ["kosten", "psakleidung", "fzkosten", "statkosten"]) expect(FIN, v).toContain(`zuAbteilung("${v}")`);
  });
});
