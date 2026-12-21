// ============================================================
//  m3/tb-app2 (26.11.2026, jeton M8) — LE MONTAGE SIGNALE DANS LA COQUE (docs/tagesbericht/SIGNALE-APP-PATCH.md, posé).
//   ① la ligne est là : App.jsx l.6127 porte l'extrait « Après » du doc une fois, plus l'extrait « Avant » ; 22520 lignes ;
//     un seul élément <TagesberichteTeam …/> ; ses props sont vorratWelt={menueWelt} et drole={drole}, rien d'autre
//   ② clé tagesbericht:signale AUS (absente, « aus », « true », « AN », sans module) : RIEN de monté — avec les props LUES
//     sur la ligne vivante, Cockpit, Stamm et Vertretung rendent les octets de la prod (empreintes
//     fixtures/signale-aus-empreintes.json, celles de signale-ansicht ①) ; le monde passé n'est JAMAIS consulté
//     (un Proxy qui jette à toute lecture passe sans bruit)
//   ③ clé AN : la tuile « Wochenvorrat je Funktion » compte les faits ouverts du monde passé par la coque
//     (= faelleJeFunktion) ; sans les props (la ligne d'hier) : « nicht gemessen »
//  Les props sont prises sur la ligne VIVANTE d'App.jsx et résolues dans la portée de la coque : un mutant de la ligne
//  rougit ici. Harnais (doubles des hooks, démo de la maison, noms inventés) : celui de signale-ansicht.test.jsx.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false }));
const S = vi.hoisted(() => ({ stamm: null, schreiben: null, plan: null, vplan: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: S.stamm || D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {},
    schreiben: (ops) => (S.schreiben ? S.schreiben(ops) : Promise.resolve(null)), laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  useVertretungsplan: (von, bis, { an = true } = {}) => { S.vplan.push([von, bis, !!an]); return { plan: an ? S.plan : null, laedt: false, fehler: null, neuLaden: () => {} }; },
  tagesberichtNeuLaden: () => {},
}));
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen } from "../demo.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import { demoVorratWelt, DEMO_VORRAT_PROFIL } from "../vorratDemo.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { faelleJeFunktion } from "../signale.js";

const ROOT = process.cwd();
const APP = fs.readFileSync(path.join(ROOT, "src", "legacy", "App.jsx"), "utf8");
const Z = APP.split("\n");
const DOC = fs.readFileSync(path.join(ROOT, "docs", "tagesbericht", "SIGNALE-APP-PATCH.md"), "utf8");
const EX = /^## Ligne (\d+)\n[\s\S]*?```js\n([^\n]+)\n```[\s\S]*?```js\n([^\n]+)\n```/m.exec(DOC);
const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";
const JETZT = new Date("2026-11-25T10:00:00Z");
const M = "tagesbericht:modul", SG = "tagesbericht:signale", V = "tagesbericht:vertretung", DS = "tagesbericht:design", FR = "tagesbericht:fristen";
const UG = "tagesbericht:ungedeckt";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const NAMEN = /Anna|Ben Bauer|Carla|David|Eva Ernst|Arndt|Conrad|Dietz/;
// les cartes de signale-ansicht ① (signale absente ou pas « an ») : leurs empreintes sont celles de la prod
const KARTEN = {
  "ohne Karte": undefined,
  "Modul": { [M]: "an" },
  "Modul + Fristen": { [M]: "an", [FR]: "an" },
  "Modul + Vertretung": { [M]: "an", [V]: "an" },
  "Modul + Design": { [M]: "an", [DS]: "an" },
  "Modul + Vertretung + Fristen, Design aus": { [M]: "an", [V]: "an", [FR]: "an", [DS]: "aus" },
  "Modul + Design + Fristen, Vertretung aus": { [M]: "an", [DS]: "an", [FR]: "an", [V]: "aus" },
  "Modul + Signale aus, Vertretung, Design true": { [M]: "an", [SG]: "aus", [V]: "an", [DS]: "true" },
  "alles an ohne Modul": { [SG]: "an", [V]: "an", [DS]: "an", [FR]: "an" },
  "Modul + Vertretung + Design, ungedeckt absente": { [M]: "an", [V]: "an", [DS]: "an" },
  "Modul + Vertretung + Design + Fristen, ungedeckt « aus »": { [M]: "an", [V]: "an", [DS]: "an", [FR]: "an", [UG]: "aus" },
  "Modul + Vertretung + ungedeckt, Design absent": { [M]: "an", [V]: "an", [UG]: "an" },
  "Modul + Design + ungedeckt, Vertretung aus": { [M]: "an", [DS]: "an", [V]: "aus", [UG]: "an" },
  "ungedeckt + Vertretung + Design sans module": { [V]: "an", [DS]: "an", [UG]: "an" },
};
const BASIS = JSON.parse(fs.readFileSync(path.join(ROOT, "src/modules/tagesbericht/__tests__/fixtures/signale-aus-empreintes.json"), "utf8"));

