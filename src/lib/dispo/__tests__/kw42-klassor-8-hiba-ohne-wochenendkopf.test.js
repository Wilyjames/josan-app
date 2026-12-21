// 09.10.2026 · KW 42, classeur (8), Main KORIDOR, lignes 111 et 112 recopiées
// telles quelles (avec trois lignes d'en-tête). « HIBA » est écrit du lundi au
// vendredi ; le samedi et le dimanche portent leurs noms SANS fonction. Avant
// la correction, Linus Tannreich (samedi) et Bashar Alsaleh (dimanche) partaient
// en « à classifier » et n'entraient pas dans la Schicht.
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { dispoLesen } from "../../dispoImport.js";

const ZEILEN = [[46307,"","MO","","Gemeldet als","Abgerechnet als",46308,"","DI","","Gemeldet als","Abgerechnet als",46309,"","MI","","Gemeldet als","Abgerechnet als",46310,"","DO","","Gemeldet als","Abgerechnet als",46311,"","FR","","Gemeldet als","Abgerechnet als",46312,"","SA","","Gemeldet als","Abgerechnet als",46313,"","SO","","Gemeldet als","Abgerechnet als"],["","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","",""],["Mitarbeiter Abwesendheit","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","",""],["Main KORIDOR","LN","LO","RE","06:00-18:00","Arge Stölting","Main KORIDOR","LN","LO","RE","06:00-18:00","Arge Stölting","Main KORIDOR","LN","LO","RE","06:00-18:00","Arge Stölting","Main KORIDOR","LN","LO","RE","06:00-18:00","Arge Stölting","Main KORIDOR","LN","LO","RE","06:00-18:00","Arge Stölting","Main KORIDOR","LN","LO","RE","06:00-18:00","Arge Stölting","Main KORIDOR","LN","LO","RE","06:00-18:00","Arge Stölting"],["HIBA","","","","Reza, Ansari","Reza, Ansari","HIBA","","","","Reza, Ansari","Reza, Ansari","HIBA","","","","Bashar Alsaleh","Bashar Alsaleh","HIBA","","","","Bashar Alsaleh","Bashar Alsaleh","HIBA","","","","Bashar Alsaleh","Bashar Alsaleh","","","","","Linus Tannreich      ","Linus Tannreich      ","","","","","Bashar Alsaleh","Bashar Alsaleh"],["","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","",""],["Ansprechpartner","","","","Mehrabiy   016091197934","","Ansprechpartner","","","","Mehrabiy   016091197934","","Ansprechpartner","","","","Mehrabiy   016091197934","","Ansprechpartner","","","","Mehrabiy   016091197934","","Ansprechpartner","","","","Mehrabiy   016091197934","","Ansprechpartner","","","","Mehrabiy   016091197934","","Ansprechpartner","","","","Mehrabiy   016091197934",""],["Treffpunkt","","","","BÜ - km 126.591 in Leutesdorf ","","Treffpunkt","","","","BÜ - km 126.591 in Leutesdorf ","","Treffpunkt","","","","BÜ - km 126.591 in Leutesdorf ","","Treffpunkt","","","","BÜ - km 126.591 in Leutesdorf ","","Treffpunkt","","","","BÜ - km 126.591 in Leutesdorf ","","Treffpunkt","","","","BÜ - km 126.591 in Leutesdorf ","","Treffpunkt","","","","BÜ - km 126.591 in Leutesdorf ",""]];

function lesen(zeilen) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(zeilen), "12.10.26-18.10.26");
  return dispoLesen(wb, { von: "2026-10-12", bis: "2026-10-18" }).wochen.find((w) => w.montag === "2026-10-12");
}

describe("KW 42 (8) · un nom sous une tête de jour vide prend la fonction écrite à gauche", () => {
  it("aucune cellule ne reste « à classifier »", () => {
    const w = lesen(ZEILEN);
    expect(w.zellen.filter((z) => z.art === "unbekannt").map((z) => z.adresse)).toEqual([]);
  });

  it("Linus Tannreich le samedi et Bashar Alsaleh le dimanche entrent dans la Schicht, en HIBA", () => {
    const w = lesen(ZEILEN);
    const pers = w.week.blocks.flatMap((b) => b.pers || []);
    const am = (d, name) => pers.map((p) => p.perDay[d]).find((x) => x && x.gemeldet && x.gemeldet.trim() === name);
    expect(am(5, "Linus Tannreich")).toMatchObject({ abgerechnet: "Linus Tannreich" });
    expect(am(6, "Bashar Alsaleh")).toMatchObject({ abgerechnet: "Bashar Alsaleh" });
    expect(String(am(5, "Linus Tannreich").funktion)).toBe(String(am(0, "Reza, Ansari").funktion));
    expect(String(am(5, "Linus Tannreich").funktion)).not.toBe("");
  });

  it("une tête vide SANS fonction à gauche ne fabrique pas de fonction", () => {
    const z = ZEILEN.map((r) => r.slice());
    for (let c = 0; c < 30; c += 6) z[4][c] = "";
    const w = lesen(z);
    const pers = w.week.blocks.flatMap((b) => b.pers || []);
    expect(pers.some((p) => p.perDay[5] && String(p.perDay[5].gemeldet).trim() === "Linus Tannreich" && p.perDay[5].funktion)).toBe(false);
  });
});
