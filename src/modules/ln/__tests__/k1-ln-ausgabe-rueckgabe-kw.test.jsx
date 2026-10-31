// ============================================================
//  BANK · LEISTUNGSNACHWEISE — AUSGABE UND RÜCKGABE, je Baustelle, nach KW
//  (K1-AUSGABE-RUECKGABE, 31.10.2026, Ziel r363.6).
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) : « Pareil
//  pour les Leistungsnachweis. Il n'y a pas un coin où … on voit les Rückgabe
//  de Leistungsnachweis. Et ça doit être par Kalenderwoche. »
//
//   ① jede nachweispflichtige Baustellenbox ist EINE Ausgabe ; « noch
//     draußen », solange nichts zurück ist ;
//   ② eingereicht / abgelehnt / akzeptiert sind Rückgaben ; abgelehnt macht
//     die Ausgabe wieder offen ;
//   ③ die Woche der Box ist die ihres Wochenblatts (Hausschlüssel) — zwei
//     Wochen, zwei Einordnungen, dieselbe Baustelle eine Gruppe ;
//   ④ eine MA-Einreichung erscheint unter « Neue LN von Mitarbeitern » ;
//   ⑤ der Schirm hat den neuen Reiter « Ausgabe · Rückgabe » ; die alten
//     Reiter bleiben, der Standard-Reiter bleibt « Ohne LN (Zeitraum) ».
//   ⑥ nicht gelesen ist nicht leer.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../../lib/woche.js";
import { lnKey } from "../logic.js";
import { lnAusgabeRueckgabe } from "../ausgabeRueckgabe.js";
import { ausgabeRueckgabe } from "../../gemeinsam/ordnung.js";

function block(titel, d, kunde = "InfraGo") {
  const b = emptyBlock();
  b.titles[d] = titel;
  b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde, anr: "A-1" };
  return b;
}
// KW 43 (19.10.) und KW 44 (26.10.)
const W43 = { tag: "19.10-25.10.26", monday: new Date(2026, 9, 19).toISOString(), blocks: [block("Mannheim Rbf", 1)] };
const W44 = { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(),
  blocks: [block("Mannheim Rbf", 0), block("Bf Landau", 2), block("Wörth Hafen", 3), block("Germersheim Bf", 4)] };
W44.blocks[2].days[3].ln = "X";   // angenommen : der Haken im Plan ist die Wahrheit « LN liegt vor »
const LN = {
  [lnKey(W44.tag, 1, 2)]: { st: "hochgeladen", quelle: "mitarbeiter", fileId: "f1" },  // Bf Landau : eingereicht (MA)
  [lnKey(W44.tag, 2, 3)]: { st: "geprueft", quelle: "sakra", fileId: "f2" },           // Wörth : angenommen
  [lnKey(W44.tag, 3, 4)]: { st: "abgelehnt", quelle: "sakra", fileId: "f3" },          // Germersheim : abgelehnt
};
const KW44 = { jahr: 2026, kw: 44 };
const KW43 = { jahr: 2026, kw: 43 };

const L = lnAusgabeRueckgabe([W43, W44], LN, null, null);
const id = (x) => x.box.title;

describe("① jede LN-Pflicht ist eine Ausgabe", () => {
  it("fünf Boxen, fünf Ausgaben", () => {
    expect(L.ausgabe.length).toBe(5);
  });
  it("ohne Rückgabe : « noch draußen », offen", () => {
    const m = L.ausgabe.find((e) => id(e) === "Mannheim Rbf" && e.kws[0] === "2026-W44");
    expect(m.offen).toBe(true);
    expect(m.marke.text).toBe("noch draußen");
  });
});

describe("② Rückgabe = eingereicht, abgelehnt, akzeptiert", () => {
  it("drei Rückgaben mit ihrem Wort", () => {
    const r = Object.fromEntries(L.rueckgabe.map((e) => [id(e), e.marke.text]));
    expect(r).toEqual({ "Bf Landau": "zu prüfen", "Wörth Hafen": "angenommen", "Germersheim Bf": "abgelehnt" });
  });
  it("abgelehnt macht die Ausgabe wieder offen, eingereicht und angenommen schließen sie", () => {
    const a = Object.fromEntries(L.ausgabe.filter((e) => e.kws[0] === "2026-W44").map((e) => [id(e), e.offen]));
    expect(a).toEqual({ "Mannheim Rbf": true, "Bf Landau": false, "Wörth Hafen": false, "Germersheim Bf": true });
  });
  it("die Quelle steht an der Rückgabe", () => {
    expect(L.rueckgabe.find((e) => id(e) === "Bf Landau").meta.join(" ")).toContain("Quelle: Mitarbeiter");
  });
});

describe("③ nach KW, je Baustelle", () => {
  it("KW 44 : 4 Ausgaben (2 offen), 3 Rückgaben ; KW 43 : 1 Ausgabe, 0 Rückgaben", () => {
    const a = ausgabeRueckgabe(L, { kw: KW44 });
    expect([a.ausgabe.anzahl, a.ausgabe.offen, a.rueckgabe.anzahl]).toEqual([4, 2, 3]);
    const b = ausgabeRueckgabe(L, { kw: KW43 });
    expect([b.ausgabe.anzahl, b.rueckgabe.anzahl]).toEqual([1, 0]);
  });
  it("die Baustelle aus zwei Wochen ist EINE Auswahl", () => {
    const a = ausgabeRueckgabe(L, { kw: KW44 });
    expect(a.baustellen.filter((b) => b.label === "Mannheim Rbf").length).toBe(1);
    expect(a.ausgabe.gruppen.map((g) => g.label)).toEqual(["Bf Landau", "Germersheim Bf", "Mannheim Rbf", "Wörth Hafen"]);
  });
});

describe("④ Neue LN von Mitarbeitern", () => {
  it("nur die eingereichte MA-Einreichung", () => {
    expect(L.maAnfragen.map(id)).toEqual(["Bf Landau"]);
  });
});

describe("⑤ der Schirm : neuer Reiter, nichts entfernt", () => {
  const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/components/LnManagementView.jsx"), "utf8");
  it("der Reiter « Ausgabe · Rückgabe » und der Block der Mitarbeiter stehen im Schirm", () => {
    expect(q).toContain('data-anker="ln-volet-ausgabe-rueckgabe"');
    expect(q).toContain("<AusgabeRueckgabe");
    expect(q).toContain("<MaAnfragen");
  });
  it("die alten Reiter bleiben, der Standard bleibt « zeitraum »", () => {
    for (const r of ["Ohne LN (Zeitraum)", "Nach Tag", "Präsenz", "Rechnungen", "Tankbelege", "LNW-Vorbereitung", "Postfach", "Sakra-Kanal", "Sakra-Qualität", "Dateien", "Verlauf", "LN-Dossier", "Klassisch"]) {
      expect(q, r).toContain(`tt("${r}")`);
    }
    expect(q).toContain('const [seg, setSeg] = useState("zeitraum");');
  });
});

describe("⑥ nicht gelesen ist nicht leer", () => {
  it("ohne Wochen : undefined", () => {
    expect(lnAusgabeRueckgabe(undefined)).toBeUndefined();
  });
});
