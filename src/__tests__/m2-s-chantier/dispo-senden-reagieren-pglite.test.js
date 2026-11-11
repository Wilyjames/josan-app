// ============================================================
//  M2.s-chantier (11.11.2026) — S-KOMM-32 / S-KOMM-33 (trouvées par M2.s-komm).
//  Migration 20261111423420.
//  S-KOMM-32 : dispo_nachricht_senden, bornes derrière read_from["dispo:nachricht_grenze"]
//   (AUS). AUS = même résultat avec et sans la migration (2 Mo et ts futur passent) ;
//   EIN = 22023 sur 2 Mo, ts futur, to > 200, toIds faux ; un envoi normal passe.
//  S-KOMM-33 : dispo_gruppe_reagieren(p_id, p_emoji, p_an), surcharge NEUVE et
//   idempotente ; l'ancienne (2 arguments) bascule toujours, comme avant.
//  Rouges d'avant : la bascule et le 23503 brut sont constatés dans le monde SANS.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111423420_s_chantier_dispo_senden_grenze_reagieren_an.sql";
const SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
let alt, neu;

const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"dispo:nachricht_grenze": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"dispo:nachricht_grenze": "an"}'::jsonb`
  : "update public.app_config set value = value - 'dispo:nachricht_grenze' where key = 'read_from'");
async function ruf(db, wer, sql, p) {
  return als(db, wer, async () => {
    await db.exec("begin");
    try { const v = (await db.query(sql, p)).rows[0].v; await db.exec("commit"); return v; }
    catch (e) { await db.exec("rollback"); return { fehler: e.code || e.message }; }
  });
}
let nr = 0;
const msg = (extra = {}) => ({ id: "m2sc-" + (++nr), text: "Hallo", to: ["chefin@df.test"], ts: "2026-11-01T08:00:00.000Z", ...extra });
const senden = (db, m) => ruf(db, "master", "select public.dispo_nachricht_senden($1::jsonb) v", [JSON.stringify(m)]);
const reak = async (db) => (await db.query("select count(*)::int n from public.dispo_gruppe_reaktionen where nachricht_id = 'dgm2sc01' and profil = $1", [KONTEN.chefin.sub])).rows[0].n;

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  for (const db of [alt, neu]) {
    await db.exec("set session_replication_role = replica");
    await db.query("insert into public.dispo_gruppe_nachrichten (id, von, ts, inhalt) values ('dgm2sc01', $1, '2026-11-01T08:00:00Z', '{\"text\":\"x\"}')", [KONTEN.master.sub]);
    await db.exec("set session_replication_role = origin");
  }
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-KOMM-32 · dispo_nachricht_senden — bornes derrière AUS", () => {
  it("AUS : même réponse avec et sans la migration (normal, 2 Mo, ts dans un an, 201 destinataires)", async () => {
    const faelle = [msg(), msg({ gross: "x".repeat(2_000_000) }), msg({ ts: "2027-11-01T08:00:00.000Z" }),
      msg({ to: Array.from({ length: 201 }, (_, i) => `x${i}@df.test`) })];
    const tab = [];
    for (const m of faelle) {
      const a = await senden(alt, m), b = await senden(neu, m);
      expect(b, m.id).toEqual(a);
      tab.push(a?.fehler || "ok");
    }
    console.log("[S-KOMM-32] AUS, sans/avec :", tab.join(" · "));
    expect(tab[1]).toBe("ok");   // CONSTAT : 2 Mo acceptés aujourd'hui
  }, 120000);
  it("EIN : 2 Mo, ts futur, illisible, to > 200, toIds faux → 22023 ; normal et ts passé passent", async () => {
    await schalter(neu, true);
    try {
      expect(await senden(neu, msg({ gross: "x".repeat(2_000_000) }))).toEqual({ fehler: "22023" });
      expect(await senden(neu, msg({ ts: "2027-11-01T08:00:00.000Z" }))).toEqual({ fehler: "22023" });
      expect(await senden(neu, msg({ ts: "morgen" }))).toEqual({ fehler: "22023" });
      expect(await senden(neu, msg({ to: Array.from({ length: 201 }, (_, i) => `x${i}@df.test`) }))).toEqual({ fehler: "22023" });
      expect(await senden(neu, msg({ to: [], toIds: ["kein-uuid"] }))).toEqual({ fehler: "22023" });
      expect((await senden(neu, msg())).id).toMatch(/^m2sc-/);
      expect((await senden(neu, msg({ ts: "2020-01-01T08:00:00.000Z" }))).id).toMatch(/^m2sc-/);
      const ohneTs = msg(); delete ohneTs.ts;
      expect((await senden(neu, ohneTs)).id).toMatch(/^m2sc-/);
    } finally { await schalter(neu, false); }
  }, 120000);
  it("rejouable ; forme étrangère : le corps n'est pas touché", async () => {
    const src = async () => (await neu.query("select prosrc from pg_proc where oid = 'public.dispo_nachricht_senden(jsonb)'::regprocedure")).rows[0].prosrc;
    const vor = await src();
    expect(vor).toMatch(/perform public\.dispo_nachricht_grenze_pruefen\(p_msg\);/);   // le corps est bien posé
    expect(vor.split("dispo_nachricht_grenze_pruefen").length).toBe(2);
    await neu.exec(SQL);
    expect(await src()).toBe(vor);
    await neu.exec("begin");
    try {
      await neu.exec("create or replace function public.dispo_nachricht_senden(p_msg jsonb) returns jsonb language sql as $$ select '\"fremd\"'::jsonb $$");
      await neu.exec(SQL);
      expect(await src()).toMatch(/fremd/);
    } finally { await neu.exec("rollback"); }
  });
});

