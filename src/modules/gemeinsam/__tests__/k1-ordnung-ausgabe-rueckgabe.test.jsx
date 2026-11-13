// ============================================================
//  BANK · DIE ORDNUNG DER MODULE — Ausgabe ↔ Rückgabe, je Baustelle, nach KW
//  (K1-AUSGABE-RUECKGABE, 31.10.2026).
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) : « Ausgabe
//  d'un côté, Rückgabe de l'autre. … Et ça doit être par Baustelle. … Tout
//  doit être trié par Kalenderwoche. »
//
//  Was die Bank hält :
//   ① die KW eines Eintrags ist die der gemeinsamen Navigation (kein zweiter
//     Wochenrechner) ; ein Eintrag über zwei Wochen steht in beiden ;
//   ② dieselbe Baustelle in anderer Schreibweise ist EINE Gruppe ;
//     « Ohne Baustelle » steht zuletzt, das Neueste zuerst ;
//   ③ Ausgabe und Rückgabe sind getrennt gezählt, beide mit demselben Zustand ;
//   ④ am Rechner zwei Spalten mit der Zahl im Titel, KW ◀ ▶ « Diese KW »
//     mit Zeitraum, Baustellen-Auswahl oben ;
//   ⑤ am Telefon zwei Reiter « Ausgabe (n) » / « Rückgabe (n) » ;
//   ⑥ « Neue Anfragen von Mitarbeitern (N) » je Baustelle und KW, die KW-Wahl
//     lässt eine offene Anfrage der Vorwoche NICHT verschwinden ;
//   ⑦ keine eigene KW-Rechnung in den neuen Dateien.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import { navStart } from "../modulNavigation.js";
import {
  ordnungFiltern, nachBaustelle, ausgabeRueckgabe, baustelleSchluessel, baustellenOptionen,
  anfragenNachBaustelleUndKw, OHNE_BAUSTELLE,
} from "../ordnung.js";
import { AusgabeRueckgabe, MaAnfragen } from "../AusgabeRueckgabe.jsx";
import { wocheIndexFuerKw } from "../useOrdnung.js";

const KW44 = { jahr: 2026, kw: 44 };
const KW43 = { jahr: 2026, kw: 43 };

function navAttrappe(teil = {}) {
  const z = { ...navStart({}), kw: KW44, ...teil };
  const leer = () => {};
  return { modulId: "probe", ...z, schmal: !!teil.schmal, aktiveFilter: 0,
    setSuche: leer, setFilter: leer, filterLeeren: leer, setGruppe: leer, setKw: leer, kwSchritt: leer, kwHeute: leer,
    setSheetOffen: leer, zuruecksetzen: leer };
}

const AUSGABE = [
  { id: "a1", baustelle: "Mannheim Rbf", datum: "2026-10-27", titel: "Absperrgitter", offen: true },
  { id: "a2", baustelle: "mannheim  rbf", datum: "2026-10-29", titel: "Warnweste", offen: false },
  { id: "a3", baustelle: "Bf Landau", datum: "2026-10-20", titel: "Handlampe", offen: true },   // KW 43
  { id: "a4", baustelle: "", datum: "2026-10-28", titel: "Ohne Ort" },
];
const RUECKGABE = [
  { id: "r1", baustelle: "Mannheim Rbf", datum: "2026-10-30", titel: "Warnweste zurück" },
  { id: "r2", baustelle: "Bf Landau", datum: "2026-10-23", titel: "zurück KW 43", kws: ["2026-W43", "2026-W44"] },
];

describe("① die KW ist die der gemeinsamen Navigation", () => {
  it("KW 44 nimmt nur die Einträge der Woche 26.10.–01.11.", () => {
    expect(ordnungFiltern(AUSGABE, { kw: KW44 }).map((e) => e.id)).toEqual(["a1", "a2", "a4"]);
    expect(ordnungFiltern(AUSGABE, { kw: KW43 }).map((e) => e.id)).toEqual(["a3"]);
  });
  it("ein Eintrag über zwei Wochen (kws) steht in beiden", () => {
    expect(ordnungFiltern(RUECKGABE, { kw: KW43 }).map((e) => e.id)).toEqual(["r2"]);
    expect(ordnungFiltern(RUECKGABE, { kw: KW44 }).map((e) => e.id)).toEqual(["r1", "r2"]);
  });
  it("ohne KW-Wahl filtert die KW nichts", () => {
    expect(ordnungFiltern(AUSGABE, {}).length).toBe(4);
  });
});

describe("② je Baustelle, eine Gruppe je Baustelle", () => {
  it("andere Schreibweise = dieselbe Baustelle ; Ohne Baustelle zuletzt ; Neuestes zuerst", () => {
    const g = nachBaustelle(ordnungFiltern(AUSGABE, { kw: KW44 }));
    expect(g.map((x) => x.label)).toEqual(["Mannheim Rbf", "Ohne Baustelle"]);
    expect(g[0].anzahl).toBe(2);
    expect(g[0].eintraege.map((e) => e.id)).toEqual(["a2", "a1"]);
    expect(g[1].schluessel).toBe(OHNE_BAUSTELLE);
  });
  it("die Baustellen-Wahl filtert über den Schlüssel", () => {
    const bs = baustelleSchluessel("MANNHEIM RBF");
    expect(ordnungFiltern(AUSGABE, { baustelle: bs }).map((e) => e.id)).toEqual(["a1", "a2"]);
  });
  it("die Auswahl kennt jede Baustelle einmal, mit der Zahl der KW", () => {
    const o = baustellenOptionen([AUSGABE, RUECKGABE], KW43);
    expect(o.map((x) => [x.label, x.anzahl])).toEqual([["Bf Landau", 2], ["Mannheim Rbf", 0]]);
  });
});

