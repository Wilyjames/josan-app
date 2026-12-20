// ============================================================
//  TAGESBERICHT · SCHULUNG « SAISI » CÔTÉ SERVEUR (20261127100000) sous un vrai Postgres (PGlite).
//  Le monde : toutes les migrations du dépôt SAUF la nôtre ; des jours écrits AVANT elle ; puis la nôtre.
//  Données INVENTÉES, rôles seulement. ROUGE sans le lot : la migration et l'inverse n'existent pas.
//   ① avant : un jour Schulung sans texte n'est PAS saisi (tag_erfasst, soll_tage, Stand) ; Urlaub l'est
//   ② après : Schulung sans texte est saisi (tag_erfasst, soll_tage) ; Urlaub, Krank, Frei le restent ;
//      un Büro sans texte reste « offen » ; un Büro avec texte reste saisi
//   ②bis les RAPPELS (ajout de la coordinatrice) : tagesbericht_stand ne le dit plus offen, tagesbericht_erinnern le
//      refuse (« nicht offen », 22023) ; un Büro sans texte se rappelle toujours (témoin)
//   ③ le texte : le corps = celui de 20261126100000 avec 'schulung' en plus, rien d'autre ; SECURITY DEFINER,
//      search_path '', droits (service_role seul) ; aucune table, aucun DELETE, aucune paie
//   ④ aller → retour (md5 du prosrc + ACL à l'octet, Schulung redevient offen) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/team-t2k/_welt.js";
import { ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const MIG = "20261127100000_tagesbericht_schulung_erfasst.sql";
const MIG_PFAD = path.join(ROOT, "supabase", "migrations", MIG);
const INVERSE = path.join(ROOT, "supabase", "rollback", "20261127100000_tagesbericht_schulung_erfasst_inverse.sql");
const KOMPAKT = path.join(ROOT, "supabase", "migrations", "20261126100000_tagesbericht_kompakt.sql");

const uid = (i) => `00000000-0000-4000-8000-0000112710${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:  { sub: uid(1), email: "leitung-a@tbse.test", role: "disposition", drole: "chefin",     name: "Leitung A" },
  bea: { sub: uid(2), email: "person-b@tbse.test",  role: "disposition", drole: "verwaltung", name: "Person B" },
});
const T = { tank: uid(11) };

let db, TAGE, vorher;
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
const schreiben = (wer, datum, t) => rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r", [datum, JSON.stringify(t)]);
const lies = (p) => fs.readFileSync(p, "utf8");
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code}`; } };
const standOffen = async () => ((await rpc("gf", "select public.tagesbericht_stand($1, $2) r", [TAGE[4], TAGE[0]])).personen
  .find((x) => x.profil_id === K.bea.sub) || {}).offen;
const spielen = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const stand = async () => eins(`select md5(p.prosrc) m, p.proacl::text acl, p.prosecdef s, p.proconfig::text c
  from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_tag_erfasst(uuid)')`);
const erfasst = async (datum) => (await eins(`select public.tagesbericht_tag_erfasst(g.id) e from public.tagesbericht_tage g
  where g.profil_id = $1 and g.datum = $2`, [K.bea.sub, datum])).e;
const soll = async () => Object.fromEntries((await q("select datum::text d, erfasst from public.tagesbericht_soll_tage($1, $2, $3)",
  [K.bea.sub, TAGE[TAGE.length - 1], TAGE[0]])).map((r) => [r.d, r.erfasst]));
