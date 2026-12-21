// L9 · SCHICHT-KERN (compte 3, 21.12.2026) — banc d'égalité ANCIEN / NOUVEAU du module neutre src/lib/schichtKern.js.
//  Autorisation du Chef 21.12 (« J'autorise l'accès au code de la paie ») ; ordre COORD3 (L9 §10.5) : extractions seulement,
//  aucune formule ne change. La référence `fixtures/schicht-kern-1221-alt.json` est la sortie de l'ANCIEN chemin (lib/woche.js,
//  lib/lohn.js, bestaetigung/logic.js AVANT l'extraction, vraie paie chargée, UTC = Europe/Berlin) sur les données INVENTÉES de
//  ./schicht-kern-1221.daten.js. Ici, sans la paie (bouchon de la suite) : le module neutre rejoue la même sortie, les minutes
//  nettes injectées étant celles que le VRAI netMinutes a rendues (relevées dans la référence). À rejouer en TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import ALT from "./fixtures/schicht-kern-1221-alt.json";
import * as K from "../schichtKern.js";
import * as LOGIK from "../../modules/bestaetigung/logic.js";
import { WOCHEN, STATUS, NAMEN, WER } from "./schicht-kern-1221.daten.js";
import { istPaie } from "../../../scripts/paie-garde.mjs";
import { dayDate, isoDay } from "../dates.js";

const json = (x) => JSON.parse(JSON.stringify(x));
const OHNE = ALT.welten.find((w) => w.name === "ohne");
// le VRAI netMinutes, tel qu'il a répondu : (von, bis, jour, cellule) → minutes
const NETZ = new Map();
WOCHEN.forEach((w, i) => OHNE.r[i].forEach((e) => {
  const d = dayDate(w.monday, e.tag);
  NETZ.set(`${e.von}|${e.bis}|${d ? isoDay(d) : ""}|${e.uhrzeit}`, e.net);
}));
const netAusReferenz = (von, bis, datum, zelle) => {
  const k = `${von}|${bis}|${datum ? isoDay(datum) : ""}|${zelle}`;
  if (!NETZ.has(k)) throw new Error(`netMinutes non relevé : ${k}`);
  return NETZ.get(k);
};
const UMGEBUNG_OHNE_TOR = Object.freeze({ ...K.OHNE_PAIE, netMinutes: netAusReferenz });

describe("① les fonctions déplacées : même sortie que l'ancien chemin", () => {
  it("statusWirkung (de lib/lohn.js) : chaque statut, casse et espaces compris", () => {
    expect(json(STATUS.map((s) => K.statusWirkung(s)))).toEqual(ALT.status);
  });
  it("effektiveZelle (de lib/woche.js)", () => {
    expect(json([{}, null, { gemeldet: " X (erfunden) ", maId: " m1 " }, { gemeldet: "X (erfunden)", abgerechnet: "Y (erfunden)", abMaId: "m2" }].map((z) => K.effektiveZelle(z)))).toEqual(ALT.zelle);
  });
  it("schnappschuss, sKey, gehoertZu (de woche.js et bestaetigung/logic.js) ; logic.js réexporte les MÊMES fonctions", () => {
    const neu = WOCHEN.flatMap((w) => K.weekEinsaetzeKern(w, UMGEBUNG_OHNE_TOR).map((e) => [K.schnappschuss(e, w.monday), K.sKey(e), WER.map((x) => K.gehoertZu(e, x))]));
    expect(json(neu)).toEqual(ALT.snap);
    expect(LOGIK.sKey).toBe(K.sKey);
    expect(LOGIK.gehoertZu).toBe(K.gehoertZu);
  });
});

