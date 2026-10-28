// ============================================================
//  R3.4 (27.10.2026) — dokument_setzen : LE MIROIR SUIT LA LIGNE ÉCRITE, PAS
//  LA DEMANDE DU NAVIGATEUR.
//  Trouvé en relisant 20261029160200 (R3.3 P3) : `dokument_setzen` passait au
//  miroir (kvs_dokumente, SECURITY DEFINER, déclencheur APRÈS) le document
//  reçu du navigateur par `josan.dokument_teil_daten`. Mais la garde du
//  Mitarbeiter (trg_15_app_state_ma_eigene, AVANT) RÉÉCRIT `new.value` en ne
//  gardant que ce que le MA a le droit d'y mettre (app_state_ma_dokumente).
//  Le raccourci du miroir ignorait cette réécriture : ausgangsdokumente — ce
//  que la porte des tables lit en mode « tables » — recevait le document NON
//  FILTRÉ.
//   ① un MA envoie un document avec un changement interdit (zustand, felder) :
//     la clé garde la version filtrée ET le miroir aussi (ROUGE SANS LE
//     CORRECTIF : le miroir portait « gesendet » et les champs falsifiés) ; parité 0 ;
//   ② ce que le MA a le droit d'ajouter (sa signature, à son id) arrive au
//     miroir comme dans la clé ;
//   ③ la Disposition (aucune réécriture) garde le raccourci (teil = true).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const U = { master: "00000000-0000-4000-8000-0000034d0001", ma: "00000000-0000-4000-8000-0000034d0003" };
const KEY = "state:dokumente";
let db;
const als = async (sub, sql, p = []) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql, p)).rows; } finally { await db.exec("reset role"); }
};
const admin = async (sql, p = []) => { await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(sql, p)).rows; };
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], unterschriften: [], ...extra });
const zeile = async () => { const r = (await admin("select value, version from public.app_state where key = $1", [KEY]))[0]; return { liste: JSON.parse(r.value), v: Number(r.version) }; };
const setzen = (sub, d, v) => als(sub, "select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(d), v]).then((r) => r[0].r);
const spiegel = async (id) => (await admin("select zustand, daten from public.ausgangsdokumente where id = $1", [id]))[0];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into auth.users (id, email) values ($1, 'master@r34.test'), ($2, 'ma@r34.test')", [U.master, U.ma]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'master@r34.test', 'disposition', 'master')", [U.master]);
  await admin("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@r34.test', 'mitarbeiter', 'ma-r34', 'Anna Muster')", [U.ma]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-r34", name: "Anna Muster" }] })]);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify([dok(1), dok(2), dok(3)])]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"dokumente\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await admin("select public.kv_spiegel_angleichen('dokumente', true)");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("dokument_setzen · le miroir suit la ligne écrite", () => {
  it("① MA, changement interdit : la clé ET le miroir gardent la version filtrée", async () => {
    const { v } = await zeile();
    const r = await setzen(U.ma, dok(2, { zustand: "gesendet", felder: { a: { wert: "gefälscht" } } }), v);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const { liste } = await zeile();
    const inDerZeile = liste.find((d) => d.id === "dok-2");
    expect(inDerZeile.zustand).toBe("Entwurf");
    expect(inDerZeile.felder).toEqual({ a: { wert: "w2" } });
    const s = await spiegel("dok-2");
    expect(s.zustand, "le miroir ne prend pas ce que la garde a retiré").toBe("Entwurf");
    expect(s.daten.felder).toEqual({ a: { wert: "w2" } });
    expect((await admin("select public.kvs_dokumente_paritaet() p"))[0].p).toMatchObject({ abweichend: 0 });
  });

  it("② MA, sa signature à son id : au miroir comme dans la clé", async () => {
    const { v } = await zeile();
    const sig = { maId: "ma-r34", name: "Anna Muster", am: "2026-10-27T20:00:00Z", art: "unterschrift" };
    expect((await setzen(U.ma, dok(3, { unterschriften: [sig] }), v)).ok).toBe(true);
    const { liste } = await zeile();
    expect(liste.find((d) => d.id === "dok-3").unterschriften).toEqual([sig]);
    expect((await spiegel("dok-3")).daten.unterschriften).toEqual([sig]);
    expect((await admin("select public.kvs_dokumente_paritaet() p"))[0].p).toMatchObject({ abweichend: 0 });
  });

  it("③ Disposition : le raccourci reste (le miroir ne relit pas les deux listes)", async () => {
    const { v } = await zeile();
    expect((await setzen(U.master, dok(1, { zustand: "gesendet" }), v)).ok).toBe(true);   // la Disposition peut
    expect((await spiegel("dok-1")).zustand).toBe("gesendet");
    const fehler = await admin("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'dokumente'");
    expect(fehler[0].n, JSON.stringify(await admin("select * from public.kv_spiegel_fehler"))).toBe(0);
  });
});
