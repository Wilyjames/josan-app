// ============================================================
//  LOT L · 15 (11.11.2026) — P082-1 : Materialwirtschaft, Kraftstoff et
//  Fuhrpark écrivaient par REST les Ist-Zeiten, les Wochenbestätigungen,
//  conf/conf2, Durchführung et Anwesenheit de tous les Mitarbeiter (plan.write
//  leur est donné pour le planning colonne par colonne). 20261111111950 : sur
//  ces six clés, plan.write ne compte que pour qui planifie (plan.anlegen) —
//  derrière l'interrupteur read_from.stunden_ohne_plan_write (AUS par défaut).
//  Reprend le banc rouge du parcours 082 (material-schreibt-keine-stunden),
//  même monde (droits de production). `LOTL_OHNE=1` : sans les migrations, ② rouge.
//  20261111111960 (décision n°18) : à EIN le LN-Manager garde state:wa.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261111111950_lot_l_stunden_schreiben_nicht_mit_plan_write_allein.sql";
const FOLGE = "20261111111960_lot_l_stunden_wa_bleibt_dem_ln_manager.sql";   // décision n°18 : le LN-Manager garde state:wa
const OHNE = process.env.LOTL_OHNE === "1";
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"stunden_ohne_plan_write": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'stunden_ohne_plan_write' where key = 'read_from'");
const uid = (i) => `00000000-0000-4000-8000-0000082111${String(i).padStart(2, "0")}`;
const KONTEN = {
  material: { sub: uid(1), drole: "material" },
  kraftstoff: { sub: uid(2), drole: "kraftstoff" },
  fuhrpark: { sub: uid(3), drole: "fuhrpark" },
  lnb: { sub: uid(7), drole: "lnb" },
  einsatzleiter: { sub: uid(4), drole: "einsatzleiter" },
  teamleiter: { sub: uid(5), drole: "teamleiter" },
  master: { sub: uid(6), drole: "master" },
};
const W = "09.11-15.11.26";
const STUNDEN = {
  "state:ist": { [`${W}_0_0_0`]: { von: "07:05", bis: "19:02", st: "ok", plan: 690 } },
  "state:wa": { [`${W}_erika muster`]: "2026-11-09T18:00:00Z" },
  "state:conf": { [`${W}_Erika Muster`]: "2026-11-09T18:00:00Z" },
  "state:conf2": { [`${W}|0|0`]: { wer: "Erika Muster", ts: "2026-11-09T18:00:00Z" } },
  "state:durchfuehrung": { [`${W}_0_0`]: { st: "ok" } },
  "state:anwesen": { [`${W}_0_0`]: { da: true } },
};
const HEURES = Object.keys(STUNDEN);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

/** Une UPDATE réelle sous la session du compte ; true = la ligne a changé. Rien ne reste. */
async function schreibt(konto, key, wert) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: konto.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await db.query("update public.app_state set value = $2 where key = $1 returning key", [key, JSON.stringify(wert)]);
    return r.rows.length === 1;
  } catch {
    return false;   // refus d'un déclencheur = pas écrit
  } finally {
    await db.exec("rollback");
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && (f === MIGRATION || f === FOLGE))) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  for (const [name, k] of Object.entries(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@p082.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true)", [k.sub, `${name}@p082.test`, k.drole]);
  }
  for (const [key, v] of Object.entries({ ...STUNDEN, "state:material": [] }))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("lot L 15 · ① le monde est celui de la production ; interrupteur AUS = avant", () => {
  it("les interrupteurs de la matrice d'écriture sont armés, et les droits sont ceux de prod", async () => {
    const s = (await q("select scharf, schreiben_scharf from public.app_state_matrix_schalter"))[0];
    expect(s).toEqual({ scharf: true, schreiben_scharf: true });
    const pw = (await q("select rolle::text r from public.role_permissions where permission = 'plan.write' order by 1")).map((x) => x.r);
    expect(pw).toEqual(expect.arrayContaining(["materialwirtschaft", "kraftstoff", "fuhrpark"]));
    const pa = (await q("select rolle::text r from public.role_permissions where permission = 'plan.anlegen'")).map((x) => x.r);
    for (const r of ["materialwirtschaft", "kraftstoff", "fuhrpark"]) expect(pa, r).not.toContain(r);
  });
  it("AUS (défaut) : rien ne change — Materialwirtschaft écrit encore state:ist et state:wa", async () => {
    expect(await schreibt(KONTEN.material, "state:ist", {})).toBe(true);
    expect(await schreibt(KONTEN.material, "state:wa", {})).toBe(true);
  });
});

