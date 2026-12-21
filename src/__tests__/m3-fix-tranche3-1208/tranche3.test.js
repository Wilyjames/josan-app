// ============================================================
//  M3 · 08.12.2026 — App.jsx 11250-16950, correctifs de la lecture complète.
//  Clé read_from["app:fix_tranche3_1208"] (AUS = la base). Fiche
//  docs/schalter/app-fix-tranche3-1208.md.
//
//  On joue les VRAIES fonctions : leur texte est découpé dans App.jsx (et,
//  pour la base, dans le fichier figé basis-b27562e58a.json, découpé de la
//  même façon dans b27562e58a). La paie n'est PAS recalculée : `lohnVoll` &
//  co. sont des doublures — le banc juge QUELLES lignes et QUELLE fiche
//  entrent, et ce que la fenêtre reçoit. Noms fictifs.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gleicherName, namensSchluessel, clean } from "../../lib/format.js";
import { dayDate, monthKey, monthLabel, isoDay } from "../../lib/dates.js";
import { esc } from "../../lib/bugs947/htmlText.js";
import { lohnKarteZeile, lohnKarteFiche } from "../../modules/lohn/lohnGruppeMaId.js";
import {
  FT3_KEY, ft3Lesen, maEindeutig, maVonId, einsatzGehoert, gewaehlteFiche, lohnAbZusammen,
  ft3Heute, ft3Monat, ft3InTagen, istHomonym,
} from "../../lib/fixTranche3_1208.js";

const BASIS = JSON.parse(readFileSync(new URL("./basis-b27562e58a.json", import.meta.url), "utf8"));
const md5 = (x) => createHash("md5").update(typeof x === "string" ? x : JSON.stringify(x)).digest("hex");

function ausschnitte(text) {
  const Z = text.split("\n");
  const b0 = Z.findIndex((z) => z.includes("function printLohnabrechnung("));
  const b1 = Z.findIndex((z, i) => i > b0 && z.startsWith("// 29.09.2026 · Z4"));
  const kopf = Z[b0].slice(Z[b0].indexOf("function printLohnabrechnung("));
  const t0 = Z.findIndex((z) => z.startsWith("  const toggleAb=async(name)=>{"));
  const t1 = Z.findIndex((z, i) => i > t0 && z.includes("setLohnAb({...lohnAb,[mk]:{...abM,[id]:abM[id]?null:new Date().toISOString()}});};"));
  expect(b0, "printLohnabrechnung").toBeGreaterThan(0); expect(b1).toBeGreaterThan(b0);
  expect(t0, "toggleAb").toBeGreaterThan(0); expect(t1).toBeGreaterThan(t0);
  return { bulletin: [kopf, ...Z.slice(b0 + 1, b1)].join("\n"), toggleAb: Z.slice(t0, t1 + 1).join("\n"),
    heat: Z.find((z) => z.startsWith("function heat(net){")) };
}
const NEU = ausschnitte(readFileSync("src/legacy/App.jsx", "utf8"));

// ------------------------------------------------------------ bulletin
const maByName = (sd, name) => ((sd && sd.mitarbeiter) || []).find((m) => m && gleicherName(m.name, name));
function druck(text, { an = false, data, sd, name, mk = "2026-11", kategorien = null, maId3 = null }) {
  let html = null; const gesagt = []; const katFuer = [];
  const deps = {
    ft3: () => an,
    karteOder: () => ({ istFuer: () => null }),
    stammSchalterAn: () => false, lohnMonatKonfigBulletin: () => null,
    ohneDoppelzeilenBulletin: (x) => x, zaehltMitBulletin: () => true,
    allEinsaetze: (d) => d.eins.map((e) => ({ ...e })),
    dayDate, gleicherName, monthKey, monthLabel, maByName, esc,
    kategorienLohn: (_sd, ma, kats) => { katFuer.push(ma && ma.id); return { je: { k: { kuerzel: kats[0].kuerzel, summe: 25, stunden: 2 } } }; },
    geldLinie: (x) => Math.round(x * 100) / 100,
    tt: (s) => s, activeLocale: () => "de-DE",
    lohnVoll: (_sd, e) => ({ grund: e.grund, net: 480, rate: 12.5, ist: !!e.von, von: e.von, bis: e.bis, zu: { list: e.zu || [] } }),
    dateLabel: (d) => isoDay(d), funktionAnzeige: (f) => f,
    einsatzAnzeigeTotal: (L) => L.grund + L.zu.list.reduce((s, z) => s + z.eur, 0),
    mindestJeTag: () => ({ eur: 0, minuten: 0 }), mindestZeile: () => null,
    FONT_STACK: "sans-serif", LOGO: "data:image/png;base64,AA", kombiLohnHinweis: () => "",
    window: { open: () => ({ document: { write: (h) => { html = h; }, close() {} }, focus() {}, print() {} }) },
    setTimeout: () => 0, einsatzGehoert, maVonId,
  };
  const f = new Function(...Object.keys(deps), `${text}\nreturn printLohnabrechnung;`)(...Object.values(deps));
  f(data, sd, name, mk, {}, (m) => gesagt.push(m), kategorien, null, ...(maId3 ? [maId3] : []));
  return { html, gesagt, katFuer };
}
const einsatz = (o) => ({ monday: "2026-11-02", tag: 0, name: "Testa Muster", maId: "ma-1", baustelle: "Bau Nord", uhrzeit: "06:00-14:00",
  funktion: "SAS", wirk: { zaehlt: true }, grund: 100, zu: [{ name: "Nacht 25%", eur: 5 }], ...o });
