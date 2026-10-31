// ============================================================
//  r363.7 · MA-PLAN (Auftrag Inhaber 31.10. ~21:30Z, sinngemäß, nicht
//  wörtlich) — der Mitarbeiter landet auf seinem PLAN, und der Plan-Schirm
//  ist ruhig : zuerst Wochenwahl und Schichtkarte, dann eine Hinweiszeile
//  (LN) und eine einzeilige Josan-Zeile ; keine leere Adresszeile ; « Plan
//  bestätigt » steht im Fluss, nie über der Karte, und der J-Knopf deckt
//  nichts zu. Nichts entfernt : Heute behält die große Warnung und die Bande.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../styles.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lies = (r) => fs.readFileSync(path.join(SRC, r), "utf8");
const APP = lies("legacy/App.jsx");
const ab = (a, b) => APP.slice(APP.indexOf(a), APP.indexOf(b, APP.indexOf(a) + 1));
const MA = ab("function MA({data:weltRoh", "function MaPlan(");
const MAPLAN = ab("function MaPlan(", "function MaStunden(");

describe("① MA landet auf Plan", () => {
  it("adresse.js und die schlanke Schale nennen denselben Start-Reiter : plan", async () => {
    const { MA_START_TAB, MA_ADRESS_TABS } = await import("../lib/navigation/adresse.js");
    const { MA_START_REITER } = await import("../ma/maSchale.js");
    const plan = await import("../lib/maStartPlan.js");
    expect(MA_START_TAB).toBe("plan");
    expect(MA_START_REITER).toBe(MA_START_TAB);
    expect(plan.MA_START_REITER).toBe(MA_START_TAB);
    expect(MA_ADRESS_TABS).toContain(MA_START_TAB);
  });
  it("App.jsx MA öffnet mit MA_START_TAB, nicht mehr mit « heute »", () => {
    expect(MA).toContain("useState(MA_START_TAB)");
    expect(MA).not.toContain('const[tab,setTab]=useState("heute")');
  });
  it("MaSchlank markiert ohne Adresse den Start-Reiter (kein fest verdrahtetes « heute »)", () => {
    const q = lies("ma/MaSchlank.jsx");
    expect(q).toContain("|| MA_START_REITER");
    expect(q).not.toMatch(/\)\?\.\[1\]\) \|\| "heute"/);
  });
});

