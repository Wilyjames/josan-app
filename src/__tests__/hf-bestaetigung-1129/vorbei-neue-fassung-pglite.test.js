// ============================================================
//  HOTFIX 29.11.2026 · BESTÄTIGUNG — SERVEUR (trg_15y_conf2_vorbei).
//  Une Schicht décalée PLUS TARD le même jour : la réponse à la NOUVELLE version,
//  donnée après l'ancienne fin et avant la nouvelle, était refusée (42501 « vorbei »)
//  parce que la porte prenait least(plan, snap neuf, snap ANCIEN).
//  Banc minimal : PGlite, la table app_state, les corps RELUS EN PROD (lecture seule,
//  29.11) de conf2_schicht_ende / conf2_schicht_ende_plan / conf2_vorbei_garde, puis la
//  migration 20261129950000. Session MA simulée (app_state_ma_sitzung = vrai), carte
//  normalisée telle quelle. ROUGE avec le corps de prod, VERT avec la migration.
//  Cas inventés.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const ICI = new URL(".", import.meta.url);
const lies = (f) => fs.readFileSync(new URL(f, ICI), "utf8");
const MIGRATION = fs.readFileSync(new URL("../../../supabase/migrations/20261129950000_hf_bestaetigung_vorbei_neue_fassung.sql", ICI), "utf8");

