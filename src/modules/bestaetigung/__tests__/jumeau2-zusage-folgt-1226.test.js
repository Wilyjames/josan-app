// JUMEAU-2 26.12.2026 — planung:zusage_folgt_1226 : le oui suit la personne, qui sort du plan l'apprend une seule fois.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schonGesagt, zusageFolgtSetzen, zusagenAbgleich, zusagenErledigen, zusagenLesen, zusagenUmhaengen } from "../zusageFolgt1226.js";
import { CONF2_KEY } from "../repository.js";
import { zusagenUmzug } from "../zusagenUmzug1226.js";
import { sGet, sSet } from "../../../lib/storage.js";
import { planAnAlleSenden } from "../../einsatzsteuerung/planSenden.js";

const TAG = "21.12-27.12.26", MA = [{ id: "ma-1", name: "Alba Testmann" }, { id: "ma-2", name: "Cleo Musterfeld" }];
const zelle = (n, id) => ({ gemeldet: n || "", maId: id || "" });
const zeile = (d, z) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? z : zelle())) });
const kasten = (titel, uhr, d, pers) => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, () => ({ uhrzeit: uhr })), pers: pers.map((z) => zeile(d, z)) });
const woche = (...blocks) => ({ tag: TAG, monday: "2026-12-21", blocks });
const ja = (o = {}) => ({ st: "bestaetigt", ts: "2026-12-18T08:00:00Z", v: "x", snap: { d: "2026-12-23", u: "07:00-15:00", b: "Lager Nord", t: "", f: "" }, ...o });
const c2 = (wer, sk, e = ja()) => ({ [`${TAG}_${wer}`]: { schichten: { [sk]: e }, gedeckt: { am: "x", schluessel: [sk] } } });
const alba = zelle("Alba Testmann", "ma-1"), heute = "2026-12-22";
const abgleich = (week, conf2, h = heute) => zusagenAbgleich({ week, conf2, mitarbeiter: MA, heute: h });

beforeEach(() => zusageFolgtSetzen(true)); afterEach(() => zusageFolgtSetzen(null));

describe("der Abgleich", () => {
  it("Platz unverändert : nichts", () => expect(abgleich(woche(kasten("Lager Nord", "07:00-15:00", 2, [alba])), c2("alba testmann", "b0:t2:p0"))).toEqual({ folgt: [], weg: [] }));
  it("nur der Platz ist neu : die Zusage folgt, auch in der Vergangenheit", () => {
    const l = abgleich(woche(kasten("Lager Nord", "07:00 - 15:00", 2, [zelle("Cleo Musterfeld", "ma-2"), alba])), c2("alba testmann", "b0:t2:p0"), "2026-12-26");
    expect(l.weg).toEqual([]); expect(l.folgt).toMatchObject([{ von: "b0:t2:p0", nach: "b0:t2:p1", name: "Alba Testmann" }]);
  });
  it("andere Uhrzeit oder Baustelle : folgt nicht und ist nicht weg", () => {
    for (const k of [kasten("Lager Nord", "09:00-17:00", 2, [zelle(), alba]), kasten("Halle Süd", "07:00-15:00", 2, [zelle(), alba])]) expect(abgleich(woche(k), c2("ma-1", "b0:t2:p0"))).toEqual({ folgt: [], weg: [] });
  });
  it("neuer Platz schon beantwortet : die Antwort bleibt", () => {
    const conf2 = c2("ma-1", "b0:t2:p0"); conf2[`${TAG}_ma-1`].schichten["b0:t2:p1"] = { st: "abgelehnt", ts: "y" };
    expect(abgleich(woche(kasten("Lager Nord", "07:00-15:00", 2, [zelle(), alba])), conf2).folgt).toEqual([]);
  });
  it("gar nicht mehr da : weg, aber nur ab heute, und zwei gleiche Namen werden nicht geraten", () => {
    const w = woche(kasten("Lager Nord", "07:00-15:00", 2, [zelle("Cleo Musterfeld", "ma-2")])), conf2 = c2("alba testmann", "b0:t2:p0");
    expect(abgleich(w, conf2).weg).toMatchObject([{ name: "Alba Testmann", maId: "ma-1", d: 2 }]);
    expect(abgleich(w, conf2, "2026-12-24").weg).toEqual([]);
    expect(zusagenAbgleich({ week: w, conf2, mitarbeiter: [...MA, { id: "ma-9", name: "Alba Testmann" }], heute }).weg[0].maId).toBe("");
  });
});

