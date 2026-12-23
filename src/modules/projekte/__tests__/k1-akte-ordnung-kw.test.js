// ============================================================
//  BANK · AKTE — Dokumente nach KW oder Typ geordnet
//  (K1-AUSGABE-RUECKGABE, 31.10.2026, Ziel r363.6).
//
//  Inhaber, 31.10.2026 (~09:30Z, laut Auftrag des Koordinators, diktiert) :
//  « Même dans le acte [Akten], il faudrait que tout soit classé, bien trié. »
//
//   ① nach KW : neueste Woche zuerst, KW-Etikett der gemeinsamen Navigation,
//     in der Gruppe das Neueste zuerst, « Ohne Datum » zuletzt ;
//   ② nach Typ : alphabetisch, « Ohne Typ » zuletzt ;
//   ③ « Liste » = die bisherige Reihenfolge, nichts geht verloren ;
//   ④ der Schirm trägt die Wahl, Standard « kw », die Dokument-Knöpfe bleiben.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { akteDokumenteOrdnen } from "../akteOrdnung.js";

const D = [
  { id: "1", vorlage: "lnw-infrago", erstelltAm: "2026-10-27T09:00:00Z" },
  { id: "2", vorlage: "baustellen-checkliste", erstelltAm: "2026-10-30T09:00:00Z" },
  { id: "3", vorlage: "baustellen-checkliste", erstelltAm: "2026-10-21T09:00:00Z" },
  { id: "4", vorlage: "", erstelltAm: null },
];

describe("① nach KW", () => {
  it("KW 44, KW 43, Ohne Datum ; Neuestes zuerst", () => {
    const g = akteDokumenteOrdnen(D, "kw");
    expect(g.map((x) => x.label)).toEqual(["KW 44 · 26.10.–01.11.2026", "KW 43 · 19.10.–25.10.2026", "Ohne Datum"]);
    expect(g[0].eintraege.map((d) => d.id)).toEqual(["2", "1"]);
  });
});

describe("② nach Typ", () => {
  it("alphabetisch, Ohne Typ zuletzt", () => {
    const g = akteDokumenteOrdnen(D, "typ");
    expect(g.map((x) => [x.label, x.anzahl])).toEqual([["baustellen-checkliste", 2], ["lnw-infrago", 1], ["Ohne Typ", 1]]);
  });
});

describe("③ Liste und Vollständigkeit", () => {
  it("die bisherige Reihenfolge, alle vier", () => {
    const g = akteDokumenteOrdnen(D, "keine");
    expect(g[0].eintraege.map((d) => d.id)).toEqual(["2", "1", "3", "4"]);
    for (const nach of ["kw", "typ"]) expect(akteDokumenteOrdnen(D, nach).reduce((s, x) => s + x.anzahl, 0)).toBe(4);
  });
  it("nicht gelesen bleibt null", () => {
    expect(akteDokumenteOrdnen(null, "kw")).toBeNull();
  });
});

describe("④ der Schirm", () => {
  const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/projekte/components/AkteAnsicht.jsx"), "utf8");
  it("die Wahl steht im Teil Dokumente, Standard « kw »", () => {
    expect(q).toContain('data-ordnung="akte-dokumente"');
    expect(q).toContain('useState("kw")');
    expect(q).toContain("akteDokumenteOrdnen(dokumente, dokOrdnung, { typLabel: vorlageWort })");
  });
  it("der Knopf « Dokument-Ansicht öffnen » bleibt", () => {
    expect(q).toContain('data-anker="akte.dokument-oeffnen"');
  });
});