describe("② Plan-Schirm-Reihenfolge : Schichtkarte vor LN-Hinweis und Josan-Zeile", () => {
  it("auf dem Plan-Reiter steht keine große Bande und keine große Warnung VOR dem Plan", () => {
    expect(MA).not.toMatch(/\{tab==="plan"&&<MaGrosseWarnung/);
    expect(MA).toContain('{!maDokId&&tab!=="plan"&&maBand(false)}');
    expect(MA).toContain("const maBand=(kompakt)=><JosanBand kompakt={kompakt} ");
  });
  it("MaPlan bekommt die kompakte LN-Zeile und die kompakte Josan-Zeile", () => {
    expect(MA).toMatch(/<MaPlan lnZeile=\{<MaGrosseWarnung[^>]*kompakt/);
    expect(MA).toContain("josanZeile={!maDokId&&maBand(true)}");
  });
  it("in MaPlan : Wochenwahl < Schichtkarte < LN-Zeile < Josan-Zeile < Tage", () => {
    const i = (s) => MAPLAN.indexOf(s);
    for (const s of ['className="ma-week"', 'className={"next-card', "{lnZeile}", "{josanZeile}", 'className="mdays"']) expect(i(s), s).toBeGreaterThan(0);
    expect(i('className="ma-week"')).toBeLessThan(i('className={"next-card'));
    expect(i('className={"next-card')).toBeLessThan(i("{lnZeile}"));
    expect(i("{lnZeile}")).toBeLessThan(i("{josanZeile}"));
    expect(i("{josanZeile}")).toBeLessThan(i('className="mdays"'));
  });
  it("die LN-Zeile ist EINE ruhige Zeile : ohne 🚨, antippbar, Wortlaut erhalten", async () => {
    const { MaLnZeile } = await import("../modules/ma/maPlanSchirm.jsx");
    const html = renderToStaticMarkup(createElement(MaLnZeile, {
      lnFehlt: [{ weekTag: "w44", tag: 1, datum: "2026-09-28", baustelle: "TEST Baustelle" }], belege: [], onLn: () => {} }));
    expect(html).toContain("LEISTUNGSNACHWEIS FEHLT");
    expect(html).toContain("TEST Baustelle");
    expect(html).not.toContain("🚨");
    expect(html).toMatch(/<button[^>]*class="warn-zeile"/);
    expect(html).not.toContain("warn-gross");
    expect(renderToStaticMarkup(createElement(MaLnZeile, { lnFehlt: [], belege: [] }))).toBe("");
  });
  it("die Josan-Zeile ist eingeklappt eine Zeile, die Bande bleibt dahinter (nichts entfernt)", async () => {
    const { default: JosanBand } = await import("../modules/smart/components/JosanBand.jsx");
    const beifahrer = { gelesen: true, grund: "hier", weitere: 0, saetze: [{ id: "s1", dimension: "antraege", text: "Ein Antrag von dir wartet noch auf eine Antwort.", namen: ["urlaub"], aktion: { view: "antr" } }] };
    const html = renderToStaticMarkup(createElement(JosanBand, { beifahrer, kompakt: true, onGehZu: () => {} }));
    expect(html).toContain("jd-band-zeile");
    expect(html).toContain("Ein Antrag von dir wartet noch auf eine Antwort.");
    expect(html).not.toContain('class="jd-liste"');
    const voll = renderToStaticMarkup(createElement(JosanBand, { beifahrer, onGehZu: () => {} }));
    expect(voll).toContain('class="jd-liste"');
    expect(voll).not.toContain("jd-band-zeile");
  });
});

describe("③ keine leere Adresszeile ; Karte bleibt", () => {
  it("nur ein Kartenlink : keine 📍-Zeile, ein Knopf Karte", async () => {
    const { MaTreffpunkt } = await import("../modules/ma/maPlanSchirm.jsx");
    const html = renderToStaticMarkup(createElement(MaTreffpunkt, { tp: "https://maps.app.goo.gl/abc" }));
    expect(html).not.toContain("📍");
    expect(html).toContain("Karte");
    expect(html).toContain("tp-nur-karte");
  });
  it("mit Adresse : Ort und Route ; ohne Treffpunkt : nichts", async () => {
    const { MaTreffpunkt } = await import("../modules/ma/maPlanSchirm.jsx");
    const html = renderToStaticMarkup(createElement(MaTreffpunkt, { tp: "Empfangsgebäude, Bahnsteig 1" }));
    expect(html).toContain("📍");
    expect(html).toContain("Empfangsgebäude, Bahnsteig 1");
    expect(html).toContain("Route");
    expect(renderToStaticMarkup(createElement(MaTreffpunkt, { tp: "" }))).toBe("");
  });
  it("MaPlan rendert den Treffpunkt nur noch über MaTreffpunkt", () => {
    expect(MAPLAN).toContain("<MaTreffpunkt tp={next.tp}/>");
    expect(MAPLAN).not.toContain('<div className="next-psa soft tp-zeile">📍 {t.text}');
  });
});

describe("④ « Plan bestätigt » ohne Überlappung ; der J-Knopf deckt nichts", () => {
  const mobil = css.slice(css.indexOf("@media (max-width:620px){\n /* 1 · L ECHELLE DU TELEPHONE"));
  it("die Leiste trägt im Status « bestätigt » (und bei reinen Hinweisen) die Klasse cbar-status ; nur der Knopf klebt", () => {
    expect(MAPLAN).toContain('className={"cbar"+(week&&!(best.faellige.length&&!best.alleGruen&&eins.some(e=>e.wirk.zaehlt||e.unbestaetigt))?" cbar-status":"")}');
  });
  it("cbar-status klebt nicht (position:static) und hat keinen Schleier", () => {
    expect(mobil).toMatch(/\.maapp \.cbar\.cbar-status\{position:static;[^}]*background:none/);
  });
  it("die klebende Leiste hält rechts den Platz des J-Knopfs frei", () => {
    expect(mobil).toMatch(/\.maapp \.cbar\{[^}]*padding-right:calc\(48px \+ var\(--sp-3\) \+ var\(--sp-2\)\)/);
  });
  it("keine neue rgb()-Farbe in den neuen Regeln", () => {
    const neu = mobil.match(/\/\* r363\.7 MA-PLAN \*\/[^\n]*/g) || [];
    expect(neu.length).toBeGreaterThan(0);
    for (const z of neu) expect(z).not.toMatch(/rgba?\(|#[0-9a-fA-F]{3,6}\b/);
  });
});
