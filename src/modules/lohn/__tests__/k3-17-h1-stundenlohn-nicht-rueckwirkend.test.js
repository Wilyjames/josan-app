// ============================================================
//  30.10.2026 · Business-Audit 17, Befunde 17-H1 und 17-M6 —
//  die alte Stundenlohn-Tabelle ändert keinen geschlossenen Monat mehr, und sie
//  schreibt beim Verlassen des Feldes statt bei jedem Zeichen.
//  ① die Entscheidung (`stundenlohnWeg`) ; ② Ende zu Ende mit dem echten
//  Lohn-Motor (`konditionenAnwenden` + `rateFor`) : September geschlossen,
//  Grundlohn 15 → 16,50 am 30.10. — September bleibt 15, Oktober wird 16,50 ;
//  ③ `beimVerlassen` ; ④ der Schirm (App.jsx) benutzt beides. Erfundene Daten.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { stundenlohnWeg, stundenlohnSetzen, geschlosseneMonate, beimVerlassen, konditionFuerFeld,
  LEEREN_GESCHLOSSEN_TEXT } from "../stundenlohnTabelle.js";
import { konditionenAnwenden, normKondition } from "../konditionen.js";
import { rateFor } from "../../../lib/lohn.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const APP = readFileSync(join(HIER, "..", "..", "..", "legacy", "App.jsx"), "utf8");
const HEUTE = "2026-10-30";
const ZU = { "2026-09": { status: "geschlossen" }, "2026-08": { status: "geschlossen" }, "2026-10": { status: "offen" } };

afterEach(() => { konditionenAnwenden([]); });

describe("17-H1 ① die Entscheidung", () => {
  it("ein geschlossener Monat ohne Version davor → datierte Kondition ab dem ersten offenen Tag", () => {
    const g = geschlosseneMonate(ZU, {});
    expect(g).toEqual(["2026-08", "2026-09"]);
    expect(stundenlohnWeg({ konditionen: [], geschlossen: g, maId: "x1", feld: "std", heute: HEUTE }))
      .toEqual({ weg: "kondition", gueltigAb: "2026-10-01" });
  });
  it("kein geschlossener Monat, keine Version → wie bisher in die Stammdaten", () => {
    expect(stundenlohnWeg({ konditionen: [], geschlossen: [], maId: "x1", feld: "std", heute: HEUTE }))
      .toEqual({ weg: "stammdaten" });
  });
  it("eine Version deckt alle geschlossenen Monate, gilt aber heute → Kondition (sonst änderte das Feld heute nichts)", () => {
    const k = [normKondition({ art: "grundlohn", mitarbeiterId: "x1", wert: 15, gueltigAb: "2026-01-01" })];
    expect(stundenlohnWeg({ konditionen: k, geschlossen: ["2026-09"], maId: "x1", feld: "std", heute: HEUTE }))
      .toEqual({ weg: "kondition", gueltigAb: "2026-10-01" });
  });
  it("eine Version ab dem 15. eines geschlossenen Monats : der 1.–14. trägt den Grundbestand → betroffen", () => {
    const k = [normKondition({ art: "grundlohn", mitarbeiterId: "x1", wert: 15, gueltigAb: "2026-11-15" })];
    expect(stundenlohnWeg({ konditionen: k, geschlossen: ["2026-09"], maId: "x1", feld: "std", heute: HEUTE }).weg).toBe("kondition");
  });
  it("die heute geltende Version liegt nach dem letzten geschlossenen Monat → ihr Tag gewinnt", () => {
    const k = [normKondition({ art: "grundlohn", mitarbeiterId: "x1", wert: 15, gueltigAb: "2026-10-12" })];
    expect(stundenlohnWeg({ konditionen: k, geschlossen: ["2026-09"], maId: "x1", feld: "std", heute: HEUTE }))
      .toEqual({ weg: "kondition", gueltigAb: "2026-10-12" });
  });
  it("die Felder : std → Grundlohn, zusatz:<code> → eigener Zusatz, sonst fester Satz", () => {
    expect(konditionFuerFeld("x1", "std")).toEqual({ art: "grundlohn", mitarbeiterId: "x1" });
    expect(konditionFuerFeld("x1", "zusatz:150")).toEqual({ art: "zusatz", mitarbeiterId: "x1", schluessel: "150" });
    expect(konditionFuerFeld("x1", "100 SI")).toEqual({ art: "fest", mitarbeiterId: "x1", schluessel: "100 SI" });
  });
  // Nachtrag K4-PRÜFER-SG (#43 6525803777) : die drei Grenzen, die die Bank nicht fing.
  it("A · eine Version, die HEUTE beginnt, gilt heute → Kondition ab heute (nicht der Grundbestand)", () => {
    const k = [normKondition({ art: "grundlohn", mitarbeiterId: "x1", wert: 15, gueltigAb: HEUTE })];
    expect(stundenlohnWeg({ konditionen: k, geschlossen: [], maId: "x1", feld: "std", heute: HEUTE }))
      .toEqual({ weg: "kondition", gueltigAb: HEUTE });
  });
  it("B · Jahreswechsel : Dezember geschlossen → gültig ab dem 1. Januar des Folgejahres", () => {
    expect(stundenlohnWeg({ konditionen: [], geschlossen: ["2026-12"], maId: "x1", feld: "std", heute: HEUTE }))
      .toEqual({ weg: "kondition", gueltigAb: "2027-01-01" });
  });
  it("C · Büro-Abschluss : jeder Status außer « offen » zählt als geschlossen", () => {
    expect(geschlosseneMonate({}, { "2026-09": { status: "freigegeben" }, "2026-10": { status: "offen" } })).toEqual(["2026-09"]);
    expect(geschlosseneMonate({}, { "2026-08": { status: "geschlossen" } })).toEqual(["2026-08"]);
  });
});

