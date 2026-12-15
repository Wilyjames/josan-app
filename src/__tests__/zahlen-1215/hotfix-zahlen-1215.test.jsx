// ============================================================
//  Z · ZAHLEN 1215 — clé hotfix:zahlen_1215 (fiche docs/schalter/hotfix-zahlen-1215.md).
//   ① AUS (absente, « aus », « AN », « true », « », « ein ») : les scènes de _aus-szenen.js redonnent à l'octet l'empreinte
//      prise sur la base 2cfbe7e8a3 (fixtures/hotfix-zahlen-1215-aus.json) — Lexoffice « Vor dem Senden prüfen » (4
//      montants), Kalender du Digitaler Zwilling (4 mois), Lage du Leitstand (page, héros, stundenKlar) ;
//   ② AN, Lexoffice : « vorher » par euro() de lib/format.js (« 1.234,50 € »), « — » sans montant lisible ;
//   ③ AN, Kalender : « Stunden » = nicht gemessen sans aucune heure saisie (jamais « 0 h »), « mindestens x Std. » en partie ;
//   ④ AN, Lage : le goulot choisi par le Soll se dit « liegt am weitesten unter seinem Soll: − 107,2 Std. » (pas « verliert
//      die meisten Stunden: − 40 », faux : Bestätigt perd 67,2) ; les tuiles gardent la décimale (« 107,2 Stunden ») ;
//   ⑤ le module ne lève jamais et ne lit que sa clé.
//  Horloge figée (15.12.2026, 10:00 Berlin), UTC et Europe/Berlin. DONNÉES INVENTÉES. Aucun appel à Lexoffice (supabase
//  simulé), aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";

