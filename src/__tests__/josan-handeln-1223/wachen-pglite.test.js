// S2-HANDELN (23.12.2026) — 20261223303000 sur un vrai Postgres (PGlite), comptes inventés : l'heure dite sonne une fois ; un LN arrivé
// après la demande sonne, un LN déjà là non ; le droit est relu au moment de sonner ; clé AUS : rien.
import { it, expect, beforeAll, afterAll } from "vitest";
import { welt, schalter, rpcAls, code, glocken, sqlDatei, KLE } from "./_welt.js";

const DATEI = "20261223303000_josan_wachen_1223";
let db;
const takt = async (iso = null) => (await db.query("select public.josan_wachen_pruefen(coalesce($1::timestamptz, now())) n", [iso])).rows[0].n;
const ln = (id, ort, st = "hochgeladen") => db.query("insert into public.ln_kv_nachweise (quelle, eintrag_id, daten) values ('state:ln', $1, $2::jsonb) on conflict (quelle, teil, eintrag_id) do update set daten = excluded.daten", [id, JSON.stringify({ st, baustelle: ort })]);
const morgen = () => new Date(Date.now() + 86400000).toISOString();
const spiegel = (an) => db.query("insert into public.app_config (key, value) values ('kv_spiegel', jsonb_build_object('ln', $1::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object('ln', $1::text)", [an]);
beforeAll(async () => { db = await welt(); }, 600000);
afterAll(async () => { await db?.close(); });

it("clé AUS : refus, et le tour de garde ne fait rien", async () => {
  expect(await code(rpcAls(db, "tom")("josan_wache_setzen", { p_id: "w", p_art: "zeit", p_satz: "x", p_faellig_am: morgen() }))).toBe("42501");
  expect(await takt()).toBe(0);
});
it("un moment : sonne une fois à l'heure, chez la personne seule ; retiré, il se tait", async () => {
  await schalter(db, { [KLE]: "an", "smart.dauerauftrag_server": "ein" });
  const tom = rpcAls(db, "tom"); const am = morgen();
  expect(await tom("josan_wache_setzen", { p_id: "tuev", p_art: "zeit", p_satz: "TÜV", p_faellig_am: am })).toMatchObject({ neu: true });
  expect(await tom("josan_wache_setzen", { p_id: "tuev", p_art: "zeit", p_satz: "TÜV", p_faellig_am: am })).toMatchObject({ neu: false });
  await tom("josan_wache_setzen", { p_id: "weg", p_art: "zeit", p_satz: "Weg", p_faellig_am: am });
  expect((await tom("josan_dauer_lage")).wachen.map((w) => w.id).sort()).toEqual(["tuev", "weg"]);
  expect(await rpcAls(db, "eva")("josan_wache_weg", { p_id: "weg" })).toEqual({ zurueckgezogen: 0 });
  expect(await tom("josan_wache_weg", { p_id: "weg" })).toEqual({ zurueckgezogen: 1 });
  expect(await takt()).toBe(0);
  const spaet = new Date(Date.now() + 2 * 86400000).toISOString();
  expect([await takt(spaet), await takt(spaet)]).toEqual([1, 0]);
  expect((await glocken(db, "tom", "assistent_wache")).map((g) => [g.titel, g.text])).toEqual([["Josan erinnert dich", "TÜV"]]);
  expect(await glocken(db, "eva", "assistent_wache")).toEqual([]);
  expect((await tom("josan_dauer_lage")).wachen).toEqual([]);
  expect(await code(tom("josan_wache_setzen", { p_id: "alt", p_art: "zeit", p_satz: "x", p_faellig_am: "2020-01-01T00:00:00Z" }))).toBe("22023");
});
it("un LN : ce qui est déjà là ne compte pas, le nouveau sonne une fois, un autre chantier non", async () => {
  const eva = rpcAls(db, "eva"); await spiegel("an");
  await ln("KW51|0|0", "Hanau"); await ln("KW52|0|1", "Hanau", "abgelehnt");
  expect(await eva("josan_wache_setzen", { p_id: "h", p_art: "ln", p_satz: "Sag mir, wenn der LN Hanau da ist", p_baustelle: "Hanau" })).toMatchObject({ neu: true, schon: 1 });
  await ln("KW52|1|0", "Kandel"); expect(await takt()).toBe(0);
  await ln("KW52|0|1", "hanau "); expect([await takt(), await takt()]).toEqual([1, 0]);
  expect((await glocken(db, "eva", "assistent_wache"))[0].text).toBe("Der Leistungsnachweis ist da: hanau · KW52");
  await eva("josan_wache_setzen", { p_id: "k", p_art: "ln", p_satz: "x", p_kw: 5 });
  await ln("KW52|2|2", "Kandel"); expect(await takt()).toBe(0); await ln("KW05|2|2", "Kandel"); expect(await takt()).toBe(1);
});
it("le droit de lire les LN relu au passage ; le miroir éteint se dit ; anon et inactif : rien", async () => {
  const eva = rpcAls(db, "eva");
  await eva("josan_wache_setzen", { p_id: "r", p_art: "ln", p_satz: "x", p_baustelle: "Kandel" });
  await db.exec("alter function public.app_state_lesbar(text) rename to app_state_lesbar_echt; create function public.app_state_lesbar(p_key text) returns boolean language sql stable as $$ select p_key <> 'state:ln' $$;");
  await ln("KW52|3|3", "Kandel"); expect(await takt()).toBe(0);
  expect(await code(eva("josan_wache_setzen", { p_id: "r2", p_art: "ln", p_satz: "x" }))).toBe("42501");
  await db.exec("drop function public.app_state_lesbar(text); alter function public.app_state_lesbar_echt(text) rename to app_state_lesbar;");
  expect(await takt()).toBe(1);
  await spiegel("aus"); expect(await code(eva("josan_wache_setzen", { p_id: "r3", p_art: "ln", p_satz: "x" }))).toBe("55000");
  for (const wer of [null, "alt"]) expect(await code(rpcAls(db, wer)("josan_wache_setzen", { p_id: "z", p_art: "zeit", p_satz: "x", p_faellig_am: morgen() }))).toBe("42501");
});
it("aller, retour, aller : l'inverse rend la lecture d'avant et garde les demandes", async () => {
  await db.exec("create or replace function cron.unschedule(text) returns boolean language sql as $$ select true $$");   // le décor n'a que cron.schedule
  await db.exec(sqlDatei(`supabase/rollback/${DATEI}_inverse.sql`));
  expect((await rpcAls(db, "tom")("josan_dauer_lage")).wachen).toBeUndefined();
  expect((await db.query("select count(*)::int n from public.josan_wachen")).rows[0].n).toBeGreaterThan(0);
  await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`)); await db.exec(sqlDatei(`supabase/migrations/${DATEI}.sql`));
  expect((await rpcAls(db, "tom")("josan_dauer_lage")).wachen).toEqual([]);
});
