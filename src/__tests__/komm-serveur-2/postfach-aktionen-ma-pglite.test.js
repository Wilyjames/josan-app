// ============================================================
//  08.11.2026 · LAUF 4 · B.ks2-r — lot komm-serveur-2 (A p9g3, pour KOMM-9) — 20261108270700 :
//  surcharges p_ma text (« ma:<mitarbeiter_id> ») des RPC Postfach de 270100, sous PGlite, monde team-t2k.
//  ① chaque surcharge rend la même chose que la fonction uuid
//  ② ma inconnu ou mal formé → 22023 pour qui a le droit ; 42501 pour qui ne l'a pas (rien n'est appris)
//  ③ droits : surcharges anon non / authenticated oui, SECURITY DEFINER, search_path '' ; le résolveur fermé au client
//  Mutants à la fin (chacun tué). Rouge sans 270700 (KS2_ROT=1). Tout est INVENTÉ.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { POSTFACH_MA } from "../team-dispo-server-k7/_vertrag.js";

export const MA = "20261108270700_team_postfach_aktionen_ma.sql";
const ROT = process.env.KS2_ROT === "1";
const id = (n) => KONTEN[n].sub;
const START = new Date(Date.now() - 3 * 3600e3);
const plus = (min) => new Date(START.getTime() + min * 60e3).toISOString();
const REF = "2026-W45:4:7:anna-a";
const tag = (d) => new Date(Date.now() + d * 86400e3).toISOString().slice(0, 10);
let db;
// sans les horodatages posés par now() (deux transactions, deux now())
const ohneZeit = (x) => JSON.parse(JSON.stringify(x, (k, v) => (["am", "archiviert_am"].includes(k) ? undefined : v)));
const rufen = (wer, sql, p) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
async function inTx(fn) {
  await db.exec("begin");
  try { return await fn(); } finally { await db.exec("rollback"); }
}
// [nom, wer, sql uuid, sql ma, params(profil)]
const FAELLE = [
  ["protokoll", "tom", "select public.team_checkin_protokoll($1::uuid, null) r", "select public.team_checkin_protokoll(p_ma => $1::text) r", (p) => [p]],
  ["korrigieren", "tom", "select public.team_checkin_korrigieren('korr_ma01', $1::uuid, $2, 'vor_ort', $3, 'Telefonisch bestätigt') r",
    "select public.team_checkin_korrigieren('korr_ma01', p_ma => $1::text, p_ref => $2, p_feld => 'vor_ort', p_neu => $3, p_grund => 'Telefonisch bestätigt') r",
    (p) => [p, REF, plus(12)]],
  ["abwesenheit", "tom", "select public.team_abwesenheit_erfassen('abw_ma01', $1::uuid, 'krank', $2::date, null, null) r",
    "select public.team_abwesenheit_erfassen('abw_ma01', p_ma => $1::text, p_typ => 'krank', p_von => $2::date) r", (p) => [p, tag(40)]],
  ["schulung_zuweisen", "tom", "select public.team_schulung_zuweisen('sch_ma01', $1::uuid, 'Gleisbau', null, null) r",
    "select public.team_schulung_zuweisen('sch_ma01', p_ma => $1::text, p_thema => 'Gleisbau') r", (p) => [p]],
  ["schulungen_lesen", "tom", "select public.team_schulungen_lesen($1::uuid) r", "select public.team_schulungen_lesen(p_ma => $1::text) r", (p) => [p]],
];

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MA);
  db = await weltAufbauen({ ohne: ROT ? [MA] : [] });
  await db.query("insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, baustelle, start_am, unterwegs_am, vor_ort_am, feierabend_am, minuten) values ($1, $2, 'anna-a', 'Baustelle Nord', $3, $4, $5, null, 10)",
    [id("anna"), REF, plus(0), plus(-30), plus(10)]);
  await db.query("insert into public.app_state (key, value, version) values ('state:antraege', '[]'::jsonb, 1) on conflict (key) do update set value = excluded.value, version = 1");
  await db.query("insert into public.team_schulungen (id, profil, thema, von) values ('sch_ben1', $1, 'Erste Hilfe', $2), ('sch_ann1', $3, 'Sicherung', $2)", [id("ben"), id("tom"), id("anna")]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① même rendu que la fonction uuid", () => {
  for (const [nom, wer, sqlU, sqlM, p] of FAELLE) {
    it(`${nom} : « ma:anna-a » = profil uuid d'Anna (et un uuid passé en p_ma aussi)`, async () => {
      const u = await inTx(() => rufen(wer, sqlU, p(id("anna"))));
      const m = await inTx(() => rufen(wer, sqlM, p("ma:anna-a")));
      const mu = await inTx(() => rufen(wer, sqlM, p(id("anna"))));
      expect(typeof u).toBe("object");
      expect(ohneZeit(m)).toEqual(ohneZeit(u));
      expect(ohneZeit(mu)).toEqual(ohneZeit(u));
    });
  }
  it("Anna lit ses Schulungen par « ma:anna-a » comme par null (soi)", async () => {
    const soi = await rufen("anna", "select public.team_schulungen_lesen(null::uuid) r");
    expect(soi.map((x) => x.id)).toEqual(["sch_ann1"]);
    expect(await rufen("anna", "select public.team_schulungen_lesen(p_ma => 'ma:anna-a') r")).toEqual(soi);
  });
});