vi.mock("../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: null }) } }));

const SCHALTER = "hotfix:zahlen_1215";
const AUS = [undefined, "aus", "AN", "true", "", "ein"];
const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/zahlen-1215/fixtures/hotfix-zahlen-1215-aus.json"), "utf8"));
let M, S, GRUND;

async function karte(extra) {
  const k = { ...GRUND, ...extra };
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}
const vorher = (html) => [...html.matchAll(/vorher: ([^<]*)</g)].map((m) => m[1]);
const stundenWert = (j) => JSON.parse(j).zahlen.find((z) => z.key === "stunden").wert;
const text = (html) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/ /g, " ").replace(/\s+/g, " ");

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T09:00:00.000Z"));
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k),
    key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  M = await import("./_messen.js");
  S = await import("./_aus-szenen.js");
  GRUND = { ...M.KARTEN.train };
  delete GRUND[SCHALTER];
});
afterAll(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("hotfix:zahlen_1215 ① AUS = la base 2cfbe7e8a3, à l'octet", () => {
  it("l'empreinte a été prise sur la base, scène par scène", () => {
    expect(BASIS.basis).toBe("2cfbe7e8a3");
    expect(Object.keys(BASIS.szenen).sort()).toEqual([...Object.keys(S.FAELLE).map((n) => `blatt_${n}`), ...Object.keys(S.KZ).map((n) => `kalender_${n}`), "lage_held", "lage_seite", "lage_stundenKlar"].sort());
  }, 120000);
  for (const w of AUS) {
    it(`clé ${JSON.stringify(w)} → chaque scène = son md5 de la base`, async () => {
      await karte(w === undefined ? {} : { [SCHALTER]: w });
      const a = await S.alle();
      for (const [n, v] of Object.entries(a)) expect({ md5: S.md5(v), laenge: v.length }, `${n} ${String(w)}`).toEqual(BASIS.szenen[n]);
    }, 120000);
  }
});

describe("hotfix:zahlen_1215 AN", () => {
  it("② Lexoffice : « vorher » par euro() ; « — » sans montant", async () => {
    await karte({ [SCHALTER]: "an" });
    const x = await S.blatt();
    expect(vorher(x.blatt_gewoehnlich)).toEqual(["60,00 €", "9,58 €"]);
    expect(vorher(x.blatt_tausend)).toEqual(["1.234,50 €", "197,11 €"]);
    expect(vorher(x.blatt_leer)).toEqual(["—", "—"]);
    const { euro } = await import("../../lib/format.js");
    expect(vorher(x.blatt_tausend)[0]).toBe(euro(1234.5));
    await karte({});
    const aus = await S.blatt();
    expect(vorher(aus.blatt_tausend)).toEqual(["1234,50 €", "197,11 €"]);
    expect(vorher(aus.blatt_leer)).toEqual([" €", " €"]);
  }, 120000);
  it("③ Kalender : « nicht gemessen » sans heure ; « mindestens » en partie ; seule la tuile Stunden change", async () => {
    await karte({ [SCHALTER]: "an" });
    const x = await S.kalender();
    expect(stundenWert(x.kalender_ohneZeit)).toBe(null);
    expect(stundenWert(x.kalender_teilweise)).toBe("mindestens 32 Std.");
    expect(stundenWert(x.kalender_voll)).toBe("31,5 Std.");
    expect(JSON.parse(x.kalender_leer).zahlen.find((z) => z.key === "stunden").wert).toBe(null);
    await karte({});
    const ref = await S.kalender();
    expect(stundenWert(ref.kalender_ohneZeit)).toBe("0 h");
    for (const n of Object.keys(x)) {
      const a = JSON.parse(x[n]), b = JSON.parse(ref[n]);
      expect({ ...a, zahlen: a.zahlen.filter((z) => z.key !== "stunden") }, n).toEqual({ ...b, zahlen: b.zahlen.filter((z) => z.key !== "stunden") });
    }
  }, 120000);
  it("④ Lage : « liegt am weitesten unter seinem Soll: − 107,2 Std. » ; « 107,2 Stunden » ; le reste du héros inchangé", async () => {
    await karte({ [SCHALTER]: "an" });
    const x = await S.lage();
    const t = text(x.lage_seite);
    expect(t).toContain("„Durchgeführt“ liegt am weitesten unter seinem Soll: − 107,2 Std.");
    expect(t).not.toContain("verliert die meisten Stunden");
    expect(t).toContain("Fehlende Stunden diese Woche 107,2 Stunden");
    expect(JSON.parse(x.lage_stundenKlar)).toEqual(["—", "0 Stunden", "1 Stunde", "7,3 Stunden", "10 Stunden", "10 Stunden", "107,2 Stunden", "3.016,4 Stunden"]);
    await karte({});
    const aus = await S.lage();
    expect(text(aus.lage_seite)).toContain("„Durchgeführt“ verliert die meisten Stunden: − 40 Std.");
    const { unterSoll, nachSoll, ...rest } = JSON.parse(x.lage_held);
    expect([unterSoll, nachSoll]).toEqual([107.2, true]);
    expect(rest).toEqual(JSON.parse(aus.lage_held));
  }, 120000);
});

describe("hotfix:zahlen_1215 ⑤ le module", () => {
  it("ne lève jamais ; ne lit que sa clé", async () => {
    const K = await import("../../lib/schalterKarte.js");
    const Z = await import("../../lib/hotfixZahlen1215.js");
    expect(Z.HF_ZAHLEN_SCHALTER).toBe(SCHALTER);
    K.schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(Z.zahlenAn()).toBe(false);
    expect(Z.euroVorher("5,00")).toBe("5,00 €");
    expect(Z.teamStunden({ stunden: 0, tageMitZeit: 0, ohneZeit: 3 }, (s) => `${s} h`)).toBe("0 h");
    K.schalterLeserSetzen(() => ({ [SCHALTER]: "an" }));
    expect(Z.zahlenAn()).toBe(true);
    for (const x of [undefined, null, "", "abc", NaN, {}, [], "1.2.3", "–", Infinity]) {
      expect(() => Z.euroVorher(x)).not.toThrow();
      expect(() => Z.teamStunden(x, () => "alt")).not.toThrow();
    }
    expect(Z.teamStunden({ stunden: 0, tageMitZeit: 0, ohneZeit: 3 }, () => "alt")).toBe(null);
    expect(Z.teamStunden(null, () => "alt")).toBe("alt");
    expect(Z.betragZahl("1.234,5")).toBe(1234.5);
    expect(Z.betragZahl("21.5")).toBe(21.5);
    expect(Z.betragZahl("21,50 €")).toBe(21.5);
    expect(Z.betragZahl("sechzig")).toBe(null);
  }, 120000);
});
