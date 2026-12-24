// K-STEUERUNG-ECHT (compte 3, 19.12.2026) · concept 10.6 l.812-814 — la Zwilling-Steuerung sur les données réelles, clé
// concept:v2_steuerung_echt_1219 (AUS) : « Beste vergleichbare Woche » lue dans l'historique réel de la chaîne des heures
// (zwilling_kette_woche, agrégats) ; « nicht gelesen » / « nicht gemessen » quand la source manque, jamais un 0 inventé ;
// AUS = l'écran d'hier à l'octet, aucune lecture ; garde de paie : jamais stundenKette / modellVoll / reglerPremium.
// TZ : UTC et Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { aktuellerLeser } from "../sicht.js";
import { _laufLeeren } from "../echt.js";
import { echtesZiel } from "../zielEcht.js";
import { besteVergleichbareWoche, wochenAusKette, SPANNE } from "../besteWoche.js";
import { useZielEcht } from "../../ansicht/zwilling/zielEcht.jsx";
import { V2_STEUERUNG_ECHT_SCHALTER, steuerungEchtAn, ketteAusAntwort, ketteLesen, useKetteEcht } from "../../ansicht/zwilling/steuerungEcht.jsx";
import { V2Steuerung } from "../../ansicht/zwilling/V2Zwilling.jsx";
import { zielVergleich } from "../../ansicht/zwilling/modell.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { echtStand, PERSONEN } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";

const HEUTE = "2026-12-15";
const ECHT = "concept:v2_echte_daten_1217";
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _laufLeeren(); rechteLeeren(); });

// historique : lundi, Beauftragt (1), Durchgeführt (4) en Std.
const K = (montag, b, d) => [{ montag, glied: 1, stunden: b }, { montag, glied: 4, stunden: d }];
const ZIEL = 100 * 60;   // 100 Std. visées

describe("besteWoche.js — la meilleure semaine comparable, lue", () => {
  it("source non lue → « nicht gelesen », aucun chiffre", () => {
    for (const k of [null, undefined, "x", {}]) {
      const s = besteVergleichbareWoche(k, { montag: "2026-12-14", angestrebtMinuten: ZIEL });
      expect(s).toMatchObject({ id: "historisch", titel: "Beste vergleichbare Woche", wert: null, gemessen: false });
      expect(s.satz).toMatch(/^Nicht gelesen/);
    }
  });
  it("objectif de la semaine non lu → aucune comparaison, « nicht gemessen »", () => {
    for (const z of [null, 0, -5, "abc"]) {
      const s = besteVergleichbareWoche(K("2026-12-07", 100, 90), { montag: "2026-12-14", angestrebtMinuten: z });
      expect(s.gemessen).toBe(false); expect(s.wert).toBe(null); expect(s.satz).toMatch(/nicht gemessen\.$/);
    }
  });
  it("± 20 % : la plus forte « Durchgeführt » parmi les semaines comparables ; seulement le passé", () => {
    const zeilen = [...K("2026-11-16", 95, 80), ...K("2026-11-23", 118, 99), ...K("2026-11-30", 130, 125),   // 130 hors ± 20 %
      ...K("2026-12-07", 82, 70), ...K("2026-12-14", 100, 120), ...K("2026-12-21", 100, 150)];               // semaine montrée et suivante : jamais
    const s = besteVergleichbareWoche(zeilen, { montag: "2026-12-14", angestrebtMinuten: ZIEL });
    expect(SPANNE).toBe(0.2);
    expect(s).toMatchObject({ gemessen: true, wert: "99 Std.", woche: "2026-11-23" });
    expect(s.satz).toBe("Woche ab 23.11.2026: 99 Std. durchgeführt bei 118 Std. beauftragt · 3 von 4 vergangenen Wochen mit gemessenen Std. vergleichbar (± 20 %).");
  });
  it("égalité → la plus récente ; un 0 mesuré reste une valeur ; Durchgeführt absent → la semaine n'entre pas", () => {
    const gleich = [...K("2026-11-16", 100, 90), ...K("2026-11-30", 100, 90)];
    expect(besteVergleichbareWoche(gleich, { montag: "2026-12-14", angestrebtMinuten: ZIEL }).woche).toBe("2026-11-30");
    const null0 = [...K("2026-11-30", 100, 0)];
    expect(besteVergleichbareWoche(null0, { montag: "2026-12-14", angestrebtMinuten: ZIEL })).toMatchObject({ gemessen: true, wert: "0 Std." });
    const ohne = [{ montag: "2026-11-30", glied: 1, stunden: 100 }, { montag: "2026-11-30", glied: 4, stunden: null }, ...K("2026-11-23", 0, 50)];
    const s = besteVergleichbareWoche(ohne, { montag: "2026-12-14", angestrebtMinuten: ZIEL });
    expect(s).toMatchObject({ gemessen: false, wert: null });
    expect(s.satz).toBe("Keine vergangene Woche mit gemessenen Std. in der Stundenkette: nicht gemessen.");
  });
  it("aucune semaine dans la marge → « nicht gemessen » avec le nombre de semaines lues", () => {
    const s = besteVergleichbareWoche([...K("2026-11-30", 300, 280), ...K("2026-12-07", 20, 18)], { montag: "2026-12-14", angestrebtMinuten: ZIEL });
    expect(s.gemessen).toBe(false);
    expect(s.satz).toBe("Keine vergleichbare Woche (± 20 % von 100 Std. beauftragt) unter den 2 vergangenen Wochen mit gemessenen Std. in der Stundenkette: nicht gemessen.");
  });
  it("lignes illisibles ignorées ; montag tronqué au jour", () => {
    const w = wochenAusKette([null, { montag: "kaputt", glied: 1, stunden: 3 }, { montag: "2026-12-07T00:00:00Z", glied: 1, stunden: "12,5" }, { montag: "2026-12-07", glied: 4, stunden: "7" }]);
    expect([...w.entries()]).toEqual([["2026-12-07", { 1: null, 4: 7 }]]);
  });
});

