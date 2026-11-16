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
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../styles.js";
import { quelle } from "./_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lies = (r) => fs.readFileSync(path.join(SRC, r), "utf8");
const APP = quelle();
const ab = (a, b) => APP.slice(APP.indexOf(a), APP.indexOf(b, APP.indexOf(a) + 1));
const MA = ab("function MA({data:weltRoh", "function MaPlan(");
const MAPLAN = ab("function MaPlan(", "function MaStunden(");

describe("① MA landet auf Plan", () => {
  it("adresse.js und die schlanke Schale nennen denselben Start-Reiter : plan", async () => {
    const { MA_START_TAB, MA_ADRESS_TABS } = await import("../lib/navigation/adresse.js");
    const { MA_START_REITER } = await import("../ma/maSchale.js");
    const plan = await import("../lib/maStartPlan.js");
    expect(MA_START_TAB).toBe("plan");   // 03.11. (Inhaber) : die App öffnet wieder auf dem Plan
    expect(MA_START_REITER).toBe(MA_START_TAB);
    expect(plan.MA_START_REITER).toBe(MA_START_TAB);
    expect(MA_ADRESS_TABS).toContain(MA_START_TAB);
  });
  it("App.jsx MA öffnet mit MA_START_TAB (r363.8 : wieder « heute »)", () => {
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
    // r363.8 · Wortlaut 556 (Inhaber 01.11.) : die Bande steht auf KEINEM Reiter oben, auch nicht auf Heute & Co. (vorher maBand(false) oben)
    expect(MA).not.toContain("maBand(false)");
    expect(MA).toContain("const maBand=(kompakt)=><JosanBand kompakt={kompakt} ");
  });
  it("MaPlan bekommt die kompakte LN-Zeile ; die Josan-Zeile steht seit r363.8 am Seitenende, nicht mehr unter der Schichtkarte", () => {
    expect(MA).toMatch(/<MaPlan lnZeile=\{<MaGrosseWarnung[^>]*kompakt/);
    expect(MA).not.toContain("josanZeile={");
    expect(MA).toContain('{!maDokId&&<div className="jd-band-ende" data-anker="josan-band-ende">{maBand(true)}</div>}');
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
    expect(html).toContain("Ein Antrag von dir wartet noch auf eine Antwort"); // r363.7.2 : ohne Schlusspunkt (Auflage 4, Bank ⑧)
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
  // 03.11. DESIGN PLAN (Inhaber : Bande + « Ganze Woche bestätigen » + klebende Leiste = dreimal dieselbe Geste) :
  // « Wochenplan bestätigen » steht nur noch oben in « Deine Woche » ; die Leiste ist IMMER ein Status im Fluss.
  it("die Leiste trägt in jeder Woche die Klasse cbar-status — kein klebender Knopf mehr (03.11. DESIGN PLAN)", async () => {
    const { cbarKlasse } = await import("../modules/ma/maPlanLogik.js");
    const leiste = (p) => renderToStaticMarkup(createElement("div", { className: cbarKlasse(p) }));
    const week = { monday: new Date(2026, 9, 26) };
    const offen = { faellige: [{ id: 1 }], alleGruen: false };
    expect(leiste({ week, best: offen, eins: [{ wirk: { zaehlt: true } }] })).toBe('<div class="cbar cbar-status"></div>');
    expect(leiste({ week, best: { faellige: [], alleGruen: true }, eins: [{ wirk: { zaehlt: true } }] })).toBe('<div class="cbar cbar-status"></div>');
    expect(leiste({ week, best: offen, eins: [{ wirk: { zaehlt: false } }] })).toBe('<div class="cbar cbar-status"></div>');
    expect(leiste({ week: null, best: offen, eins: [] })).toBe('<div class="cbar"></div>');
    expect(MAPLAN).toContain("<div className={cbarKlasse({week,best,eins})}>");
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

// ============================================================
//  r363.7.2 · MA-PLAN RUHIG — Auflagen R56 (#43 6549778142) 1, 3, 4, 5, 6.
// ============================================================
const satz = (text, namen) => ({ id: "s1", dimension: "antraege", text, namen, aktion: { view: "antr" } });

describe("⑥ Auflage 1 : Josan kompakt — auch « nicht gelesen » EINE Zeile ; aufgeklappt wieder einklappbar", () => {
  it("nicht gelesen + kompakt : eine Zeile, kein voller Block", async () => {
    const { default: JosanBand } = await import("../modules/smart/components/JosanBand.jsx");
    const html = renderToStaticMarkup(createElement(JosanBand, { beifahrer: { gelesen: false, saetze: [] }, kompakt: true }));
    expect(html).toContain("jd-band-zeile");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("jd-kopf");
    expect(html).not.toContain('class="jd-leer"');
    expect((html.match(/<button/g) || []).length).toBe(1);
    // ohne kompakt bleibt der Block wie vorher
    const voll = renderToStaticMarkup(createElement(JosanBand, { beifahrer: { gelesen: false, saetze: [] } }));
    expect(voll).toContain("jd-kopf");
  });
  it("aufgeklappt : die volle Bande und ein Knopf « Einklappen » (aria-expanded=true)", async () => {
    const { default: JosanBand } = await import("../modules/smart/components/JosanBand.jsx");
    const beifahrer = { gelesen: true, grund: "hier", weitere: 0, saetze: [satz("Ein Antrag von dir wartet noch auf eine Antwort.", ["tausch"])] };
    const html = renderToStaticMarkup(createElement(JosanBand, { beifahrer, kompakt: true, anfangsAuf: true, onGehZu: () => {} }));
    expect(html).toContain('class="jd-liste"');
    expect(html).toMatch(/<button[^>]*class="jd-einklappen"[^>]*aria-expanded="true"/);
    expect(html).toContain("Einklappen");
    expect(html).not.toContain("jd-band-zeile");
  });
});

describe("⑦ Auflage 3 : der J-Knopf verdeckt beim Scrollen nichts", () => {
  it("JosanKnopf trägt die Scroll-Wache, das CSS blendet ihn in der MA-App am Telefon beim Scrollen aus", async () => {
    const mod = await import("../modules/smart/components/JosanKnopf.jsx");
    expect(lies("lib/smart/rolltWache.js")).toMatch(/addEventListener\("scroll"/); // r363.8 : die Wache wohnt jetzt in lib/smart/rolltWache.js (Auflage 2, Bank ⑫)
    const html = renderToStaticMarkup(createElement(mod.default, { zahl: { gelesen: true, zahl: 2 }, onOeffnen: () => {} }));
    expect(html).toMatch(/class="jd-knopf no-print"/); // in Ruhe sichtbar, ohne jd-knopf-rollt
    expect(lies("modules/smart/components/JosanKnopf.jsx")).toContain('(rollt ? " jd-knopf-rollt" : "")');
    expect(css).toMatch(/@media \(max-width:620px\)\{\n\/\* r363\.7\.2 RUHIG \*\/ \.maapp button\.jd-knopf\{[^}]*\}\n\/\* r363\.7\.2 RUHIG \*\/ \.maapp button\.jd-knopf\.jd-knopf-rollt\{opacity:0;[^}]*pointer-events:none\}/);
  });
});

describe("⑧ Auflage 4 : Josan-Zeile sauber gekürzt, die Art als Etikett", () => {
  it("kein Schlusspunkt vor der Ellipse, der Name als kleines Etikett, kein « · name » im Satz", async () => {
    const { default: JosanBand } = await import("../modules/smart/components/JosanBand.jsx");
    const beifahrer = { gelesen: true, grund: "hier", weitere: 0, saetze: [satz("Ein Antrag von dir wartet noch auf eine Antwort.", ["tausch"])] };
    const html = renderToStaticMarkup(createElement(JosanBand, { beifahrer, kompakt: true, onGehZu: () => {} }));
    expect(html).toContain('<span class="jd-zeile-text">Ein Antrag von dir wartet noch auf eine Antwort</span>');
    expect(html).toMatch(/<span class="jd-zeile-art"[^>]*>tausch<\/span>/);
    expect(html).not.toContain(" · tausch");
    expect(html).not.toMatch(/\.…|…/);
  });
});

describe("⑨ Auflage 5 : ruhiger — Karte ohne Kästen, « Erinnerungen & Anfahrt » als eine Gruppe, Freie Tage dezent, keine Emojis", () => {
  const EMOJI = /[⏰🔔🔕🚗🌿]/u;
  it("MaErinnerungen : EINE Gruppe mit Wecker, Push, Fahrzeug — alles antippbar, Wortlaute, keine Emojis", async () => {
    const { MaErinnerungen } = await import("../modules/ma/maPlanSchirm.jsx");
    const html = renderToStaticMarkup(createElement(MaErinnerungen, { notif: "inaktiv", onIcs: () => {}, onNotif: () => {}, fahrzeugStart: "Musterallee 1" }));
    expect(html).toMatch(/^<section class="ma-erinnerungen"/);
    expect(html).toContain("Erinnerungen &amp; Anfahrt");
    expect((html.match(/class="wecker-row"/g) || []).length).toBe(1);
    expect(html).toMatch(/<button type="button" class="btn-ics"/);
    expect(html).toMatch(/<button type="button" class="btn-notif "[^>]*data-anker="ma-plan.push"/);
    expect(html).not.toMatch(/class="btn-notif "[^>]*disabled/);
    expect(html).toContain("Wecker laden (.ics)");
    expect(html).toContain("3 Tage · 1 Tag · 2 Std vorher");
    expect(html).toContain("Push aufs Handy");
    expect(html).toContain("Musterallee 1");
    expect(html).toContain('class="autochip"');
    expect((html.match(/class="ma-ic"/g) || []).length).toBe(3);
    expect(html).toContain("⏰ Wecker laden (.ics)"); // 01.11 Inhaber, Bild vom 26.10 : die Kacheln von damals, mit Emoji
    const aktiv = renderToStaticMarkup(createElement(MaErinnerungen, { notif: "aktiv", onIcs: () => {}, onNotif: () => {} }));
    expect(aktiv).toContain("Push ist aktiv");
    expect(aktiv).not.toContain("autochip");
    expect(aktiv).toContain("🔔 Push ist aktiv");
    const gesperrt = renderToStaticMarkup(createElement(MaErinnerungen, { notif: "aktiv", nurLesen: true, sperrwort: "Nur Ansicht", onIcs: () => {} }));
    expect(gesperrt).toMatch(/class="btn-notif on"[^>]*title="Nur Ansicht"[^>]*disabled/);
  });
  it("MaFreieTage : eine dezente Zeile ohne Emoji ; ohne freie Tage nichts", async () => {
    const { MaFreieTage } = await import("../modules/ma/maPlanSchirm.jsx");
    const html = renderToStaticMarkup(createElement(MaFreieTage, { tage: [{ key: 2, label: "Mi 28.10.26" }, { key: 6, label: "So 01.11.26" }] }));
    expect(html).toContain('class="frei-strip"');
    expect(html).toContain("Freie Tage:");
    expect((html.match(/class="fs-day"/g) || []).length).toBe(2);
    expect(html).toContain("🌿 Freie Tage:"); // 01.11 Inhaber, Bild vom 26.10
    expect(renderToStaticMarkup(createElement(MaFreieTage, { tage: [] }))).toBe("");
  });
  it("MaPlan nutzt die Gruppe ; keine Emoji-Kacheln mehr direkt in App.jsx", () => {
    expect(MAPLAN).toContain("<MaErinnerungen ");
    expect(MAPLAN).toContain("<MaFreieTage ");
    expect(MAPLAN).not.toContain('{tt("⏰ Wecker laden (.ics)")}');
    expect(MAPLAN).not.toContain('"🔕 "+tt("Push aufs Handy")');
    expect(MAPLAN).not.toContain("🌿 {tt(\"Freie Tage:\")}");
  });
  it("CSS : Treffpunkt und « Bereitlegen » ohne eigene Kästen, Gruppe als eine Karte, Freie Tage ohne Fläche — nur Jetons", () => {
    expect(css).toMatch(/\/\* r363\.7\.2 RUHIG \*\/ \.maapp \.next-card \.next-psa,\.maapp \.next-card \.next-psa\.tp-zeile\{[^}]*padding:0;[^}]*border:0;[^}]*background:none;box-shadow:none/);
    expect(css).toMatch(/\.maapp \.ma-erinnerungen \.wecker-row\{display:flex;flex-direction:column/);
    expect(css).toMatch(/\.maapp \.frei-strip\{[^}]*border:0;[^}]*background:none/);
    const neu = css.match(/\/\* r363\.7\.2 RUHIG \*\/[^\n]*/g) || [];
    expect(neu.length).toBeGreaterThan(10);
    for (const z of neu) expect(z).not.toMatch(/rgba?\(|#[0-9a-fA-F]{3,6}\b|!important/);
  });
});

describe("⑩ Auflage 6 : die doppelte .cbar-Regel ist bereinigt", () => {
  it("« .maapp .cbar{padding-right…} » steht genau einmal im CSS", () => {
    expect((css.match(/\.maapp \.cbar\{padding-right:calc\(48px \+ var\(--sp-3\) \+ var\(--sp-2\)\)\}/g) || []).length).toBe(1);
  });
});

// ============================================================
//  r363.8 · MA-PLAN REST — Auflagen R56 (#43 6550056847) 1 bis 5.
// ============================================================
const REST = css.match(/\/\* r363\.8 REST \*\/[^\n]*/g) || [];
const regel = (sel) => REST.find((z) => z.includes(" " + sel + "{")) || "";

describe("⑪ Auflage 1 : der J-Knopf verdeckt in Ruhe nichts (360 und 412 px)", () => {
  it("am Telefon halten die Fahrzeug-Zeile und der Bestätigungszähler rechts den Platz des Knopfs frei (48 px + --sp-1)", () => {
    expect(css).toMatch(/@media \(max-width:620px\)\{\n\/\* r363\.8 REST \*\/ \.maapp \.ma-erinnerungen \.autochip,\.maapp \.bst-zaehler\{padding-right:calc\(48px \+ var\(--sp-1\)\)\}\n/);
  });
});

describe("⑫ Auflage 2 : die Scroll-Wache läuft nur in der MA-Ansicht", () => {
  const fenster = () => { const l = []; return { l, addEventListener: (t, f) => l.push([t, f]), removeEventListener: (t, f) => { const i = l.findIndex((x) => x[0] === t && x[1] === f); if (i >= 0) l.splice(i, 1); } }; };
  it("rolltWache : ohne Fenster nichts ; mit Fenster genau ein scroll-Listener, Aufräumen entfernt ihn", async () => {
    const { rolltWache } = await import("../lib/smart/rolltWache.js");
    expect(rolltWache(null, () => {})).toBeUndefined();
    const w = fenster(); const meld = [];
    const weg = rolltWache(w, (r) => meld.push(r), 5);
    expect(w.l.map((x) => x[0])).toEqual(["scroll"]);
    w.l[0][1](); expect(meld).toEqual([true]);
    weg(); expect(w.l).toEqual([]);
  });
  it("JosanKnopf ohne `rolltWeg` (Dispo-Schale) hängt keinen Listener an ; mit `rolltWeg` (MA) genau einen", async () => {
    const w = fenster(); const altesFenster = globalThis.window; globalThis.window = w;
    vi.resetModules();
    vi.doMock("react", async (orig) => ({ ...(await orig()), useEffect: (f) => { f(); }, useState: (v) => [v, () => {}] }));
    try {
      const { default: JosanKnopf } = await import("../modules/smart/components/JosanKnopf.jsx");
      const vorher = w.l.length; // Module dürfen beim Import eigene Listener setzen ; gezählt wird nur, was der Knopf anhängt
      JosanKnopf({ zahl: { gelesen: true, zahl: 1 }, onOeffnen: () => {} });
      expect(w.l.slice(vorher).map((x) => x[0])).toEqual([]);
      JosanKnopf({ zahl: { gelesen: true, zahl: 1 }, onOeffnen: () => {}, rolltWeg: true });
      expect(w.l.slice(vorher).map((x) => x[0])).toEqual(["scroll"]);
    } finally {
      vi.doUnmock("react"); vi.resetModules();
      if (altesFenster === undefined) delete globalThis.window; else globalThis.window = altesFenster;
    }
  });
  it("App.jsx : nur der MA-Knopf setzt rolltWeg, der Knopf der Dispo-Schale nicht", () => {
    const knoepfe = APP.split("\n").filter((z) => z.includes("<JosanKnopf "));
    expect(knoepfe.length).toBe(2);
    expect(MA).toContain("<JosanKnopf rolltWeg ");
    expect(knoepfe.filter((k) => k.includes("rolltWeg")).length).toBe(1);
    expect(knoepfe.find((k) => k.includes("setJosanTiroir"))).not.toContain("rolltWeg");
  });
});

describe("⑬ Auflage 3 : die neuen Wortlaute stehen im Register (App nur Deutsch, keine Übersetzungsdateien)", () => {
  it("i18n.js ist eine Identität (keine Wörterbücher) ; das Handbuch des Mitarbeiters nennt « Erinnerungen & Anfahrt » und « Einklappen », wie der Schirm sie rendert", async () => {
    const { tt, LANGS } = await import("../i18n.js");
    expect(LANGS).toEqual([["de", "Deutsch"]]);
    expect(tt("Erinnerungen & Anfahrt")).toBe("Erinnerungen & Anfahrt");
    const hb = fs.readFileSync(path.join(SRC, "..", "scripts/handbuch/inhalt/de-mitarbeiter.mjs"), "utf8");
    expect(hb).toContain("**Erinnerungen & Anfahrt**");
    expect(hb).toContain("**Einklappen**");
    expect(hb).not.toContain("**⏰ Wecker laden (.ics)**");
    const { MaErinnerungen } = await import("../modules/ma/maPlanSchirm.jsx");
    expect(renderToStaticMarkup(createElement(MaErinnerungen, { notif: "inaktiv", onIcs: () => {}, onNotif: () => {} }))).toContain("Erinnerungen &amp; Anfahrt");
    const { default: JosanBand } = await import("../modules/smart/components/JosanBand.jsx");
    const auf = renderToStaticMarkup(createElement(JosanBand, { beifahrer: { gelesen: true, grund: "hier", weitere: 0, saetze: [satz("Ein Antrag von dir wartet noch auf eine Antwort.", ["tausch"])] }, kompakt: true, anfangsAuf: true }));
    expect(auf).toContain(">Einklappen <");
  });
});

describe("⑭ Auflage 4 : bei 360 px bleibt der Josan-Satz lesbar (zwei Zeilen, kompaktes Etikett)", () => {
  it("der Satz der Josan-Zeile darf zwei Zeilen haben ; das Etikett ist schmaler", () => {
    expect(regel(".maapp .jd-zeile-knopf .jd-zeile-text")).toMatch(/-webkit-line-clamp:2;[^}]*white-space:normal/);
    expect(regel(".maapp .jd-zeile-knopf .jd-zeile-art")).toMatch(/padding:0 var\(--sp-1\)/);
  });
});

describe("⑮ Auflage 5 : Tageskarten ruhiger — weniger Linien und Kästen, klare Hierarchie, nichts entfernt", () => {
  it("nur zwei Haarlinien (unter dem Kopf, vor den Antworten) ; Aktionen, LN/Ist und PSA ohne eigene Trennlinie", () => {
    expect(regel(".maapp .macontent .mcard :is(.mc-actions,.mc-ln,.mc-acc)")).toContain("{border-top:0}");
    expect(regel(".maapp .macontent .mcard .bst")).toMatch(/border-top:1px solid var\(--linie-weich\)/);
    expect(css).toMatch(/\.maapp \.mcard \.mc-r\+\.mc-line\{[^}]*border-top:1px solid var\(--linie-weich\)/);
  });
  it("Fahrzeug als klare Textzeile, Problem/Kann-nicht und PSA/Sicherheit ohne Kastenfläche — nur Jetons", () => {
    expect(regel(".maapp .macontent .mcard .autochip.mc-fahrzeug")).toMatch(/border:0;[^}]*background:none;box-shadow:none;[^}]*font-weight:var\(--fw-stark\)/);
    expect(regel(".maapp .macontent .mcard .btn-problem")).toMatch(/min-height:var\(--tap\);[^}]*background:none/);
    expect(regel(".maapp .macontent .mcard .mc-acc>.acc")).toMatch(/min-height:var\(--tap\);[^}]*background:none/);
    expect(REST.length).toBeGreaterThan(8);
    for (const z of REST) expect(z).not.toMatch(/rgba?\(|#[0-9a-fA-F]{3,6}\b|!important/);
  });
  it("nichts entfernt : MaPlan rendert weiter Problem, Kann nicht, PSA, Sicherheit, LN, Ist, Bestätigung", () => {
    for (const s of ['className="btn-problem"', 'className="btn-problem ma-kann-nicht"', 'tt("🦺 PSA & Kleidung")' /* 03.11. DESIGN PLAN : Wortlaut gleich, das führende Emoji wird zum Strich-Icon (ohneEmoji) */, 'tt("🛡 Sicherheit")', 'data-testid="mc-ln-nachweis"', 'data-testid="mc-ln-ist"', "<SchichtBestaetigung "]) expect(MAPLAN, s).toContain(s);
  });
});
