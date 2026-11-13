// ============================================================
//  03.11.2026 · DESIGN PLAN (Inhaber : « tout est grossier et mal aligné […]
//  on doit facilement se repérer ») — der Plan des Mitarbeiters.
//  ① EINE Hauptaktion : « Wochenplan bestätigen » nur in « Deine Woche » ;
//    keine Sammel-Bande, kein klebender Knopf, keine « 0 abgelehnt »-Zeile.
//  ② die Regel bleibt : vorbei = nur die Einsatzleitung (Wortlaut unverändert).
//  ③ Raster Seite/Tage, Strich-Icons statt Emoji, Feuille nur aus Jetons.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GanzeWocheLeiste from "../../modules/bestaetigung/components/GanzeWocheLeiste.jsx";
import SchichtBestaetigung, { SPERRE } from "../../modules/bestaetigung/components/SchichtBestaetigung.jsx";
import { RUECKWIRKEND_TEXT } from "../../modules/bestaetigung/logic.js";
import { cbarKlasse } from "../../modules/ma/maPlanLogik.js";
import { MaIcon } from "../../modules/ma/maPlanSchirm.jsx";
import { MA_PLAN_FEIN_CSS } from "../../styles/maPlanFein.js";
import { css } from "../../styles.js";
import { quelle, appAllein, bisNaechste } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const APP = quelle();
const MAPLAN = bisNaechste(APP, "function MaPlan(", "function MaStunden(");   // T36 MaPlan : réécriture déclarée, même tranche/ligne (src/__tests__/_quelle.js)

describe("① eine Hauptaktion", () => {
  it("kein klebender « Wochenplan bestätigen »-Knopf mehr ; die Woche bestätigt « Deine Woche »", () => {
    expect(MAPLAN).not.toContain('className="cbtn"');
    expect(MAPLAN).toMatch(/onAktion=\{akt\.art==="bestaetigen"\?wocheOk/);
    expect(cbarKlasse({ week: { monday: new Date() }, best: { faellige: [1] }, eins: [{ wirk: { zaehlt: true } }] })).toBe("cbar cbar-status");
    expect(cbarKlasse({ week: null })).toBe("cbar");
  });
  it("die Bande sammelt im Plan nicht mehr — nur der §3.4-Hinweis bleibt", () => {
    expect(MAPLAN).toContain("<GanzeWocheLeiste sammeln={false} ");
    const ohne = renderToStaticMarkup(createElement(GanzeWocheLeiste, { sammeln: false, anzahl: 3, neue: [], onAlle: () => {} }));
    expect(ohne).toBe("");
    const neu = renderToStaticMarkup(createElement(GanzeWocheLeiste, { sammeln: false, anzahl: 3, neue: [{ tag: 1, uhrzeit: "07:00", baustelle: "Speyer" }], onAlle: () => {} }));
    expect(neu).toContain("Speyer");
    expect(neu).not.toContain("Ganze Woche bestätigen");
    // andere Aufrufer (Standard) unverändert
    expect(renderToStaticMarkup(createElement(GanzeWocheLeiste, { anzahl: 2, onAlle: () => {} }))).toContain("Ganze Woche bestätigen");
  });
  it("« 0 abgelehnt — Einsatzleitung ist informiert » erscheint nicht mehr", () => {
    expect(MAPLAN).toContain("return best.abgelehnte.length?<div className=\"cbar-hint rot\">");
  });
});

describe("② die Regel « vorbei » bleibt, nur ruhiger gezeigt", () => {
  it("Wortlaut unverändert, die Sperre trägt ein Schloss statt 🚫", () => {
    expect(RUECKWIRKEND_TEXT).toBe("Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.");
    expect(SPERRE.vorbei).toBe("Vorbei — die Einsatzleitung bestätigt");
    const e = { id: "x", wirk: { zaehlt: true } };
    const html = renderToStaticMarkup(createElement(SchichtBestaetigung, { e, status: { st: "offen", sperre: "vorbei" }, onAntwort: () => {}, busy: false }));
    expect(html).toContain('data-sperre="vorbei"');
    expect(html).toContain("bst-schloss");
    expect(html).not.toContain("🚫");
    expect(html).not.toContain("bestaetigung.ja");
    expect(MAPLAN).toContain('!selbstAntwortErlaubt(e,week.monday)?"vorbei":null');
  });
});

describe("③ Raster, Icons, Feuille", () => {
  it("links die Seite, rechts die Tage — App.jsx zeilengenau", () => {
    expect(appAllein().split("\n").length).toBe(22521);   // T36 MaPlan : le compte de lignes lit App.jsx SEUL
    expect(MAPLAN).toContain('<div className="mpl-seite">{next&&');
    expect(MAPLAN).toContain('<div className="mpl-haupt">{week&&(()=>{const ns=best.neueSeit();');
  });
  it("Strich-Icons statt führender Emoji auf der Karte, im Stand und im Notfall", () => {
    for (const n of ["warn", "absage", "weg", "ort", "ende", "tel", "stern", "schild", "standort", "schloss"]) {
      expect(renderToStaticMarkup(createElement(MaIcon, { n })), n).toMatch(/<svg class="ma-ic"[^>]*><(path|rect|circle)/);
    }
    expect(MAPLAN).toContain('[["unterwegs","weg"],["vorort","ort"],["feierabend","ende"]]');
    expect(MAPLAN).toContain('<b><MaIcon n="schild"/>{tt("Notfall")}</b>');
    expect(MAPLAN).toContain('<a className="mc-sakra-tel" href={"tel:+"+sm.sakra.tel}>');
  });
  it("die Feuille ist geladen, zuletzt, und nur aus Jetons", () => {
    expect(css).toContain(MA_PLAN_FEIN_CSS);
    expect(css.lastIndexOf(MA_PLAN_FEIN_CSS)).toBeGreaterThan(css.indexOf(".mwk{"));
    const ohneKommentar = MA_PLAN_FEIN_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(ohneKommentar).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|!important/);
    expect(ohneKommentar).not.toMatch(/var\(--tx-(body|muted|gold)\)[^;}]*;?\s*[^c]*border/);
    for (const m of ohneKommentar.matchAll(/animation:([^;}]+)/g)) {
      if (m[1].trim() !== "none") expect(m[1]).toContain("backwards");
    }
    expect(ohneKommentar).toContain("prefers-reduced-motion:reduce");
    expect(ohneKommentar).toContain(".mcard::before{content:none}");   // keine Akzent-Leiste links
  });
});
