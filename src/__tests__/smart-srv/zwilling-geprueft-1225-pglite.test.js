// 20261224017600 : die kleine gemeinsame Tabelle « geprüft », unter einem echten Postgres (PGlite), mit dem echten Client. Konten erfunden.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { als, KONTEN, weltAufbauen } from "../team-t2k/_welt.js";
import { geprueftListe, geprueftMerken, geprueftSetzen, geprueftWarten } from "../../lib/zwilling/loesen/geprueft-speicher.js";
import { merkId } from "../../lib/zwilling/loesen/geprueft.js";
import { dossierSetzen } from "../../lib/zwilling/loesen/beweis-lauf.js";

const DATEI = "20261224017600_zwilling_geprueft_1225", hin = readFileSync(`supabase/migrations/${DATEI}.sql`, "utf8"), her = readFileSync(`supabase/rollback/${DATEI}_inverse.sql`, "utf8");
let db;
const rpc = (wer) => (name, args) => als(db, wer, () => db.query(`select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`, Object.values(args).map((v) => JSON.stringify(v)))).then((x) => x.rows[0].r);
const code = (p) => p.then(() => "ok", (e) => e.code), t = (wer, p = []) => rpc(wer)("zwilling_geprueft_tausch", { p }), ids = async (wer) => (await t(wer)).map((x) => x.id);
const vor = (h) => new Date(Date.now() - h * 36e5).toISOString(), ID = "person¦schicht:2026-12-21:0-4", an = (w) => db.query("update public.app_config set value = value || jsonb_build_object('zwilling:dossier_1225', $1::text) where key = 'read_from'", [w]);
const roh = async () => (await db.query("select * from public.zwilling_geprueft order by ursache, ding")).rows, z = (id, dienst = "einsatzleiter", da = true, am = vor(1)) => ({ id, dienst, da, am });
beforeAll(async () => { db = await weltAufbauen(); await db.query("insert into public.app_config (key, value) values ('read_from', '{}') on conflict (key) do nothing"); }, 600000);
beforeEach(async () => { await an("an"); await db.exec("truncate public.zwilling_geprueft"); });
afterAll(async () => { dossierSetzen(null); geprueftSetzen(); await db?.close(); });

