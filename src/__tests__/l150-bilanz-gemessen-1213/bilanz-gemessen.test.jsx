// ============================================================
//  Z1 · LIGNE 150 (13.12.2026) — LA BILANZ EN HEURES MESURÉES (r36/bilanzGemessen.js, BilanzGemessen.jsx ;
//  clé zwilling:bilanz_gemessen_1213).
//   ① AUS : la carte d'hier à l'octet (cas comptés), rien de plus lu ;
//   ② une Ist-Zeit compte seulement pointée ET confirmée (« ok », début et fin), nette de la pause LÉGALE (ArbZG) ;
//      une durée posée seulement par le décompte de la paie : « nur über die Lohnabrechnung messbar », non comptée ;
//   ③ cas par cas : mesuré, partiel, à venir, sans Schicht, Schicht absente, sources non lues — jamais estimé ;
//   ④ la carte : allemand, sans <select> ni champ de date, sans nom de personne ;
//   ⑤ aucun module de paie importé, aucun montant.
//  DONNÉES INVENTÉES. Bancs UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../lib/woche.js";
import { istGemessen, gerettetGemessen, fallSchluessel, zeileText, gemessenText, GRUND } from "../../modules/zwillingRegler/r36/bilanzGemessen.js";
import { BilanzGemessenKarte } from "../../modules/zwillingRegler/r36/BilanzGemessen.jsx";
import BilanzStunden from "../../modules/zwillingRegler/r36/BilanzStunden.jsx";

const ROOT = process.cwd();
const lies = (...t) => fs.readFileSync(path.join(ROOT, ...t), "utf8");
const PERDAY = () => Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));

