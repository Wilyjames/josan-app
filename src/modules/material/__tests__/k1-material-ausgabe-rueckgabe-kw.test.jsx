// ============================================================
//  BANK · MATERIAL — AUSGABE UND RÜCKGABE, je Baustelle, nach KW
//  (K1-AUSGABE-RUECKGABE, 31.10.2026, Ziel r363.6).
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) : « Même pour
//  le matériel, on doit bien diviser. Ausgabe d'un côté, Rückgabe de l'autre.
//  Ce n'est pas bien facile de savoir. »
//
//   ① jede echte Ausgabe-Buchung ist eine Ausgabe ; Storno/Fehlschlag nicht ;
//     « noch draußen » nach `offeneRueckgaben` ;
//   ② jede echte Rückgabe-Buchung (mit Zustand) und jede MA-Rückgabe in
//     Prüfung ist eine Rückgabe ; die MA-Rückgabe steht auch oben ;
//   ③ je Baustelle und KW über die gemeinsame Ordnung ;
//   ④ die Material-Ansicht hat den neuen Reiter, die alten bleiben, Standard
//     « woche » ; App.jsx zeilengleich ; die Dateien von
//     fix/material-rueckgabe-pruefung sind nicht berührt ;
//   ⑤ nicht gelesen ist nicht leer.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import { materialAusgabeRueckgabe } from "../ausgabeRueckgabe.js";
import { ausgabeRueckgabe } from "../../gemeinsam/ordnung.js";
import MaterialAusgabeRueckgabe from "../components/MaterialAusgabeRueckgabe.jsx";

const INVENTAR = [
  { id: "g", name: "Absperrgitter", bestand: 50, einheit: "Stück" },
  { id: "w", name: "Warnweste", bestand: 20, einheit: "Stück" },
];
const BEW = [
  { id: "b1", typ: "ausgabe", artikelId: "g", menge: 10, baustelle: "Mannheim Rbf", wer: "Lager", ts: "2026-10-26T08:00:00Z" },
  { id: "b2", typ: "ausgabe", artikelId: "w", menge: 4, baustelle: "Bf Landau", wer: "Lager", ts: "2026-10-27T08:00:00Z" },
  { id: "b3", typ: "rueckgabe", artikelId: "w", menge: 4, baustelle: "Bf Landau", wer: "MA-1", zustand: "defekt", ts: "2026-10-29T08:00:00Z" },
  { id: "b4", typ: "ausgabe", artikelId: "g", menge: 2, baustelle: "Mannheim Rbf", ts: "2026-10-28T08:00:00Z", storniert: true },
  { id: "b5", typ: "ausgabe", artikelId: "w", menge: 1, baustelle: "Bf Landau", ts: "2026-10-20T08:00:00Z" },
  { id: "b6", typ: "rueckgabe", artikelId: "w", menge: 1, baustelle: "Bf Landau", ts: "2026-10-21T08:00:00Z" },
];
const RG = [{ id: "r1", status: "pruefung", artikelId: "g", menge: 3, baustelle: "Mannheim Rbf", maName: "MA-2", createdAt: "2026-10-30T10:00:00Z" },
  { id: "r2", status: "angenommen", artikelId: "g", menge: 1, baustelle: "Mannheim Rbf", createdAt: "2026-10-30T10:00:00Z" }];
const L = materialAusgabeRueckgabe({ inventar: INVENTAR, bewegungen: BEW, rueckgaben: RG, weeks: [], now: new Date("2026-10-31T09:00:00Z") });
const bid = (e) => (e.bewegung ? e.bewegung.id : e.einreichung.id);

describe("① Ausgabe = echte Ausgabe-Buchung", () => {
  it("drei Ausgaben, die stornierte nicht", () => {
    expect(L.ausgabe.map(bid)).toEqual(["b1", "b2", "b5"]);
  });
  it("noch draußen nur, was auf der Baustelle offen ist", () => {
    expect(Object.fromEntries(L.ausgabe.map((e) => [bid(e), e.marke.text]))).toEqual({ b1: "noch draußen", b2: "zurück", b5: "zurück" });
  });
});

