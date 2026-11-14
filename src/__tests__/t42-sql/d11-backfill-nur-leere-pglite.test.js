// ============================================================
//  train 42 · D11 (QCM D12) — 20261113433780 : le backfill du plan (backfill_woche_ersetzen, 4 paramètres)
//  ne remplit que les lignes VIDES sous read_from["backfill:nur_leere"] = "an", et un ESSAI
//  (backfill_woche_probe) qui n'écrit rien.
//   ① AUS : la ligne qui porte quelque chose est réécrite, la réponse a les clés d'aujourd'hui ;
//   ② AN : elle reste, la vide est remplie, la neuve insérée ; comptes neu / gefuellt / uebersprungen ;
//      schichten reste le nombre offert par le KV ; la photo ne prend que la ligne réécrite ;
//   ③ essai : rien d'écrit (ni ligne, ni photo), sous AUS comme sous AN ; un vrai appel après écrit ;
//   ④ rejeu : une seule greffe ; droits d'exécution (service_role seul).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433780_d11_plan_backfill_nur_leere_zeilen.sql"), "utf8");
const T = "kw41d11";
const HEUTE_KEYS = ["altformat", "bereinigung_fk", "entfernt", "fehlend", "gesichert", "lauf", "loeschen", "schichten", "tag", "ueberschrieben", "zuweisungen"];
let db;
let BST;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => an
  ? q(`insert into public.app_config (key, value) values ('read_from', '{"backfill:nur_leere":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : q("update public.app_config set value = value - 'backfill:nur_leere' where key = 'read_from'");
const KV = () => ["a", "b", "c"].map((k) => ({ source_key: `plan:${T}:${k}`, baustelle_id: BST, datum: "2026-10-05",
  von: "07:00", bis: "15:00", typ: null, status: "geplant", kritisch: false, notiz: "aus KV", zuweisungen: [] }));
async function inTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
const notizen = async () => Object.fromEntries((await q(`select source_key k, notiz from public.schichten where source_key like $1 order by 1`, [`plan:${T}:%`])).map((r) => [r.k.split(":").pop(), r.notiz]));
const fotos = async () => (await q("select count(*)::int n from public.backfill_sicherungen where tag = $1", [T]))[0].n;
const lauf = async () => (await q("select public.backfill_woche_ersetzen($1, $2::jsonb) r", [T, JSON.stringify(KV())]))[0].r;
const probe = async () => (await q("select public.backfill_woche_probe($1, $2::jsonb) r", [T, JSON.stringify(KV())]))[0].r;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  BST = (await q(`insert into public.baustellen (source_key, name) values ('bst:d11-test', 'Test Gleis') returning id`))[0].id;
  await q(`insert into public.schichten (source_key, baustelle_id, datum, status) values ($1, $2, '2026-10-05', 'geplant')`, [`plan:${T}:a`, BST]);
  await q(`insert into public.schichten (source_key, baustelle_id, datum, status, notiz) values ($1, $2, '2026-10-05', 'geplant', 'Handarbeit')`, [`plan:${T}:b`, BST]);
}, 600000);
afterAll(async () => db?.close());

describe("D11 · 433780 · backfill : seulement les lignes vides, avec essai", () => {
  it("① AUS : tout est réécrit ; la réponse garde ses clés d'aujourd'hui", async () => {
    await schalter(false);
    const { r, n } = await inTx(async () => ({ r: await lauf(), n: await notizen() }));
    expect(Object.keys(r).sort()).toEqual(HEUTE_KEYS);
    expect(r).toMatchObject({ schichten: 3, ueberschrieben: 2, gesichert: 2 });
    expect(n).toEqual({ a: "aus KV", b: "aus KV", c: "aus KV" });
  });
  it("② AN : la ligne qui porte quelque chose reste ; vide remplie, neuve insérée ; photo de la seule réécrite", async () => {
    await schalter(true);
    const { r, n } = await inTx(async () => ({ r: await lauf(), n: await notizen() }));
    expect(r).toMatchObject({ nur_leere: true, neu: 1, gefuellt: 1, uebersprungen: 1, schichten: 3, zuweisungen: 0, ueberschrieben: 1, gesichert: 1 });
    expect(n).toEqual({ a: "aus KV", b: "Handarbeit", c: "aus KV" });
    await schalter(false);
  });
  it("③ essai : rien d'écrit, sous AN comme sous AUS ; un vrai appel ensuite écrit", async () => {
    const vorN = await notizen(); const vorF = await fotos();
    await schalter(true);
    const an = await inTx(async () => ({ r: await probe(), n: await notizen(), f: await fotos() }));
    expect(an.r).toMatchObject({ probe: true, nur_leere: true, neu: 1, gefuellt: 1, uebersprungen: 1, ueberschrieben: 1, schichten: 3, gesichert: 0 });
    expect([an.n, an.f]).toEqual([vorN, vorF]);
    await schalter(false);
    const aus = await inTx(async () => {
      const r = await probe(); const n = await notizen();
      const echt = await lauf();
      return { r, n, echt, n2: await notizen() };
    });
    expect(aus.r).toMatchObject({ probe: true, nur_leere: false, neu: 1, gefuellt: 2, uebersprungen: 0, ueberschrieben: 2 });
    expect(aus.n).toEqual(vorN);
    expect(aus.echt.probe).toBeUndefined();
    expect(aus.n2).toEqual({ a: "aus KV", b: "aus KV", c: "aus KV" });
  });
  it("④ rejeu : une seule greffe ; service_role seul exécute", async () => {
    await db.exec(MIG()); await db.exec(MIG());
    const d = (await q("select pg_get_functiondef('public.backfill_woche_ersetzen(text,jsonb,boolean,uuid)'::regprocedure) d"))[0].d;
    expect(d.split("433780 D11").length - 1).toBe(1);
    const x = (await q(`select f || ':' || r k, has_function_privilege(r, f, 'EXECUTE') e
      from unnest(array['public.backfill_woche_ersetzen(text,jsonb,boolean,uuid)', 'public.backfill_woche_probe(text,jsonb,boolean)',
                        'public.backfill_schicht_leer(uuid)', 'public.backfill_nur_leere_an()']) f,
           unnest(array['anon', 'authenticated', 'service_role']) r`)).map((z) => [z.k, z.e]);
    expect(x.filter(([k, e]) => e !== k.endsWith(":service_role"))).toEqual([]);
  });
});