describe("③ Ausgabe und Rückgabe getrennt gezählt", () => {
  it("KW 44 : 3 Ausgaben (1 offen), 2 Rückgaben", () => {
    const ar = ausgabeRueckgabe({ ausgabe: AUSGABE, rueckgabe: RUECKGABE }, { kw: KW44 });
    expect(ar.ausgabe.anzahl).toBe(3);
    expect(ar.ausgabe.offen).toBe(1);
    expect(ar.rueckgabe.anzahl).toBe(2);
    expect(ar.kwLabel).toBe("KW 44 · 26.10.–01.11.2026");
  });
});

describe("④ am Rechner : zwei Spalten, Zahl im Titel, KW-Schalter, Baustellen-Auswahl", () => {
  const html = renderToStaticMarkup(<AusgabeRueckgabe nav={navAttrappe()} ausgabe={AUSGABE} rueckgabe={RUECKGABE} />);
  it("zwei getrennte Bereiche « Ausgabe (3) » und « Rückgabe (2) »", () => {
    expect(html).toContain('data-ordnung="ausgabe"');
    expect(html).toContain('data-ordnung="rueckgabe"');
    expect(html).toContain("Ausgabe (3)");
    expect(html).toContain("Rückgabe (2)");
  });
  it("KW 44 · 26.10.–01.11.2026 mit ◀ ▶ und « Diese KW »", () => {
    expect(html).toContain("KW 44");
    expect(html).toContain("26.10.–01.11.2026");
    expect(html).toContain("Diese KW");
    expect(html).toContain('aria-label="Vorige Woche"');
    expect(html).toContain('aria-label="Nächste Woche"');
  });
  it("Baustellen-Auswahl oben, Gruppen je Baustelle", () => {
    expect(html).toContain('data-ordnung="baustelle"');
    expect(html).toContain("Alle Baustellen");
    expect(html.match(/data-ordnung="baustelle-gruppe"/g).length).toBe(4);   // Ausgabe : Mannheim + Ohne ; Rückgabe : Bf Landau + Mannheim
    expect(html).toContain("2 noch nicht zurück · davon 1 aus früheren KW");   // A2-partiels-17 : épingle suivie (OUI M1 08:02Z) — la fixture compte 2 non-rendus, dont a4 en KW 43
  });
  it("kein Reiter am Rechner", () => {
    expect(html).not.toContain('role="tab"');
  });
});

describe("⑤ am Telefon : zwei Reiter über die ganze Breite", () => {
  const html = renderToStaticMarkup(<AusgabeRueckgabe nav={navAttrappe({ schmal: true })} ausgabe={AUSGABE} rueckgabe={RUECKGABE} />);
  it("« Ausgabe (3) » und « Rückgabe (2) » als Reiter, nur eine Seite sichtbar", () => {
    expect(html.match(/role="tab"/g).length).toBe(2);
    expect(html).toContain('data-ordnung="reiter-ausgabe"');
    expect(html).toContain('data-ordnung="reiter-rueckgabe"');
    expect(html).toContain('data-ordnung="ausgabe"');
    expect(html).not.toContain('data-ordnung="rueckgabe"');
  });
});

describe("⑥ Neue Anfragen von Mitarbeitern, je Baustelle und KW", () => {
  const ANFR = [
    { id: "m1", baustelle: "Mannheim Rbf", datum: "2026-10-28", titel: "Rückgabe Warnweste" },
    { id: "m2", baustelle: "Mannheim Rbf", datum: "2026-10-21", titel: "Rückgabe Lampe" },
    { id: "m3", baustelle: "Bf Landau", datum: "2026-10-27", titel: "Anfrage" },
  ];
  it("gruppiert nach Baustelle, darin nach KW (neueste zuerst)", () => {
    const g = anfragenNachBaustelleUndKw(ANFR, { kw: KW44 });
    expect(g.map((x) => x.label)).toEqual(["Bf Landau", "Mannheim Rbf"]);
    expect(g[1].wochen.map((w) => w.kw)).toEqual(["2026-W44", "2026-W43"]);
  });
  it("Titel mit Zahl ; die Anfrage der Vorwoche bleibt sichtbar", () => {
    const html = renderToStaticMarkup(<MaAnfragen nav={navAttrappe()} anfragen={ANFR} />);
    expect(html).toContain("Neue Anfragen von Mitarbeitern (3)");
    expect(html).toContain("Rückgabe Lampe");
    expect(html.match(/data-ordnung="ma-anfragen-kw"/g).length).toBe(3);
  });
});

describe("⑦ keine zweite KW-Rechnung, die Kopfleiste wird mitgestellt", () => {
  it("die neuen Dateien rechnen keine Woche selbst", () => {
    for (const f of ["ordnung.js", "AusgabeRueckgabe.jsx", "useOrdnung.js"]) {
      const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/gemeinsam", f), "utf8");
      expect(q, f).not.toMatch(/getUTCDay|getDay\(\)|86400000|isoWeek\(/);
    }
  });
  it("der Index der Kopfleisten-Woche wird über die KW gefunden", () => {
    const weeks = [{ monday: "2026-10-19T00:00:00.000Z" }, { monday: "2026-10-26T00:00:00.000Z" }];
    expect(wocheIndexFuerKw(weeks, KW44)).toBe(1);
    expect(wocheIndexFuerKw(weeks, { jahr: 2026, kw: 50 })).toBe(-1);
  });
});