describe("lot L 15 · ② EIN · un rôle « une colonne » n'écrit pas les heures des Mitarbeiter", () => {
  beforeAll(() => schalter(true));
  for (const d of ["material", "kraftstoff", "fuhrpark"]) {
    for (const key of HEURES) {
      it(`${d} ne vide pas ${key}`, async () => {
        expect(await schreibt(KONTEN[d], key, {})).toBe(false);
      });
    }
  }
  it("material ne déplace pas une Ist-Zeit validée (19:02 → 23:59)", async () => {
    const neu = { [`${W}_0_0_0`]: { ...STUNDEN["state:ist"][`${W}_0_0_0`], bis: "23:59" } };
    expect(await schreibt(KONTEN.material, "state:ist", neu)).toBe(false);
  });
  it("material ne retire pas la Wochenbestätigung d'un Mitarbeiter", async () => {
    expect(await schreibt(KONTEN.material, "state:wa", {})).toBe(false);
  });
});

describe("lot L 15 · ③ EIN · témoins : qui planifie écrit toujours, le Lager garde son domaine", () => {
  for (const d of ["einsatzleiter", "teamleiter", "master"]) {
    for (const key of ["state:ist", "state:wa", "state:conf2", "state:durchfuehrung"]) {
      it(`${d} (planifie : plan.anlegen) écrit toujours ${key}`, async () => {
        expect(await schreibt(KONTEN[d], key, STUNDEN[key])).toBe(true);
      });
    }
  }
  it("material écrit toujours son domaine (state:material)", async () => {
    expect(await schreibt(KONTEN.material, "state:material", [{ id: "p082-artikel", name: "Absperrbake" }])).toBe(true);
  });
});

describe("lot L 15 · ④ EIN · le compte exact des pertes, puis la bascule arrière", () => {
  const alle = async () => {
    const aus = [];
    for (const [name, k] of Object.entries(KONTEN)) for (const key of HEURES) if (await schreibt(k, key, STUNDEN[key])) aus.push(name + " " + key);
    return aus.sort();
  };
  it("perdent : material, kraftstoff, fuhrpark (les six clés) — personne d'autre ; le LN-Manager garde state:wa (20261111111960)", async () => {
    const mit = await alle();
    await schalter(false);
    const vor = await alle();
    await schalter(true);
    const verlust = vor.filter((x) => !mit.includes(x));
    expect(mit.filter((x) => !vor.includes(x)), "aucun gain").toEqual([]);
    expect(verlust).toEqual([
      ...["fuhrpark", "kraftstoff", "material"].flatMap((d) => HEURES.map((k) => d + " " + k)),
    ].sort());
  });
  it("EIN : le LN-Manager écrit toujours state:wa (rien ne lui est retiré)", async () => {
    expect(await schreibt(KONTEN.lnb, "state:wa", STUNDEN["state:wa"])).toBe(true);
    expect(await schreibt(KONTEN.material, "state:wa", {})).toBe(false);
  });
  it("bascule arrière : AUS rend l'écriture d'avant", async () => {
    await schalter(false);
    expect(await schreibt(KONTEN.material, "state:ist", {})).toBe(true);
  });
});
