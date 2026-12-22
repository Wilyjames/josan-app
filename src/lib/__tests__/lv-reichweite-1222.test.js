// C2-KONZEPT-RESTE P1 (22.12.2026, concept 4.2) — la portée des alarmes LV sur les Schichten prévues, et UN constat par cause
// dans le sens LV-Wächter. Cloches et règles RÉELLES (lvAlarme, lvVerbrauch, weekEinsaetze, einsatzProjektLos). Données inventées.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { lvReichweite, lvReichweiteAn, reichweiteText, mitReichweite, reichweiteMerken, reichweiteGemerkt, LV_REICHWEITE_SCHALTER } from "../lvReichweite1222.js";
import { lvUrsachen } from "../lvUrsache1220.js";
import { weekEinsaetze, geplanteSchicht } from "../woche.js";
import { dayDate, isoDay } from "../dates.js";
import { einsatzProjektLos } from "../../modules/projekte/einsatzProjekt.js";
import { lvAlarme } from "../../modules/projekte/lvLose.js";
import { lvUrsacheKonstate, lvWaechterAusCockpit } from "../../modules/projekte/lvWaechterSinn1214.js";
import { LV_WAECHTER_SCHALTER } from "../../modules/zwillingZustand/conceptLvWaechter1214.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const lies = (p) => fs.readFileSync(path.resolve(__dirname, "../../..", p), "utf8");
const HEUTE = "2026-12-22";
const REGELN = { weekEinsaetze, geplanteSchicht, einsatzProjektLos, tagIso: (m, d) => isoDay(dayDate(m, d)) };
const kasten = (titel, tage) => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, (_, d) => tage[d] || {}),
  pers: ["Anna Eins", "Ben Zwei"].map((gemeldet) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage[d] ? { funktion: "SAKRA", gemeldet } : {})) })) });
const D = (pnr, x = {}) => ({ uhrzeit: "07:00-15:00", kunde: "K", pnr, status: "", ...x });
const W1 = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [
  kasten("Nord", { 0: D("P-100"), 2: D("P-100"), 4: D("P-100") }),        // lundi passé : hors portée
  kasten("Süd", { 3: D("P-100", { status: "Storniert" }) }),
  kasten("Ost", { 3: D("P-101", { uhrzeit: "" }) }),
  kasten("West", { 5: D("P-DOPPELT") })] };
const ALT = { tag: "07.12-13.12.26", monday: "2026-12-07", blocks: [kasten("Nord", { 1: D("P-100") })] };
const los = (id, projektNr, menge, nr) => ({ id, projektNr, titel: id, zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
  positionen: [{ nr: "01", kurztext: "[h] Einsatz", preis: 20, mengeLV: 1000, mengeNT: 0 }], abrufe: [{ rechnungNr: nr, mengen: { "01": menge } }], rechnungsSchluessel: [] });
const P = [{ id: "pj", titel: "Muster", lose: [los("los_A", "P-100", 900, "RE-1"), los("los_B", "P-101", 800, "RE-7")] }, { id: "pk", titel: "Beispiel", lose: [los("los_C", "P-DOPPELT", 0, "RE-9"), los("los_D", "P-DOPPELT", 0, "RE-9")] }];
const reg = [{ nr: "RE-1", anr: "P-100", netto: 18000, von: "2027-01-01" }, { nr: "RE-7", anr: "P-101", netto: 16000, von: "2027-01-01" }];
const zuordnung = { a: { nr: "RE-1", bestaetigt: true }, b: { nr: "RE-7", bestaetigt: true } };
const { meldungen } = lvAlarme(P, { reg, zuordnung });
const karte = lvReichweite({ weeks: [ALT, W1, null], projekte: P, heute: HEUTE }, REGELN);

beforeEach(() => _readFromFuerBank({ [LV_WAECHTER_SCHALTER]: "an", [LV_REICHWEITE_SCHALTER]: "an" }));
afterEach(() => { _readFromFuerBank(null); reichweiteMerken(null); });