function welt() {
  const b = emptyBlock();
  b.titles[0] = "Landau Hbf"; b.titles[2] = "Landau Hbf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:30", sid: "s1-aaa" };
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:30", sid: "s1-zuk" };
  b.pers = [{ perDay: PERDAY() }, { perDay: PERDAY() }];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anton Brede", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "100 SI", gemeldet: "Berit Kolm", abgerechnet: "", auto: "" };
  b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "Anton Brede", abgerechnet: "", auto: "" };
  const n = emptyBlock();
  n.titles[1] = "Kaiserslautern"; n.days[1] = { ...n.days[1], uhrzeit: "22:00-06:00", sid: "s1-bbb" };
  n.pers = [{ perDay: PERDAY() }]; n.pers[0].perDay[1] = { funktion: "150 SA", gemeldet: "Cora Feldt", abgerechnet: "", auto: "" };
  return [{ tag: "KW50", monday: new Date(2026, 11, 7).toISOString(), blocks: [b, n] }];
}
const IST = {
  KW50_0_0_0: { von: "07:00", bis: "15:30", st: "ok" },            // 8,5 h brutto → 8 h netto (30 min gesetzliche Pause)
  KW50_0_0_1: { von: "07:00", bis: "15:00", abgleich: "abweichung" }, // erfasst, nicht bestätigt
  KW50_1_1_0: { von: "22:00", bis: "06:00", st: "ok" },            // 8 h brutto über Mitternacht → 7,5 h
};
const bilanz = (liste) => ({ zeitraum: { von: "2026-12-07", bis: "2026-12-09" }, angenommen: { gelesen: true, liste } });
const FAELLE = [
  { id: "schicht_unbesetzt:s1-aaa", regel: "schicht_unbesetzt", text: "Schicht ohne vollständige Besetzung" },
  { id: "schicht_unbestaetigt:s1-bbb", regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt" },
  { id: "schicht_unbesetzt:s1-zuk", regel: "schicht_unbesetzt", text: "Schicht ohne vollständige Besetzung" },
  { id: "ln_fehlt:landau hbf", regel: "ln_fehlt", text: "Leistungsnachweis fehlt" },
  { id: "schicht_unbesetzt:s1-weg", regel: "schicht_unbesetzt", text: "Schicht ohne vollständige Besetzung" },
];

async function schalter(karte) {
  const bf = await import("../../data/backendFlag.js");
  bf._readFromFuerBank(karte);
}

describe("② l'Ist-Zeit mesurée", () => {
  it("confirmée avec début et fin : nette de la pause légale ; sinon la raison", () => {
    expect(istGemessen({ von: "07:00", bis: "15:30", st: "ok" })).toEqual({ minuten: 480 });
    expect(istGemessen({ von: "22:00", bis: "06:00", abgleich: "ok" })).toEqual({ minuten: 450 });
    expect(istGemessen({ von: "07:00", bis: "11:00", st: "ok" })).toEqual({ minuten: 240 });
    expect(istGemessen({ von: "07:00", bis: "15:00", abgleich: "abweichung" })).toEqual({ grund: "unbestaetigt" });
    expect(istGemessen({ abrechnung: { minuten: 420 } })).toEqual({ grund: "nur_lohn" });
    expect(istGemessen(null)).toEqual({ grund: "ohne_ist" });
    expect(fallSchluessel("schicht_unbesetzt:s1-aaa")).toEqual({ regel: "schicht_unbesetzt", schluessel: "s1-aaa" });
  });
});

describe("③ cas par cas", () => {
  it("mesuré, partiel, à venir, sans Schicht, Schicht absente — jamais estimé", () => {
    const g = gerettetGemessen(bilanz(FAELLE), { weeks: welt(), ist: IST, heute: "2026-12-08" });
    expect(g.gemessen).toBe(true); expect(g.quellen).toBe(true);
    const [a, b, z, l, w] = g.zeilen;
    expect(a).toEqual(expect.objectContaining({ stand: "teilweise", stunden: 8, gemessen: 1, gesamt: 2, grund: "unbestaetigt" }));
    expect(b).toEqual(expect.objectContaining({ stand: "gemessen", stunden: 7.5, gemessen: 1, gesamt: 1, grund: null }));
    expect(z).toEqual(expect.objectContaining({ stand: "offen", stunden: null, grund: "zukunft" }));
    expect(l).toEqual(expect.objectContaining({ stand: "offen", stunden: null, grund: "ohne_schicht" }));
    expect(w).toEqual(expect.objectContaining({ stand: "offen", stunden: null, grund: "schicht_fehlt" }));
    expect(g.stunden).toBe(15.5); expect(g.mitStunden).toBe(2); expect(g.faelle).toBe(5);
    expect(zeileText(b)).toBe("7,5 Std. gemessen (1 Einsatz)");
    expect(zeileText(a)).toBe(`8 Std. aus 1 von 2 Einsätzen — übrige: ${GRUND.unbestaetigt}`);
    expect(gemessenText(g)).toBe("Gemessen aus bestätigten Ist-Zeiten: 2 von 5 Fällen");
  });
  it("le plan seul ne vaut jamais l'Ist : sans Ist-Zeit, rien n'est compté", () => {
    const g = gerettetGemessen(bilanz(FAELLE.slice(0, 2)), { weeks: welt(), ist: {}, heute: "2026-12-13" });
    expect(g.stunden).toBe(null);
    expect(g.zeilen.map((z) => z.grund)).toEqual(["ohne_ist", "ohne_ist"]);
  });
  it("sources non lues : « nicht gelesen », pas zéro ; Bilanz non lue : « nicht gemessen »", () => {
    const g = gerettetGemessen(bilanz(FAELLE), { weeks: null, ist: IST });
    expect(g.quellen).toBe(false); expect(g.stunden).toBe(null);
    expect(new Set(g.zeilen.map((z) => z.grund))).toEqual(new Set(["quellen"]));
    expect(gemessenText(g)).toBe("Plan oder Ist-Zeiten nicht gelesen — Stunden nicht gemessen");
    expect(gerettetGemessen({ angenommen: { gelesen: false, liste: [] } }).gemessen).toBe(false);
  });
});

describe("④ la carte", () => {
  it("allemand, statut par forme, sans <select>, sans champ de date, sans nom de personne", () => {
    const g = gerettetGemessen(bilanz(FAELLE), { weeks: welt(), ist: IST, heute: "2026-12-08" });
    const html = renderToStaticMarkup(createElement(BilanzGemessenKarte, { g }));
    expect(html).toContain("Gerettete Stunden");
    expect(html).toContain("15,5");
    expect(html).toContain("nur bestätigte Ist-Zeiten");
    expect(html).toContain(GRUND.zukunft);
    expect(html).toContain('data-stand="teilweise"');
    expect(html).not.toMatch(/<select|type="date"|undefined|NaN|\[object|Anton|Berit|Cora|€/);
  });
  it("en lecture : la phrase d'attente, aucun chiffre inventé", () => {
    const html = renderToStaticMarkup(createElement(BilanzGemessenKarte, { g: gerettetGemessen(bilanz(FAELLE), {}), laedt: true }));
    expect(html).toContain("Plan und Ist-Zeiten werden gelesen");
    expect(html).not.toContain("15,5");
  });
});

describe("① AUS : la carte d'hier", () => {
  beforeEach(async () => { await schalter({ "zwilling:raccord_36_1213": "an" }); });
  it("sans la clé : la Bilanz compte des cas, comme hier ; avec : la carte mesurée", async () => {
    const b = bilanz(FAELLE);
    const aus = renderToStaticMarkup(createElement(BilanzStunden, { bilanz: b, vorher: [] }));
    expect(aus).toContain("5 Fälle");
    expect(aus).not.toContain("bilanz.gemessen");
    await schalter({ "zwilling:raccord_36_1213": "an", "zwilling:bilanz_gemessen_1213": "an" });
    const an = renderToStaticMarkup(createElement(BilanzStunden, { bilanz: b, vorher: [] }));
    expect(an).toContain("Plan und Ist-Zeiten werden gelesen");
    await schalter({ "zwilling:raccord_36_1213": "an", "zwilling:bilanz_gemessen_1213": "aus" });
    expect(renderToStaticMarkup(createElement(BilanzStunden, { bilanz: b, vorher: [] }))).toBe(aus);
  });
});

describe("⑤ la paie", () => {
  it("aucun module de paie importé, aucun montant", () => {
    for (const f of ["src/modules/zwillingRegler/r36/bilanzGemessen.js", "src/modules/zwillingRegler/r36/BilanzGemessen.jsx"]) {
      const t = lies(f);
      const imports = t.split("\n").filter((l) => /^import|import\(/.test(l)).join("\n");
      expect(imports).not.toMatch(/lohn|Lohn|AbwesenheitenView|geld|zeitbefund\/abrechnung/);
      expect(t).not.toMatch(/€|rateFor|istEinsatz/);
    }
  });
});