describe("echtesZiel : la colonne lue seulement si l'hôte passe la chaîne", () => {
  it("sans `kette` : l'objet d'hier (même JSON) ; avec : la colonne calculée, les trois autres inchangées", () => {
    alsProfil("einsatzleiter");
    const alt = echtesZiel(echtStand(), { heute: HEUTE, L: aktuellerLeser() });
    _laufLeeren();
    const auchAlt = echtesZiel(echtStand(), { heute: HEUTE, L: aktuellerLeser(), kette: undefined });
    expect(JSON.stringify(auchAlt)).toBe(JSON.stringify(alt));
    expect(alt.spalten[1].satz).toMatch(/^Nicht gelesen/);
    _laufLeeren();
    const neu = echtesZiel(echtStand(), { heute: HEUTE, L: aktuellerLeser(), kette: null });
    expect(neu.spalten.map((s) => s.id)).toEqual(["ziel", "historisch", "kuenftig", "stoerfall"]);
    expect(neu.spalten[1].satz).toMatch(/^Nicht gelesen: der Wochenverlauf/);
    for (const i of [0, 2, 3]) expect(neu.spalten[i]).toEqual(alt.spalten[i]);
    // aucun nom, aucun id de personne
    const json = JSON.stringify(neu);
    for (const [name, id] of PERSONEN) { expect(json).not.toContain(name); expect(json).not.toContain(`"${id}"`); }
  });
  it("sans le droit « plan » : le refus seul, même avec la chaîne", () => {
    alsProfil("mitarbeiter");
    const z = echtesZiel(echtStand(), { heute: HEUTE, L: aktuellerLeser(), kette: K("2026-12-07", 100, 90) });
    expect(Object.keys(z).sort()).toEqual(["text", "verweigert"]);
  });
});