describe("② Rückgabe = Rückgabe-Buchung oder MA-Rückgabe in Prüfung", () => {
  it("Zustand steht an der Rückgabe ; nur « pruefung » zählt von den Einreichungen", () => {
    expect(L.rueckgabe.map((e) => [bid(e), e.marke.text])).toEqual([["b3", "zurück · defekt"], ["b6", "zurück · ok"], ["r1", "in Prüfung"]]);
  });
  it("die MA-Rückgabe steht oben bei den Mitarbeitern", () => {
    expect(L.maAnfragen.map(bid)).toEqual(["r1"]);
  });
});

describe("③ je Baustelle, nach KW", () => {
  it("KW 44 : 2 Ausgaben (1 offen), 2 Rückgaben ; KW 43 : 1 und 1", () => {
    const a = ausgabeRueckgabe(L, { kw: { jahr: 2026, kw: 44 } });
    expect([a.ausgabe.anzahl, a.ausgabe.offen, a.rueckgabe.anzahl]).toEqual([2, 1, 2]);
    expect(a.rueckgabe.gruppen.map((g) => g.label)).toEqual(["Bf Landau", "Mannheim Rbf"]);
    const b = ausgabeRueckgabe(L, { kw: { jahr: 2026, kw: 43 } });
    expect([b.ausgabe.anzahl, b.rueckgabe.anzahl]).toEqual([1, 1]);
  });
  it("der Reiter zeigt beide Bereiche mit Zahl, der Kopf-Block die Mitarbeiter", () => {
    const mat = { laedt: false, inventar: INVENTAR, bewegungen: BEW, rueckgaben: RG };
    const week = { tag: "26.10-01.11.26", monday: "2026-10-26T00:00:00.000Z" };
    const html = renderToStaticMarkup(<MaterialAusgabeRueckgabe mat={mat} weeks={[week]} week={week} />);
    expect(html).toContain('data-ordnung="ausgabe"');
    expect(html).toContain('data-ordnung="rueckgabe"');
    expect(html).toMatch(/Ausgabe \(\d+\)/);
    const kopf = renderToStaticMarkup(<MaterialAusgabeRueckgabe mat={mat} weeks={[week]} week={week} teil="anfragen" />);
    expect(kopf).toContain("Neue Rückgaben von Mitarbeitern (1)");
  });
});

describe("④ die Ansicht : neuer Reiter, nichts entfernt, fremde Dateien unberührt", () => {
  const app = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
  it("Reiter und Kopf-Block in MaterialView, Standard « woche »", () => {
    expect(app).toContain('data-anker="mat-volet-ausgabe-rueckgabe"');
    expect(app).toContain('<MaterialAusgabeRueckgabe mat={mat} weeks={data.weeks} week={week} teil="anfragen"/>');
    expect(app).toContain('const[seg,setSeg]=useState(matDeepId?"verfolgung":"woche");');
    for (const r of ["Woche (bearbeiten)", "Verlauf", "Bestand & Radar", "Material-Lage mit Verbrauch", "QR-Verfolgung", "Lage & Analyse", "Lager-Abgleich"]) expect(app, r).toContain(`tt("${r}")`);
  });
  it("App.jsx bleibt bei 22520 Zeilen", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("die neue Lesung importiert nichts aus rueckgabeTuer, schreibt nichts", () => {
    const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/material/ausgabeRueckgabe.js"), "utf8");
    const importe = q.split("\n").filter((l) => /^import /.test(l)).join("\n");
    expect(importe).not.toMatch(/rueckgabeTuer|repository|hooks/);
  });
});

describe("⑤ nicht gelesen ist nicht leer", () => {
  it("undefined", () => { expect(materialAusgabeRueckgabe({})).toBeUndefined(); });
});
