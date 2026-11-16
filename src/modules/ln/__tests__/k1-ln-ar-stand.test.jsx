// ============================================================
//  BANK · LN — DER STAND-FILTER DES REITERS « Ausgabe · Rückgabe »
//  (DELTA K1-BAU-AR2 zur bindenden Auflage (1) aus #43 6542130872, K4-PRÜFER-46).
//
//   ① Ein Stand-Filter trifft beide Spalten. Jede der drei Stellungen zeigt
//     auf BEIDEN Seiten dieselben Boxen, im selben Wortschatz wie Kraftstoff
//     und Material ; nie steht links « zurück » und rechts « kein LN zurück ».
//   ② Unter einem Stand- oder Baustellenfilter behauptet der Leertext keine
//     Wochen-Tatsache ; die Zahl am Reiter zählt weiter die « zu prüfen ».
//   ③ (Auflage 4, nicht bindend) keine eigene KW-Rechnung in der LN-Datei.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../../lib/woche.js";
import { lnKey } from "../logic.js";
import * as AR from "../ausgabeRueckgabe.js";
import { ausgabeRueckgabe } from "../../gemeinsam/ordnung.js";

function block(titel, d, kunde = "InfraGo") {
  const b = emptyBlock();
  b.titles[d] = titel;
  b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde, anr: "A-1" };
  return b;
}
// Alle sechs Status, die eine Box tragen kann (`boxStatus`), in KW 44.
const W44 = { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(),
  blocks: [block("Mannheim Rbf", 0), block("Bf Landau", 2), block("Wörth Hafen", 3), block("Germersheim Bf", 4), block("Speyer Hbf", 1)] };
W44.blocks[2].days[3].ln = "X";
const LN = {
  [lnKey(W44.tag, 1, 2)]: { st: "hochgeladen", quelle: "mitarbeiter", fileId: "f1" },  // Bf Landau : eingereicht
  [lnKey(W44.tag, 2, 3)]: { st: "geprueft", quelle: "sakra", fileId: "f2" },           // Wörth : angenommen
  [lnKey(W44.tag, 3, 4)]: { st: "abgelehnt", quelle: "sakra", fileId: "f3" },          // Germersheim : abgelehnt
};
const KW44 = { jahr: 2026, kw: 44 };
const L = AR.lnAusgabeRueckgabe([W44], LN, null, null);
const zelle = (status) => {
  const r = ausgabeRueckgabe(L, { kw: KW44, status });
  const alle = (t) => t.gruppen.flatMap((g) => g.eintraege);
  return { a: alle(r.ausgabe), r: alle(r.rueckgabe), na: r.ausgabe.anzahl, nr: r.rueckgabe.anzahl };
};

describe("① Stand-Filter : alle drei Stellungen × beide Spalten", () => {
  it("Alle : 5 Ausgaben, 3 Rückgaben", () => {
    const z = zelle("");
    expect([z.na, z.nr]).toEqual([5, 3]);
  });

  it("jede Stellung zeigt auf beiden Seiten dieselben Boxen (Tabelle)", () => {
    const tab = Object.fromEntries(["offen", "zurueck", "erledigt"].map((s) => { const z = zelle(s); return [s, [z.na, z.nr]]; }));
    // offen : Mannheim und Speyer noch draußen, Germersheim abgelehnt (links erneut offen, rechts « abgelehnt ») ;
    // zurück · zu prüfen : Bf Landau links « zurück », rechts « zu prüfen » ;
    // erledigt : Wörth links « zurück », rechts « angenommen ».
    expect(tab).toEqual({ offen: [3, 1], zurueck: [1, 1], erledigt: [1, 1] });
  });

  for (const s of ["offen", "zurueck", "erledigt"]) {
    it(`« ${s} » : eine Box mit Rückgabe steht links GENAU DANN, wenn ihre Rückgabe rechts steht`, () => {
      const z = zelle(s);
      const mitRueckgabe = new Set(L.rueckgabe.map((e) => e.box.key));
      const links = z.a.filter((e) => mitRueckgabe.has(e.box.key)).map((e) => e.box.key).sort();
      const rechts = z.r.map((e) => e.box.key).sort();
      expect(links).toEqual(rechts);
      for (const e of z.a) if (s === "offen") expect(e.marke.text, e.id).not.toBe("zurück");
      for (const e of z.a) if (s !== "offen") expect(e.marke.text, e.id).toBe("zurück");
    });
  }

  it("Leiste und Zeilen benutzen denselben Wortschatz wie Kraftstoff und Material", () => {
    const werte = AR.LN_AR_STAND.optionen.map((o) => o.wert);
    expect(werte).toEqual(["offen", "zurueck", "erledigt"]);
    for (const e of [...L.ausgabe, ...L.rueckgabe]) expect(werte, e.id).toContain(e.status);
  });
});

describe("② Leertext und Zahl am Reiter", () => {
  const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/components/LnManagementView.jsx"), "utf8");
  it("ohne Filter die Wochen-Sätze, mit Stand oder Baustelle « passt zu dieser Auswahl »", () => {
    expect(typeof AR.lnArWorte).toBe("function");
    expect(AR.lnArWorte({}).leerRueckgabe).toBe("In dieser Woche ist noch kein LN zurückgekommen.");
    expect(AR.lnArWorte({}).leerAusgabe).toBe("In dieser Woche ist kein LN ausgegeben.");
    for (const f of [{ status: "offen" }, { status: "zurueck" }, { status: "erledigt" }, { baustelle: "mannheim rbf" }]) {
      const w = AR.lnArWorte(f);
      expect(w.leerRueckgabe, JSON.stringify(f)).not.toMatch(/Woche/);
      expect(w.leerAusgabe, JSON.stringify(f)).not.toMatch(/Woche/);
    }
    expect(q).toContain("worte={lnArWorte(arNav.filter)}");
    expect(q).toContain("status={LN_AR_STAND}");
  });
  it("die Zahl am Reiter zählt die Rückgaben « zu prüfen » — genau die eingereichten", () => {
    // REV-LN 1111 · P062-7 (réécrit aussi strict) : la Zahl compte les « zu prüfen » de la semaine AFFICHÉE ;
    // celles des autres semaines se disent à part (« +N in anderen Wochen »).
    expect(q).toContain("rueckgabeZuPruefen(ar.rueckgabe, week && week.monday)");
    const zuPruefen = L.rueckgabe.filter((e) => e.status === "zurueck");
    const zp = AR.rueckgabeZuPruefen(L.rueckgabe, null);
    expect(zp.hier + zp.andere).toBe(zuPruefen.length);
    expect(zuPruefen.map((e) => e.marke.text)).toEqual(["zu prüfen"]);
  });
});

describe("③ keine eigene KW-Rechnung in der LN-Datei (Auflage 4)", () => {
  it("die Woche kommt aus kwVon/kwSchluessel, keine Tages- oder Wochenarithmetik", () => {
    const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/ausgabeRueckgabe.js"), "utf8");
    expect(q).toMatch(/import \{[^}]*kwVon[^}]*kwSchluessel[^}]*\} from "\.\.\/gemeinsam\/modulNavigation\.js"/);
    expect(q).not.toMatch(/getUTCDay|getDay\(\)|86400000|isoWeek\(|getFullYear\(|getUTCFullYear\(|Math\.ceil\([^)]*\/\s*7/);
  });
});