describe("clé concept:v2_steuerung_echt_1219", () => {
  it("ne vaut que pour « an » ET données réelles AN", () => {
    expect(V2_STEUERUNG_ECHT_SCHALTER).toBe("concept:v2_steuerung_echt_1219");
    for (const [karte, an] of [[{}, false], [{ [V2_STEUERUNG_ECHT_SCHALTER]: "an" }, false], [{ [V2_STEUERUNG_ECHT_SCHALTER]: "aus", [ECHT]: "an" }, false],
      [{ [V2_STEUERUNG_ECHT_SCHALTER]: "ja", [ECHT]: "an" }, false], [{ [V2_STEUERUNG_ECHT_SCHALTER]: "an", [ECHT]: "an" }, true]]) {
      schalterLeserSetzen(() => karte);
      expect(steuerungEchtAn(), JSON.stringify(karte)).toBe(an);
    }
  });
  it("AUS : V2Steuerung rend exactement la même chose qu'avant (rien sans l'écran d'exercice ; avec lui, le même HTML)", () => {
    alsProfil("einsatzleiter");
    for (const karte of [{}, { [ECHT]: "an" }, { [V2_STEUERUNG_ECHT_SCHALTER]: "an" }]) {   // la clé seule (données réelles AUS) = AUS
      schalterLeserSetzen(() => karte);
      expect(r(h(V2Steuerung, { tabs: [] }))).toBe("");
    }
    // écran d'exercice AN : la clé AUS ne change pas un octet (contre-épreuve : la clé seule ne change rien non plus)
    schalterLeserSetzen(() => ({ "concept:v2_ecran_steuerung_1218": "an" }));
    const vorher = r(h(V2Steuerung, { tabs: [] }));
    schalterLeserSetzen(() => ({ "concept:v2_ecran_steuerung_1218": "an", [V2_STEUERUNG_ECHT_SCHALTER]: "an" }));
    expect(r(h(V2Steuerung, { tabs: [] }))).toBe(vorher);
    expect(vorher).toContain("Beste vergleichbare Woche");
  });
  it("AUS : useKetteEcht / useZielEcht ne lisent rien ; useZielEcht rend l'exercice, le même objet", () => {
    const lesen = vi.fn(async () => []);
    const z = zielVergleich();
    const vu = [];
    const Probe = ({ sink }) => { sink([useKetteEcht({ lesen }), useZielEcht(z, { an: () => false, steuerung: true, ketteLesen: lesen })]); return null; };
    for (const karte of [{ [ECHT]: "an" }, { [V2_STEUERUNG_ECHT_SCHALTER]: "an" }, {}]) {
      schalterLeserSetzen(() => karte);
      r(h(Probe, { sink: (x) => vu.push(x) }));
    }
    for (const [k, z2] of vu) { expect(k).toBe(undefined); expect(z2).toBe(z); }
    expect(lesen).not.toHaveBeenCalled();
  });
  it("sans `steuerung` : la clé neuve ne change rien à useZielEcht (concept:v2_ziel_echt_1218 seul décide)", () => {
    const z = zielVergleich(); const vu = [];
    const Probe = ({ sink }) => { sink(useZielEcht(z)); return null; };
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_STEUERUNG_ECHT_SCHALTER]: "an" }));
    r(h(Probe, { sink: (x) => vu.push(x) }));
    expect(vu[0]).toBe(z);
  });
  it("AN : l'accueil à quatre choix sur le réel, sans l'écran d'exercice ; la semaine non lue dit « nicht gelesen »", () => {
    alsProfil("einsatzleiter");
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_STEUERUNG_ECHT_SCHALTER]: "an" }));
    appStandMelden(echtStand(), { an: () => true });
    const html = r(h(V2Steuerung, { tabs: [] }));
    expect(html).toContain('data-anker="v2.steuerung"');
    for (const w of ["ziele", "verantwortung", "regeln", "kontrolle"]) expect(html).toContain(`data-wahl="${w}"`);
    const block = html.slice(html.indexOf('data-anker="v2.steuerung.ziel"'));
    expect(block).toContain("data-v2-ziel-echt");
    expect(block).not.toContain("data-v2-simulation");   // aucun bandeau d'exercice
    expect(block).toContain("Nicht gelesen: der Wochenverlauf der Stundenkette wurde nicht gelesen.");   // rendu serveur : lecture pas encore faite
    expect(html).not.toMatch(/<select/);
  });
});