describe("la portée", () => {
  it("à partir d'aujourd'hui, sans l'annulé ni le passé ; deux Lose possibles : comptée à part", () => {
    const a = karte.get("pj:los_A");
    expect([a.schichten, a.von, a.bis]).toEqual([2, "2026-12-23", "2026-12-25"]);
    expect(a.minuten).toBeGreaterThan(0);
    expect(karte.get("pj:los_B")).toMatchObject({ schichten: 1, minuten: 0, ohneZeit: 2 });
    expect(karte.get("pk:los_C")).toMatchObject({ schichten: 0, unklar: 1 });
    expect(karte.get("pj:gesamt")).toMatchObject({ schichten: 3, unklar: 0 }); expect(karte.get("pk:gesamt")).toMatchObject({ schichten: 0, unklar: 1 });
  });
  it("les phrases ; non lu n'est jamais 0", () => {
    expect(reichweiteText(karte, "pj:los_A")).toMatch(/^betrifft 2 geplante Schichten \([\d,]+ Std\.\) vom 23\.12\.2026 bis 25\.12\.2026$/);
    expect(reichweiteText(karte, "pj:los_B")).toBe("betrifft 1 geplante Schicht (ohne Uhrzeit) am 24.12.2026");
    expect(reichweiteText(karte, "pk:los_C")).toBe("keine geplante Schicht sicher betroffen · 1 weitere ohne eindeutiges Los");
    expect(reichweiteText(null, "pj:los_A")).toBe("geplante Schichten: nicht gelesen");
    for (const p of [{ projekte: P, heute: HEUTE }, { weeks: [], heute: HEUTE }, { weeks: [], projekte: P }]) expect(lvReichweite(p, REGELN)).toBe(null);
  });
  it("les faits de la file : la portée au bout du grund, rien d'autre ne change", () => {
    const f = lvUrsachen(meldungen, P), m = mitReichweite(f, karte);
    expect(m.map(({ grund: _g, ...x }) => x)).toEqual(f.map(({ grund: _g, ...x }) => x));
    m.forEach((x, i) => expect(x.grund.startsWith(f[i].grund + " · ")).toBe(true));
    expect(mitReichweite([{ id: "anders:1", name: "B" }], karte)).toEqual([{ id: "anders:1", name: "B" }]);
    expect(mitReichweite(undefined, karte)).toBeUndefined(); expect(mitReichweite(null, karte)).toBe(null);
  });
});

describe("le sens LV-Wächter", () => {
  const d = { projekte: P, reg, zuordnung, nachtraege: [] };
  const jetzt = new Date(`${HEUTE}T10:00:00Z`);
  it("AN : un constat par cause, total et étages réunis, portée dite ; ids recevables ; ni montant ni nom de Mitarbeiter", () => {
    _readFromFuerBank({ [LV_WAECHTER_SCHALTER]: "an" });
    const gestern = lvWaechterAusCockpit(d, jetzt);
    _readFromFuerBank({ [LV_WAECHTER_SCHALTER]: "an", [LV_REICHWEITE_SCHALTER]: "an" });
    reichweiteMerken(karte);
    const k = lvWaechterAusCockpit(d, jetzt);
    expect(k.map((x) => x.id)).toHaveLength(lvUrsachen(meldungen, P).length);
    expect(k.length).toBeLessThan(gestern.length);
    for (const x of k) {
      expect(x.id).toMatch(/^los:[0-9a-f]{8,}:ursache$/);
      expect(x).toMatchObject({ regel: "lv_waechter", objekt_art: "projekt", katalog_id: "639043d34e", frist: "2026-12-29", inhaber: ["chefin", "projektmanager"] });
      expect(x.objekt_ref).toBe(gestern[0].objekt_ref);
    }
    const a = k.find((x) => /P-100/.test(x.titel));
    expect(a.daten.text).toMatch(/einer Ursache · betrifft 2 geplante Schichten/); expect(a.daten.stunden).toBeGreaterThan(0); expect(a.daten.anzahl).toBeGreaterThan(1);
    expect(JSON.stringify(k)).not.toMatch(/€|EUR|\d+,\d{2}|Anna|Ben Zwei/);
  });
  it("Wochenplan pas encore lu : « nicht gelesen », pas de stunden ; total seul : reste un constat ; clé du sens AUS : null", () => {
    expect(reichweiteGemerkt()).toBe(null);
    const k = lvWaechterAusCockpit(d, jetzt);
    expect(k[0].daten.text).toContain("geplante Schichten: nicht gelesen"); expect(k[0].daten).not.toHaveProperty("stunden");
    const nur = lvUrsacheKonstate([{ id: "lv-alarm:pj:gesamt:ueber:chefin", an: "dispo:chefin", titel: "Muster: Gesamtsumme überschritten", prioritaet: "kritisch" }], P, HEUTE, null);
    expect(nur).toHaveLength(1); expect(nur[0]).toMatchObject({ schwere: "orange", daten: { los: "gesamt", stand: "ueber", anzahl: 1 } });
    _readFromFuerBank({ [LV_REICHWEITE_SCHALTER]: "an" }); expect(lvUrsacheKonstate(meldungen, P, HEUTE)).toBe(null);
  });
  it("aucune alarme : liste vide, le constat d'hier se ferme", () => { expect(lvUrsacheKonstate([], P, HEUTE)).toEqual([]); });
});

describe("la clé et le branchement", () => {
  it("seul « an » allume ; le hook ne calcule rien sans elle ; module pur", () => {
    expect(lvReichweiteAn({ [LV_REICHWEITE_SCHALTER]: "an" })).toBe(true);
    for (const k of [undefined, null, {}, "an", { [LV_REICHWEITE_SCHALTER]: "AN" }, { [LV_REICHWEITE_SCHALTER]: true }]) expect(lvReichweiteAn(k)).toBe(false);
    expect(lies("src/hooks/useC2Quellen.js")).toContain("if (lvUrsacheAn(lvKarte()) && lvReichweiteAn(lvKarte())) {");
    const s = lies("src/lib/lvReichweite1222.js");
    expect(s).not.toMatch(/^\s*import\s/m); expect(s).not.toMatch(/Date\.now|new Date|fetch\(|localStorage|supabase/);
  });
});
