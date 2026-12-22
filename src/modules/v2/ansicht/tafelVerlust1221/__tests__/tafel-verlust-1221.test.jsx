// C2-NICHT-GELESEN P8b (22.12.2026, compte 2) — banc de fix:v2_tafel_verlust_quelle_1221. Données INVENTÉES. TZ=UTC et Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { v2DurchfuehrungLaden } from "../../../../../lib/v2Zufuhr.js";
import { dwKey } from "../../../../durchfuehrung/logic.js";
import { TAFEL_VERLUST_SCHALTER as K, tafelVerlustAn, verlustEinheitenAus, verlustTafelBild } from "../verlustQuelle1221.js";

const KORR = "concept:v2_verlust_korrektur_1220", ECHT = "concept:v2_echte_daten_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

const TAG = "16.11-22.11.26", A = "Anna Beispiel", B = "Bert Muster", TS = "2026-11-16T15:00:00.000Z", AM = Date.parse(TS) / 60000;
const pers = (...n) => n.map((x) => ({ perDay: [{ funktion: "SAKRA", gemeldet: x || "" }, {}, {}, {}, {}, {}, {}] }));
const W = (...n) => [{ tag: TAG, blocks: [{ pers: pers(...n) }] }];
const st = (o) => Object.fromEntries(Object.entries(o).map(([name, [pi, s, ts = TS]]) => [dwKey(TAG, name), { schichten: { [`b0:t0:p${pi}`]: { st: s, ts, notiz: "geheim", grundId: "krank" } } }]));
const laden = (weeks, roh, frisch = () => true) => v2DurchfuehrungLaden({ weeks, lesen: async () => roh, frisch });
const ID = `${TAG}|0|0`;

describe("le constat par Einsatz", () => {
  it("perte seulement si CHAQUE personne affectée est « nicht durchgeführt » ; date du dernier constat", async () => {
    expect(await laden(W(A, B), st({ [A]: [0, "nicht_durchgefuehrt"], [B]: [1, "nicht_durchgefuehrt", "2026-11-16T16:00:00.000Z"] }))).toEqual({ [ID]: [{ am: AM + 60, zustand: "endgueltig_nicht_erbracht" }] });
    expect(await laden(W(A, B), st({ [A]: [0, "nicht_durchgefuehrt"], [B]: [1, "durchgefuehrt"] }))).toEqual({ [ID]: [{ am: AM, zustand: "erbracht" }] });
    expect(await laden(W(A, B), st({ [A]: [0, "nicht_durchgefuehrt"] }))).toEqual({ [ID]: [{ am: AM, zustand: "offen" }] });
  });
  it("place non affectée : ignorée ; constat d'une personne qui n'est plus au plan, « offen », sans date : aucune entrée", async () => {
    expect(await laden(W(A, ""), st({ [A]: [0, "nicht_durchgefuehrt"] }))).toEqual({ [ID]: [{ am: AM, zustand: "endgueltig_nicht_erbracht" }] });
    expect(await laden(W(B), st({ [A]: [0, "nicht_durchgefuehrt"] }))).toEqual({});
    expect(await laden(W(A), st({ [A]: [0, "offen"] }))).toEqual({});
    expect(await laden(W(A), st({ [A]: [0, "nicht_durchgefuehrt", ""] }))).toEqual({});
  });
  it("remplacement (Wortlaut 376/436) : le constat se lit sous la personne effective, « abgerechnet als » d'abord", async () => {
    const w = [{ tag: TAG, blocks: [{ pers: [{ perDay: [{ funktion: "SAKRA", gemeldet: A, abgerechnet: B }, {}, {}, {}, {}, {}, {}] }] }] }];
    expect(await laden(w, st({ [B]: [0, "durchgefuehrt"] }))).toEqual({ [ID]: [{ am: AM, zustand: "erbracht" }] });
    expect(await laden(w, st({ [A]: [0, "nicht_durchgefuehrt"] }))).toEqual({});   // un constat resté sous le nom remplacé ne dit rien de la Schicht
  });
  it("non fraîche, refusée, sans semaine → null ; ni nom, ni motif, ni note", async () => {
    expect(await laden(W(A), {}, () => false)).toBe(null);
    expect(await laden(W(A), null)).toBe(null);
    expect(await laden([], {})).toBe(null);
    expect(await v2DurchfuehrungLaden({ weeks: W(A), lesen: async () => { throw new Error("42501"); }, frisch: () => true })).toBe(null);
    expect(JSON.stringify(await laden(W(A), st({ [A]: [0, "nicht_durchgefuehrt"] })))).not.toMatch(/Anna|krank|geheim/i);
  });
});

describe("la ligne de la Tafel", () => {
  const V = [{ id: "x", engagementId: ID, segment: { von: 0, bis: 480 }, quellen: {}, zustand: "bereit" }, { id: "y", engagementId: `${TAG}|0|1`, segment: { von: 1440, bis: 1920 }, quellen: {}, zustand: "bereit" }];
  const Q = { verdikte: V, kopie: false, jetzt: 3000, stand: "2026-11-16", quellen: {}, gelesenAm: 3000 };
  const zeile = (b) => b.zeilen.find((z) => z.key === "verlust");
  it("lu : heures perdues, et les Einsätze sans saisie dits « ohne Eingabe, kein Verlust »", () => {
    karte({ [KORR]: "an", [K]: "an", [ECHT]: "an" });
    const e = verlustEinheitenAus(V, { [ID]: [{ am: AM, zustand: "endgueltig_nicht_erbracht" }] });
    const z = zeile(verlustTafelBild({ ...Q, verlustEinheiten: e }));
    expect(z.zustand).toBe("gemessen"); expect(z.zaehler).toBe("8 Std.");
    expect(z.satz).toContain("8 Std. endgültig verloren (1 Fall)"); expect(z.satz).toContain("1 ohne Eingabe, kein Verlust");
  });
  it("aucun constat : 0 vrai, avec le nombre d'Einsätze sans saisie ; seule la ligne Verlust change", () => {
    karte({ [KORR]: "an", [K]: "an", [ECHT]: "an" });
    const b = verlustTafelBild({ ...Q, verlustEinheiten: verlustEinheitenAus(V, {}) });
    expect(zeile(b).satz).toContain("2 ohne Eingabe, kein Verlust");
    const alt = verlustTafelBild({ ...Q, verlustEinheiten: [] });
    const ohne = (x) => x.zeilen.filter((z) => z.key !== "verlust");
    expect(ohne(b)).toEqual(ohne(alt));
  });
  it("non lu, aucun Einsatz lu, copie → null : la ligne reste « nicht gelesen », jamais 0", () => {
    expect(verlustEinheitenAus(V, null)).toBe(null); expect(verlustEinheitenAus([], {})).toBe(null); expect(verlustEinheitenAus([{ id: "z" }], {})).toBe(null);
    expect(verlustTafelBild(Q)).toBe(null); expect(verlustTafelBild({ ...Q, kopie: true, verlustEinheiten: [] })).toBe(null); expect(verlustTafelBild(null)).toBe(null);
  });
  it("la clé : « an » strict, avec le moteur et les données réelles", () => {
    karte({ [KORR]: "an", [K]: "an", [ECHT]: "an" }); expect(tafelVerlustAn()).toBe(true);
    for (const c of [{}, { [K]: "an", [ECHT]: "an" }, { [K]: "an", [KORR]: "an" }, { [K]: "AN", [KORR]: "an", [ECHT]: "an" }, { [KORR]: "an", [ECHT]: "an" }]) { karte(c); expect(tafelVerlustAn()).toBe(false); }
  });
});
