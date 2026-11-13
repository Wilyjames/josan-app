// ============================================================
//  BANC · JA7 — prévenir avant qu'on demande (PLAN-SMART-1112 §5.c).
//
//  FIN (plan) : chaque anomalie de banc donne EXACTEMENT une phrase chez le bon
//  profil ; `auditKennzahlen` lu par au moins un écran (0 aujourd'hui).
//  PROFILS : GF, QM, TL, Einsatzleitung, Lohn, Verwaltung, Statistiker (et les
//  autres n'en reçoivent aucune).
//  INTERRUPTEUR : `josan.vorwarnen` (AUS par défaut), lu par l'hôte (PATCH App).
//
//  ROUGE AVANT : `src/modules/assistent/vorwarnen.js` n'existait pas, et
//  `auditKennzahlen` n'avait aucun importeur hors bancs. Le banc retombe sur
//  « aucune phrase » et ses assertions échouent.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { arbzgMap } from "../../../lib/planungsAssistent.js";
import { anomalien } from "../../../lib/assistent/anomalien.js";
import { wachenPruefen } from "../../../lib/assistent/veille.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
//  HOTFIX 13.11 : les phrases ArbZG ne vivent que Arbeitszeitregelung AN (planung:arbzg_streng) ;
//  ce banc les attend, il pose donc la clé. Le cas AUS : src/__tests__/hotfix-arbzg-regelung-1113.test.js.
_readFromFuerBank({ "planung:arbzg_streng": "an" });

const modul = await import("../../assistent/vorwarnen.js").catch(() => null);
const karte = await import("../../assistent/components/JosanVorwarnung.jsx").catch(() => null);
const schalter = await import("../../assistent/josanSchalter.js").catch(() => null);
const vorwarnungen = modul ? modul.vorwarnungen : () => ({ saetze: [], kennzahlen: null });
const an = (on) => { if (schalter) schalter.setJosanSchalterLeser(() => (on ? { "josan.vorwarnen": "ein" } : {})); };

const JETZT = "2026-10-01T07:00:00.000Z";
const leer7 = () => Array.from({ length: 7 }, () => ({}));
function kasten(titel, tage, name) {
  const titles = Array(7).fill(""); const days = leer7();
  for (const [d, uhrzeit] of Object.entries(tage)) { titles[d] = titel; days[d] = { uhrzeit, kunde: "Musterbahn" }; }
  return { titles, days, pers: [{ perDay: leer7().map((x, d) => (tage[d] ? { gemeldet: name, funktion: "150 SA", abgerechnet: "", maId: "" } : x)) }] };
}
//  Deux infractions : Adel, treize heures le lundi ; Stefan, lundi jusqu'à
//  22 h puis mardi dès 5 h (sept heures de repos).
const WOCHE = {
  tag: "KW40", monday: new Date(2026, 8, 28),
  blocks: [
    kasten("Musterstadt Lang", { 0: "05:00-18:00" }, "Adel Muster"),
    kasten("Musterstadt Spät", { 0: "14:00-22:00" }, "Stefan Beispiel"),
    kasten("Musterstadt Früh", { 1: "05:00-13:00" }, "Stefan Beispiel"),
    kasten("Musterstadt Mitte", { 2: "07:00-15:00" }, "Ion Muster"),
  ],
};
const KENNZAHLEN = { rueckstaende: [
  { art: "rueckgabe", faellig: "2026-09-20", erledigtAm: null },
  { art: "kontrolle", faellig: "2026-09-25", erledigtAm: null },
  { art: "pflicht", faellig: "2026-12-01", erledigtAm: null },
] };
const ANOMALIE = anomalien({ mass: "stunden", punkte: [
  ...["Jan", "Feb", "Mär", "Apr", "Mai", "Jun"].map((t, i) => ({ titel: t, wert: 100 + (i % 2), gemessen: true })),
  { titel: "Jul", wert: 400, gemessen: true },
] });
const WACHEN = wachenPruefen({ wachen: [{ id: "w1", art: "antrag", stand: "offen", text: "Antrag von Adel" }],
  beobachtungen: { antrag: { gelesen: true, getroffen: true, text: "genehmigt" } }, jetzt: JETZT });

