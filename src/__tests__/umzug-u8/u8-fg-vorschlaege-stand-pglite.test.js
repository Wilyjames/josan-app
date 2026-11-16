// ============================================================
//  UMZUG Los U8/D8 (31.10.2026) — fahrgemeinschaft_vorschlaege : `stand`
//  ist keine heiße Zeile mehr. Zwei Geräte, zwei VERSCHIEDENE Vorschlag-
//  Gesten gleichzeitig (Schalter schreib_zeile.fahrgemeinschaft_vorschlaege
//  = "ein") → 0 Kollision, 0 Verlust, Stand je Bereich und abgeleiteter
//  Gesamtstand richtig, KV-Kopie = kv_zeilen.
//  Gerät A = das echte Repository (speichern / entfernen) ; Gerät B = ein
//  zweites Konto, das dieselbe Geste über dieselbe Tür schreibt — GENAU
//  zwischen dem Lesen und dem Schreiben von A (die Datenbank hält A's
//  kv_zeilen_setzen an, bis B geschrieben hat : gleichzeitig im Wortsinn).
//  Vorher (stand = jetzt in jeder Geste) : jede dieser Paarungen kollidierte
//  an der Zeile `stand`.  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, zeile, ganz, nachweis, admin, A, B } from "./_zwei-geraete.js";
import { eintragAenderungenNachSpec } from "../../lib/kvEintraege.js";

vi.setConfig({ testTimeout: 180000 });
vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const KEY = "state:fahrgemeinschaft_vorschlaege";
const D = "fahrgemeinschaft_vorschlaege";
const ALT_STAND = "2026-10-01T00:00:00.000Z";
const vor = (datum, bs, ma) => ({ id: `fgv:${datum}:${bs}:${ma}`, datum, baustelle: bs, fahrer: { maId: ma, name: ma },
  mitfahrer: [], kmErsparnis: 12, status: "Vorschlag", ts: datum + "T06:00:00.000Z" });
const START = { vorschlaege: [vor("2026-11-02", "bs-nord", "m1"), vor("2026-11-03", "bs-sued", "m2")], stand: ALT_STAND };

let start, R, U8;
let dazwischen = null;   // B's Geste, die vor A's nächstem kv_zeilen_setzen läuft
beforeAll(async () => {
  ({ start } = await buehne({ domaenen: [D], werte: { [KEY]: START } }));
  const rohDb = G.db;
  G.db = new Proxy(rohDb, { get(t, p) {
    if (p === "query") return async (text, params) => {
      if (dazwischen && /kv_zeilen_setzen/.test(text)) {
        const f = dazwischen; dazwischen = null;
        await t.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: B, role: "authenticated" })]);
        await f(t);
        await t.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: A, role: "authenticated" })]);
      }
      return t.query(text, params);
    };
    const v = t[p]; return typeof v === "function" ? v.bind(t) : v;
  } });
  U8 = await import("../../lib/umzug/u8Domaenen.js");
  R = await import("../../modules/fahrgemeinschaft/repository.js");
}, 600000);
afterAll(abbau);

