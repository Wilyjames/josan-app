// ============================================================
//  r3638 · K1-BAU-MATUX · Punkt 2 — die KPI-Kacheln öffnen ihr Ziel.
//  ① KpiKachel : mit Ziel role=button, tabIndex 0, Enter/Leertaste öffnen,
//    Klasse `kpi klickbar` (Zeiger, Hover, Fokusring aus styles.js) ; ohne
//    Ziel die Kachel von heute.
//  ② Material : Artikelarten/Stück → RÜCKGABEN OFFEN ; Baustellen → Liste je
//    Baustelle (Status offen) ; Überfällig → Status überfällig. Der Filter
//    « überfällig » ist eine Regel von baustellenFiltern.
//  ③ Der Schirm reicht den Sprung an MaterialBaustellen weiter, die ihn auf
//    ihre Navigation setzt.
//  ④ Die übrigen Kacheln der App mit eindeutigem Ziel öffnen sich.
//  Rot vor dem Bau : KpiKachel fehlt, kein Status « ueberfaellig », kein Sprung.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { VERFOLGUNG_KPI, VERFOLGUNG_ZIEL } from "../verfolgungKpis.js";
import { baustellenFiltern } from "../baustellenSicht.js";

const ici = dirname(fileURLToPath(import.meta.url));
const SRC = join(ici, "..", "..", "..");
const lies = (p) => readFileSync(join(SRC, p), "utf8");
const VERF = lies("modules/material/components/MaterialVerfolgung.jsx");
const BST = lies("modules/material/components/MaterialBaustellen.jsx");
const CSS = lies("styles.js");

describe("① KpiKachel öffnet mit Maus und Tastatur", () => {
  it("mit Ziel : Rolle, Tab, Enter und Leertaste, Klasse klickbar", async () => {
    const { default: KpiKachel } = await import("../../../components/KpiKachel.jsx");
    let n = 0;
    const el = KpiKachel({ l: "X", v: 1, onOpen: () => { n++; } });
    expect(el.props.role).toBe("button");
    expect(el.props.tabIndex).toBe(0);
    expect(el.props.className).toBe("kpi klickbar");
    el.props.onClick();
    el.props.onKeyDown({ key: "Enter", preventDefault() {} });
    el.props.onKeyDown({ key: " ", preventDefault() {} });
    el.props.onKeyDown({ key: "a", preventDefault() {} });
    expect(n).toBe(3);
  });
  it("ohne Ziel : keine Rolle, kein Tab, kein Zeiger", async () => {
    const { default: KpiKachel } = await import("../../../components/KpiKachel.jsx");
    const el = KpiKachel({ l: "X", v: 1 });
    expect(el.props.role).toBeUndefined();
    expect(el.props.tabIndex).toBeUndefined();
    expect(el.props.className).toBe("kpi");
  });
  it("Zeiger, Hover und Fokusring stehen in der Feuille", () => {
    expect(CSS).toMatch(/\.kpi\.klickbar\{cursor:pointer\}/);
    expect(CSS).toMatch(/\.kpi\.klickbar:hover\{/);
    expect(CSS).toMatch(/\.kpi\.klickbar:focus-visible\{outline:/);
  });
});

describe("② die Ziele der vier Material-Kacheln", () => {
  it("Artikelarten und Stück → offene Positionen ; Baustellen → je Baustelle ; Überfällig → Status überfällig", () => {
    const z = Object.fromEntries(VERFOLGUNG_KPI.map((d) => [d.id, VERFOLGUNG_ZIEL[d.ziel]]));
    expect(z.artikel.sektion).toBe("rueckgaben-offen");
    expect(z.menge.sektion).toBe("rueckgaben-offen");
    expect(z.baustellen).toEqual({ sektion: "je-baustelle", status: "offen" });
    expect(z.ueberfaellig).toEqual({ sektion: "je-baustelle", status: "ueberfaellig" });
  });
  it("Status « ueberfaellig » : nur überfällige Positionen, nichts Zurückgebuchtes", () => {
    const g = [{ baustelle: "A", positionen: [{ artikelId: "1", name: "Kegel", menge: 2, ueberfaellig: true, traeger: [], kategorie: "" },
      { artikelId: "2", name: "Gitter", menge: 1, ueberfaellig: false, traeger: [], kategorie: "" }], zurueck: [{ name: "Lampe", ts: "2026-10-30" }] },
    { baustelle: "B", positionen: [{ artikelId: "3", name: "Funk", menge: 1, ueberfaellig: false, traeger: [], kategorie: "" }], zurueck: [] }];
    const r = baustellenFiltern(g, { status: "ueberfaellig" });
    expect(r.map((x) => x.baustelle)).toEqual(["A"]);
    expect(r[0].positionen.map((p) => p.artikelId)).toEqual(["1"]);
    expect(r[0].zurueck).toEqual([]);
  });
});

describe("③ der Schirm springt", () => {
  it("die Kacheln tragen onOpen, die Sektionen ihr Ziel", () => {
    expect(VERF).toMatch(/onOpen=\{\(\) => kpiSprung\(k\.sprung\)\}/);
    expect(VERF).toMatch(/data-anker="material-rueckgaben-offen"/);
    expect(VERF).toMatch(/sprung=\{bstSprung\}/);
  });
  it("MaterialBaustellen setzt den Status-Filter und kennt « überfällig »", () => {
    expect(BST).toMatch(/nav\.setFilter\("status", sprung\.status\)/);
    expect(BST).toMatch(/wert: "ueberfaellig"/);
  });
});

describe("④ die übrigen Kacheln der App mit eindeutigem Ziel", () => {
  const APP = lies("legacy/App.jsx");
  it("Cockpit : die Wochenkacheln öffnen den Wochenplan", () => {
    for (const l of ["Einsätze heute", "Schichten Woche", "Netto-h Woche", "Unbestätigt", "Kritisch"]) {
      // LOT C 11.11 (P061-3) : les deux tuiles de semaine disent leur base ; 23.12 (A1) : « … bestätigt · … geplant ».
      const i = ["Schichten Woche", "Netto-h Woche"].includes(l) ? APP.indexOf("<Kpi l={`${tt(\"" + l + "\")} ${tt(\"bestätigt\")} · ") : APP.indexOf(`<Kpi l="${l}" v={`);
      expect(i, l).toBeGreaterThan(0);
      expect(APP.slice(i, APP.indexOf("/>", i)), l).toMatch(/onOpen=\{week\?\(\)=>goto\("plan",twi\):undefined\}/);
    }
  });
  it("LN-Management : Ohne LN / Ohne RE / Zu prüfen öffnen die Liste « Baustellen ohne LN/RE »", () => {
    const LN = lies("modules/ln/components/LnManagementView.jsx");
    for (const l of ["Ohne LN", "Ohne RE", "Zu prüfen"]) expect(LN, l).toMatch(new RegExp(`<Kpi l="${l}"[^\\n]*onOpen=\\{\\(\\) => setSeg\\("offen"\\)\\}`));
  });
  it("Durchführung : « Noch offen » setzt den Filter offen, « Beendet » den Filter alle", () => {
    const DF = lies("modules/durchfuehrung/components/DurchfuehrungBoard.jsx");
    expect(DF).toMatch(/<Kpi l="Noch offen"[^\n]*onOpen=\{\(\) => setFilter\("offen"\)\}/);
    expect(DF).toMatch(/<Kpi l="Beendet"[^\n]*onOpen=\{\(\) => setFilter\("alle"\)\}/);
  });
});