describe("S-KOMM-33 · dispo_gruppe_reagieren(p_id, p_emoji, p_an) idempotente", () => {
  it("CONSTAT (monde SANS) : rejouer l'ancienne RETIRE la réaction ; id inconnu → 23503 brut", async () => {
    const r = (p) => ruf(alt, "chefin", "select public.dispo_gruppe_reagieren($1, $2) v", p);
    expect(await r(["dgm2sc01", "👍"])).toBe(true);
    expect(await r(["dgm2sc01", "👍"])).toBe(false);
    expect(await reak(alt)).toBe(0);
    expect(await r(["gibtsnicht", "👍"])).toEqual({ fehler: "23503" });
  });
  it("p_an = true deux fois : une réaction, true deux fois ; p_an = false deux fois : aucune, false", async () => {
    const r = (an) => ruf(neu, "chefin", "select public.dispo_gruppe_reagieren($1, $2, $3) v", ["dgm2sc01", "👍", an]);
    expect([await r(true), await r(true)]).toEqual([true, true]);
    expect(await reak(neu)).toBe(1);
    expect([await r(false), await r(false)]).toEqual([false, false]);
    expect(await reak(neu)).toBe(0);
  });
  it("id inconnu, p_an null, emoji vide ou trop long → 22023 ; non-membre → 42501 comme l'ancienne", async () => {
    const r = (wer, p) => ruf(neu, wer, "select public.dispo_gruppe_reagieren($1, $2, $3) v", p);
    expect(await r("chefin", ["gibtsnicht", "👍", true])).toEqual({ fehler: "22023" });
    expect(await r("chefin", ["dgm2sc01", "👍", null])).toEqual({ fehler: "22023" });
    expect(await r("chefin", ["dgm2sc01", " ", true])).toEqual({ fehler: "22023" });
    expect(await r("chefin", ["dgm2sc01", "x".repeat(33), true])).toEqual({ fehler: "22023" });
    const alte = await ruf(neu, "ma", "select public.dispo_gruppe_reagieren($1, $2) v", ["dgm2sc01", "👍"]);
    expect(await r("ma", ["dgm2sc01", "👍", true])).toEqual(alte);
    expect(alte).toEqual({ fehler: "42501" });
  });
  it("l'ancienne (2 arguments) est inchangée : même définition avec et sans la migration, et bascule toujours", async () => {
    const def = async (db) => (await db.query("select pg_get_functiondef('public.dispo_gruppe_reagieren(text,text)'::regprocedure) d")).rows[0].d;
    expect(await def(neu)).toBe(await def(alt));
    const r = () => ruf(neu, "chefin", "select public.dispo_gruppe_reagieren($1, $2) v", ["dgm2sc01", "🙂"]);
    expect([await r(), await r()]).toEqual([true, false]);
  });
});
