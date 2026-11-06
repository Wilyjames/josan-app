// ============================================================
//  AUDIT plan-schicht · PS-01 (06.11.2026, banc ROUGE sur a1f95e4a4)
//  La garde serveur de `state:conf2` (trg_15_app_state_ma_eigene, règle
//  « karte / endet:_{name} ») ne juge QUE la clé. Le contenu de l'entrée est
//  libre : le MA s'écrit une Schicht PASSÉE « bestaetigt » (la porte client
//  dit « Vorbei — nachträglich bestätigt nur die Einsatzleitung »,
//  befehle.js:163-166), se fabrique une procuration (stellvertretend,
//  erfasst_von) et refuse sans motif. Or `torBestaetigt` (lib/woche.js:126)
//  fait de cette entrée la porte de la PAIE.
//  Attendu : refus 42501. Constaté : accepté. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA = "00000000-0000-4000-8000-00000000f501";
const MAID = "ma-probe-1";
const WOCHE = "2026-09-28";              // semaine passée (avant « aujourd'hui » du banc)
const K = `${WOCHE}_hans probe`;
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsMa(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: MA, user_role: "mitarbeiter", user_roles: ["mitarbeiter"], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const conf2Lesen = async () => JSON.parse((await q("select value from public.app_state where key='state:conf2'"))[0].value);
const schreibeConf2 = (wert) => alsMa(() => q("update public.app_state set value = $1 where key = 'state:conf2'", [JSON.stringify(wert)]));
const schreibeConf = (wert) => alsMa(() => q("update public.app_state set value = $1 where key = 'state:conf'", [JSON.stringify(wert)]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`insert into auth.users (id, email) values ('${MA}', 'hans@probe.test');
    insert into public.profiles (id, email, role, mitarbeiter_id, aktiv) values ('${MA}', 'hans@probe.test', 'mitarbeiter', '${MAID}', true);`);
  await q(`insert into public.app_state (key, value) values ('app:stammdaten', $1)
    on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ mitarbeiter: [{ id: MAID, name: "Hans Probe", email: "hans@probe.test" }] })]);
  // La Dispo a laissé la Schicht « offen » ; l'autre homme est confirmé.
  await q(`insert into public.app_state (key, value) values ('state:conf2', $1)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({
    [K]: { ts: "2026-09-27T08:00:00.000Z", schichten: { "b0:t1:p0": { st: "offen", ts: "2026-09-27T08:00:00.000Z" } } },
    [`${WOCHE}_udo probe`]: { ts: "2026-09-27T08:00:00.000Z", schichten: { "b0:t1:p1": { st: "bestaetigt", ts: "2026-09-27T08:00:00.000Z" } } },
  })]);
  await q(`insert into public.app_state (key, value) values ('state:conf', '{}')
    on conflict (key) do update set value = excluded.value`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("PS-01 · la garde de state:conf2 ne juge que la clé", () => {
  it("témoin : le MA ne touche pas l'entrée d'un autre (la garde de clé marche)", async () => {
    const neu = await conf2Lesen();
    neu[`${WOCHE}_udo probe`].schichten["b0:t1:p1"].st = "abgelehnt";
    expect(await fehler(schreibeConf2(neu))).toMatch(/Keine Berechtigung/);
  });

  it("① Schicht PASSÉE confirmée par le MA lui-même : doit être refusée", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b0:t1:p0"] = { st: "bestaetigt", ts: "2026-11-06T20:00:00.000Z", quelle: "app",
      v: "fp", snap: { d: "Di", u: "07:00-15:00", b: "Probe", t: "", f: "" } };
    expect(await fehler(schreibeConf2(neu))).toMatch(/Keine Berechtigung/);
  });

  it("② fausse procuration (stellvertretend, erfasst_von) écrite par le MA : doit être refusée", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b0:t2:p0"] = { st: "bestaetigt", ts: "2026-11-06T20:00:00.000Z", quelle: "app",
      stellvertretend: true, erfasst_von: "Einsatzleitung Probe" };
    expect(await fehler(schreibeConf2(neu))).toMatch(/Keine Berechtigung/);
  });

  it("③ refus sans motif (Wortlaut : motif obligatoire) : doit être refusé", async () => {
    const neu = await conf2Lesen();
    neu[K].schichten["b0:t3:p0"] = { st: "abgelehnt", ts: "2026-11-06T20:00:00.000Z", quelle: "app" };
    expect(await fehler(schreibeConf2(neu))).toMatch(/Keine Berechtigung/);
  });

  it("④ conf v1 « semaine entière » posée par le MA sur une semaine passée : doit être refusée", async () => {
    expect(await fehler(schreibeConf({ [`2026-09-21_hans probe`]: "2026-11-06T20:00:00.000Z|app" })))
      .toMatch(/Keine Berechtigung/);
  });
});

describe("PS-01 · preuve que l'écriture a bien eu lieu (pas un UPDATE filtré à 0 ligne)", () => {
  it("l'entrée forgée est dans la base, et la ligne de la paie la lit « bestaetigt »", async () => {
    const c = await conf2Lesen();
    expect(c[K].schichten["b0:t1:p0"].st).toBe("bestaetigt");
    expect(c[K].schichten["b0:t2:p0"].stellvertretend).toBe(true);
    const v1 = JSON.parse((await q("select value from public.app_state where key='state:conf'"))[0].value);
    expect(v1["2026-09-21_hans probe"]).toBeUndefined();   // ROUGE si ④ est passé
  });
});