const EINER = { mitarbeiter: [{ id: "ma-1", name: "Testa Muster" }, { id: "ma-2", name: "Probe Beispiel" }] };
const ZWEI = { mitarbeiter: [{ id: "ma-a", name: "Testa Muster" }, { id: "ma-b", name: "Testa Muster" }] };
const KATS = [{ kuerzel: "UP", datum: "2026-11-03" }];

const FEST = () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-08T10:00:00Z")); };   // « Erstellt am » fixe : md5 stable
describe("B1 · le bulletin de paie n'exécute plus ce qu'on a saisi au plan (sans clé)", () => {
  beforeEach(FEST); afterEach(() => { vi.useRealTimers(); });
  const XSS = '<img src=x onerror="alert(1)">';
  const data = { eins: [einsatz({ baustelle: XSS, uhrzeit: XSS, zu: [{ name: XSS + " 25%", eur: 5 }] })] };
  it("base : la charge passe telle quelle (rouge mesuré)", () => {
    const r = druck(BASIS.bulletin, { data, sd: EINER, name: "Testa Muster", kategorien: [{ kuerzel: XSS }] });
    expect(r.html).toContain("<img src=x onerror");
  });
  for (const an of [false, true]) {
    it(`corrigé (${an ? "AN" : "AUS"}) : chaque donnée est échappée — Baustelle, Uhrzeit, Zuschlag, Kürzel, titre`, () => {
      const N = "Testa <b>Muster</b>";
      const r = druck(NEU.bulletin, { an, data: { eins: data.eins.map((e) => ({ ...e, name: N })) }, sd: { mitarbeiter: [{ id: "ma-1", name: N }] }, name: N, kategorien: [{ kuerzel: XSS }] });
      expect(r.html).not.toContain("<img src=x");
      expect(r.html).not.toContain("<b>Muster");
      expect(r.html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
      expect(r.html).toContain("<title>Lohnabrechnung Testa &lt;b&gt;Muster&lt;/b&gt; 2026-11</title>");
    });
  }
  it("texte ordinaire : la fenêtre reçoit l'octet d'hier", () => {
    const data2 = { eins: [einsatz({}), einsatz({ tag: 2, baustelle: "Bau Süd", von: "22:00", bis: "06:00" })] };
    const a = druck(BASIS.bulletin, { data: data2, sd: EINER, name: "Testa Muster", kategorien: KATS });
    const b = druck(NEU.bulletin, { data: data2, sd: EINER, name: "Testa Muster", kategorien: KATS });
    expect(md5(b.html)).toBe(md5(a.html));
    console.log("[md5] bulletin texte ordinaire base=neu", md5(a.html));
  });
});

describe("B2 · le bulletin par identifiant (homonymes)", () => {
  beforeEach(FEST); afterEach(() => { vi.useRealTimers(); });
  const data = { eins: [einsatz({ maId: "ma-a", baustelle: "Bau A", grund: 100 }), einsatz({ maId: "ma-b", tag: 1, baustelle: "Bau B", grund: 900 }),
    einsatz({ maId: "", tag: 3, baustelle: "Bau ohne Id", grund: 50 })] };
  it("AUS : à l'octet la base (les trois lignes, y compris celles de l'autre homme — le défaut)", () => {
    const a = druck(BASIS.bulletin, { data, sd: ZWEI, name: "Testa Muster", kategorien: KATS });
    const b = druck(NEU.bulletin, { data, sd: ZWEI, name: "Testa Muster", kategorien: KATS });
    expect(md5(b.html)).toBe(md5(a.html));
    expect(a.html).toContain("Bau B");
  });
  it("AN : la fiche de ma-b ne porte que les Schichten de ma-b ; ses catégories sont les siennes", () => {
    const r = druck(NEU.bulletin, { an: true, data, sd: ZWEI, name: "Testa Muster", kategorien: KATS, maId3: "ma-b" });
    expect(r.html).toContain("Bau B");
    expect(r.html).not.toContain("Bau A");
    expect(r.html).not.toContain("Bau ohne Id");
    expect(r.katFuer).toEqual(["ma-b"]);
  });
  it("AN, nom sans homonyme : liste et montants identiques à la base (même avec une cellule sans maId)", () => {
    const d1 = { eins: [einsatz({}), einsatz({ tag: 1, maId: "", baustelle: "Bau ohne Id" }), einsatz({ tag: 2, maId: "ma-alt" })] };
    const a = druck(BASIS.bulletin, { data: d1, sd: EINER, name: "Testa Muster", kategorien: KATS });
    const b = druck(NEU.bulletin, { an: true, data: d1, sd: EINER, name: "Testa Muster", kategorien: KATS, maId3: "ma-1" });
    expect(md5(b.html)).toBe(md5(a.html));
  });
  it("règle d'appartenance : unique → nom ; homonymes → identifiant seul", () => {
    expect(einsatzGehoert({ name: "testa  muster", maId: "" }, { sd: EINER, name: "Testa Muster", maId: "ma-1" })).toBe(true);
    expect(einsatzGehoert({ name: "Testa Muster", maId: "ma-a" }, { sd: ZWEI, name: "Testa Muster", maId: "ma-b" })).toBe(false);
    expect(einsatzGehoert({ name: "Testa Muster", maId: "ma-b" }, { sd: ZWEI, name: "Testa Muster", maId: "ma-b" })).toBe(true);
    expect(einsatzGehoert({ name: "Testa Muster", maId: "" }, { sd: ZWEI, name: "Testa Muster", maId: "ma-b" })).toBe(false);
    expect(gewaehlteFiche(ZWEI, { maId: "ma-b", name: "Testa Muster" }).id).toBe("ma-b");
    expect(gewaehlteFiche(EINER, { maId: "ma-1", name: "Probe Beispiel" }).id).toBe("ma-2");   // id périmé : le nom choisi fait foi
  });
});

// ------------------------------------------------------------ toggleAb
async function abhaken(text, { an = false, mitarbeiter = EINER.mitarbeiter, name, abM = {}, darf = true, frisch = null, mk = "2026-10" }) {
  const toasts = []; const geschrieben = [];
  const lohnAb = { [mk]: abM };
  const deps = {
    ft3: () => an, schalterAn: () => false, sd: { mitarbeiter }, abM, lohnAb, mk,
    setLohnAb: (x) => geschrieben.push(x), toast: (t, k) => { toasts.push([t, k]); return "toast"; },
    tt: (s) => s, maByName, gleicherName, namensSchluessel, clean, lohnKarteZeile, lohnKarteFiche,
    darfLohn: () => darf, drole: "lohn", rows: {}, vwLohn: { maDokumente: [], dokumentTypen: [] },
    maPlanbarFuerEinsaetze: () => ({ planbar: true }), medizinVerdeckt: () => false, medizinVorab: async (f) => f(),
    sperrGruendeText: () => "", lohnMonatZentralZu: false, lohnMonatSperrMotiv: "",
    sGet: async () => { if (frisch instanceof Error) throw frisch; return frisch; }, lohnAbZusammen,
    schreibFehlerText: (e) => String(e && e.message),
  };
  const f = new Function(...Object.keys(deps), `${text}\nreturn toggleAb;`)(...Object.values(deps));
  await f(name);
  return { toasts, geschrieben };
}
const ISO = "2026-11-01T08:00:00.000Z";
const norm = (r) => JSON.parse(JSON.stringify(r, (k, v) => (typeof v === "string" && /^\d{4}-\d\d-\d\dT/.test(v) && v !== ISO ? "<jetzt>" : v)));

describe("n°5 / n°6 · la case « abgerechnet »", () => {
  const FAELLE = [
    { name: "Testa Muster" }, { name: "Testa Muster", abM: { "ma-1": ISO } }, { name: "Testa Muster", darf: false },
    { name: "Testa Muster", abM: { "ma-1": ISO }, darf: false }, { name: "Unbekannt Neu" }, { name: "Testa Muster", abM: { "ma-2": ISO } },
  ];
  it("AUS : à l'octet la base sur six cas (md5 des écritures et des messages)", async () => {
    const a = []; const b = [];
    for (const c of FAELLE) { a.push(norm(await abhaken(BASIS.toggleAb, c))); b.push(norm(await abhaken(NEU.toggleAb, c))); }
    expect(md5(b)).toBe(md5(a));
  });
  it("AN (n°6) : décocher sans droit lohn_freigabe est refusé, rien n'est écrit", async () => {
    const r = await abhaken(NEU.toggleAb, { an: true, name: "Testa Muster", abM: { "ma-1": ISO }, darf: false, frisch: {} });
    expect(r.geschrieben).toEqual([]);
    expect(r.toasts).toEqual([["Für diesen Bereich hast du kein Schreibrecht.", "warn"]]);
  });
  it("AN (n°5) : l'écriture se pose sur la carte relue — la case d'un autre poste reste", async () => {
    const frisch = { "2026-10": { "ma-2": ISO }, "2026-09": { zu: ISO } };
    const r = await abhaken(NEU.toggleAb, { an: true, name: "Testa Muster", frisch });
    expect(r.geschrieben).toHaveLength(1);
    expect(r.geschrieben[0]["2026-10"]["ma-2"]).toBe(ISO);
    expect(typeof r.geschrieben[0]["2026-10"]["ma-1"]).toBe("string");
    expect(r.geschrieben[0]["2026-09"]).toEqual({ zu: ISO });
  });
  it("AN (n°5) : relecture impossible → message, rien d'écrit", async () => {
    const r = await abhaken(NEU.toggleAb, { an: true, name: "Testa Muster", frisch: new Error("netz") });
    expect(r.geschrieben).toEqual([]);
    expect(r.toasts).toEqual([["netz", "err"]]);
  });
});

// ------------------------------------------------------------ heat (n°33)
describe("n°33 · la chaleur du Monat en jeton", () => {
  const heat = (text, an) => new Function("ft3", `${text}\nreturn heat;`)(() => an);
  it("AUS = base à l'octet ; AN = color-mix sur --akzent", () => {
    for (const n of [0, 60, 600, 3000, 9000]) expect(heat(NEU.heat, false)(n)).toBe(heat(BASIS.heat, false)(n));
    expect(heat(NEU.heat, true)(600)).toMatch(/^color-mix\(in srgb,var\(--akzent\) \d+%,var\(--akzent-weich\)\)$/);
  });
});

// ------------------------------------------------------------ module pur
describe("lib/fixTranche3_1208 · lecteur, homonymes, jour de Berlin", () => {
  afterEach(() => { vi.useRealTimers(); });
  it("la clé : seul true (= \"an\" lu par schalterAn) allume ; une erreur = AUS", () => {
    expect(FT3_KEY).toBe("app:fix_tranche3_1208");
    expect(ft3Lesen((k) => k === FT3_KEY)).toBe(true);
    expect(ft3Lesen(() => false)).toBe(false);
    expect(ft3Lesen(() => { throw new Error("x"); })).toBe(false);
    expect(ft3Lesen(null)).toBe(false);
  });
  it("homonymes : maEindeutig ne devine pas", () => {
    expect(maEindeutig(EINER, "testa muster").id).toBe("ma-1");
    expect(maEindeutig(ZWEI, "Testa Muster")).toBe(null);
    expect(istHomonym(ZWEI, "Testa Muster")).toBe(true);
    expect(maVonId(ZWEI, "ma-b").id).toBe("ma-b");
    expect(maVonId(ZWEI, "")).toBe(null);
  });
  it("n°29 : à 00:30 à Berlin (23:30 UTC), AN dit le jour de Berlin, quel que soit le fuseau de l'appareil", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-30T23:30:00Z"));
    expect(ft3Heute(true)).toBe("2026-12-01");
    expect(ft3Monat(true)).toBe("2026-12");
    expect(ft3InTagen(true, 7)).toBe("2026-12-08");
    expect(ft3Heute(false)).toBe(isoDay(new Date()));
    expect(ft3Monat(false)).toBe(monthKey(new Date()));
  });
  it("n°5 : lohnAbZusammen garde les autres mois et les autres hommes", () => {
    expect(lohnAbZusammen({ a: { x: 1 }, b: { y: 2 } }, { mk: "b", id: "z", ziel: null })).toEqual({ a: { x: 1 }, b: { y: 2, z: null } });
    expect(lohnAbZusammen(null, { mk: "b", id: "z", ziel: ISO })).toEqual({ b: { z: ISO } });
  });
});