/** Les props que la coque passe : lues sur la ligne vivante 6127, résolues dans la portée de la coque. */
function propsDerCoque(portee) {
  const m = /\{view==="tagesberichte_team"&&<TagesberichteTeam((?:\s+\w+=\{[^{}]*\})*)\s*\/>\}/.exec(Z[6126]);
  if (!m) throw new Error("App.jsx:6127 : l'élément TagesberichteTeam est introuvable");
  const out = {};
  for (const a of m[1].matchAll(/(\w+)=\{([^{}]*)\}/g)) {
    const id = a[2].trim();
    if (!Object.prototype.hasOwnProperty.call(portee, id)) throw new Error(`App.jsx:6127 : ${a[1]}={${id}} hors de la portée de la coque`);
    out[a[1]] = portee[id];
  }
  return out;
}
const STARTS = { "team cockpit": "cockpit", "team stamm": "stamm", "team vertretung": "vertretung" };
function rendern(start, props = {}) {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  return renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start={start} {...props} />);
}
const alle = (props) => Object.fromEntries(Object.entries(STARTS).map(([f, s]) => [f, rendern(s, props)]));
/** Un monde qui jette à toute lecture : clé AUS, la coque le passe et personne ne doit l'ouvrir. */
const piege = () => new Proxy({}, { get(_t, k) { if (k === Symbol.toPrimitive || k === "toJSON" || k === "$$typeof") return undefined; throw new Error(`monde lu (${String(k)})`); },
  has() { throw new Error("monde lu (in)"); }, ownKeys() { throw new Error("monde lu (keys)"); } });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ }
  S.stamm = null; S.schreiben = null; S.plan = null; S.vplan = [];
});
afterEach(() => { vi.useRealTimers(); karte(undefined); });

