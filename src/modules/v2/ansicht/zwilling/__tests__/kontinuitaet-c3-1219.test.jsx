// ============================================================
//  K-KONTINUITAET (C3, F38, 19.12.2026) — clé concept:v2_kontinuitaet_experte_1219, reprise sur c3 :
//   ① AUS : Steuerung, Szenarien, Modi (exercice ET plan réel), Strategie, Büro = À L'OCTET l'« avant », calculé ici :
//      les deux hôtes (V2Zwilling.jsx, BueroEcht.jsx) sont relus dans le parent du commit qui a créé kontinuitaet.js
//      (aucun sha écrit dans ce banc), copiés à côté le temps du banc, puis rendus avec les mêmes clés ;
//      contre-épreuve : clé AN → le rendu n'est plus celui d'avant ;
//   ② AN : l'écran Kontinuität est rendu (recherche, « Für Fachleute », retour par l'adresse) ;
//   ③ aucune donnée de paie : ni import, ni mot, ni montant ;
//   ④ aucun motif d'absence : seule la personne choisie compte, aucun motif n'est montré.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE, V2_ZWILLING_ECHT, V2_AUDIT_ZWILLING } from "../schalter.js";
import * as JETZT from "../V2Zwilling.jsx";
import * as JETZT_BUERO from "../BueroEcht.jsx";
import { V2_KONTINUITAET, FRAGE_PARAM, MODUS_PARAM, FACH, bueroUnterschied, bueroObjekte, zwillingSchluessel } from "../kontinuitaet.js";
import { BueroUnterschied, Fachleute, EinstellungenSuche } from "../Kontinuitaet.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const DIR = "src/modules/v2/ansicht/zwilling";
const git = (...a) => execFileSync("git", a, { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 24 });
const REEL = "concept:v2_zwilling_reel_1219";
const BASIS = { [V2_ECRAN_STEUERUNG]: "an", [V2_ECRAN_SZENARIEN]: "an", [V2_ECRAN_MODI]: "an", [V2_ZWILLING_SUITE]: "an", [V2_ZWILLING_ECHT]: "an", [V2_AUDIT_ZWILLING]: "an" };
const TABS = [["ziele", "Ziele"], ["fristen", "Fristen"], ["szenarien", "Szenarien"], ["autonomie", "Selbstständigkeit"], ["einstellen", "Einstellen"], ["planspiel", "Planspiel"]];
const STAND = { weeks: [{ monday: "2026-12-14", rows: [] }], sd: null, verf: null };
const ALT_WINDOW = globalThis.window;

function fenster(href) {
  const loc = (u) => { const x = new URL(u); return { href: x.href, origin: x.origin, pathname: x.pathname, search: x.search, hash: x.hash }; };
  const f = { schreiben: [], history: { state: null, replaceState(_s, _t, url) { f.schreiben.push(url); f.location = loc(new URL(url, f.location.href).href); } } };
  f.location = loc(href);
  return f;
}

// « avant » calculé : le parent du commit qui a créé kontinuitaet.js dans l'histoire de HEAD.
const NAME_V = "__avant_c3_kont_V2Zwilling.jsx", NAME_B = "__avant_c3_kont_BueroEcht.jsx";
let AVANT = null, AVANT_BUERO = null;
beforeAll(async () => {
  const erste = git("log", "--diff-filter=A", "--format=%H", "HEAD", "--", `${DIR}/kontinuitaet.js`).trim().split("\n").filter(Boolean).pop();
  expect(erste, "commit créateur de kontinuitaet.js").toMatch(/^[0-9a-f]{40}$/);
  const v = git("show", `${erste}^:${DIR}/V2Zwilling.jsx`), b = git("show", `${erste}^:${DIR}/BueroEcht.jsx`);
  expect(v).not.toMatch(/kontinuitaet/i);
  expect(b).not.toMatch(/kontinuitaet/i);
  fs.writeFileSync(path.join(WURZEL, DIR, NAME_B), b);
  fs.writeFileSync(path.join(WURZEL, DIR, NAME_V), v.split('from "./BueroEcht.jsx"').join(`from "./${NAME_B}"`));
  AVANT = await import(`../${NAME_V}`);
  AVANT_BUERO = await import(`../${NAME_B}`);
}, 60000);
afterAll(() => { for (const n of [NAME_V, NAME_B]) { try { fs.unlinkSync(path.join(WURZEL, DIR, n)); } catch { /* déjà parti */ } } });
afterEach(() => { schalterLeserSetzen(null); if (ALT_WINDOW === undefined) delete globalThis.window; else globalThis.window = ALT_WINDOW; });

const alle = (M, B) => [r(h(M.V2Steuerung, { tabs: TABS, zuTab: () => {} })), r(h(M.V2Szenarien)), r(h(M.V2Modi)),
  r(h(M.StrategieEcht, { stand: STAND, heute: "2026-12-16" })), r(h(B.BueroEcht, { porten: { lesen: () => new Promise(() => {}) } }))].join("\n");
const ADR = `https://app.test/zwilling?${FRAGE_PARAM}=plaene&${MODUS_PARAM}=karte&x=1#oben`;

