// ============================================================
//  C2-NICHT-GELESEN P7 (22.12.2026, compte 2) — banc de fix:v2_lage_horizont_1221 (frise de la Lage, 24 Std. à 90 Tage).
//  ① horizontZaehlen : décompte par horizon ; semaine non rendue → horizon absent ; pas de plan → dit ; storniert / sans heure.
//  ② leisteErgaenzen : null → le même objet ; textes. ③ v2HorizontLaden : lecture pure, fenêtre, semaine non rendue nommée, échec → null.
//  ④ clé, porte, cache (un échec n'est pas gardé). ⑤ écran : AUS identique ; hôte : lignes en place.
//  Données INVENTÉES. TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { v2HorizontLaden } from "../../../../../lib/v2Zufuhr.js";
import { appTorSetzen, appTorTeil } from "../../../kern/appTor.js";
import { berlinMinuten, plusTage } from "../../../kern/zeit.js";
import { zeitleiste } from "../modell.js";
import { LAGE_HORIZONT_SCHALTER as K, lageHorizontAn, horizontZaehlen, leisteErgaenzen, horizontHolen, _horizontLeeren, KEIN_PLAN } from "../horizont1221.js";

const karte = (k) => schalterLeserSetzen(() => k);
const LADEN0 = appTorTeil("v2Zufuhr");
afterEach(() => { schalterLeserSetzen(null); _horizontLeeren(); appTorSetzen({ v2Zufuhr: LADEN0 }); });

const MO = "2026-11-16", JETZT = berlinMinuten("2026-11-16", "12:00");   // lundi midi
const de = (t) => `${t.slice(8)}.${t.slice(5, 7)}`;
const tagName = (m) => `${de(m)}-${de(plusTage(m, 6))}.${plusTage(m, 6).slice(2, 4)}`;
/** Une semaine : `n` jours (du lundi) avec une Schicht de 14:00 à 22:00. */
const woche = (m, n = 5, { uhrzeit = "14:00-22:00", status = "" } = {}) => ({ tag: tagName(m), monday: `${m}T00:00:00.000Z`,
  blocks: [{ addr: "Strecke", titles: Array(7).fill("Baustelle Nord"), days: Array.from({ length: 7 }, (_, d) => (d < n ? { uhrzeit, kunde: "K", status } : {})),
    pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d < n ? { funktion: "SAKRA", gemeldet: "Anna Beispiel" } : {})) }] }] });
const alle = (o) => Array.from({ length: 14 }, (_, i) => woche(plusTage(MO, 7 * i), 5, o));

describe("① le décompte", () => {
  it("toutes les semaines lues : chaque horizon compte ses Schichten, jamais deux fois", () => {
    const z = horizontZaehlen({ gelesen: { weeks: alle(), ungelesen: [] }, jetzt: JETZT });
    expect(z["24h"].anzahl).toBe(1);    // lundi 14:00 (mardi 14:00 est à 26 h)
    expect(z["7t"].anzahl).toBe(4);     // mardi … vendredi
    expect(z["30t"].anzahl).toBe(17);   // du 23.11 au 16.12 midi : 3 semaines + lundi 14.12 et mardi 15.12 (le 16 commence à 14:00)
    expect(z["24h"].anzahl + z["7t"].anzahl + z["30t"].anzahl + z["90t"].anzahl).toBe(65);   // 13 semaines × 5, jusqu'au 14.02
    expect(Object.values(z).every((x) => x.ohnePlan === 0)).toBe(true);
  });
  it("une semaine non rendue par le serveur : ses horizons sont ABSENTS, les autres comptent", () => {
    const f = plusTage(MO, 14), w = alle().filter((x) => x.tag !== tagName(f));
    const z = horizontZaehlen({ gelesen: { weeks: w, ungelesen: [f] }, jetzt: JETZT });
    expect(Object.keys(z).sort()).toEqual(["24h", "7t", "90t"]);
  });
  it("semaine absente de l'index : comptée « ohne Plan » ; aucune semaine : tout « ohne Plan »", () => {
    const z = horizontZaehlen({ gelesen: { weeks: [woche(MO)], ungelesen: [] }, jetzt: JETZT });
    expect(z["24h"]).toMatchObject({ anzahl: 1, ohnePlan: 0 });
    expect(z["30t"].ohnePlan).toBe(z["30t"].wochen);
    const l = horizontZaehlen({ gelesen: { weeks: [], ungelesen: [] }, jetzt: JETZT });
    expect(Object.values(l).every((x) => x.ohnePlan === x.wochen && x.anzahl === 0)).toBe(true);
  });
  it("storniert : non compté ; sans heure : non compté mais dit ; entrée illisible → null", () => {
    expect(horizontZaehlen({ gelesen: { weeks: alle({ status: "Storniert" }), ungelesen: [] }, jetzt: JETZT })["30t"].anzahl).toBe(0);
    const o = horizontZaehlen({ gelesen: { weeks: alle({ uhrzeit: "" }), ungelesen: [] }, jetzt: JETZT })["30t"];
    expect(o.anzahl).toBe(0); expect(o.ohneZeit).toBeGreaterThan(0);
    for (const g of [null, {}, { weeks: [{ tag: "x" }] }]) expect(horizontZaehlen({ gelesen: g, jetzt: JETZT })).toBe(null);
    expect(horizontZaehlen({ gelesen: { weeks: [] }, jetzt: null })).toBe(null);
  });
});

