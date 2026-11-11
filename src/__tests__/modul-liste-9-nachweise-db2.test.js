// ============================================================
//  30.10.2026 · K4-QCM-LUECKEN, Lücke 4 — ENTSCHEIDUNGSBANK n°9 auf dem
//  Weg DB-2 « Dokumente & Befähigungen ».
//
//  Liste der Module des Inhabers, n°9 (27.10.2026) : die Nachweise (Sehtest,
//  G25, Atteste …) haben EIN Register. Die eigene Bank
//  (`modul-liste-9-nachweise-im-dokumentenregister`) entfiel im Merge
//  f7aff6eaa ; die Integrationsfassung (DB-2) blieb. Diese Bank hält die
//  Entscheidung auf diesem Weg fest :
//   ① die Stammdaten (ZertPflege) nehmen keinen Nachweis mehr an — der Weg
//     führt nach Personal → Dokumente & Befähigungen ;
//   ② die alten freien Einträge bleiben lesbar und zählen ; nur sie tragen
//     das × ; eine Pièce des Orts wird dort verwaltet ;
//   ③ Disposition und MA-Lage lesen die Nachweise über `nachweisSicht` und
//     schreiben über `qualisZumSchreiben` — jeder Nachweis einmal, nie eine
//     Pièce des Orts zurück in `state:qualis`.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { nachweisSicht, qualisZumSchreiben } from "../lib/befaehigungen.js";

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const Z = APP.slice(APP.indexOf("function ZertPflege({"), APP.indexOf("// Simulation de la gestion des comptes en mode DÉMO"));

describe("n°9 (DB-2) — Nachweise im Dokumentenregister", () => {
  it("① die Stammdaten nehmen keinen Nachweis mehr an ; der Weg führt in den Ort", () => {
    expect(Z.length).toBeGreaterThan(500);
    expect(Z).not.toContain("const add=async()=>");
    expect(Z).not.toContain('von:"Disposition"');
    expect(Z).not.toMatch(/qualisMit(Datei)?\(/);
    expect(Z).toContain("werden jetzt unter Personal → Dokumente & Befähigungen erfasst und geprüft");
  });

  it("② alte Einträge bleiben lesbar ; × nur für freie Einträge, die Pièce des Orts nennt ihren Ort", () => {
    expect(Z).toContain("const list=qualisVon(qualis,maId);");
    expect(Z).toContain('{!q.ausDokument&&<button className="edp-del" onClick={async()=>{const ma=((sd&&sd.mitarbeiter)||[]).find(m=>m.id===maId);if(!await frage({titel:tt("Nachweis löschen?"),gefahr:true,text:(q.name||"")+(ma?" — "+ma.name:""),okLabel:tt("Löschen")}))return;setQualis(qualisOhne(qualis,q.id));');   // wagon e ④ : une question avant le même retrait
    expect(Z).toContain('{q.ausDokument?tt("Dokumente & Befähigungen"):(q.von||"")}');
  });

  it("③ Disposition und MA-Lage lesen über nachweisSicht und schreiben über qualisZumSchreiben", () => {
    expect(APP).toContain("const qualisSicht=useMemo(()=>nachweisSicht(qualisRoh,vwAssistent),[qualisRoh,vwAssistent]);");
    expect(APP).toContain("setQualis:(v)=>setQualisRoh&&setQualisRoh(qualisZumSchreiben(");
    expect(APP).toContain("qualis=useMemo(()=>nachweisSicht(qualisRoh,vwMaLage),[qualisRoh,vwMaLage]);");
  });

  it("③ jeder Nachweis einmal ; keine Pièce des Orts zurück ins alte Register", () => {
    const roh = [{ id: "q1", maId: "m1", name: "Sehtest", ablauf: "2026-01-01" }, { id: "q2", maId: "m2", name: "G25", ablauf: "" }];
    const V = { dokumentTypen: [{ id: "typ-nachweis-g41", name: "G41", ausNachweis: true }, { id: "typ-x", name: "Sehtest" }],
      maDokumente: [{ id: "dok-q-q1", mitarbeiterId: "m1", typId: "typ-x", ablaufAm: "2028-01-01", quelle: { art: "qualis", id: "q1" } },
        { id: "dok-g41", mitarbeiterId: "m2", typId: "typ-nachweis-g41", ablaufAm: "2027-06-30" }] };
    const s = nachweisSicht(roh, V);
    expect(s.filter((q) => q.id === "q1")).toEqual([expect.objectContaining({ ablauf: "2028-01-01", ausDokument: "dok-q-q1" })]);
    expect(s.find((q) => q.ausDokument === "dok-g41")).toMatchObject({ maId: "m2", name: "G41", ablauf: "2027-06-30" });
    expect(s.find((q) => q.id === "q2")).toBe(roh[1]);
    const w = qualisZumSchreiben(s, roh);
    expect(w.some((q) => q.ausDokument)).toBe(false);
    expect(w).toEqual(roh);
  });
});