const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark",
  "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const ZIEL = { arbzg: ["einsatzleiter", "teamleiter", "chefin"], rueckstand: ["qm", "chefin", "verwaltung"], anomalie: ["statistiker", "lohn", "chefin"] };
const lauf = (drole, extra = {}) => vorwarnungen({ drole, week: WOCHE, kennzahlenQuellen: KENNZAHLEN, anomalie: ANOMALIE, wachen: null, jetzt: JETZT, ...extra });

describe("JA7 · chaque anomalie de banc donne exactement une phrase chez le bon profil", () => {
  //  Une anomalie ArbZG = une PERSONNE en infraction cette semaine (le repos
  //  trop court est marqué sur ses deux bords par `arbzgMap`).
  const nArbzg = new Set(Object.entries(arbzgMap(WOCHE)).filter(([, h]) => h.length).map(([k]) => k.split("|")[0])).size;
  it("le banc porte bien ses anomalies (deux ArbZG, un retard compté, un point hors série, une veille)", () => {
    expect(nArbzg).toBe(2);
    expect(ANOMALIE.ausreisser.length).toBe(1);
    expect(WACHEN.eingetreten.length).toBe(1);
  });
  for (const drole of PROFILE) {
    it(`${drole} : ArbZG ${ZIEL.arbzg.includes(drole) ? nArbzg : 0}, retard ${ZIEL.rueckstand.includes(drole) ? 1 : 0}, anomalie ${ZIEL.anomalie.includes(drole) ? 1 : 0}`, () => {
      const s = lauf(drole).saetze;
      const n = (art) => s.filter((x) => x.art === art).length;
      expect(n("arbzg")).toBe(ZIEL.arbzg.includes(drole) ? nArbzg : 0);
      expect(n("rueckstand")).toBe(ZIEL.rueckstand.includes(drole) ? 1 : 0);
      expect(n("anomalie")).toBe(ZIEL.anomalie.includes(drole) ? 1 : 0);
      expect(new Set(s.map((x) => x.id)).size).toBe(s.length);
    });
  }
  it("les sept profils du plan reçoivent au moins une phrase", () => {
    for (const d of ["chefin", "qm", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "statistiker"]) {
      expect(lauf(d).saetze.length, d).toBeGreaterThan(0);
    }
  });
  it("une veille réalisée → une phrase chez celui qui l'a posée", () => {
    const s = lauf("verwaltung", { wachen: WACHEN }).saetze.filter((x) => x.art === "wache");
    expect(s.length).toBe(1);
  });
  it("chaque phrase porte « Woher? » (table, date, filtre avec le profil) et aucun nombre dans son texte", () => {
    const s = lauf("chefin").saetze;
    expect(s.length).toBeGreaterThan(0);
    for (const x of s) {
      expect(x.woher && x.woher.tabelle).toBeTruthy();
      expect(x.woher.datum).toBe(JETZT);
      expect(x.woher.filter.find((f) => f.feld === "profil").wert).toBe("chefin");
      expect(x.text).not.toMatch(/\d/);
    }
  });
  it("le retard compte deux (la troisième obligation n'est pas échue), dans `anzahl`", () => {
    const r = lauf("qm").saetze.find((x) => x.art === "rueckstand");
    expect(r && r.anzahl).toBe(2);
  });
  it("ArbZG nomme la personne et la règle (noms dans `namen`)", () => {
    const a = lauf("einsatzleiter").saetze.filter((x) => x.art === "arbzg").map((x) => x.namen.join(" "));
    expect(a.some((t) => /Adel Muster/.test(t) && /zehn Stunden/.test(t))).toBe(true);
    expect(a.some((t) => /Stefan Beispiel/.test(t) && /elf Stunden Ruhe/.test(t))).toBe(true);
  });
});

