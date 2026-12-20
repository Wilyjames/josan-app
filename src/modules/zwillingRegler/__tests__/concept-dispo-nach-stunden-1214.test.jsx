// ============================================================
//  AUTO-KOMM pour DOK (14.12.2026) — clé concept:dispo_nach_stunden_1214 (audit AUTO-GELD #98).
//  Dispoteam › Anfragen rangé par heures en jeu (les heures planifiées de la personne, 14 jours), dans chaque bande.
//   ① AUS (absente / « aus » / « AN ») : la liste d'hier, au caractère près ; ordre d'hier (le plus ancien d'abord) ;
//   ② AN : dans la bande, la personne avec le plus d'heures d'abord ; sans heures → après, « ohne Stundenwert » ;
//      en-tête « · nach Wirkung » ; « 24 Std. im Plan » sur la ligne ;
//   ③ les heures : seulement les Schichten qui comptent (pas Storniert), seulement heute … heute + 13, par maId puis nom ;
//   ④ les lignes partagées : complétées, l'import en fin de la dernière ligne (86 lignes).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KEY = "concept:dispo_nach_stunden_1214";
const HEUTE = "2026-12-14";

/** Une semaine : une Schicht par jour (fn = [nom, maId, statut?] ou null), 07:00-17:00. */
const woche = (monday, tage) => ({
  tag: "w", monday,
  blocks: tage.map((t, b) => ({
    titles: Array.from({ length: 7 }, (_, i) => (i === b ? "Baustelle Süd (erfunden)" : "")),
    days: Array.from({ length: 7 }, (_, i) => ({ status: i === b && t ? (t[2] || "Geplant") : "", uhrzeit: i === b && t ? "07:00-17:00" : "", anr: "" })),
    pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (i === b && t ? { funktion: "100 SI", gemeldet: t[0], maId: t[1] } : {})) }],
  })),
});
// lundi 14.12 et mardi : Person B ; mercredi : Person C ; jeudi : Person B storniert (ne compte pas)
const WEEKS = [woche("2026-12-14", [["Person B (erfunden)", "ma-b"], ["Person B (erfunden)", "ma-b"], ["Person C (erfunden)", "ma-c"], ["Person B (erfunden)", "ma-b", "Storniert"]]),
  woche("2026-12-28", [["Person C (erfunden)", "ma-c"]])];   // 28.12 : au-delà de heute + 13 → ne compte pas

const alt = (tage) => new Date(Date.now() - tage * 86400000).toISOString();
// toutes dans la bande « Neu » (prioritaet 1) ; l'ordre d'hier : le plus ancien d'abord → A, B, C, D
const ZEILEN = [
  { id: "antrag:1", art: "antrag", maName: "Person A (erfunden)", maId: "ma-a", titel: "Urlaub", detail: "", seit: alt(0.5), faellig: null, prioritaet: 1 },
  { id: "antrag:2", art: "antrag", maName: "Person B (erfunden)", maId: "ma-b", titel: "Urlaub", detail: "", seit: alt(0.4), faellig: null, prioritaet: 1 },
  { id: "antrag:3", art: "antrag", maName: "Person C (erfunden)", maId: "ma-c", titel: "Urlaub", detail: "", seit: alt(0.3), faellig: null, prioritaet: 1 },
  { id: "nachricht:k4", art: "nachricht", maName: "Person C (erfunden)", maId: null, titel: "Frage", detail: "", seit: alt(0.2), faellig: null, prioritaet: 1 },
];
const Q = { zeilen: ZEILEN, arten: ["antrag", "nachricht"], zahlen: { gesamt: 4, jeArt: { antrag: 3, nachricht: 1 }, dringend: 0 }, fehler: [], laedt: false };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  vi.doMock("../../../lib/dates.js", async (orig) => ({ ...(await orig()), heuteIso: () => HEUTE }));
  const A = await import("../../dispoteam/komm/AnfragenTeam.jsx");
  const D = await import("../verhalten/dispoNachStunden.js");
  return { A, D };
}
afterEach(() => { vi.doUnmock("../../../lib/dates.js"); vi.unstubAllGlobals(); vi.resetModules(); });
const liste = (A, weeks = WEEKS) => r(h(A.AnfragenListe, { q: Q, wahl: null, onWahl: () => {}, suche: "", setSuche: () => {}, art: "alle", setArt: () => {}, weeks }));
const reihe = (html) => [...html.matchAll(/data-anker="team\.anfragen\.((?:antrag|nachricht):[^"]+)"/g)].map((m) => m[1]);