describe("lecture de la chaîne (RPC existant, lecture seule)", () => {
  it("ketteAusAntwort : erreur / sans tableau → null ; lignes normalisées", () => {
    expect(ketteAusAntwort(null)).toBe(null); expect(ketteAusAntwort({ fehler: true })).toBe(null); expect(ketteAusAntwort({ zeilen: "x" })).toBe(null);
    expect(ketteAusAntwort({ zeilen: [{ montag: "2026-12-07T00:00:00Z", glied: "1", stunden: "100" }, { glied: 4 }, { montag: "2026-12-07", glied: 4, stunden: null }] }))
      .toEqual([{ montag: "2026-12-07", glied: 1, stunden: 100 }, { montag: "2026-12-07", glied: 4, stunden: null }]);
  });
  it("ketteLesen : un seul appel, zwilling_kette_woche_lesen ; client absent ou erreur → null ; jamais d'écriture", async () => {
    const rpc = vi.fn(async () => ({ data: { zeilen: K("2026-12-07", 100, 90) }, error: null }));
    expect(await ketteLesen({ rpc })).toEqual(K("2026-12-07", 100, 90));
    expect(rpc).toHaveBeenCalledTimes(1); expect(rpc).toHaveBeenCalledWith("zwilling_kette_woche_lesen", {});
    expect(await ketteLesen(null)).toBe(null);
    expect(await ketteLesen({ rpc: async () => ({ data: null, error: { code: "42501" } }) })).toBe(null);
    expect(await ketteLesen({ rpc: async () => { throw new Error("netz"); } })).toBe(null);
  });
});

describe("pureté et garde de paie", () => {
  const V2 = path.resolve(__dirname, "../..");
  it("besteWoche.js : pur, reste dans v2 ; aucun chemin vers stundenKette / modellVoll / reglerPremium / la paie", () => {
    const p = reinheit(path.resolve(__dirname, "../besteWoche.js"), { erlaubtUnter: V2 });
    expect(p.verboten).toEqual([]); expect(p.lohn).toEqual([]);
    expect(p.dateien.filter((f) => /stundenKette|modellVoll|reglerPremium|zwillingRegler/.test(f))).toEqual([]);
  });
  it("steuerungEcht.jsx et le calcul : jamais stundenKette / modellVoll importés ; aucune écriture", () => {
    for (const x of ["../../ansicht/zwilling/steuerungEcht.jsx", "../besteWoche.js", "../zielEcht.js"]) {
      const s = fs.readFileSync(path.resolve(__dirname, x), "utf8");
      const imports = [...s.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
      expect(imports.filter((i) => /stundenKette|modellVoll|reglerPremium|lohn|(^|\/)woche\.js$|vertretungQuelle|Abwesenheiten/i.test(i)), x).toEqual([]);
      expect(s.replace(/\/\/.*$/gm, ""), x).not.toMatch(/\.(insert|update|upsert|delete)\(|localStorage|fetch\(/);
    }
    const t = fs.readFileSync(path.resolve(__dirname, "../../ansicht/zwilling/steuerungEcht.jsx"), "utf8");
    expect([...t.matchAll(/\.rpc\(\s*"([^"]+)"/g)].map((m) => m[1])).toEqual(["zwilling_kette_woche_lesen"]);
  });
  it("fiche ; pas de <select> ni px ; aucun lookbehind", () => {
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-steuerung-echt-1219.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* :/m); expect(f).toMatch(/\*\*Rückweg\*\*/); expect(f).toMatch(/Empfehlung: an/);
    expect(f).toMatch(/Lohn\/Projekte : manuell, auf Wunsch des Chefs\./); expect(f).toMatch(/\*\*Standardwerte\*\*/);
    for (const x of ["../besteWoche.js", "../../ansicht/zwilling/steuerungEcht.jsx"]) {
      const s = fs.readFileSync(path.resolve(__dirname, x), "utf8");
      expect(s).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
      expect(s).not.toMatch(/\(\?<[=!]/);
    }
  });
});