describe("② ma inconnu ou mal formé", () => {
  for (const [nom, wer, , sqlM, p] of FAELLE) {
    it(`${nom} : inconnu, mal formé, vide → 22023 pour ${wer}`, async () => {
      for (const ma of ["ma:niemand-x", "anna-a", "ma:", "ma:anna a", "", "00000000-0000-4000-8000-0000ffffffff"]) {
        expect(await rufen(wer, sqlM, p(ma)), `${nom} ${JSON.stringify(ma)}`).toBe("22023");
      }
    });
  }
  it("qui n'a pas le droit reçoit 42501, que le ma existe ou non (aucune carte des profils)", async () => {
    for (const ma of ["ma:ben-b", "ma:niemand-x", "xyz"]) {
      expect(await rufen("anna", "select public.team_schulungen_lesen(p_ma => $1) r", [ma]), ma).toBe("42501");
      expect(await rufen("anna", "select public.team_checkin_protokoll(p_ma => $1) r", [ma]), ma).toBe("42501");
      expect(await rufen("ben", "select public.team_checkin_korrigieren('korr_ma09', p_ma => $1, p_ref => $2, p_feld => 'vor_ort', p_neu => $3, p_grund => 'Grund') r", [ma, REF, plus(12)]), ma).toBe("42501");
      expect(await rufen("anna", "select public.team_schulung_zuweisen('sch_ma09', p_ma => $1, p_thema => 'X') r", [ma]), ma).toBe("42501");
      expect(await rufen("anna", "select public.team_abwesenheit_erfassen('abw_ma09', p_ma => $1, p_typ => 'krank', p_von => $2::date) r", [ma, tag(41)]), ma).toBe("42501");
    }
  });
  it("Cem (MA inactif ?) et un Testkonto : jamais résolus au-delà de ce que la fonction uuid accepte", async () => {
    const u = await rufen("tom", "select public.team_schulungen_lesen($1::uuid) r", [id("cem")]);
    const m = await rufen("tom", "select public.team_schulungen_lesen(p_ma => 'ma:cem-c') r");
    expect(m).toEqual(u);
  });
});

// doublon de mitarbeiter_id : un Testkonto PLUS ANCIEN et un profil non-MA plus ancien portent « anna-a » ;
// le résolveur applique team_postfach_ma, c'est donc le vrai MA (Anna) qui est atteint (remarque F rel-trig xpq8, C 2jrv).
async function doublons() {
  const alt = "2020-01-01T00:00:00Z";
  const t = "00000000-0000-4000-8000-00000000d0b1", v = "00000000-0000-4000-8000-00000000d0b2";
  await db.query("insert into auth.users (id, email) values ($1, 'anna.alt@josan-test.invalid'), ($2, 'anna.buero@t2k.test')", [t, v]);
  await db.query(`insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv, created_at) values
    ($1, 'anna.alt@josan-test.invalid', 'mitarbeiter', 'anna-a', 'Testkonto', true, $3),
    ($2, 'anna.buero@t2k.test', 'verwaltung', 'anna-a', 'Büro', true, $3)`, [t, v, alt]);
}
describe("②b doublon de mitarbeiter_id", () => {
  it("Testkonto et profil non-MA plus anciens sur « anna-a » : c'est Anna (le vrai MA) qui est résolue", async () => {
    const u = await rufen("tom", "select public.team_schulungen_lesen($1::uuid) r", [id("anna")]);
    const m = await inTx(async () => { await doublons(); return rufen("tom", "select public.team_schulungen_lesen(p_ma => 'ma:anna-a') r"); });
    expect(Array.isArray(u)).toBe(true);
    expect(m).toEqual(u);
  });
});