describe("JA7 · auditKennzahlen est lu par un écran", () => {
  afterEach(() => { if (schalter) schalter.setJosanSchalterLeser(null); });
  it("`audit/kennzahlen.js` a au moins un importeur hors bancs, monté par un composant", () => {
    const SRC = path.join(process.cwd(), "src");
    const alle = [];
    const lauf2 = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (f.name !== "__tests__" && f.name !== "node_modules") lauf2(p); }
      else if (/\.(js|jsx)$/.test(f.name) && !/\.test\./.test(f.name)) alle.push(p);
    } };
    lauf2(SRC);
    const imp = alle.filter((p) => !p.endsWith(path.join("audit", "kennzahlen.js"))
      && /from\s+["'][^"']*audit\/kennzahlen\.js["']/.test(fs.readFileSync(p, "utf8")));
    expect(imp.map((p) => path.relative(SRC, p))).toContain(path.join("modules", "assistent", "vorwarnen.js"));
  });
  it("la carte de la Lage rend les phrases et leur « Warum? »", () => {
    expect(karte).not.toBeNull();
    an(true);
    const html = renderToStaticMarkup(createElement(karte.default, { drole: "chefin", week: WOCHE, kennzahlenQuellen: KENNZAHLEN, anomalie: ANOMALIE, jetzt: JETZT }));
    expect(html).toContain('data-anker="lage.josan-vorwarnung"');
    expect((html.match(/data-anker="lage\.josan-vorwarnung\.satz"/g) || []).length).toBe(4);
    expect(html).toContain('data-anker="herkunft.knopf"');
  });
  it("rien à dire : aucune carte (pas de carte vide)", () => {
    expect(karte).not.toBeNull();
    an(true);
    const html = renderToStaticMarkup(createElement(karte.default, { drole: "kraftstoff", week: WOCHE, kennzahlenQuellen: KENNZAHLEN, anomalie: ANOMALIE, jetzt: JETZT }));
    expect(html).toBe("");
  });
  it("AUS : la carte ne rend rien, même avec des anomalies", () => {
    expect(karte).not.toBeNull();
    an(false);
    const html = renderToStaticMarkup(createElement(karte.default, { drole: "chefin", week: WOCHE, kennzahlenQuellen: KENNZAHLEN, anomalie: ANOMALIE, jetzt: JETZT }));
    expect(html).toBe("");
  });
  it("AUS : la Lage est au bit près celle d'avant pour les quinze profils (aucune carte, aucun calcul visible)", () => {
    expect(karte).not.toBeNull();
    an(false);
    for (const drole of PROFILE) {
      const html = renderToStaticMarkup(createElement(karte.default, { drole, week: WOCHE, kennzahlenQuellen: KENNZAHLEN, anomalie: ANOMALIE, wachen: WACHEN, jetzt: JETZT }));
      expect(html, drole).toBe("");
    }
  });
});

describe("JA7 · le Mitarbeiter (16e profil) ne reçoit rien", () => {
  it("aucune phrase ArbZG, retard ni anomalie pour le Mitarbeiter (profil sans drole)", () => {
    expect(modul).not.toBeNull();
    for (const drole of [null, "mitarbeiter"]) {
      const s = lauf(drole).saetze;
      expect(s.filter((x) => x.art !== "wache"), String(drole)).toEqual([]);
    }
  });
  it("EIN : la carte du Mitarbeiter ne rend rien", () => {
    expect(karte).not.toBeNull();
    an(true);
    const html = renderToStaticMarkup(createElement(karte.default, { drole: null, week: WOCHE, kennzahlenQuellen: KENNZAHLEN, anomalie: ANOMALIE, jetzt: JETZT }));
    expect(html).toBe("");
  });
});