describe("20261224017600", () => {
  it("zweimal hin geht ; zurück ist nichts mehr da", async () => {
    await db.exec(hin); await db.exec(her); expect((await db.query("select to_regclass('public.zwilling_geprueft') a, (select count(*)::int from pg_proc where proname like 'zwilling_geprueft%') n")).rows[0]).toEqual({ a: null, n: 0 });
    await db.exec(her); await db.exec(hin); await db.exec(hin); expect(await ids("eva")).toEqual([]);
  });
  it("jeder Schirm ist eine Permission, die es gibt ; dieselbe Tabelle wie im Dossier", async () => {
    const q = readFileSync("src/lib/zwilling/dossierSpeicher1225.js", "utf8"), karte = [.../const SICHT = Object\.freeze\((\{.*?\})\);/s.exec(q)[1].matchAll(/(\w+): \["(\w+)"\]/g)].map((m) => [m[1], m[2]]); expect(karte).toHaveLength(14);
    for (const [dienst, sicht] of karte) { const r = (await db.query("select public.zwilling_geprueft_sicht('termin', $1) s, exists (select 1 from public.role_permissions where permission = 'ansicht.' || $2::text) p", [dienst, sicht])).rows[0]; expect([dienst, r.s, r.p]).toEqual([dienst, sicht, true]); }
    expect((await db.query("select public.zwilling_geprueft_sicht('abwesend', 'verwaltung') a, public.zwilling_geprueft_sicht('person', 'x') p, public.zwilling_geprueft_sicht('termin', 'x') n, exists (select 1 from public.role_permissions where permission = 'ansicht.abwesenheiten') da")).rows[0]).toEqual({ a: "abwesenheiten", p: "plan", n: null, da: true });
  });
  it("wer den Schirm hat, sieht die Zeile des Kollegen ; wer ihn nicht hat, liest nichts, legt nichts und nimmt nichts weg", async () => {
    const lohn = "lohn¦lohn:7"; await t("eva", [z(ID)]); await t("probe", [z(lohn, "lohn")]);
    expect(await ids("tom")).toContain(ID); expect(await ids("probe")).toContain(lohn); expect(await ids("eva")).toEqual([ID]);
    await t("eva", [z(lohn, "lohn", false, vor(0)), z("lohn¦lohn:8", "lohn"), z(lohn, "einsatzleiter", true, vor(0))]); expect((await roh()).map((x) => [x.ding, x.sicht])).toEqual([["lohn:7", "lohnmonat"], ["schicht:2026-12-21:0-4", "plan"]]);
    for (const k of ["eva", "anna", null]) expect(await code(als(db, k, () => db.query("select * from public.zwilling_geprueft")))).toBe("42501");
    expect(await code(t("alt"))).toBe("42501"); expect(await code(t(null))).toBe("42501"); expect(await ids("anna")).toEqual([]);
  });
  it("kein Name, kein Grund, nichts Altes, nichts aus der Zukunft ; eine schlechte Zeile hält die anderen nicht auf", async () => {
    const e = "einsatzleiter", ende = `${new Date().getUTCFullYear() + 1}-12-31T10:00:00Z`; await t("eva", [z("person¦Anna Muster"), z("person¦krank:7"), z("person¦schicht:1", e, true, vor(24 * 8)), z("person¦schicht:2", e, true, "gestern"), z("person¦schicht:4", e, true, "2026-02-31T10:00:00Z"), z("person¦schicht:3", e, true, ende), "x", null, z(ID)]);
    const l = await roh(); expect(l.map((x) => x.ding)).toEqual(["schicht:2026-12-21:0-4", "schicht:3"]); expect(+l[1].am).toBeLessThanOrEqual(Date.now() + 1000); expect(Object.keys(l[0]).sort()).toEqual(["am", "ding", "sicht", "ursache"]);
  });
  it("nach sieben Tagen ist es weg : nicht mehr gezeigt, und in der Nacht gelöscht", async () => {
    await db.query("insert into public.zwilling_geprueft values ('person', 'schicht:alt', 'plan', now() - interval '8 days'), ('person', 'schicht:neu', 'plan', now() - interval '6 days')");
    expect(await ids("eva")).toEqual(["person¦schicht:neu"]); expect((await db.query("select public.zwilling_geprueft_weg() n")).rows[0].n).toBe(1); expect(await roh()).toHaveLength(1);
  });
  it("Schlüssel aus : leer, und nichts geschrieben", async () => { await t("eva", [z(ID)]); await an("aus"); expect(await t("eva", [z(ID, "einsatzleiter", false, vor(0))])).toEqual([]); expect(await roh()).toHaveLength(1); });
  it("der echte Client : geprüft beim einen, da beim Kollegen ; zurückgenommen, bei beiden weg ; ein Name geht nur als Prüfsumme hinaus", async () => {
    dossierSetzen(true); const ich = (k) => { geprueftSetzen({ rpc: rpc(k), kontoAn: () => true }); return { id: KONTEN[k].sub }; }, sehe = async (k) => { const w = ich(k); geprueftListe(w); await geprueftWarten(); return geprueftListe(w).map((x) => x.id); }, d = [{ id: "schicht:2026-12-21:0-4" }];
    expect(geprueftMerken("niemand", d, true, { wer: ich("eva"), am: new Date(vor(1)) })).toBe(true); await geprueftWarten(); expect(await sehe("tom")).toEqual([ID]);
    expect(geprueftMerken("person", d, false, { wer: { id: KONTEN.tom.sub } })).toBe(true); await geprueftWarten(); expect(await sehe("eva")).toEqual([]);
    const n = "schicht-von:Änne Beispiel", k = merkId("person", n); expect(k).toMatch(/^person¦#[0-9a-f]{16}$/); geprueftMerken("person", [{ id: n }], true, { wer: ich("eva") }); await geprueftWarten(); expect(await sehe("tom")).toEqual([k]); expect(JSON.stringify(await roh())).not.toMatch(/nne|Beispiel/);
  });
});
