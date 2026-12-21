// ============================================================
//  TAGESBERICHT · KONZEPT-REST B — D5 : « Umbenennen ab Datum » reporte la Frist, sous un vrai Postgres (PGlite).
//  Le monde : TOUTES les migrations du dépôt. Le chemin du client, de bout en bout : stammOps.themaUmbenennen →
//  tagesbericht_stamm_schreiben (la RPC existante), puis fristUmziehen (fristenRepository.js) dont la porte appelle
//  tagesbericht_frist_regeln / tagesbericht_frist_schreiben (les RPC existantes de D5, leitung). Données INVENTÉES.
//   ① la règle est reportée sur la tâche neuve à partir du jour ; l'ancienne garde sa règle et ses exécutions ;
//      la personne voit les échéances de l'ancienne jusqu'à la veille, celles de la neuve à partir du jour
//   ② rejeu : rien de doublé ; clé fristen AUS : le report refuse (42501) et rien n'est écrit
//   ③ k97p R2 : renommage daté dans le passé (16.11, heute 25.11) → la règle de la neuve part du 25.11 : aucune
//      échéance « überfällig » sur la neuve ; l'ancienne garde les siennes jusqu'au 15.11
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/team-t2k/_welt.js";
import { themaUmbenennen } from "../stammOps.js";
import { fristUmzugPlan, fristUmziehen } from "../fristenRepository.js";

const uid = (i) => `00000000-0000-4000-8000-0000112624${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:  { sub: uid(1), email: "leitung-a@tbfu.test", role: "disposition", drole: "chefin",     name: "Leitung A" },
  bea: { sub: uid(2), email: "person-b@tbfu.test",  role: "disposition", drole: "verwaltung", name: "Person B" },
});
const T_ALT = uid(40);
const AN = { "tagesbericht:modul": "an", "tagesbericht:fristen": "an" };
let db, PLAN, F_ALT;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: K[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const fehler = async (p) => { try { return await p; } catch (e) { return { fehler: String(e.message || e), code: e.code || null }; } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:fristen')
    || excluded.value`, [JSON.stringify(werte)]);
const heute = (d) => q("select set_config('tb.heute', $1, false)", [d]);
/** La porte de D5 telle que la voit la leitung (mêmes RPC, mêmes paramètres que fristenRepository). */
const porte = {
  regeln: () => fehler(rpc("gf", "select public.tagesbericht_frist_regeln() r")),
  schreiben: ({ frist, version = null }) => fehler(rpc("gf", "select public.tagesbericht_frist_schreiben($1::jsonb, $2) r", [JSON.stringify(frist), version])),
};
const termine = async () => (await rpc("bea", "select public.tagesbericht_fristen_lesen() r")).fristen
  .map((f) => `${f.thema_id === T_ALT ? "alt" : "neu"}:${f.faellig_am}`);

beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, $3, $4, $5, true)",
      [k.sub, k.email, k.role, k.drole, k.name]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await heute("2026-11-25");
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('buch', 'Buchhaltung', 1)");
  await q(`insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ($1, 'buch', 'Umsatzsteuer', 1, '2026-01-01')`, [T_ALT]);
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($1, $2, 'buch', 'haupt', '2026-01-01')`,
    [uid(20), K.bea.sub]);
  await schalter(AN);
  // la règle (vendredis depuis le 01.11), une exécution faite le 20.11
  F_ALT = (await porte.schreiben({ frist: { thema_id: T_ALT, regel: { art: "woechentlich", wochentag: 5 }, gueltig_ab: "2026-11-01" } })).id;
  await rpc("bea", "select public.tagesbericht_frist_erledigen($1::uuid, '2026-11-20'::date) r", [F_ALT]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("① « Umbenennen ab Datum » : la Frist suit la tâche neuve", () => {
  it("le renommage (RPC existante) puis le report : la règle sur la neuve dès le 01.12 ; l'ancienne garde règle et exécution", async () => {
    const thema = (await rpc("gf", "select public.tagesbericht_stamm_lesen() r")).themen.find((t) => t.id === T_ALT);
    const ops = themaUmbenennen({ thema, neuerTitel: "Umsatzsteuer-Voranmeldung", ab: "2026-12-01" });
    PLAN = fristUmzugPlan(ops, thema);
    expect(PLAN).toEqual({ alt: T_ALT, neu: ops[1].id, ab: "2026-12-01" });
    await rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
    const u = await fristUmziehen(PLAN, porte);
    expect(u).toMatchObject({ uebertragen: true, regel: { thema_id: PLAN.neu, regel: { art: "woechentlich", wochentag: 5 }, gueltig_ab: "2026-12-01", version: 1 } });
    const regeln = await porte.regeln();
    expect(regeln.map((r) => [r.thema_id === T_ALT ? "alt" : "neu", r.gueltig_ab]).sort()).toEqual([["alt", "2026-11-01"], ["neu", "2026-12-01"]]);
    expect(regeln.find((r) => r.thema_id === T_ALT)).toMatchObject({ id: F_ALT, version: 1, archiviert: false });
    expect(await eins("select count(*)::int n from public.tagesbericht_frist_erledigt where frist_id = $1 and archiviert_am is null", [F_ALT])).toEqual({ n: 1 });
  });
  it("la personne : les échéances de l'ancienne jusqu'au 30.11, celles de la neuve à partir du 01.12 (vendredi 04.12)", async () => {
    await heute("2026-11-30");
    try {
      expect(await termine()).toEqual(["alt:2026-11-06", "alt:2026-11-13", "alt:2026-11-27", "neu:2026-12-04"]);
    } finally { await heute("2026-11-25"); }
  });
});

describe("② rejeu et clé AUS", () => {
  it("rejouer le report : la même règle rendue, rien de doublé", async () => {
    const vor = await eins("select count(*)::int n from public.tagesbericht_fristen");
    expect(await fristUmziehen(PLAN, porte)).toMatchObject({ uebertragen: true, regel: { thema_id: PLAN.neu, version: 1 } });
    expect(await eins("select count(*)::int n from public.tagesbericht_fristen")).toEqual(vor);
  });
  it("clé fristen AUS : le report refuse (42501), rien n'est écrit", async () => {
    await schalter({ "tagesbericht:modul": "an" });
    try {
      const vor = await eins("select count(*)::int n from public.tagesbericht_fristen");
      expect(await fristUmziehen({ ...PLAN, neu: uid(41) }, porte)).toMatchObject({ code: "42501" });
      expect(await eins("select count(*)::int n from public.tagesbericht_fristen")).toEqual(vor);
    } finally { await schalter(AN); }
  });
});

describe("③ k97p R2 : renommage daté dans le passé", () => {
  const T_ZWEI = uid(42);
  it("la Frist reportée part d'aujourd'hui : la neuve n'a aucune échéance passée", async () => {
    await q(`insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ($1, 'buch', 'Mahnwesen', 2, '2026-01-01')`, [T_ZWEI]);
    const F_ZWEI = (await porte.schreiben({ frist: { thema_id: T_ZWEI, regel: { art: "woechentlich", wochentag: 5 }, gueltig_ab: "2026-11-01" } })).id;
    expect(F_ZWEI).toBeTruthy();
    const thema = (await rpc("gf", "select public.tagesbericht_stamm_lesen() r")).themen.find((t) => t.id === T_ZWEI);
    const ops = themaUmbenennen({ thema, neuerTitel: "Mahnungen", ab: "2026-11-16" });
    const plan = fristUmzugPlan(ops, thema);
    await rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
    expect(await fristUmziehen({ ...plan, heute: "2026-11-25" }, porte)).toMatchObject({ uebertragen: true, regel: { thema_id: plan.neu, gueltig_ab: "2026-11-25" } });
    const faelle = (await rpc("bea", "select public.tagesbericht_fristen_lesen() r")).fristen
      .filter((f) => f.thema_id === T_ZWEI || f.thema_id === plan.neu)
      .map((f) => `${f.thema_id === T_ZWEI ? "alt" : "neu"}:${f.faellig_am}`);
    expect(faelle).toEqual(["alt:2026-11-06", "alt:2026-11-13", "neu:2026-11-27"]);
  });
});
