// ============================================================
//  U-ROLES 11.11.2026 (P029/P030) — SERVER-SEITE DES SCHALTERS
//  read_from["stammdaten.schreiben_ohne_plan"] (Migration 20261111400200).
//
//  ① AUS (Wert fehlt, « aus », « an ») : die neue Fassung von
//    app_state_feld_halt urteilt für 16 Rollen × alle Schlüssel WIE die
//    Fassung 20261029181000 (aus ihrer Datei gelesen, als *_alt angelegt).
//  ② EIN : einzige Abweichung = app:stammdaten / stamm|mitarbeiter, und dort
//    genau die Paare, die der Client (roles.js stammGruppeDarf, derselbe
//    Schalter) verliert : die Einsatzleitung. Der Schalter nimmt nur.
//  ③ Wert entfernt : wieder wie ①.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE, stammGruppeDarf, setRollenSchalter, STAMM_OHNE_PLAN } from "../../lib/roles.js";

const ALT_DATEI = new URL("../../../supabase/migrations/20261029181000_r35_email_nur_verwaltung.sql", import.meta.url);
const NEU = "20261111400200_stammdaten_schreiben_ohne_plan.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
};
const KONTEN = [];
let SCHLUESSEL = [];
const schalter = async (wert) => {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [STAMM_OHNE_PLAN]);
  else await q("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [STAMM_OHNE_PLAN, wert]);
};
const abweichungen = async () => {
  const aus = [];
  for (const k of KONTEN) {
    await als(k.id, async () => {
      for (const s of SCHLUESSEL) {
        const [r] = await q("select public.app_state_feld_halt($1) as neu, public.app_state_feld_halt_alt($1) as alt", [s]);
        for (const g of r.alt) if (!r.neu.includes(g)) aus.push(`- ${k.wer}|${s}|${g}`);
        for (const g of r.neu) if (!r.alt.includes(g)) aus.push(`+ ${k.wer}|${s}|${g}`);
      }
    });
  }
  return aus.sort();
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  expect(liste, "die Migration liegt im Verzeichnis").toContain(NEU);
  for (const f of liste) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const sql = fs.readFileSync(ALT_DATEI, "utf8");
  const a = sql.indexOf("create or replace function public.app_state_feld_halt(p_gk text)");
  const e = sql.indexOf("end $function$;", a) + "end $function$;".length;
  expect(a).toBeGreaterThan(0);
  await db.exec(sql.slice(a, e).replace("public.app_state_feld_halt(", "public.app_state_feld_halt_alt("));
  await db.exec("grant execute on function public.app_state_feld_halt_alt(text) to authenticated");
  await db.exec("grant execute on function public.app_state_feld_halt(text) to authenticated");
  let i = 10;
  for (const d of ALLE_PROFILE) {
    const id = `00000000-0000-4000-8000-0000400200${i++}`;
    KONTEN.push({ wer: d, id });
    await q("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@u-roles.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true)", [id, `${d}@u-roles.test`, d]);
  }
  const ma = "00000000-0000-4000-8000-000040020099";
  KONTEN.push({ wer: "mitarbeiter", id: ma });
  await q("insert into auth.users (id, email) values ($1, 'ma@u-roles.test')", [ma]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'ma@u-roles.test', 'mitarbeiter', 'm-1', 'Anna Muster', true)", [ma]);
  SCHLUESSEL = (await q("select distinct grundschluessel from public.app_state_feldgruppe order by 1")).map((r) => r.grundschluessel);
}, 600000);
afterAll(async () => { setRollenSchalter(null); if (db) await db.close(); });

describe("stammdaten.schreiben_ohne_plan — Server (20261111400200)", () => {
  it("① AUS (fehlt, « aus », « an ») : 16 Rollen × alle Schlüssel wie 20261029181000", async () => {
    expect(KONTEN.length).toBe(16);
    expect(SCHLUESSEL).toContain("app:stammdaten");
    for (const w of [null, "aus", "an"]) {
      await schalter(w);
      expect(await abweichungen(), `Wert ${w}`).toEqual([]);
    }
    const [r] = await q("select public.app_state_stammdaten_ohne_plan_an() as an");
    expect(r.an).toBe(false);
  });

  it("② EIN : nur stamm/mitarbeiter von app:stammdaten, nur genommen, genau wie der Client", async () => {
    await schalter("ein");
    const [r] = await q("select public.app_state_stammdaten_ohne_plan_an() as an");
    expect(r.an).toBe(true);
    const server = await abweichungen();
    // Client, derselbe Schalter, Standardrechte
    const clientVerlust = (an) => {
      setRollenSchalter(() => (an ? { [STAMM_OHNE_PLAN]: "ein" } : {}));
      const out = [];
      for (const d of ALLE_PROFILE) for (const g of ["stamm", "mitarbeiter"]) if (stammGruppeDarf(g, d)) out.push(`${d}|${g}`);
      return out;
    };
    const vorher = clientVerlust(false), nachher = clientVerlust(true);
    setRollenSchalter(null);
    const client = vorher.filter((x) => !nachher.includes(x)).map((x) => { const [d, g] = x.split("|"); return `- ${d}|app:stammdaten|${g}`; }).sort();
    expect(client).toEqual(["- einsatzleiter|app:stammdaten|mitarbeiter", "- einsatzleiter|app:stammdaten|stamm"]);
    expect(server).toEqual(client);
  });

  it("③ Wert entfernt : zurück wie vorher", async () => {
    await schalter("ein");
    await schalter(null);
    expect(await abweichungen()).toEqual([]);
  });
});