describe("① la ligne est là", () => {
  it("l.6127 : l'extrait « Après » une fois, plus l'« Avant » ; un seul élément ; 22520 lignes", () => {
    expect(Number(EX[1])).toBe(6127);
    expect(EX[2]).toBe('{view==="tagesberichte_team"&&<TagesberichteTeam/>}');
    expect(EX[3]).toBe('{view==="tagesberichte_team"&&<TagesberichteTeam vorratWelt={menueWelt} drole={drole}/>}');
    expect(Z[6126].split(EX[3]).length - 1).toBe(1);
    expect(Z[6126]).not.toContain(EX[2]);
    expect(APP.split("<TagesberichteTeam").length - 1).toBe(1);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("les props sont vorratWelt={menueWelt} et drole={drole} — les mêmes que MeinTagesbericht sur la même ligne", () => {
    expect(Object.keys(propsDerCoque({ menueWelt: 1, drole: 2 }))).toEqual(["vorratWelt", "drole"]);
    expect(propsDerCoque({ menueWelt: "W", drole: "P" })).toEqual({ vorratWelt: "W", drole: "P" });
    expect(Z[6126]).toContain("<MeinTagesbericht profil={null} nurLesen={false} vorratWelt={menueWelt} drole={drole} ");
  });
});

describe("② clé tagesbericht:signale AUS : rien de monté, les octets de la prod", () => {
  it.each(Object.keys(KARTEN))("%s : avec les props de la coque = les empreintes de la prod, le monde jamais lu", (k) => {
    karte(KARTEN[k]);
    const mitWelt = alle(propsDerCoque({ menueWelt: demoVorratWelt(HEUTE), drole: DEMO_VORRAT_PROFIL }));
    // Train5 (design3b) : comme signale-ansicht ①, l'en-tête « Stammdaten Tagesbericht » (clé design) est retiré avant
    //  l'empreinte — ce banc juge les Signale et la coque ; le reste reste aux octets de la base.
    // M8 heute (HOTFIX 27.11, clé design) : de même, la carte « Heute » (en tête du Cockpit, clé design seulement) est retirée
    //  avant l'empreinte — elle a son banc (heute-*.test) ; le reste reste aux octets de la base.
    const ohneKopf = (x) => x.replace(/<header class="tb-stamm-kopf"[^>]*>[\s\S]*?<\/header>/, "").replace(/<section class="tb-heute"[^>]*>[\s\S]*?<\/section>/, "");
    expect(Object.fromEntries(Object.entries(mitWelt).map(([f, x]) => [f, sha(ohneKopf(x))]))).toEqual(BASIS[k]);
    expect(alle(propsDerCoque({ menueWelt: piege(), drole: DEMO_VORRAT_PROFIL }))).toEqual(mitWelt);
    expect(alle()).toEqual(mitWelt);   // = la ligne d'hier, <TagesberichteTeam/>
  });
  it.each([["« aus »", "aus"], ["« true »", "true"], ["« AN »", "AN"]])("signale %s, module allumé : les octets de signale absente", (_n, v) => {
    karte({ [M]: "an" });
    const vor = alle();
    karte({ [M]: "an", [SG]: v });
    expect(alle(propsDerCoque({ menueWelt: piege(), drole: DEMO_VORRAT_PROFIL }))).toEqual(vor);
  });
});

describe("③ clé AN : monté", () => {
  const tuile = (h) => h.slice(h.indexOf('data-anker="tagesbericht.signale.kachel"'), h.indexOf("</section>", h.indexOf('data-anker="tagesbericht.signale.kachel"')));
  const wert = (teil, f) => { const m = new RegExp(`data-funktion="${f}" data-gemessen="ja"><span class="tb-kachel-wert">(\\d+)</span>`).exec(teil); return m ? +m[1] : null; };
  it("la tuile compte les faits ouverts du monde passé par la coque ; sans les props (hier) : « nicht gemessen »", () => {
    karte({ [M]: "an", [SG]: "an" });
    const st = demoSpeicherErstellen({ heute: HEUTE }).stammLesen();
    S.stamm = { ...st, signale: [] };
    const welt = demoVorratWelt(HEUTE);
    const teil = tuile(rendern("cockpit", propsDerCoque({ menueWelt: welt, drole: DEMO_VORRAT_PROFIL })));
    const soll = faelleJeFunktion({ stamm: S.stamm, file: entscheidungenFuer(DEMO_VORRAT_PROFIL, welt), heute: HEUTE });
    expect(soll.gesamt).toBeGreaterThan(0);
    for (const f of soll.funktionen) expect(wert(teil, f.funktion_id), f.funktion_id).toBe(f.anzahl);
    expect(teil).not.toMatch(/data-gemessen="nein"/);
    expect(teil).not.toMatch(NAMEN);
    const ohne = tuile(rendern("cockpit"));
    expect(ohne).toContain('data-gemessen="nein"');
    expect(ohne).not.toMatch(/data-gemessen="ja"/);
  });
});
