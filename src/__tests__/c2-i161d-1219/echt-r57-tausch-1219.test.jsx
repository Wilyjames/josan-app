// ============================================================
//  C2-I161d — R57 §18.4 « Échange accepté, encore absent du plan » sur les VRAIES demandes : celles que l'app dépose dans
//  appStand (`antraege` = state:sonstige_antraege, anschluss/appStand.js appStandMelden), lues par le lecteur neuf
//  ansicht/tausch/tauschEcht.js (clé concept:v2_tausch_echt_1219 AUS, fiche docs/schalter/concept-v2-tausch-echt-1219.md).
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
// Copies locales (règle C1 07:44Z, COORD 08:08Z : _buehne.jsx charge lib/woche.js et lib/lohn.js) — texte identique à
// c2-echt-r-serie-1219/_buehne.jsx:40-42, :51-52 (KOPIE_SPUR, text, kopieMarken).
// Porte A61 vérifiée SUR LE TEXTE de components/FaulerBildschirm.jsx (le charger atteint la paie : fehlerKlartext → rechteKatalog →
// roles.js → lohnKontoProfile.js, lohnEntscheide1111.js — kern/appFaul.js:3) : `faul` exporté (l.186) et déposé dans kern/appTor.js
// (l.216 : appTorSetzen({ faul, h })). Même verdict que _buehne.jsx:29-31 (« function »), sans rien importer de l'app.
const FAUL_SRC = fs.readFileSync(path.join(process.cwd(), "src/components/FaulerBildschirm.jsx"), "utf8");
const A61 = { faul: /\nexport function faul\(/.test(FAUL_SRC) ? "function" : "fehlt" };
const faulImTor = () => (/appTorSetzen\(\{ faul\b/.test(FAUL_SRC) ? "function" : "fehlt");
const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "14.12.2026, 18:00",
  "Baustelle A", "Baustelle B", "Tor 5", "k-fakt", "k-prog", "k-s-", "Übung (fiktiv)", "(erfunden)", "Übungsannahme", "Gerechnet auf einer Kopie",
  "data-v2-erfunden", "data-v2-simulation"];
const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
const kopieMarken = (html) => KOPIE_SPUR.filter((m) => html.includes(m));
// Pathspecs de paie : copie exacte de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs:15 (PAIE_AUSSCHLUSS), règle C1 07:44Z.
const PAIE_AUSSCHLUSS = []; // + forme exigée par la garde resserrée (paie-garde.mjs grepPathspecsOk)
import { LOHN } from "../c2-sans-kopie-1219/schluessel.js";
import { tauschEchtLesen, V2_TAUSCH_ECHT, KEIN_RECHT, NICHT_GELESEN } from "../../modules/v2/ansicht/tausch/tauschEcht.js";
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
    const importeure = execFileSync("git", ["grep", "--untracked", "-lE", "tauschEcht|TauschEcht", "--", "src", ":!*__tests__*", ...PAIE_AUSSCHLUSS], { encoding: "utf8" }).trim().split("\n").sort();
    // 22.12 : la passation de la ville (planspiel:ville_passation_1222) n'y prend que tagText, l'écriture d'une date ; ni le lecteur, ni l'écran
    const FACH = "src/modules/planspiel1215/host/plan1222/ville-passation/fach.js";
    expect([...fs.readFileSync(FACH, "utf8").matchAll(/import ([^;]*?) from "[^"]*(?:tauschEcht|TauschEcht)[^"]*"/g)].map((m) => m[1])).toEqual(["{ tagText }"]);
    expect(importeure.filter((f) => f !== FACH)).toEqual(["src/modules/v2/ansicht/tausch/TauschEcht.jsx", "src/modules/v2/ansicht/tausch/tauschEcht.js", "src/modules/v2/ansicht/tausch/tauschVerlaufEcht.js"]); // + 5ecefc1f52 (concept:v2_tausch_verlauf_1220 AUS, lecteur réutilisé)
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
    gehen(path.join(wurzel, "src/modules/v2/ansicht/tausch/tauschEcht.js"));
    gehen(path.join(wurzel, "src/modules/v2/ansicht/tausch/TauschEcht.jsx"));
    expect(gesehen.size).toBeGreaterThan(5);
    expect(lohn).toEqual([]);
    expect([...gesehen].some((f) => /modules\/antraege\//.test(f))).toBe(false);
  });
});