describe("concept:dispo_nach_stunden_1214 — Dispoteam › Anfragen nach Wirkung", () => {
  it("① AUS : la liste d'hier, identique pour clé absente, « aus », « AN » et sans plan", async () => {
    const roh = [];
    for (const v of [undefined, "aus", "AN"]) { const { A } = await lade(v === undefined ? {} : { [KEY]: v }); roh.push(liste(A)); }
    expect(new Set(roh).size).toBe(1);
    expect(reihe(roh[0])).toEqual(["antrag:1", "antrag:2", "antrag:3", "nachricht:k4"]);
    expect(roh[0]).not.toMatch(/nach Wirkung|Std\. im Plan|ohne Stundenwert/);
  });

  it("② AN : la plus grande charge d'heures d'abord, « ohne Stundenwert » après, en-tête « nach Wirkung »", async () => {
    const { A } = await lade({ [KEY]: "an" });
    const html = liste(A);
    // B : 2 × 9 h nettes = 18 h (le jeudi storniert ne compte pas) ; C (antrag:3 par maId) : 9 h ; C (nachricht:k4, par nom) : 9 h ; A : rien au plan
    expect(reihe(html)).toEqual(["antrag:2", "antrag:3", "nachricht:k4", "antrag:1"]);
    expect(html).toContain("· nach Wirkung");
    expect(html).toContain("Urlaub · 18 Std. im Plan");
    expect(html).toContain("Urlaub · ohne Stundenwert");
    expect(html).not.toMatch(/undefined|NaN|\[object|<select|type="date"/);
    expect(reihe(liste(A, null))).toEqual(["antrag:1", "antrag:2", "antrag:3", "nachricht:k4"]);   // plan non lu : l'ordre d'hier
  });

  it("③ les heures : Schichten qui comptent, heute … heute + 13, par maId puis par nom", async () => {
    const { D } = await lade({ [KEY]: "an" });
    const je = D.einsaetzeJePerson(WEEKS, HEUTE);
    expect(D.anfrageStunden({ maId: "ma-b" }, je)).toBe(18);   // 07:00-17:00, pause déduite : 9 h nettes
    expect(D.anfrageStunden({ maId: "ma-c" }, je)).toBe(9);   // le 28.12 est hors fenêtre
    expect(D.anfrageStunden({ maName: "Person C (erfunden)" }, je)).toBe(9);
    expect(D.anfrageStunden({ maId: "ma-c", maName: "Person C (erfunden)" }, je)).toBe(9);   // id et nom : une Schicht comptée une fois
    expect(D.anfrageStunden({ maId: "ma-a", maName: "Person A (erfunden)" }, je)).toBe(null);
    expect(D.dispoStundenText({ id: "x" })).toBe(null);
    expect(D.dispoBandText({ id: "neu" })).toBe(null);
  });

  it("④ AnfragenTeam.jsx : lignes complétées, import en fin de la dernière ligne", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../../dispoteam/komm/AnfragenTeam.jsx", import.meta.url), "utf8").split("\n");
    expect(src.length).toBe(87);
    expect(src[23]).toBe("  const baender = useMemo(() => dispoBaender(gruppiereWarteschlange(sichtbar), weeks), [sichtbar, weeks]);");
    expect(src[85]).toMatch(/^\} import \{ dispoBaender, dispoStundenText, dispoBandText \} from "\.\.\/\.\.\/zwillingRegler\/verhalten\/dispoNachStunden\.js";$/);
  });
});
