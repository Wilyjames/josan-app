// ============================================================
//  C2-I161d — R57 §18.4 « Échange accepté, encore absent du plan » sur les VRAIES demandes : celles que l'app dépose dans
//  appStand (`antraege` = state:sonstige_antraege, anschluss/appStand.js appStandMelden), lues par le lecteur neuf
//  ausfuehrung/lesen/tauschEcht.js (clé concept:v2_tausch_echt_1219 AUS, fiche docs/schalter/concept-v2-tausch-echt-1219.md).
//  Demandes INVENTÉES au format de l'app (typ, status d'antraege/logic.js:82, schichtRef, grund, name, zielMitarbeiterId).
//  Scènes : ECHT, FEHLT (appStand sans antraege → « nicht gelesen », 0 [data-v2-kopie]), KOPIE forcée (echte_daten absente →
//  rien lu, contrôle rouge), AUS (rien lu, rien rendu, aucun importeur), MA (rien lu, ni nom ni motif), graphe sans paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { A61, faulImTor, text, kopieMarken } from "../c2-echt-r-serie-1219/_buehne.jsx";
import { LOHN } from "../c2-sans-kopie-1219/schluessel.js";
import { tauschEchtLesen, V2_TAUSCH_ECHT, KEIN_RECHT, NICHT_GELESEN } from "../../modules/v2/ausfuehrung/lesen/tauschEcht.js";
import { TauschEcht } from "../../modules/v2/ansicht/tausch/TauschEcht.jsx";

const ECHT = "concept:v2_echte_daten_1217";
const AN = { [V2_TAUSCH_ECHT]: "an", [ECHT]: "an" };
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); });
const ANTRAEGE = [
  { id: "t1", typ: "tausch", status: "genehmigt", name: "MA-7", zielMitarbeiterId: "ma-13", grund: "Arzt", schichtRef: { datum: "2026-12-16", weekTag: "2026-12-14", block: 0, tag: 2, baustelle: "Baustelle Süd" } },
  { id: "t2", typ: "tausch", status: "umgesetzt", name: "MA-8", zielMitarbeiterId: "ma-14", grund: "Familie", schichtRef: { datum: "2026-12-15", weekTag: "2026-12-14", block: 1, tag: 1 } },
  { id: "t3", typ: "tausch", status: "beantragt", name: "MA-9", schichtRef: { datum: "2026-12-17" } },
  { id: "t4", typ: "tausch", status: "abgelehnt", name: "MA-9", schichtRef: { datum: "2026-12-18" } },
  { id: "t5", typ: "tausch", status: "genehmigt", geloescht: true, schichtRef: { datum: "2026-12-19" } },
  { id: "u1", typ: "urlaub", status: "genehmigt", name: "MA-7", grund: "Kur" },
  { id: "t6", typ: "tausch", status: "genehmigt", schichtRef: { weekTag: "2026-12-21" } },
];
function szene({ k = AN, profil = "einsatzleiter", stand = { antraege: ANTRAEGE } } = {}) {
  schalterLeserSetzen(() => k);
  if (stand) appStandMelden(stand, { an: () => true });
  const r = tauschEchtLesen({ profil });
  const html = renderToStaticMarkup(h(TauschEcht, { r }));
  return { r, html, text: text(html) };
}
const MUSS = [/3 akzeptierte Tausche · 2 noch einzutragen · 1 im Plan eingetragen/,
  /Tausch 15\.12\.2026: Im Plan eingetragen\./,
  /Tausch 16\.12\.2026: Akzeptiert · einzutragen\. · Planänderung seit der Zustimmung: nicht gemessen/,
  /Tausch Woche ab 21\.12\.2026: Akzeptiert · einzutragen\./];
const fehlt = (t) => MUSS.filter((m) => !m.test(t)).map(String);
const PRIVAT = /MA-\d|ma-1\d|Arzt|Familie|Kur|Baustelle|17\.12|18\.12|19\.12/;