describe("② weekEinsaetzeKern : le corps de weekEinsaetze, mot pour mot", () => {
  it("avec le vrai netMinutes injecté (relevé) : chaque Einsatz, chaque champ, comme l'ancien chemin (porte débranchée)", () => {
    expect(json(WOCHEN.map((w) => K.weekEinsaetzeKern(w, UMGEBUNG_OHNE_TOR)))).toEqual(OHNE.r);
  });
  it("la nuit du changement d'heure, la pause du plan, l'heure impossible : les minutes de la référence passent telles quelles", () => {
    const e = K.weekEinsaetzeKern(WOCHEN[0], UMGEBUNG_OHNE_TOR);
    expect(new Set(e.map((x) => x.net)).size).toBeGreaterThan(1);
    expect(e.filter((x) => x.uhrzeit === "25:99-26:10").every((x) => x.net === 0)).toBe(true);
  });
  it("la porte et le constat entrent par l'environnement : un environnement qui les pose les applique (même règle que woche.js)", () => {
    const tor = ALT.welten.find((w) => w.name === "tor+durchfuehrung");
    const nb = tor.r.flat().filter((x) => x.unbestaetigt).map((x) => x.id);
    const nd = tor.r.flat().filter((x) => x.wirk && x.wirk.label === "Nicht durchgeführt").map((x) => x.id);
    expect(nb.length).toBeGreaterThan(0);
    expect(nd.length).toBeGreaterThan(0);
    const NB = { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false, label: "Nicht bestätigt" };
    const ND = { zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false, label: "Nicht durchgeführt" };
    const ids = new Set(nb), ndIds = new Set(nd);
    const U = { ...UMGEBUNG_OHNE_TOR, tor: () => ({ ab: "2026-08-05" }), pflichtAb: "2026-08-04", nichtBestaetigt: NB, nichtDurchgefuehrt: ND,
      durchfuehrungGeladen: () => true, torBestaetigt: (_t, e) => !ids.has(e.id),
      durchfuehrungStatus: (tag, name, b, d, pi) => (ndIds.has(`${tag}_${b}_${d}_${pi}`) ? "nicht_durchgefuehrt" : "offen") };
    const neu = json(WOCHEN.slice(0, 2).map((w) => K.weekEinsaetzeKern(w, U)));
    const wirk = (l) => l.map((x) => [x.id, x.wirk && x.wirk.label, !!x.unbestaetigt]);
    expect(neu.map(wirk)).toEqual(tor.r.slice(0, 2).map(wirk));
  });
});

describe("③ sans la paie : weekEinsaetzeOhnePaie et alleSchichtenVonKern", () => {
  it("la même liste ; `net` « nicht berechnet » (null, jamais un 0 inventé) ; rien d'autre ne change", () => {
    const ohne = json(WOCHEN.map((w) => K.weekEinsaetzeOhnePaie(w)));
    expect(K.NICHT_BERECHNET).toBeNull();
    expect(ohne.flat().every((e) => e.net === null)).toBe(true);
    const ohneNet = (l) => l.map((x) => ({ ...x, net: "-" }));
    expect(ohne.map(ohneNet)).toEqual(OHNE.r.map(ohneNet));
  });
  it("alleSchichtenVonKern : les Schichten de chacun (nom, maId, homonyme), comme alleSchichtenVon de l'ancien chemin", () => {
    const neu = WOCHEN.map((w) => NAMEN.map((n) => [K.alleSchichtenVonKern(w, n), K.alleSchichtenVonKern(w, n, "ma-a"), K.alleSchichtenVonKern(w, n, "ma-z")]));
    expect(json(neu)).toEqual(OHNE.a);
  });
});

describe("④ neutre : aucun fichier de paie dans le graphe d'imports (lu par le nom, jamais ouvert)", () => {
  it("src/lib/schichtKern.js et tout ce qu'il importe", () => {
    const WURZEL = path.resolve(__dirname, "../../..");
    const res = (von, spez) => { if (!spez.startsWith(".")) return null; const b = path.resolve(path.dirname(von), spez);
      for (const k of [b, `${b}.js`, `${b}.jsx`, `${b}/index.js`]) { if (istPaie(k)) return k; if (fs.existsSync(k) && fs.statSync(k).isFile()) return k; } return null; };
    const start = path.join(WURZEL, "src/lib/schichtKern.js"), gesehen = new Set([start]), stapel = [start], paie = [];
    while (stapel.length) {
      const d = stapel.pop();
      const q = fs.readFileSync(d, "utf8");
      for (const m of q.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["']([^"']+)["']/gm)) {
        const z = res(d, m[1]); if (!z || gesehen.has(z)) continue; gesehen.add(z);
        if (istPaie(z)) { paie.push(path.relative(WURZEL, z)); continue; }
        stapel.push(z);
      }
    }
    expect(paie).toEqual([]);
    expect(gesehen.size).toBeGreaterThan(3);
  });
});
