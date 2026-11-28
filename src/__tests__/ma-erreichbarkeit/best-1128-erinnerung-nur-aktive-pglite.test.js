// ============================================================
//  AUDIT APP · lot BEST (28.11.2026) — 20261128230000 : la relance de
//  Bestätigung ne vise plus une ancienne fiche INACTIVE au même nom.
//   ① avant (20261123110000) : cellule SANS maId, fiche active + ancienne
//      fiche inactive au même nom → la cloche part à la fiche inactive
//      (insérée la première : « limit 1 » sans ordre) ;
//   ② après : la cloche part à la fiche active ; rejouable ;
//   ③ après, sous ma:homonym_kein_namensrueckfall = an : l'entrée conf2
//      « <tag>_<maId actif> » (écrite par l'homme) se lit → plus de relance ;
//   ④ deux fiches ACTIVES au même nom : rien ne change (lese_id null, repli du nom) ;
//      fonction fermée à anon/authenticated.
//  DONNÉES INVENTÉES.
// ============================================================
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261128230000_bestaetigung_erinnerung_nur_aktive.sql";
const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", NEU), "utf8");
let db; let ver = 9900;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1,$2,$3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const ID = (n) => `00000000-0000-4000-8000-000000b1280${n}`;
const TAG = "07.12-13.12.26";
const JETZT = "2026-12-04T09:00:00Z";
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
const offen = async () => (await q(`select ma_id from public.bestaetigung_offen($1::timestamptz,
  (select value::jsonb from public.app_state where key = 'state:wa'),
  (select value::jsonb from public.app_state where key = 'state:conf2'),
  '{}'::jsonb) order by 1`, [JETZT])).map((r) => r.ma_id);

async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,$2,$3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,6) returning id`, [w])).id;
  for (const [d, roh, zeilen] of kasten) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(roh)])).id;
    for (const [pi, z] of zeilen) await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1,$2,$3)`, [s, pi, JSON.stringify(z)]);
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((f) => f !== NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  // l'ancienne fiche INACTIVE est insérée la première (le cas de prod : la fiche d'octobre)
  await db.exec(`insert into public.mitarbeiter (name, source_key, aktiv) values ('Ma Eins', 'alt-1', false);
    insert into auth.users (id, email) values ('${ID(1)}', 'ma1@s.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ('${ID(1)}', 'ma1@s.test', 'mitarbeiter', null, '{}', true, 'ma-1');
    insert into public.mitarbeiter (name, source_key) values ('Ma Eins', 'ma-1');`);
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;`);
  await woche(TAG, "2026-12-07", [[1, tagRoh(), [[0, zelle("Ma Eins")]]]]);   // cellule SANS maId
  await kv("state:wa", { [`${TAG}_ma eins`]: "2026-12-01T09:00:00.000Z" });
  await kv("state:conf2", {});
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("BEST 28.11 · 20261128230000 · relance et fiche inactive", () => {
  it("① avant : la relance vise l'ancienne fiche inactive (défaut)", async () => {
    expect(await offen()).toEqual(["alt-1"]);
  });
  it("② après : la relance vise la fiche active ; rejouable", async () => {
    await db.exec(MIG); await db.exec(MIG);
    expect(await offen()).toEqual(["ma-1"]);
  });
  it("③ A22 an : l'entrée conf2 sous le maId actif se lit → plus rien à relancer", async () => {
    await db.query(`update public.app_config set value = value || '{"ma:homonym_kein_namensrueckfall":"an"}'::jsonb where key = 'read_from'`);
    await kv("state:conf2", { [`${TAG}_ma-1`]: { name: "Ma Eins", schichten: { "b0:t1:p0": { st: "bestaetigt", ts: "2026-12-02T10:00:00.000Z" } } } });
    expect(await offen()).toEqual([]);
    await kv("state:conf2", {});
  });
  it("④ deux fiches ACTIVES : lese_id reste null (inchangé) ; fonction fermée", async () => {
    await db.exec(`insert into public.mitarbeiter (name, source_key) values ('Ma Eins', 'ma-9')`);
    await kv("state:conf2", { [`${TAG}_ma-1`]: { name: "Ma Eins", schichten: { "b0:t1:p0": { st: "bestaetigt" } } } });
    expect(await offen()).toEqual([]);   // lese_id null : l'entrée se retrouve par le repli du nom inscrit (a22_wochen_eintrag_schluessel), comme avant
    await kv("state:conf2", {});
    expect(await offen()).toHaveLength(1);   // sans réponse : relancé (une des deux fiches actives, comme avant ; la cellule réelle porte son maId)
    const x = (await eins(`select bool_or(has_function_privilege(r, 'public.bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb)', 'EXECUTE')) e
      from unnest(array['anon','authenticated']) r`)).e;
    expect(x).toBe(false);
  });
});