/** Le bloc « create or replace function public.<name>( … » jusqu'à la ligne « grant execute on function public.<sig> » comprise. */
const block = (sql, name, sig) => {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  const g = sql.indexOf(`grant execute on function public.${name}(${sig})`, a);
  return sql.slice(a, sql.indexOf("\n", g) + 1);
};
const ohneKommentar = (sql) => sql.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, $3, $4, $5, true)",
      [k.sub, k.email, k.role, k.drole, k.name]);
  }
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`,
  [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", "tagesbericht:erinnerung": "an" })]);
  // cinq jours ouvrés passés (ni week-end ni férié RP), du plus récent au plus ancien
  TAGE = (await q(`select d::date::text d from generate_series(public.tagesbericht_heute() - 20, public.tagesbericht_heute() - 1, interval '1 day') d
    where extract(isodow from d) < 6
      and not (d::date = any (public.tagesbericht_feiertage_rp(extract(year from d)::int)))
    order by d desc limit 5`)).map((r) => r.d);
  await rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
  ])]);
  await schreiben("bea", TAGE[0], { status: "schulung", eintraege: [] });
  await schreiben("bea", TAGE[1], { status: "urlaub", eintraege: [] });
  await schreiben("bea", TAGE[2], { status: "krank", eintraege: [] });
  await schreiben("bea", TAGE[3], { status: "buero", von: "08:00", bis: "16:00", eintraege: [] });
  await schreiben("bea", TAGE[4], { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] });
  vorher = await stand();
}, 600_000);
afterAll(async () => { await db?.close?.(); });

describe("schulung-erfasst · 20261127100000 — Schulung saisi sans texte, côté serveur", () => {
  it("① avant : Schulung sans texte reste « offen » (tag_erfasst, soll_tage) ; Urlaub, Krank sont saisis", async () => {
    expect(TAGE).toHaveLength(5);
    expect(await erfasst(TAGE[0])).toBe(false);
    expect(await erfasst(TAGE[1])).toBe(true);
    expect(await erfasst(TAGE[2])).toBe(true);
    expect((await soll())[TAGE[0]]).toBe(false);
    expect(await standOffen()).toEqual([TAGE[3], TAGE[0]]);
  });

  it("② après : Schulung saisi ; Urlaub, Krank inchangés ; Büro sans texte offen, Büro avec texte saisi", async () => {
    await spielen(MIG_PFAD);
    expect(await erfasst(TAGE[0])).toBe(true);
    expect(await erfasst(TAGE[1])).toBe(true);
    expect(await erfasst(TAGE[2])).toBe(true);
    expect(await erfasst(TAGE[3])).toBe(false);
    expect(await erfasst(TAGE[4])).toBe(true);
    expect(await soll()).toEqual({ [TAGE[0]]: true, [TAGE[1]]: true, [TAGE[2]]: true, [TAGE[3]]: false, [TAGE[4]]: true });
  });

  it("②bis les rappels : Stand ne dit plus Schulung offen, erinnern le refuse ; un Büro sans texte se rappelle", async () => {
    expect(await standOffen()).toEqual([TAGE[3]]);
    expect(await meldung(rpc("gf", "select public.tagesbericht_erinnern($1, $2::date[]) r", [K.bea.sub, [TAGE[0]]]))).toBe("22023");
    const r = await rpc("gf", "select public.tagesbericht_erinnern($1, $2::date[]) r", [K.bea.sub, [TAGE[3]]]);
    expect(r.id).toBeTruthy();
  });

  it("③ le texte : le corps de 20261126100000 avec 'schulung' en plus, rien d'autre ; droits ; ni table, ni DELETE, ni paie", async () => {
    const alt = block(lies(KOMPAKT), "tagesbericht_tag_erfasst", "uuid");
    const neu = block(lies(MIG_PFAD), "tagesbericht_tag_erfasst", "uuid");
    expect(neu).toBe(alt.replace("g.status in ('urlaub', 'krank', 'frei')", "g.status in ('urlaub', 'krank', 'frei', 'schulung')"));
    expect(neu).not.toBe(alt);
    const s = await stand();
    expect({ acl: s.acl, s: s.s, c: s.c }).toEqual({ acl: vorher.acl, s: vorher.s, c: vorher.c });
    expect(s.s).toBe(true);
    expect(s.c).toMatch(/search_path=/);
    expect(s.acl).not.toMatch(/(^|[{,])(anon|authenticated)=/);
    const code = ohneKommentar(lies(MIG_PFAD));
    expect(code).not.toMatch(/\b(delete|drop|alter table|create table|insert|update)\b/i);
    expect(code).not.toMatch(/lohn|abwesenheit|zeitbefund|stundenzettel|urlaub_|hindernis/i);
    expect((code.match(/create or replace function/g) || []).length).toBe(1);
  });

  it("④ aller → retour (md5 + ACL à l'octet, Schulung redevient offen) → re-aller", async () => {
    const nachher = await stand();
    expect(nachher.m).not.toBe(vorher.m);
    expect(block(lies(INVERSE), "tagesbericht_tag_erfasst", "uuid")).toBe(block(lies(KOMPAKT), "tagesbericht_tag_erfasst", "uuid"));
    await spielen(INVERSE);
    expect(await stand()).toEqual(vorher);
    expect(await erfasst(TAGE[0])).toBe(false);
    expect(await erfasst(TAGE[1])).toBe(true);
    await spielen(MIG_PFAD);
    expect(await stand()).toEqual(nachher);
    expect(await erfasst(TAGE[0])).toBe(true);
  });
});
