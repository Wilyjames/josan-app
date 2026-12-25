// JUMEAU-1 (24.12.2026) · Tankbeleg und Leistungsnachweis anfordern, im Demo-Speicher: genau die gezeigten Dinge, eine Glocke je Person, zurück. Erfundene Personen.
import { describe, it, expect, beforeEach, vi } from "vitest";
import * as store from "../../../storage.js";
import { ausfuehren, tuerenSetzen, zuruecknehmen, wissenLesen } from "../ausfuehren.js";
import { lnWissenSetzen } from "../u-erinnern.js";
import { knoepfeFuer, loesungenSetzen } from "../register.js";
import { stelleVon } from "../u-erinnern-tueren.js";
import { glockeVon, stuecke } from "../erinnern.js";
import { emptyBlock } from "../../../woche.js";
import { lnKey } from "../../../../modules/ln/logic.js"; import { sidFuer } from "../../../schichtId.js";

const G = vi.hoisted(() => ({ gesendet: [], weg: [], rpc: null, rufe: [] }));
vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: async (n, a) => { G.rufe.push([n, a]); return G.rpc ? G.rpc(n, a) : { data: null, error: { code: "PGRST202", message: "weg" }, status: 404 }; }, auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../../../modules/notifications/repository.js", () => ({ notificationsRepository: { sende: async (n) => { G.gesendet.push(n); return n; }, zurueckziehen: async (id) => { G.weg.push(id); return { entfernt: 1 }; }, zurueckziehenAlle: async (l) => { G.weg.push(...l); return { entfernt: l.length }; } } }));
const M = new Map(), JETZT = new Date("2026-12-24T11:00:00Z");
const beleg = (i, maId, name) => [{ id: `a${i}`, maId, name, status: "genehmigt", schichtDatum: "2026-12-10", createdAt: "2026-12-09T08:00:00Z" }, { id: `t${i}`, anfrageId: `a${i}`, betrag: 40 + i, gesendetAm: "2026-12-09T09:00:00Z" }, { id: `b${i}`, transaktionId: `t${i}`, status: "fehlt", betragGesendet: 40 + i, erinnerungsStufe: 1 }];
const block = emptyBlock(); block.titles = Array(7).fill("Probe Nord"); for (const d of [0, 1]) block.days[d] = { ...block.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde" };
block.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ abgerechnet: "", auto: "", gemeldet: d < 2 ? "Probe Eins" : "", funktion: d < 2 ? "150 Sakra" : "" })) }, { perDay: Array.from({ length: 7 }, (_, d) => ({ abgerechnet: "", auto: "", gemeldet: d < 2 ? "Probe Zwei" : "", funktion: d < 2 ? "100 SIPO" : "" })) }];
const TAG = "14.12-20.12.26", WOCHE = { tag: TAG, monday: new Date(2026, 11, 14), blocks: [block] };
vi.mock("../../../../data/repositories/planung.js", () => ({ planungRepository: { listWeeks: async () => ["07.12-13.12.26", "14.12-20.12.26"] }, wochenLesen: async (t) => { G.wochen = t; return [G.woche]; } }));
vi.mock("../../../lohnsaetze.js", async (o) => ({ ...(await o()), stammdatenLesen: async () => ({ mitarbeiter: [{ id: "m1", name: "Probe Eins" }, { id: "m2", name: "Probe Zwei" }] }) }));

beforeEach(() => {
  loesungenSetzen(null); tuerenSetzen(null); G.gesendet = []; G.weg = []; G.rufe = []; G.rpc = null; G.woche = WOCHE; M.clear();
  const l = [beleg(1, "m1", "Probe Eins"), beleg(2, "m1", "Probe Eins"), beleg(3, "m2", "Probe Zwei")]; l[2][2].status = "eingereicht";
  M.set("state:fuelreq", { anfragen: l.map((x) => x[0]), transaktionen: l.map((x) => x[1]), belege: l.map((x) => x[2]) }); M.set("state:ln", { [lnKey(TAG, 0, 1)]: {} });
  vi.spyOn(store, "sGet").mockImplementation(async (k, fb) => (M.has(k) ? structuredClone(M.get(k)) : fb)); vi.spyOn(store, "sSet").mockImplementation(async (k, v) => { M.set(k, structuredClone(v)); return true; });
});
const K = { drole: "kraftstoff", name: "Test Kraft", jetzt: JETZT }, LNB = { drole: "lnb", name: "Test Lea", jetzt: JETZT };
const D = ["a1", "a2", "a3", "a9"].map((x) => ({ id: `anfrage:${x}`, namen: [x === "a3" ? "Probe Zwei" : "Probe Eins"] }));