describe("R57 · échange accepté, absent du plan — demandes réelles déposées par l'app", () => {
  it("porte A61 : faul est une fonction ; écran monté non vide", () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    expect(szene().text.length).toBeGreaterThan(80);
  });
  it("ECHT : « akzeptiert · einzutragen » tant que non inscrit ; « eingetragen » (clôture) seulement sur l'écriture de l'app ; ni nom ni motif", () => {
    const s = szene();
    expect(fehlt(s.text), s.text).toEqual([]);
    expect(s.text).not.toMatch(PRIVAT);
    expect(s.r.zeilen.map((z) => [z.stand, z.abschluss])).toEqual([["eingetragen", true], ["akzeptiert_einzutragen", false], ["akzeptiert_einzutragen", false]]);
    expect(kopieMarken(s.html)).toEqual([]);
  });
  it("contre-épreuve : l'app écrit « umgesetzt » sur t1 → la ligne passe à « Im Plan eingetragen », plus d'attente", () => {
    const s = szene({ stand: { antraege: ANTRAEGE.map((a) => (a.id === "t1" ? { ...a, status: "umgesetzt" } : a)) } });
    expect(s.text).toMatch(/Tausch 16\.12\.2026: Im Plan eingetragen\./);
    expect(s.text).toMatch(/3 akzeptierte Tausche · 1 noch einzutragen · 2 im Plan eingetragen/);
  });
  it("FEHLT : appStand vide ou sans antraege → « Tausch: nicht gelesen », jamais 0, 0 [data-v2-kopie] ; liste vide lue → 0 dit tel quel", () => {
    for (const stand of [null, { weeks: [] }, { antraege: "kaputt" }]) {
      _appStandLeeren();
      const s = szene({ stand });
      expect(s.text).toContain(NICHT_GELESEN);
      expect(s.html.includes("data-v2-kopie")).toBe(false);
      expect(fehlt(s.text).length).toBe(MUSS.length);
    }
    _appStandLeeren();
    expect(szene({ stand: { antraege: [] } }).text).toMatch(/0 akzeptierte Tausche · 0 noch einzutragen · 0 im Plan eingetragen/);
  });
  it("KOPIE forcée (echte_daten absente) → rien lu, rien rendu : le contrôle R57 est ROUGE", () => {
    const s = szene({ k: { [V2_TAUSCH_ECHT]: "an" } });
    expect(s.r).toEqual({ aus: true });
    expect(fehlt(s.text).length).toBe(MUSS.length);
  });
  it("AUS (clé absente, « aus », « AN ») → rien lu, rien rendu ; aucun fichier de l'app n'importe le lecteur ni l'écran", () => {
    for (const k of [{ [ECHT]: "an" }, { [ECHT]: "an", [V2_TAUSCH_ECHT]: "aus" }, { [ECHT]: "an", [V2_TAUSCH_ECHT]: "AN" }]) {
      const s = szene({ k });
      expect(s.r).toEqual({ aus: true }); expect(s.html).toBe("");
    }
    const importeure = execFileSync("git", ["grep", "--untracked", "-lE", "tauschEcht|TauschEcht", "--", "src", ":!*__tests__*", ":!*lohn*"], { encoding: "utf8" }).trim().split("\n").sort();
    expect(importeure).toEqual(["src/modules/v2/ansicht/tausch/TauschEcht.jsx", "src/modules/v2/ausfuehrung/lesen/tauschEcht.js"]);
  });
  it("Mitarbeiter (et tout profil hors Einsatzleiter/Teamleiter/Chefin) : rien lu, aucun jour, aucun nom, la phrase « Keine Berechtigung »", () => {
    for (const profil of ["mitarbeiter", "lohnbuchhaltung", "statistiker", ""]) {
      const s = szene({ profil });
      expect(s.text, profil).toContain(KEIN_RECHT);
      expect(s.text, profil).not.toMatch(/\d{2}\.12\.2026|eingetragen|einzutragen/);
      expect(s.text, profil).not.toMatch(PRIVAT);
    }
    for (const profil of ["teamleiter", "chefin"]) expect(fehlt(szene({ profil }).text), profil).toEqual([]);
  });
  it("graphe d'import du lecteur et de l'écran : aucun fichier de paie atteint (antraege/logic.js n'est pas importé)", () => {
    const wurzel = process.cwd(), gesehen = new Set(), lohn = [];
    const loesen = (von, spec) => { const b = path.resolve(path.dirname(von), spec); for (const k of [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js")]) if (fs.existsSync(k) && fs.statSync(k).isFile()) return k; return null; };
    const gehen = (f) => {
      const rel = path.relative(wurzel, f).split(path.sep).join("/");
      if (gesehen.has(rel)) return; gesehen.add(rel);
      if (LOHN.test(rel)) { lohn.push(rel); return; }
      if (!/\.(m?js|jsx)$/.test(f)) return;
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|\n|;)\s*(?:import|export)[^"'\n;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const spec = m[1] || m[2]; if (!spec || !spec.startsWith(".")) continue; const z = loesen(f, spec); if (z) gehen(z);
      }
    };
    gehen(path.join(wurzel, "src/modules/v2/ausfuehrung/lesen/tauschEcht.js"));
    gehen(path.join(wurzel, "src/modules/v2/ansicht/tausch/TauschEcht.jsx"));
    expect(gesehen.size).toBeGreaterThan(5);
    expect(lohn).toEqual([]);
    expect([...gesehen].some((f) => /modules\/antraege\//.test(f))).toBe(false);
  });
});