// ---- l'heure de Berlin, pour poser une Schicht autour de MAINTENANT ----------------
const berlin = (t) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(t).map((x) => [x.type, x.value])); return { d: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}` }; };
const H = 3600e3;
function lage() {
  const jetzt = Date.now();
  const beginn = berlin(new Date(jetzt - 3 * H));          // la Schicht commence il y a 3 h (son jour = celui du début)
  const altEnde = berlin(new Date(jetzt - 1 * H)).hm;     // ancienne fin : il y a 1 h
  const neuEnde = berlin(new Date(jetzt + 2 * H)).hm;     // nouvelle fin : dans 2 h
  const tag0 = new Date(beginn.d + "T12:00:00Z");
  const wd = (tag0.getUTCDay() + 6) % 7;                   // lundi = 0
  const mo = new Date(tag0.getTime() - wd * 864e5);
  const dd = (x) => `${String(x.getUTCDate()).padStart(2, "0")}.${String(x.getUTCMonth() + 1).padStart(2, "0")}`;
  const so = new Date(mo.getTime() + 6 * 864e5);
  const tag = `${dd(mo)}-${dd(so)}.${String(so.getUTCFullYear()).slice(2)}`;
  return { tag, monday: mo.toISOString().slice(0, 10) + "T00:00:00+01:00", wd, d: beginn.d, alt: `${beginn.hm}-${altEnde}`, neu: `${beginn.hm}-${neuEnde}` };
}
const L = lage();
const SK = `b0:t${L.wd}:p0`, WK = `${L.tag}_ma-t1`;
const plan = (u) => JSON.stringify({ tag: L.tag, monday: L.monday, blocks: [{ d: Array(7).fill(null).map((_, i) => (i === L.wd ? [u] : [""])) }] });
const eintrag = (u, st, ts) => ({ st, ts, quelle: "app", v: `${L.d}|B|T|F`, snap: { d: L.d, u, b: "B", t: "T", f: "F" } });
const conf2 = (e) => JSON.stringify({ [WK]: { ts: new Date().toISOString(), schichten: e ? { [SK]: e } : {} } });

let db;
async function aufbauen(mitHotfix) {
  db = new PGlite();
  await db.exec(`
    create table public.app_state (key text primary key, value text, version bigint default 1, updated_at timestamptz default now());
    create table public.app_config (key text primary key, value jsonb);
    create function public.app_state_ma_sitzung() returns boolean language sql as 'select true';
    create function public.app_state_ma_karte_norm(p jsonb) returns jsonb language sql as 'select p';
    create function public.app_state_ma_akte(out ma_id text, out ma_name text) language sql as $$select 'ma-t1-id'::text, 'ma-t1'::text$$;
    create function public.a22_wochen_eintrag_schluessel(jsonb, text, text, text) returns text language sql as 'select null::text';
    do $$ begin if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
      if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if; end $$;`);
  await db.exec(lies("_conf2_ende_prod_1129.sql"));
  await db.exec(lies("_b6_prod_1129.sql"));
  await db.query("insert into public.app_config (key, value) values ('read_from', $1)", [JSON.stringify({ "ma:schichten_nur_versendet": "an" })]);
  await db.exec(lies("_conf2_vorbei_garde_prod_1129.sql"));
  if (mitHotfix) await db.exec(MIGRATION);
  await db.exec(`create trigger trg_15y_conf2_vorbei before insert or update on public.app_state for each row
                 when (new.key = 'state:conf2') execute function public.conf2_vorbei_garde();`);
}
const setzen = (k, v) => db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, v]);
const maSchreibt = (v) => db.query("update public.app_state set value = $1 where key = 'state:conf2'", [v]).then(() => null, (e) => String(e.message || e));
const roh = async (v) => { await db.exec("alter table public.app_state disable trigger trg_15y_conf2_vorbei"); await setzen("state:conf2", v); await db.exec("alter table public.app_state enable trigger trg_15y_conf2_vorbei"); };

async function szenarien() {
  const r = {};
  // ③ « Plan senden » d'abord : semaine non envoyée → refus ; envoyée → passe (Schicht à venir : la nouvelle fin)
  await setzen("plan:week:" + L.tag, plan(L.neu));
  await setzen("state:wa", "{}");
  await roh(conf2(null));
  r.ungesendet = await maSchreibt(conf2(eintrag(L.neu, "bestaetigt", new Date().toISOString())));
  await roh(conf2(null));
  r.ungesendetAbgelehnt = await maSchreibt(conf2({ ...eintrag(L.neu, "abgelehnt", new Date().toISOString()), grund: "krank" }));
  await setzen("state:wa", JSON.stringify({ [`${L.tag}_MA-T1`]: new Date(Date.now() - 5 * H).toISOString() }));
  await roh(conf2(null));
  r.gesendet = await maSchreibt(conf2(eintrag(L.neu, "bestaetigt", new Date().toISOString())));
  await db.query("update public.app_config set value = '{}' where key = 'read_from'");
  await setzen("state:wa", "{}"); await roh(conf2(null));
  r.schalterAus = await maSchreibt(conf2(eintrag(L.neu, "bestaetigt", new Date().toISOString())));
  await db.query("update public.app_config set value = $1 where key = 'read_from'", [JSON.stringify({ "ma:schichten_nur_versendet": "an" })]);
  await setzen("state:wa", JSON.stringify({ [`${L.tag}_MA-T1`]: new Date(Date.now() - 5 * H).toISOString() }));
  const altTs = new Date(Date.now() - 4 * H).toISOString(), jetzt = new Date().toISOString();
  // ① décalée plus tard : l'ancienne réponse (confirmée, 3 h avant) ; le plan porte la nouvelle fin
  await setzen("plan:week:" + L.tag, plan(L.neu));
  await roh(conf2(eintrag(L.alt, "bestaetigt", altTs)));
  r.neuBestaetigt = await maSchreibt(conf2(eintrag(L.neu, "bestaetigt", jetzt)));
  await roh(conf2(eintrag(L.alt, "pendeln", altTs)));
  r.neuNachPendeln = await maSchreibt(conf2(eintrag(L.neu, "bestaetigt", jetzt)));
  // ② témoins : la porte d'avant, intacte
  await roh(conf2(eintrag(L.alt, "bestaetigt", altTs)));
  r.snapGefaelscht = await maSchreibt(conf2(eintrag(`${L.neu.split("-")[0]}-23:59`, "bestaetigt", jetzt)));   // snap ≠ plan
  await setzen("plan:week:" + L.tag, plan(L.alt));                                                            // le plan n'a PAS bougé : finie
  await roh(conf2(eintrag(L.alt, "offen", altTs)));
  r.wirklichVorbei = await maSchreibt(conf2(eintrag(L.alt, "bestaetigt", jetzt)));
  await setzen("plan:week:" + L.tag, plan(L.neu));
  await roh(conf2(eintrag(L.alt, "bestaetigt", altTs)));
  r.entfernen = await maSchreibt(conf2(null));                                                                // retirer : le juge d'avant
  return r;
}

afterAll(async () => { if (db) await db.close(); });

describe("HF 29.11 — trg_15y_conf2_vorbei : la nouvelle version se juge à sa nouvelle fin", () => {
  let vorher, nachher;
  beforeAll(async () => {
    await aufbauen(false); vorher = await szenarien(); await db.close();
    await aufbauen(true); nachher = await szenarien();
  }, 120000);

  it("ROUGE (corps de prod) : la réponse à la Schicht décalée est refusée « vorbei »", () => {
    expect(vorher.neuBestaetigt).toMatch(/Die Schicht ist vorbei/);
    expect(vorher.neuNachPendeln).toMatch(/Die Schicht ist vorbei/);
  });
  it("VERT (migration) : elle passe, avant la nouvelle fin", () => {
    expect(nachher.neuBestaetigt).toBeNull();
    expect(nachher.neuNachPendeln).toBeNull();
  });
  it("« Plan senden » d'abord : ROUGE (corps de prod) la semaine non envoyée se confirme ; VERT : refusée", () => {
    expect(vorher.ungesendet).toBeNull();
    expect(vorher.ungesendetAbgelehnt).toBeNull();
    expect(nachher.ungesendet).toMatch(/Noch nicht freigegeben/);
    expect(nachher.ungesendetAbgelehnt).toMatch(/Noch nicht freigegeben/);
  });
  it("témoins : semaine envoyée → passe ; interrupteur ma:schichten_nur_versendet AUS → comme hier", () => {
    expect(nachher.gesendet).toBeNull();
    expect(nachher.schalterAus).toBeNull();
    expect(vorher.gesendet).toBeNull();
  });
  it("témoins inchangés : snap forgé, Schicht vraiment finie, effacement — refusés avant comme après", () => {
    for (const k of ["snapGefaelscht", "wirklichVorbei", "entfernen"]) {
      expect(vorher[k], k + " (avant)").toMatch(/vorbei/);
      expect(nachher[k], k + " (après)").toMatch(/vorbei/);
    }
  });
});