const teile = () => U8.u8Teile(U8.U8_DOMAENEN.find((d) => d.domaene === D));
async function neu(an) {
  await admin("delete from public.kv_zeilen where schluessel = $1", [KEY]);
  const r = await start(KEY, D, an, START);
  await admin("select public.kv_zeilen_rueckfuellen($1, true)", [D]);
  return r;
}
/** B schreibt ZWISCHEN A's Lesen und A's Schreiben (über die Tür, als Konto B). */
const bDazwischen = (aendern, ergebnis) => { dazwischen = async (db) => {
  const w = JSON.parse((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
  const plan = eintragAenderungenNachSpec({ domaene: D, teile: teile() }, JSON.stringify(w), JSON.stringify(aendern(w)));
  ergebnis.plan = plan;
  ergebnis.r = plan && (await db.query("select public.kv_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify(plan.aenderungen)])).rows[0].r;
}; };
const bEntferntSued = (iso) => (w) => ({ ...w, vorschlaege: w.vorschlaege.filter((v) => v.baustelle !== "bs-sued"),
  staende: { ...(w.staende || {}), [R.vorschlagBereich("2026-11-03", "bs-sued")]: iso } });
const bSpeichertWest = (iso) => (w) => ({ ...w, vorschlaege: [...w.vorschlaege, vor("2026-11-04", "bs-west", "m3")],
  staende: { ...(w.staende || {}), [R.vorschlagBereich("2026-11-04", "bs-west")]: iso } });
/** KV-Kopie = kv_zeilen. Entfernte Zeilen stehen mit KERN 066f9191b als daten = JSON-null da (NACHTRAG U1
 *  Fehler 7, in u8-zeilen-pglite (c) rot) : sie zählen hier als entfernt, sonst wie kv_zeilen_paritaet. */
async function paritaetGut() {
  const p = (await admin("select public.kv_zeilen_paritaet($1) r", [D]))[0].r;
  const grab = (await admin("select count(*)::int n from public.kv_zeilen where domaene = $1 and jsonb_typeof(daten) = 'null'", [D]))[0].n;
  return p.abweichend === 0 && p.fehlen_in_zeilen === 0 && p.zeilen - grab === p.kv_eintraege ? true : JSON.stringify({ ...p, json_null: grab });
}

describe("U8 · fahrgemeinschaft_vorschlaege · zwei verschiedene Vorschlag-Gesten gleichzeitig", () => {
  it("die Anmeldung trägt `staende` (Server = Client)", async () => {
    const z = (await admin("select spec from public.kv_zeilen_domaenen where domaene = $1", [D]))[0];
    expect(z.spec).toEqual(U8.u8ServerSpec(U8.U8_DOMAENEN.find((d) => d.domaene === D)));
    expect(z.spec.map((t) => t.teil)).toContain("staende");
  });

  it("A speichert (2.11. bs-nord), B entfernt (3.11. bs-sued) → 0 Kollision, 0 Verlust, Stand je Bereich", async () => {
    await neu(true);
    const bIso = "2026-10-30T10:00:00.000Z";
    const b = {};
    bDazwischen(bEntferntSued(bIso), b);
    G.protokoll.length = 0;
    const e = await R.fgVorschlagRepository.speichern({ datum: "2026-11-02", baustelle: "bs-nord",
      vorschlaege: [{ datum: "2026-11-02", baustelle: "bs-nord", fahrer: { maId: "m1", name: "m1" }, mitfahrer: [{ maId: "m9" }], kmErsparnis: 30 }] }, "a@u8.test").then(() => null, (x) => x);
    expect(b.r && b.r.ok, "B lief dazwischen : " + JSON.stringify(b.r)).toBe(true);
    expect(b.plan.aenderungen.map((a) => a.teil), "B berührt nie `stand`").not.toContain("stand");
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(ganz(KEY), "A schreibt nie den ganzen Wert").toEqual([]);
    const w = (await zeile(KEY)).wert;
    expect(w.vorschlaege.map((v) => v.baustelle).sort(), "0 Verlust : sued entfernt (B), nord neu (A)").toEqual(["bs-nord"]);
    expect(w.vorschlaege[0].kmErsparnis).toBe(30);
    expect(w.stand, "der alte stand bleibt, niemand schreibt ihn").toBe(ALT_STAND);
    expect(Object.keys(w.staende).sort()).toEqual(["2026-11-02|bs-nord", "2026-11-03|bs-sued"]);
    expect(w.staende["2026-11-03|bs-sued"]).toBe(bIso);
    expect(Date.parse(w.staende["2026-11-02|bs-nord"])).toBeGreaterThan(Date.parse(bIso));
    expect(R.vorschlaegeStand(w), "Gesamtstand = der jüngste Bereich").toBe(w.staende["2026-11-02|bs-nord"]);
    expect(await paritaetGut(), "KV-Kopie = kv_zeilen").toBe(true);
  });

  it("A entfernt (2.11. bs-nord), B speichert (4.11. bs-west) → 0 Kollision, 0 Verlust", async () => {
    await neu(true);
    const bIso = "2026-10-30T11:00:00.000Z";
    const b = {};
    bDazwischen(bSpeichertWest(bIso), b);
    G.protokoll.length = 0;
    const e = await R.fgVorschlagRepository.entfernen("fgv:2026-11-02:bs-nord:m1", "a@u8.test", "abgelehnt").then(() => null, (x) => x);
    expect(b.r && b.r.ok, "B lief dazwischen : " + JSON.stringify(b.r)).toBe(true);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(ganz(KEY)).toEqual([]);
    const w = (await zeile(KEY)).wert;
    expect(w.vorschlaege.map((v) => v.baustelle).sort()).toEqual(["bs-sued", "bs-west"]);
    expect(Object.keys(w.staende).sort()).toEqual(["2026-11-02|bs-nord", "2026-11-04|bs-west"]);
    expect(w.stand).toBe(ALT_STAND);
    expect(await paritaetGut()).toBe(true);
  });

  it("derselbe Bereich gleichzeitig → Konflikt DIESER Zeile erkannt, die Geste rechnet auf dem frischen Stand neu (nie still überschrieben)", async () => {
    await neu(true);
    const b = {};
    bDazwischen((w) => ({ ...w, vorschlaege: w.vorschlaege.map((v) => (v.baustelle === "bs-nord" ? { ...v, kmErsparnis: 99 } : v)),
      staende: { ...(w.staende || {}), "2026-11-02|bs-nord": "2026-10-30T12:00:00.000Z" } }), b);
    G.protokoll.length = 0;
    const e = await R.fgVorschlagRepository.speichern({ datum: "2026-11-02", baustelle: "bs-nord",
      vorschlaege: [{ datum: "2026-11-02", baustelle: "bs-nord", fahrer: { maId: "m1", name: "m1" }, mitfahrer: [], kmErsparnis: 31 }] }, "a@u8.test").then(() => null, (x) => x);
    expect(b.r && b.r.ok, "B lief dazwischen").toBe(true);
    const tuer = G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen");
    expect(tuer.length, "1. Versuch : Konflikt der Zeile ; 2. Versuch auf dem frischen Stand").toBeGreaterThanOrEqual(2);
    expect(nachweis(e)).toBeNull();
    const w = (await zeile(KEY)).wert;
    expect(w.vorschlaege.find((v) => v.baustelle === "bs-nord").kmErsparnis, "die Neuberechnung (ersetzt den Bereich, wie heute)").toBe(31);
    expect(w.vorschlaege.find((v) => v.baustelle === "bs-sued"), "der andere Bereich bleibt").toBeTruthy();
    expect(Date.parse(w.staende["2026-11-02|bs-nord"])).toBeGreaterThan(Date.parse("2026-10-30T12:00:00.000Z"));
    expect(await paritaetGut()).toBe(true);
  });

  it("vorschlaegeStand : ohne staende der alte stand ; leer → null", () => {
    expect(R.vorschlaegeStand({ stand: ALT_STAND })).toBe(ALT_STAND);
    expect(R.vorschlaegeStand({ stand: ALT_STAND, staende: { a: "2026-10-02T00:00:00.000Z", b: "2026-09-01T00:00:00.000Z" } })).toBe("2026-10-02T00:00:00.000Z");
    expect(R.vorschlaegeStand({})).toBeNull();
  });

  it("Schalter AUS : der ganze Wert wie heute (staende kommt mit), kv_zeilen unberührt", async () => {
    await neu(false);
    const vorher = await admin("select teil, eintrag_id, version from public.kv_zeilen where schluessel = $1 order by 1, 2", [KEY]);
    G.protokoll.length = 0;
    await R.fgVorschlagRepository.entfernen("fgv:2026-11-03:bs-sued:m2", "a@u8.test", "abgelehnt");
    expect(ganz(KEY).length).toBeGreaterThan(0);
    const w = (await zeile(KEY)).wert;
    expect(w.vorschlaege.map((v) => v.baustelle)).toEqual(["bs-nord"]);
    expect(Object.keys(w.staende)).toEqual(["2026-11-03|bs-sued"]);
    expect(await admin("select teil, eintrag_id, version from public.kv_zeilen where schluessel = $1 order by 1, 2", [KEY])).toEqual(vorher);
  });
});