describe("③ droits", () => {
  it("surcharges : anon non, authenticated et service_role oui, SECURITY DEFINER, search_path '' ; elles appellent la fonction uuid", async () => {
    for (const [i, f] of POSTFACH_MA.RPC.entries()) {
      const p = await eins(db, `select p.prosecdef, p.proconfig, has_function_privilege('anon', p.oid, 'execute') n,
        has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('service_role', p.oid, 'execute') s,
        exists (select 1 from aclexplode(p.proacl) x where x.grantee = 0) pub, pg_get_functiondef(p.oid) d from pg_proc p where p.oid = 'public.${f}'::regprocedure`);
      expect([p.prosecdef, p.proconfig, p.n, p.a, p.s, p.pub], f).toEqual([true, ['search_path=""'], false, true, true, false]);
      expect(p.d, f).toContain(`public.${POSTFACH_MA.UUID[i].split("(")[0]}(`);
      expect(p.d, f).toContain("public.team_postfach_ma_ref(p_ma)");
      const u = await eins(db, `select has_function_privilege('authenticated', 'public.${POSTFACH_MA.UUID[i]}', 'execute') a`);
      expect(u.a, POSTFACH_MA.UUID[i]).toBe(true);
    }
  });
  it("le résolveur ma → uuid est fermé au client (anon, authenticated, public)", async () => {
    const p = await eins(db, `select has_function_privilege('anon', 'public.team_postfach_ma_ref(text)', 'execute') n,
      has_function_privilege('authenticated', 'public.team_postfach_ma_ref(text)', 'execute') a,
      exists (select 1 from pg_proc q, aclexplode(q.proacl) x where q.oid = 'public.team_postfach_ma_ref(text)'::regprocedure and x.grantee = 0) pub`);
    expect(p).toEqual({ n: false, a: false, pub: false });
    expect(await rufen("tom", "select public.team_postfach_ma_ref('ma:anna-a') r")).toBe("42501");
  });
});

describe("mutants", () => {
  async function mutant(sql, fn) {
    await db.exec("begin");
    try { await db.exec(sql); return await fn(); } finally { await db.exec("rollback"); }
  }
  it("M1 garde sautée dans la surcharge (lecture directe) : Anna lit les Schulungen de Ben", async () => {
    const r = await mutant(`create or replace function public.team_schulungen_lesen(p_ma text) returns jsonb language sql stable security definer set search_path = '' as $$
      select coalesce(jsonb_agg(jsonb_build_object('id', s.id)), '[]'::jsonb) from public.team_schulungen s where s.profil = public.team_postfach_ma_ref(p_ma) $$`,
    () => rufen("anna", "select public.team_schulungen_lesen(p_ma => 'ma:ben-b') r"));
    expect(r).not.toBe("42501");
  });
  it("M2 garde du bureau sautée dans la surcharge korrigieren : Ben corrige Anna", async () => {
    const def = (await eins(db, "select pg_get_functiondef('public.team_checkin_korrigieren(text, uuid, text, text, timestamptz, text)'::regprocedure) d")).d;
    const garde = "if not public.team_postfach_buero(ich) then raise";
    expect(def).toContain(garde);
    const kopie = def.replace("p_profil uuid", "p_ma text").replace(garde, "if false then raise")
      .replace("declare", "declare\n  p_profil uuid := public.team_postfach_ma_ref(p_ma);");
    const r = await mutant(kopie, () => rufen("ben", "select public.team_checkin_korrigieren('korr_ma10', p_ma => 'ma:anna-a', p_ref => $1, p_feld => 'vor_ort', p_neu => $2, p_grund => 'Grund') r", [REF, plus(12)]));
    expect(r?.neu).toBe(true);
  });
  it("M3 résolveur qui rend null pour un inconnu : Anna lit SES Schulungen au lieu d'un refus", async () => {
    const r = await mutant(`create or replace function public.team_postfach_ma_ref(p_ma text) returns uuid language sql stable security definer set search_path = '' as $$
      select p.id from public.profiles p where p.mitarbeiter_id = substr(p_ma, 4) and public.team_postfach_ma(p.id) limit 1 $$`,
    () => rufen("anna", "select public.team_schulungen_lesen(p_ma => 'ma:niemand-x') r"));
    expect(Array.isArray(r)).toBe(true);
  });
  it("M4 filtre team_postfach_ma ôté du résolveur : le Testkonto plus ancien est pris, Kein Mitarbeiter (22023)", async () => {
    const def = (await eins(db, "select pg_get_functiondef('public.team_postfach_ma_ref(text)'::regprocedure) d")).d;
    const filtre = " and public.team_postfach_ma(p.id)";
    expect(def).toContain(filtre);
    const r = await mutant(def.replace(filtre, ""), async () => {
      await doublons();
      // savepoint : sans lui, le reset role d'als échoue (25P02) et masque le code
      await db.exec("savepoint m4");
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id("tom"), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const res = await db.query("select public.team_schulungen_lesen(p_ma => 'ma:anna-a') r").then((x) => x.rows[0].r, (e) => e.code);
      await db.exec("rollback to savepoint m4");
      return res;
    });
    expect(r).toBe("22023");
  });
});