describe("Tankbeleg anfordern", () => {
  it("der Knopf nennt die Personen, die Zeile sagt « Erinnern »", () => { const { knoepfe, zeilen } = knoepfeFuer("beleg", D, K); expect(knoepfe[0]).toMatchObject({ id: "beleg-erinnern", haupt: true, knopf: "2 Personen jetzt erinnern" }); expect(zeilen["anfrage:a1"][0]).toMatchObject({ id: "beleg-erinnern", kurz: "Erinnern", knopf: "Probe Eins jetzt erinnern" }); });
  it("eine Person mit zwei Belegen bekommt EINE Glocke, die beide nennt ; was da ist, bleibt ; die Mahnstufe steigt nicht ; zurück", async () => {
    const r = await ausfuehren({ ursache: "beleg", loesung: "beleg-erinnern", dinge: D, wer: K });
    expect(r.getan).toEqual(["anfrage:a1", "anfrage:a2"]); expect(r.nicht.map((x) => x[0]).sort()).toEqual(["anfrage:a3", "anfrage:a9"]); expect(G.gesendet).toHaveLength(1);
    expect(G.gesendet[0]).toMatchObject({ an: "ma:m1", typ: "tankbeleg_fehlt", titel: "2 Tankbelege fehlen" }); expect(G.gesendet[0].text).toMatch(/^Bitte Foto und Betrag einreichen:\n• 41,00 € vom 10\.12\.2026\n• 42,00 €/); expect(r.text).toBe("Probe Eins erinnert, 12:00");
    expect(M.get("state:fuelreq").belege.every((b) => b.erinnerungsStufe === 1)).toBe(true);
    const z = await zuruecknehmen(r.zurueck, r.getan, K); expect(z).toMatchObject({ ok: true, zurueckgenommen: true }); expect(G.weg).toEqual([G.gesendet[0].id]);
  });
});
describe("Leistungsnachweis anfordern", () => {
  const L = [{ id: "ln:2026-12-14:0-0" }, { id: "ln:2026-12-14:0-1" }, { id: "ln:2026-12-14:0-6" }];
  it("zwei Tage einer Baustelle : eine Anforderung, eine Glocke an die Sakra, ihre Tage darin ; zurück schließt die Anforderung", async () => {
    const r = await ausfuehren({ ursache: "ln", loesung: "ln-erinnern", dinge: L, wer: LNB });
        expect(r.nicht.map((x) => x[0])).toEqual(["ln:2026-12-14:0-6"]); expect(r.getan).toEqual(["ln:2026-12-14:0-0", "ln:2026-12-14:0-1"]); expect(G.wochen).toEqual([TAG]);
    expect(G.gesendet.map((g) => [g.an, g.titel])).toEqual([["ma:m1", "2 Leistungsnachweise fehlen"]]); expect(G.gesendet[0].text).toContain("• Probe Nord, 14.12.2026\n• Probe Nord, 15.12.2026");
    const a = M.get("state:lnanfragen"); expect(a).toHaveLength(1); expect(a[0]).toMatchObject({ status: "offen", titel: "Probe Nord", empfaenger: [{ id: "m1", name: "Probe Eins" }] });
    await zuruecknehmen(r.zurueck, r.getan, LNB); expect(M.get("state:lnanfragen")[0].status).toBe("erledigt");
  });
  it("der Knopf nennt die Personen, die wirklich eine Nachricht bekommen ; was keinen Nachweis mehr braucht, zählt nicht mit", async () => {
    const dinge = ["ln:2026-12-14:0-0", "ln:2026-12-14:0-1", "ln:2026-12-14:0-6"].map((id) => ({ id, leute: ["m1", "m2", "m3"] })); expect(await wissenLesen({ ursache: "ln", dinge, wer: LNB })).toBe(true);
    const k = knoepfeFuer("ln", dinge, LNB).knoepfe[0]; expect(k).toMatchObject({ id: "ln-erinnern", knopf: "Probe Eins jetzt erinnern", n: 2 }); lnWissenSetzen(Object.fromEntries(dinge.map((d) => [d.id, null])));
  });
  it("die ganze Woche einer Baustelle : ein Ding, alle fehlenden Tage in einer Zeile", async () => { const r = await ausfuehren({ ursache: "ln", loesung: "ln-erinnern", dinge: [{ id: "ln-woche:2026-12-14:0:Probe Nord" }], wer: LNB }); expect(r.getan).toHaveLength(1); expect(G.gesendet[0]).toMatchObject({ titel: "Leistungsnachweis fehlt" }); expect(G.gesendet[0].text).toContain("• Probe Nord, 14.12.2026, 15.12.2026"); });
  it("zurückgegeben : die Person, die ihn geschickt hat, bekommt den Grund ; ausgefüllt : nur die Unterschrift, ohne neue Anforderung ; läuft schon eine : noch einmal (JUMEAU-3, 25.12.)", async () => {
    const D0 = "ln:2026-12-14:0-0", druck = (dinge) => ausfuehren({ ursache: "ln", loesung: "ln-erinnern", dinge, wer: LNB });
    M.set("state:ln", { [lnKey(TAG, 0, 0)]: { st: "abgelehnt", motiv: "Unterschrift fehlt", note: "Seite 2", grundId: "unterschrift_fehlt", wer: "Probe Zwei", quelle: "mitarbeiter", ts: "2026-12-14T16:00:00Z" } });
    const r = await druck([{ id: D0, grund: "Abgelehnt: Unterschrift fehlt" }]); expect(r.getan).toEqual([D0]); expect(G.gesendet).toHaveLength(1); expect(G.gesendet[0]).toMatchObject({ an: "ma:m2", titel: "Leistungsnachweis korrigieren" }); expect(G.gesendet[0].text).toContain("• Probe Nord, 14.12.2026 (zurückgegeben: Unterschrift fehlt, Seite 2)");
    const a = M.get("state:lnanfragen")[0]; G.gesendet = []; const n = await druck([{ id: `lnanfrage:${a.id}`, grund: "Angefordert am 24.12.2026, noch nicht erinnert." }]); expect(n.getan).toEqual([`lnanfrage:${a.id}`]); expect(G.gesendet.length).toBeGreaterThan(0); expect((await druck([{ id: "lnanfrage:weg" }])).nicht[0][1]).toContain("gibt es nicht mehr");
    M.set("state:ln", {}); M.set("state:lnanfragen", []); const sid = sidFuer(WOCHE.blocks[0].days[0].sid, TAG, 0, 0); M.set("state:dokumente", [{ id: "d1", wurzel: "d1", version: 1, vorlage: "LNW-FWD", zustand: "vorbereitet", sids: [sid], unterschriften: [], zuErgaenzen: [] }]); G.gesendet = [];
    const u = await druck([{ id: D0, grund: "Leistungsnachweis wartet auf die Unterschrift." }]); expect(u.getan, u.text).toEqual([D0]); expect(G.gesendet[0]).toMatchObject({ an: "ma:m1", typ: "ln_unterschrift_angefordert", ziel: { tab: "heute" } }); expect(M.get("state:lnanfragen")).toEqual([]);
  });
  it("die Kennung ohne Montag meint die laufende Woche", () => { expect(stelleVon("ln:3-2", JETZT)).toEqual({ montag: "2026-12-21", bi: 3, d: 2 }); expect(stelleVon("anfrage:1")).toBe(null); });
});
describe("Die Glocke", () => { it("mehr als zwölf : gekürzt, die Zahl stimmt", () => { const g = glockeVon({ titel: "X", titel_mehr: "{n} X", kopf: "Bitte:" }, Array.from({ length: 14 }, (_, i) => ({ text: `z${i}` }))); expect(g.titel).toBe("14 X"); expect(g.text).toMatch(/z11\nund 2 weitere$/); }); });
describe("Mit der Tür des Servers (Z1)", () => {
  it("eine Meldung je Person, wer gerade schon erinnert hat, wer kein Konto hat ; zurück mit demselben Lauf", async () => {
    G.rpc = (n, a) => (n === "zwilling_erinnern_1224" ? { data: { lauf: a.p_lauf, am: "2026-12-24T22:12:00Z", von: "Test", personen: 1, erinnert: ["anfrage:a1"], nicht: [["anfrage:a2", "gerade_erinnert", "2026-12-24T22:11:30Z", "Probe Büro"]], ohne_konto: ["ma:m1"] } } : { data: { zurueck: 1, schon_gelesen: 1 } });
    const r = await ausfuehren({ ursache: "beleg", loesung: "beleg-erinnern", dinge: D, wer: K }); expect(G.gesendet).toEqual([]); expect(G.rufe[0][1].p_dinge[0]).toEqual({ ding: "anfrage:a1", an: "ma:m1", text: "41,00 € vom 10.12.2026", glocke: "beleg-fehlt:b1" });
    expect(r.getan).toEqual(["anfrage:a1"]); expect(r.text).toBe("Probe Eins erinnert, 23:12"); expect(r.hinweis).toContain("Ohne Zugang zur App."); expect(r.nicht.find((x) => x[0] === "anfrage:a2")[1]).toBe("Probe Büro hat gerade erinnert, 23:11.");
    expect((await zuruecknehmen(r.zurueck, r.getan, K)).text).toContain("1 Person hatte sie schon gelesen"); expect(G.rufe[1]).toEqual(["zwilling_erinnern_zurueck_1224", { p_lauf: G.rufe[0][1].p_lauf }]);
  });
  it("mehr als 500 Zeilen : in Stücken, keine Person geteilt", () => { const l = Array.from({ length: 1200 }, (_, i) => ({ ding: `d${i}`, an: `ma:${Math.floor(i / 7)}` })), s = stuecke(l); expect(s.every((x) => x.length <= 500)).toBe(true); expect(s.flat()).toHaveLength(1200); const wo = new Map(); s.forEach((x, k) => x.forEach((z) => { expect(wo.get(z.an) ?? k).toBe(k); wo.set(z.an, k); })); });
});