describe("Bescheid genau einmal", () => {
  const w = woche(kasten("Lager Nord", "07:00-15:00", 2, [])), conf2 = c2("ma-1", "b0:t2:p0");
  const avis = { typ: "schicht_entfernt", an: "ma:ma-1", created_at: "2026-12-19T08:00:00Z", ziel: { weekTag: TAG, tag: 2 } };
  it("schon gesagt : nichts mehr ; vor der Zusage gesagt : zählt nicht", async () => {
    expect((await zusagenLesen({ week: w, conf2, mitarbeiter: MA, heute, aviseLesen: async () => [avis] })).weg).toEqual([]);
    expect(schonGesagt([{ ...avis, created_at: "2026-12-01T08:00:00Z" }], TAG, { maId: "ma-1", d: 2, am: ja().ts })).toBe(false);
  });
  it("Hinweise nicht lesbar : keiner geht raus, und es wird gesagt", async () => {
    const l = await zusagenLesen({ week: w, conf2, mitarbeiter: MA, heute, aviseLesen: async () => { throw new Error("x"); } });
    expect(l).toMatchObject({ weg: [], ungelesen: 1 });
  });
  it("der Hinweis nennt Tag, Uhrzeit und Baustelle ; ein Fehler wird genannt", async () => {
    const l = await zusagenLesen({ week: w, conf2, mitarbeiter: MA, heute, aviseLesen: async () => [] }), raus = [];
    expect(await zusagenErledigen({ week: w, wi: 0, l, sende: async (n) => { raus.push(n); } })).toMatchObject({ gesagt: 1, nicht: [] });
    expect(raus[0]).toMatchObject({ an: "ma:ma-1", typ: "schicht_entfernt" }); expect(raus[0].text).toContain("07:00-15:00 · Lager Nord");
    expect((await zusagenErledigen({ week: w, wi: 0, l, sende: async () => { throw new Error("x"); } })).nicht).toEqual(["Alba Testmann"]);
  });
  it("AUS : nichts gelesen", async () => { zusageFolgtSetzen(false); const lesen = vi.fn(); expect(await zusagenLesen({ week: w, lesen })).toBe(null); expect(lesen).not.toHaveBeenCalled(); });
});

describe("die Zusage zieht um", () => {
  const f = { wk: `${TAG}_ma-1`, von: "b0:t2:p0", nach: "b1:t2:p3", name: "Alba Testmann" };
  it("Inhalt gleich, Deckung mit ; inzwischen beantwortet : unberührt", () => {
    const r = zusagenUmhaengen(c2("ma-1", f.von), [f], "jetzt"), e = r.conf2[f.wk];
    expect(r.zahl).toBe(1); expect(e.schichten[f.von]).toBeUndefined(); expect(e.schichten[f.nach]).toMatchObject({ st: "bestaetigt", v: "x", ts: ja().ts }); expect(e.gedeckt.schluessel).toEqual([f.nach]);
    expect(zusagenUmhaengen(c2("ma-1", f.von, { st: "abgelehnt" }), [f], "jetzt").zahl).toBe(0);
  });
  it("Magazin : hin und zurück", async () => {
    await sSet(CONF2_KEY, c2("ma-1", f.von));
    expect(await zusagenUmzug.zusagenFolgen(TAG, [f])).toBe(1);
    expect(Object.keys((await sGet(CONF2_KEY, {}))[f.wk].schichten)).toEqual([f.nach]);
    expect(await zusagenUmzug.zusagenFolgen(TAG, [{ ...f, von: f.nach, nach: f.von }])).toBe(1);
    expect(Object.keys((await sGet(CONF2_KEY, {}))[f.wk].schichten)).toEqual([f.von]);
  });
});

it("Nachgetragenes zurück : die Antwort von vorher oder keine ; eine neuere Antwort bleibt", async () => {
  const wk = `${TAG}_ma-1`, neu = ja({ ts: "neu" }); await sSet(CONF2_KEY, { [wk]: { schichten: { "b0:t2:p0": neu, "b0:t3:p0": neu, "b0:t4:p0": ja({ ts: "später" }) }, gedeckt: { schluessel: ["b0:t2:p0", "b0:t3:p0"] } } });
  const posten = [{ wk, sk: "b0:t2:p0", ts: "neu", alt: null }, { wk, sk: "b0:t3:p0", ts: "neu", alt: { st: "pendeln", ts: "alt" } }, { wk, sk: "b0:t4:p0", ts: "neu", alt: null }];
  await expect(zusagenUmzug.antwortenZuruecksetzen(TAG, posten, "")).rejects.toThrow("Grund");
  expect(await zusagenUmzug.antwortenZuruecksetzen(TAG, posten, "Test")).toEqual({ anzahl: 2, nicht: 1 });
  const e = (await sGet(CONF2_KEY, {}))[wk]; expect(Object.keys(e.schichten)).toEqual(["b0:t3:p0", "b0:t4:p0"]); expect(e.schichten["b0:t3:p0"].st).toBe("pendeln"); expect(e.gedeckt.schluessel).toEqual(["b0:t3:p0"]);
});

it("« Plan senden » nennt, wer herausfällt ; Nein : nichts passiert", async () => {
  await sSet(CONF2_KEY, { "02.12-08.12.30_ma-1": { schichten: { "b0:t2:p0": ja({ snap: { d: "", u: "07:00-15:00", b: "Lager Nord" } }) } } });
  const week = { ...woche(kasten("Lager Nord", "07:00-15:00", 2, [])), tag: "02.12-08.12.30", monday: "2030-12-02" }; let q = null;
  const r = await planAnAlleSenden({ week, wi: 0, hinweise: {}, stammdaten: { mitarbeiter: MA }, wochen: [], eins: [], setMsgs: vi.fn(), setWaState: vi.fn(), toast: () => {}, nurNeue: true, waState: {}, statusMap: new Map(), antraege: [], freigaben: {}, bestaetigen: async (x) => { q = x; return false; } });
  expect(r).toBe(false); expect(q.details).toContain("Alba Testmann");
});
