// ============================================================
//  KS-07 (C5, train 41) — K3-FIX-WAECHTER-SERVER 10-M4 : la grande Warnung « Tankbeleg fehlt » de l'onglet Heute
//  porte un bouton qui mène au Tank, comme la ligne compacte du Plan le fait déjà (onBeleg → setTab("tank")).
//  Source : fix/k3-waechter-server efdbdd07f1 (forme finale a1bd382c70 : pas de nouvelle ancre data-anker).
//  Transposé sur le gel : le gel a déjà la prop `onBeleg` de MaGrosseWarnung ; on la réutilise au lieu d'en créer une seconde.
//  Les 2 lignes d'App.jsx sont dans travail/M4/lignes/T41/KS-07.txt (posées par l'assembleuse) : ce banc est ROUGE tant qu'elles ne sont pas posées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const lies = (f) => readFileSync(path.join(process.cwd(), f), "utf8");

describe("10-M4 · „TANKBELEG FEHLT“ führt zum Tank", () => {
  const APP = lies("src/legacy/App.jsx");
  it("die Warnung trägt einen Knopf, der denselben Weg nimmt wie die Plan-Zeile", () => {
    const i = APP.indexOf("function MaGrosseWarnung(");
    const W = APP.slice(i, APP.indexOf("\nfunction ", i + 10));
    expect(W).toMatch(/onBeleg&&<button className="btn-ghost sm" onClick=\{onBeleg\}>📷 \{tt\("Beleg jetzt hochladen"\)\}<\/button>/);
    expect(W).not.toMatch(/data-anker="ma\.warnung\.beleg-hochladen"/);   // forme finale de la source : aucune ancre neuve
  });
  it("beide Aufrufe (Heute, Plan) öffnen den Tank", () => {
    expect(APP).toContain('{tab==="heute"&&!maDokId&&<MaGrosseWarnung data={data} name={name} me={me} antraege={antraege} onBeleg={()=>{setTab("tank");}}/>}');
    expect(APP).toMatch(/<MaGrosseWarnung data=\{data\} name=\{name\} me=\{me\} antraege=\{antraege\} kompakt onLn=\{[^}]*\} onBeleg=\{\(\)=>\{setTab\("tank"\);\}\}\/>/);
  });
});