describe("① AUS : à l'octet l'avant calculé, l'adresse ni lue ni écrite", () => {
  const FALLE = [undefined, "aus", "AN", "true", "", "ein"];
  for (const reel of [false, true]) {
    it.each(FALLE.map((v) => [v]))(`valeur %s (plan réel ${reel ? "an" : "aus"})`, (v) => {
      const k = { ...BASIS, ...(reel ? { [REEL]: "an" } : {}), ...(v === undefined ? {} : { [V2_KONTINUITAET]: v }) };
      schalterLeserSetzen(() => k);
      globalThis.window = fenster(ADR);
      const vorher = alle(AVANT, AVANT_BUERO);
      globalThis.window = fenster(ADR);
      const jetzt = alle(JETZT, JETZT_BUERO);
      expect(jetzt.length).toBeGreaterThan(1000);
      expect(jetzt).toBe(vorher);
      expect(globalThis.window.schreiben).toEqual([]);
    });
  }
  it("contre-épreuve : clé AN → ce n'est plus l'avant", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
    globalThis.window = fenster(ADR);
    const vorher = alle(AVANT, AVANT_BUERO);
    globalThis.window = fenster(ADR);
    expect(alle(JETZT, JETZT_BUERO)).not.toBe(vorher);
  });
});

describe("② AN : l'écran Kontinuität", () => {
  const AN = () => schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
  it("Steuerung : « Alle Einstellungen durchsuchen »", () => {
    AN(); globalThis.window = fenster(ADR);
    const html = r(h(JETZT.V2Steuerung, { tabs: TABS, zuTab: () => {} }));
    expect(html).toContain('data-anker="v2.steuerung.suche"');
    expect(html).toContain("Alle Einstellungen durchsuchen");
    expect(html).not.toMatch(/<select/);
  });
  it("Szenarien : la question revient par l'adresse, avec « Für Fachleute »", () => {
    AN(); globalThis.window = fenster(ADR);
    const html = r(h(JETZT.V2Szenarien));
    expect(html).toContain('data-fachleute="plaene"');
    expect(html).toContain("Für Fachleute");
  });
  it("Modi : le mode revient par l'adresse ; volet sur l'exercice, pas sur le plan réel", () => {
    AN(); globalThis.window = fenster(ADR);
    expect(r(h(JETZT.V2Modi))).toContain('data-fachleute="modus-karte"');
    schalterLeserSetzen(() => ({ ...BASIS, [REEL]: "an", [V2_KONTINUITAET]: "an" }));
    globalThis.window = fenster(ADR);
    expect(r(h(JETZT.V2Modi))).not.toContain("data-fachleute=");
  });
});

const PAIE = /lohn|gehalt|stundensatz|stundenlohn|verg[üu]tung|brutto|netto|€|\bEUR\b/i;
const MOTIF = /krank|urlaub|kur\b|elternzeit|unfall|attest|sonderurlaub|grund|motif/i;
describe("③ aucune donnée de paie", () => {
  it("aucun import de paie dans les sources du lot", () => {
    for (const f of ["kontinuitaet.js", "Kontinuitaet.jsx"]) {
      const imp = fs.readFileSync(path.join(WURZEL, DIR, f), "utf8").split("\n").filter((l) => /^\s*import\b/.test(l)).join("\n");
      expect(imp, f).not.toMatch(/lohn|abwesenheit|woche|vertretungQuelle/i);
    }
  });
  it("pièces Kontinuität rendues AN : aucun mot ni montant de paie", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
    globalThis.window = fenster(ADR);
    const teile = [r(h(EinstellungenSuche, { tabs: TABS, fragen: [{ id: "plaene", titel: "Pläne" }] })),
      ...Object.keys(FACH).map((id) => r(h(Fachleute, { id, schluessel: zwillingSchluessel(), jetzt: new Date("2026-12-19T09:00:00Z") })))];
    expect(teile.join("").length).toBeGreaterThan(500);
    for (const t of teile) expect(t).not.toMatch(PAIE);
  });
});

describe("④ aucun motif d'absence", () => {
  const PROFILE = [{ profil: "einsatzleiter", konten: [{ id: "k1", name: "Eins", grund: "Krankheit" }, { id: "k2", name: "Zwei", grund: "Urlaub" }], vertretung: "chefin" }];
  const ALT = { profile: PROFILE, offen: [{ id: "f1", titel: "Ersatz einplanen", frist: "2026-12-21", profile: ["einsatzleiter"], inhaber: [], grund: "Krankheit" }] };
  const NEU = { profile: PROFILE, offen: [{ id: "f1", titel: "Ersatz einplanen", frist: "2026-12-20", profile: ["einsatzleiter"], inhaber: [], grund: "Elternzeit" }, { id: "f3", titel: "Fahrzeug melden", frist: null, profile: ["einsatzleiter"], inhaber: [] }] };
  it("comparaison Büro et volet : ni motif, ni id technique ; dates TT.MM.JJJJ", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
    const html = r(h(BueroUnterschied, { u: bueroUnterschied(ALT, NEU, ["k1"]) })) + r(h(Fachleute, { id: "buero", gelesen: new Date("2026-12-19T09:00:00Z"), jetzt: new Date("2026-12-19T09:05:00Z"), objekte: bueroObjekte(NEU) }));
    expect(html).toContain("Fahrzeug melden");
    expect(html).not.toMatch(MOTIF);
    expect(html).not.toMatch(/\bk1\b|\bk2\b|\bf1\b|\bf3\b/);
    expect(html).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(html).toMatch(/\d{2}\.\d{2}\.\d{4}/);
  });
});
