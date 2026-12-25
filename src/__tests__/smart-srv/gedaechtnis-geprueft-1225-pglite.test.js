// 20261224017600 : die fünfte Liste « geprueft » im Gedächtnis des Kontos, unter einem echten Postgres (PGlite), mit dem echten Client. Konten erfunden.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { als, KONTEN, weltAufbauen } from "../team-t2k/_welt.js";
import { geprueftListe, geprueftMerken, geprueftSetzen, geprueftWarten } from "../../lib/zwilling/loesen/geprueft-speicher.js";
import { dossierSetzen } from "../../lib/zwilling/loesen/beweis-lauf.js";

const DATEI = "20261224017600_gedaechtnis_geprueft_1225", hin = readFileSync(`supabase/migrations/${DATEI}.sql`, "utf8"), her = readFileSync(`supabase/rollback/${DATEI}_inverse.sql`, "utf8");
let db;
const rpc = (wer) => (name, args) => als(db, wer, () => db.query(`select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`, Object.values(args).map((v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : v)))).then((x) => x.rows[0].r);
const code = (p) => p.then(() => "ok", (e) => e.code), legen = (wert, stand = 0, wer = "tom", art = "geprueft") => rpc(wer)("josan_gedaechtnis_schreiben", { p_art: art, p_wert: wert, p_stand: stand, p_leeren: false });
const koerper = async () => (await db.query("select proname, md5(prosrc) h from pg_proc where proname like 'josan_gedaechtnis%' order by 1")).rows, AM = "2026-12-25T13:05:00.000Z", ID = "person¦schicht:2026-12-21:0-4";
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [`${DATEI}.sql`] });
  await db.query("insert into public.app_config (key, value) values ('read_from', '{\"josan.gedaechtnis\":\"ein\"}') on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value");
}, 600000);
afterAll(async () => { dossierSetzen(null); geprueftSetzen(); await db?.close(); });

describe("20261224017600", () => {
  it("vorher unbekannt, danach da ; zweimal hin geht ; zurück stellt die Türen von 017300 wieder her, und deren Liste bleibt", async () => {
    const alt = await koerper(); expect(await code(legen([]))).toBe("22023"); expect(await code(legen([{ id: "chefin~zusage~a~b", n: 1 }], 0, "tom", "loesungen"))).toBe("ok"); await db.exec(hin); await db.exec(hin); expect(await legen([{ id: ID, am: AM }])).toEqual({ stand: 1 });
    await db.exec(her); expect(await koerper()).toEqual(alt); expect(await code(legen([]))).toBe("22023"); expect((await rpc("tom")("josan_gedaechtnis_lesen", { p_art: "loesungen" })).wert).toHaveLength(1); await db.exec(hin);
  });
  it("nur Kennung und Uhrzeit ; ein fremdes Feld, keine Ursache, eine falsche Zeit, zu viele Zeilen oder ein alter Stand werden abgelehnt", async () => {
    for (const w of [[{ id: ID, am: AM, name: "Anna Muster" }], [{ id: "schicht:0-1", am: AM }], [{ id: ID, am: "gestern" }], [{ id: ID }], ["x"], Array.from({ length: 201 }, (_, i) => ({ id: `ln¦ln:${i}`, am: AM }))]) expect(await code(legen(w))).toBe("22023");
    expect(await code(legen([], 7))).toBe("PT409"); expect(await code(legen([], 0, null))).toBe("42501"); expect(await code(legen(["Wer fehlt morgen?"], 0, "tom", "favoriten"))).toBe("ok");
  });
  it("der echte Client : geprüft liegt auf dem Konto, auch für das nächste Gerät ; ein anderes Konto sieht nichts ; zurückgenommen ist weg", async () => {
    dossierSetzen(true); const neu = () => geprueftSetzen({ rpc: rpc("tom"), kontoAn: () => true }), wer = { id: KONTEN.tom.sub }, d = [{ id: "schicht:2026-12-21:0-4" }], am = new Date(AM); neu();
    expect(geprueftMerken("niemand", d, true, { wer, am })).toBe(true); await geprueftWarten(); neu(); geprueftListe(wer); await geprueftWarten(); expect(geprueftListe(wer)).toEqual([{ id: ID, am: AM }]); await geprueftWarten();
    expect((await rpc(Object.keys(KONTEN).find((k) => k !== "tom"))("josan_gedaechtnis_lesen", { p_art: "geprueft" })).wert).toEqual([]);
    expect(geprueftMerken("person", d, false, { wer })).toBe(true); await geprueftWarten(); expect((await rpc("tom")("josan_gedaechtnis_lesen", { p_art: "geprueft" })).wert).toEqual([]);
  });
});