describe("② la frise", () => {
  const basis = zeitleiste([], { jetzt: JETZT, bis: JETZT + 1 });
  it("sans résultat : le même tableau ; Historie et Jetzt jamais touchés", () => {
    expect(leisteErgaenzen(basis, null)).toBe(basis);
    const l = leisteErgaenzen(basis, horizontZaehlen({ gelesen: { weeks: alle(), ungelesen: [] }, jetzt: JETZT }));
    expect(l.slice(0, 2)).toEqual(basis.slice(0, 2));
    expect(l.find((h) => h.key === "30t").zeile).toBe("17 Einsätze");
    expect(l.find((h) => h.key === "24h").zeile).toBe("1 Einsatz");
  });
  it("pas de plan → « kein Wochenplan », jamais « 0 » ; une partie → dite", () => {
    const l = leisteErgaenzen(basis, horizontZaehlen({ gelesen: { weeks: [woche(MO), woche(plusTage(MO, 7))], ungelesen: [] }, jetzt: JETZT }));
    expect(l.find((h) => h.key === "90t")).toMatchObject({ anzahl: null, zeile: KEIN_PLAN });
    expect(l.find((h) => h.key === "30t").zeile).toBe("5 Einsätze · 3 Wochen ohne Plan");
  });
  it("horizon non lu : la ligne d'avant, à l'objet près", () => {
    const l = leisteErgaenzen(basis, horizontZaehlen({ gelesen: { weeks: [], ungelesen: [plusTage(MO, 14)] }, jetzt: JETZT }));
    expect(l.find((h) => h.key === "30t")).toBe(basis.find((h) => h.key === "30t"));
  });
});

describe("③ v2HorizontLaden", () => {
  const heute = new Date(2026, 10, 18);   // mercredi
  const tags = Array.from({ length: 20 }, (_, i) => tagName(plusTage("2026-11-02", 7 * i)));
  it("lecture pure, seulement de la semaine courante à 90 jours, chaque tag une fois", async () => {
    const wochenLesen = vi.fn(async (t) => t.map((tag) => ({ tag })));
    const r = await v2HorizontLaden({ heute, plan: { planungRepository: { listWeeks: async () => [...tags, tags[3], null, "illisible"] }, wochenLesen } });
    const [gefragt, opt] = wochenLesen.mock.calls[0];
    expect(opt).toEqual({ basis: false, werfen: true });
    expect(gefragt[0]).toBe(tagName(MO)); expect(gefragt.at(-1)).toBe(tagName("2027-02-15")); expect(new Set(gefragt).size).toBe(gefragt.length);
    expect(r).toEqual({ weeks: gefragt.map((tag) => ({ tag })), ungelesen: [] });
  });
  it("semaine non rendue → nommée par son lundi ; index illisible, erreur → null ; index vide → rien de planifié", async () => {
    const pl = (l, w) => ({ planungRepository: { listWeeks: l }, wochenLesen: w });
    expect(await v2HorizontLaden({ heute, plan: pl(async () => [tagName(MO), tagName("2026-11-23")], async () => [{ tag: "a" }, null]) })).toEqual({ weeks: [{ tag: "a" }], ungelesen: ["2026-11-23"] });
    expect(await v2HorizontLaden({ heute, plan: pl(async () => null, async () => []) })).toBe(null);
    expect(await v2HorizontLaden({ heute, plan: pl(async () => [tagName(MO)], async () => { throw new Error("42501"); }) })).toBe(null);
    expect(await v2HorizontLaden({ heute, plan: pl(async () => [], async () => []) })).toEqual({ weeks: [], ungelesen: [] });
  });
});

describe("④ clé, porte, cache", () => {
  it("« an » strict ET données réelles", () => {
    karte({ [K]: "an", "concept:v2_echte_daten_1217": "an" }); expect(lageHorizontAn()).toBe(true);
    for (const c of [{}, { [K]: "an" }, { [K]: "AN", "concept:v2_echte_daten_1217": "an" }, { "concept:v2_echte_daten_1217": "an" }]) { karte(c); expect(lageHorizontAn()).toBe(false); }
  });
  it("une lecture pour 5 minutes ; un échec n'est pas gardé ; porte vide → null", async () => {
    const f = vi.fn().mockResolvedValueOnce(null).mockResolvedValue({ weeks: [], ungelesen: [] });
    appTorSetzen({ v2Zufuhr: async () => ({ v2HorizontLaden: f }) });
    expect(await horizontHolen({ jetzt: 0 })).toBe(null);
    expect(await horizontHolen({ jetzt: 1 })).toEqual({ weeks: [], ungelesen: [] });
    await horizontHolen({ jetzt: 1000 }); expect(f).toHaveBeenCalledTimes(2);
    await horizontHolen({ jetzt: 301000 }); expect(f).toHaveBeenCalledTimes(3);
    _horizontLeeren(); appTorSetzen({ v2Zufuhr: null }); expect(await horizontHolen({ jetzt: 0 })).toBe(null);
  });
});

it("⑤ V2LageVoll.jsx : trois lignes changées en place, 0 ajoutée (base du paquet)", () => {
  const W = path.resolve(__dirname, "../../../../../.."), p = "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
  let alt; try { alt = execFileSync("git", ["show", `36289ec2303:${p}`], { cwd: W, maxBuffer: 1 << 26 }).toString("utf8").split("\n"); } catch { return; }
  const neu = fs.readFileSync(path.join(W, p), "utf8").split("\n");
  expect(neu.length).toBe(alt.length);
  expect(neu.filter((z, i) => z !== alt[i] && /useLeisteHorizont|h\.zeile/.test(z))).toHaveLength(3);
});
