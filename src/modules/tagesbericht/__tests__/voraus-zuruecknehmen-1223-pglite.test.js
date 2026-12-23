// SRV1-FEHLER (23.12.2026) — 20261223600000 : une absence posée d'avance se retire (toutes les migrations sous PGlite).
//  Comptes INVENTÉS. ① sans la migration : 22023 (la production du 22.12.) ; ② avec : le retrait passe, la trace reste ;
//  ③ tout le reste est refusé comme hier ; ④ droits et attributs inchangés ; ⑤ retour mot pour mot, puis de nouveau.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../../../__tests__/team-t2k/_welt.js";

const MIG = "20261223600000_tagesbericht_voraus_zuruecknehmen.sql";
const HIN = fs.readFileSync(`supabase/migrations/${MIG}`, "utf8");
const HER = fs.readFileSync(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`, "utf8");
const F = "public.tagesbericht_tag_schreiben(date,jsonb,integer)";
let db, vorher;
const koerper = async () => (await db.query(`select pg_get_functiondef('${F}'::regprocedure) d, (select proacl::text from pg_proc where oid = '${F}'::regprocedure) acl`)).rows[0];
const tag = async (n) => (await db.query(`select (public.tagesbericht_heute() + ${n})::text t`)).rows[0].t;
const schreiben = (wer, datum, p, version = null) => als(db, wer, async () => {
  try { return (await db.query("select public.tagesbericht_tag_schreiben($1::date, $2::jsonb, $3::int) r", [datum, JSON.stringify(p), version])).rows[0].r; }
  catch (e) { return e.code; }
});
const leer = { status: null, von: null, bis: null, eintraege: [] };

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"tagesbericht:modul":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  vorher = await koerper();
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("20261223600000", () => {
  it("① hier : le retrait est refusé (22023)", async () => {
    const t = await tag(10);
    const r = await schreiben("tom", t, { ...leer, status: "urlaub" });
    expect(r.status).toBe("urlaub");
    expect(await schreiben("tom", t, leer, r.version)).toBe("22023");
  });
  it("② après : le retrait passe, l'ancien statut reste en trace, un autre retrait identique ne bouge rien", async () => {
    await db.exec(HIN); await db.exec(HIN);
    const t = await tag(10);
    const v = (await db.query("select version from public.tagesbericht_tage where profil_id = $1 and datum = $2", [KONTEN.tom.sub, t])).rows[0].version;
    const r = await schreiben("tom", t, leer, v);
    expect(r.status).toBeNull();
    const z = (await db.query("select status, korrekturen, archiviert_am from public.tagesbericht_tage where profil_id = $1 and datum = $2", [KONTEN.tom.sub, t])).rows;
    expect(z).toHaveLength(1); expect(z[0].korrekturen).toEqual([expect.objectContaining({ feld: "status", vorher: "urlaub" })]);
    expect((await schreiben("tom", t, leer, r.version)).version).toBe(r.version);
    expect((await schreiben("tom", t, { ...leer, status: "frei" }, r.version)).status).toBe("frei");
  });
  it("③ refus · jour futur neuf sans statut, autre statut, heure, texte, version dépassée, jour d'un autre compte, Mitarbeiter", async () => {
    const t = await tag(10), neu = await tag(11);
    expect(await schreiben("tom", neu, leer)).toBe("22023");
    expect(await schreiben("eva", t, leer)).toBe("22023");   // la ligne de Tom n'ouvre rien à Eva
    for (const p of [{ ...leer, status: "krank" }, { ...leer, status: "buero" }, { ...leer, von: "08:00", bis: "09:00" }, { ...leer, geplant: "x" }])
      expect(await schreiben("tom", t, p, 3), JSON.stringify(p)).toBe("22023");
    expect(await schreiben("tom", t, leer, 1)).toBe("PT409");
    expect(await schreiben("anna", t, leer)).toBe("42501");
  });
  it("④ + ⑤ droits et attributs inchangés ; retour à l'octet, puis de nouveau", async () => {
    const n = await koerper();
    expect(n.acl).toBe(vorher.acl);
    expect(n.d.split("AS $function$")[0]).toBe(vorher.d.split("AS $function$")[0]);
    await db.exec(HER); await db.exec(HER); expect(await koerper()).toEqual(vorher);
    await db.exec(HIN); expect(await koerper()).toEqual(n);
  });
});
