// ============================================================
//  LOT L · 15/16, RELECTURE (M1.lot-l2, 11.11.2026) — 20261111111950 et
//  20261111111960 redéfinissent TOUTES DEUX app_state_dispo_schreib_urteil.
//  Défaut trouvé : 1950 posée SANS 1960 (ou rejouée APRÈS elle) retirait, à EIN,
//  state:wa au LN-Manager — contre la décision n°18 (« rien ne lui est retiré »).
//  Correction en place : 1950 porte la même condition que 1960 ; les deux
//  fichiers posent la même fonction, dans n'importe quel ordre et n'importe quel
//  sous-ensemble. Droits de PRODUCTION. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261111111950_lot_l_stunden_schreiben_nicht_mit_plan_write_allein.sql";
const FOLGE = "20261111111960_lot_l_stunden_wa_bleibt_dem_ln_manager.sql";
const HEURES = ["state:ist", "state:wa", "state:conf", "state:conf2", "state:durchfuehrung", "state:anwesen"];
const uid = (i) => `00000000-0000-4000-8000-0000082211${String(i).padStart(2, "0")}`;
let db;
let KONTEN = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"stunden_ohne_plan_write": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'stunden_ohne_plan_write' where key = 'read_from'");
/** Une UPDATE réelle sous la session du compte ; true = la ligne a changé. Rien ne reste. */
async function schreibt(konto, key) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: konto.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return (await db.query("update public.app_state set value = $2 where key = $1 returning key", [key, JSON.stringify({ neu: 1 })])).rows.length === 1;
  } catch {
    return false;
  } finally {
    await db.exec("rollback");
  }
}
/** Tout ce que chaque profil Dispo écrit des six clés d'heures. */
const alle = async () => {
  const aus = [];
  for (const [name, k] of Object.entries(KONTEN)) for (const key of HEURES) if (await schreibt(k, key)) aus.push(name + " " + key);
  return aus.sort();
};
const verluste = async () => {
  await schalter(false);
  const vor = await alle();
  await schalter(true);
  const mit = await alle();
  await schalter(false);
  expect(mit.filter((x) => !vor.includes(x)), "aucun gain").toEqual([]);
  return vor.filter((x) => !mit.includes(x));
};
const NUR_DREI = ["fuhrpark", "kraftstoff", "material"].flatMap((d) => HEURES.map((k) => d + " " + k)).sort();
const koerper = async () => (await q("select md5(pg_get_functiondef('public.app_state_dispo_schreib_urteil(text)'::regprocedure)) m"))[0].m;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== FOLGE) await spielen(db, f);   // 1950 SEULE
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  // TOUS les profils Dispo du serveur (pas un échantillon) : le compte des pertes est complet.
  const droles = (await q("select drole from public.app_state_dispo_profil order by 1")).map((x) => x.drole);
  KONTEN = Object.fromEntries(droles.map((d, i) => [d, { sub: uid(i + 1), drole: d }]));
  for (const [name, k] of Object.entries(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@p082b.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true)", [k.sub, `${name}@p082b.test`, k.drole]);
  }
  for (const key of HEURES) await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify({ alt: 1 })]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("lot L 15/16 · relecture — 1950 sans 1960, 1960 puis 1950 : personne d'autre ne perd rien", () => {
  it("le décor : quinze profils Dispo au moins, dont le LN-Manager", () => {
    expect(Object.keys(KONTEN).length).toBeGreaterThanOrEqual(15);
    expect(Object.keys(KONTEN)).toEqual(expect.arrayContaining(["lnb", "material", "kraftstoff", "fuhrpark"]));
  });

  it("① 1950 SEULE, EIN : le LN-Manager garde state:wa ; pertes = Material, Kraftstoff, Fuhrpark, rien d'autre", async () => {
    expect(await verluste()).toEqual(NUR_DREI);
    await schalter(true);
    expect(await schreibt(KONTEN.lnb, "state:wa")).toBe(true);
    await schalter(false);
  });

  it("② 1950 puis 1960 (l'ordre de pose) : la même fonction, les mêmes pertes", async () => {
    const seule = await koerper();
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", FOLGE), "utf8")));
    expect(await verluste()).toEqual(NUR_DREI);
    expect(await koerper(), "1960 ne change plus rien à ce que 1950 a posé").toBe(seule);
  });

  it("③ 1950 rejouée APRÈS 1960 (ordre inverse, rejeu) : le LN-Manager garde toujours state:wa", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIGRATION), "utf8")));
    expect(await verluste()).toEqual(NUR_DREI);
    await schalter(true);
    expect(await schreibt(KONTEN.lnb, "state:wa")).toBe(true);
    expect(await schreibt(KONTEN.material, "state:wa")).toBe(false);
    await schalter(false);
  });

  it("④ AUS (défaut) : chacun écrit ce qu'il écrivait — Material écrit encore state:ist", async () => {
    expect(await schreibt(KONTEN.material, "state:ist")).toBe(true);
  });
});