describe("17-H1 ② Ende zu Ende : der geschlossene September bleibt, wie er gezahlt wurde", () => {
  const SD = () => ({ mitarbeiter: [{ id: "x1", name: "Erfunden Eins" }], loehne: { x1: { std: 15 } } });

  async function spielen() {
    const sd = SD(); let liste = []; let basisGeschrieben = 0;
    const weg = await stundenlohnSetzen({
      maId: "x1", feld: "std", wert: "16.5", heute: HEUTE, drole: "lohn",
      basis: async () => { basisGeschrieben++; sd.loehne.x1.std = 16.5; },
      lesen: async () => ({ konditionen: liste, bau: ZU, buero: {} }),
      konditionSetzen: async ({ kondition }) => { liste = [...liste, normKondition(kondition)]; konditionenAnwenden(liste); },
    });
    return { sd, weg, basisGeschrieben, liste };
  }

  it("September (geschlossen) rechnet weiter mit 15, Oktober mit 16,50 ; der Grundbestand bleibt unberührt", async () => {
    const { sd, weg, basisGeschrieben, liste } = await spielen();
    expect(weg).toEqual({ weg: "kondition", gueltigAb: "2026-10-01" });
    expect(basisGeschrieben, "kein rückwirkendes Schreiben des Grundbestands").toBe(0);
    expect(liste).toHaveLength(1);
    expect(rateFor(sd, "x1", null, "2026-09-15"), "September, schon gezahlt").toBe(15);
    expect(rateFor(sd, "x1", null, "2026-10-20"), "Oktober, offen").toBe(16.5);
  });

  it("zum Vergleich der alte Weg : der Grundbestand allein hätte den September mitgeändert", () => {
    const sd = SD(); sd.loehne.x1.std = 16.5;
    expect(rateFor(sd, "x1", null, "2026-09-15")).toBe(16.5);
  });

  it("einen Satz leeren, der einen geschlossenen Monat trägt : abgelehnt, und die Ablehnung sagt es", async () => {
    await expect(stundenlohnSetzen({ maId: "x1", feld: "std", wert: "", heute: HEUTE, basis: async () => {},
      lesen: async () => ({ konditionen: [], bau: ZU, buero: {} }), konditionSetzen: async () => {} }))
      .rejects.toThrow(LEEREN_GESCHLOSSEN_TEXT.slice(0, 40));
  });

  it("ohne geschlossenen Monat geht der Weg wie bisher in die Stammdaten", async () => {
    let basis = 0, kond = 0;
    await stundenlohnSetzen({ maId: "x1", feld: "std", wert: "16.5", heute: HEUTE,
      basis: async () => { basis++; }, lesen: async () => ({ konditionen: [], bau: {}, buero: {} }),
      konditionSetzen: async () => { kond++; } });
    expect([basis, kond]).toEqual([1, 0]);
  });
});

describe("17-M6 ③ beim Verlassen schreiben, nicht bei jedem Zeichen", () => {
  it("Fokus → Tippen (kein Schreiben) → Verlassen : genau eine Schreibung, mit dem Endwert ; die Spur läuft mit", () => {
    const geschrieben = []; const spur = [];
    const p = beimVerlassen(() => ({ onFocus: () => spur.push("f"), onBlur: () => spur.push("b") }), (v) => geschrieben.push(v));
    expect(p.onChange).toBeUndefined();
    p.onFocus({ target: { value: "15" } });
    p.onBlur({ target: { value: "16.5" } });
    expect(geschrieben).toEqual(["16.5"]);
    expect(spur).toEqual(["f", "b"]);
  });
  it("unverändert verlassen : nichts wird geschrieben", () => {
    const geschrieben = [];
    const p = beimVerlassen(null, (v) => geschrieben.push(v));
    p.onFocus({ target: { value: "15" } }); p.onBlur({ target: { value: "15" } });
    expect(geschrieben).toEqual([]);
  });
});

describe("④ der Schirm (App.jsx `LohnSaetze`) benutzt beides", () => {
  const tabelle = APP.slice(APP.indexOf("function LohnSaetze({data,setStammdaten,satzZiel}){"), APP.indexOf("function LohnSaetzeView("));
  it("setLohnSatz und setMaZusatz gehen über stundenlohnAlteTabelle (17-H1), die Rechte-Garde bleibt vorn", () => {
    expect(tabelle).toContain("const setLohnSatz=(id,key,v)=>{if(lohnSperre)return;stundenlohnAlteTabelle(");
    expect(tabelle).toContain("const setMaZusatz=(id,code,v)=>{if(lohnSperre)return;stundenlohnAlteTabelle(");
  });
  it("kein Stundenlohn-Feld schreibt mehr bei onChange (17-M6)", () => {
    expect(tabelle).not.toMatch(/onChange=\{e=>setLohnSatz\(/);
    expect(tabelle).not.toMatch(/onChange=\{e=>setMaZusatz\(/);
    expect((tabelle.match(/beimVerlassen\(\(\)=>spur\(/g) || []).length).toBe(3);
  });
  it("die Tabelle zeigt den heute geltenden Satz (eine datierte Version wird sichtbar)", () => {
    expect(tabelle).toContain("const L=(stammdatenHeute(sd).loehne||{})[m.id]||{};");
  });
});
