// ============================================================
//  TAGESBERICHT · LA GESCHÄFTSFÜHRUNG N'ÉCRIT PAS DE TAGESBERICHT (20261127110000) sous un vrai Postgres (PGlite).
//  Le monde : toutes les migrations du dépôt SAUF la nôtre ; une GF posée en Vertretung (comme en prod) ; puis la nôtre.
//  Données INVENTÉES, rôles seulement. ROUGE sans le lot : la migration et l'inverse n'existent pas.
//   ① avant : la GF en Vertretung est une rédactrice attendue (soll_tage, Stand « offen », erinnern, ligne d'équipe)
//   ② après : la GF n'a aucun jour dû, n'est plus dans le Stand, ne se rappelle pas (22023), n'est plus une ligne
//      d'équipe (ni par son affectation, ni par un jour écrit) ; elle lit toujours Stand et équipe (Leitung).
//      Témoins : un Büro et l'Administrator qui porte aussi « chefin » restent attendus et se rappellent.
//   ③ le texte : chaque corps = le corps d'avant + les seules lignes 20261127110000 ; droits à l'octet ;
//      SECURITY DEFINER, search_path '' ; aucune table, aucun DELETE, aucune paie
//   ④ aller → retour (md5 du prosrc + ACL à l'octet, la GF redevient attendue) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/team-t2k/_welt.js";
import { ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const MIG = "20261127110000_tagesbericht_ohne_gf.sql";
const MIG_PFAD = path.join(ROOT, "supabase", "migrations", MIG);
const INVERSE = path.join(ROOT, "supabase", "rollback", "20261127110000_tagesbericht_ohne_gf_inverse.sql");
const ERINNERUNG = path.join(ROOT, "supabase", "migrations", "20261124230000_tagesbericht_erinnerung.sql");
const KOMPAKT = path.join(ROOT, "supabase", "migrations", "20261126100000_tagesbericht_kompakt.sql");

const uid = (i) => `00000000-0000-4000-8000-0000112711${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf1:   { sub: uid(1), email: "leitung-a@tbog.test", drole: "chefin",     droles: ["chefin"],                  name: "Leitung A" },
  gf2:   { sub: uid(2), email: "leitung-b@tbog.test", drole: "chefin",     droles: ["chefin", "einsatzleiter"], name: "Leitung B" },
  admin: { sub: uid(3), email: "admin-c@tbog.test",   drole: "master",     droles: ["master", "chefin"],        name: "Admin C" },
  bea:   { sub: uid(4), email: "person-d@tbog.test",  drole: "verwaltung", droles: ["verwaltung"],              name: "Person D" },
});
const FUNKTIONEN = [
  ["tagesbericht_schreibt", "uuid"],
  ["tagesbericht_soll_tage", "uuid, date, date"],
  ["tagesbericht_stand", "date, date"],
  ["tagesbericht_erinnern", "uuid, date[]"],
  ["tagesbericht_team", "date, date"],
];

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
const lies = (p) => fs.readFileSync(p, "utf8");
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${e.message}`; } };
const spielen = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const VON = () => TAGE[TAGE.length - 1];
const BIS = () => TAGE[0];
const stand = async (wer = "gf1") => Object.fromEntries((await rpc(wer, "select public.tagesbericht_stand($1, $2) r", [VON(), BIS()])).personen
  .map((x) => [x.profil_id, x.offen]));
const soll = async (wer) => (await q("select datum::text d from public.tagesbericht_soll_tage($1, $2, $3)", [K[wer].sub, VON(), BIS()])).map((r) => r.d);
const team = async () => Object.fromEntries((await rpc("gf1", "select public.tagesbericht_team($1, $2) r", [VON(), BIS()])).personen
  .map((x) => [x.profil_id, x]));
const erinnern = (an, tage) => rpc("gf1", "select public.tagesbericht_erinnern($1, $2::date[]) r", [K[an].sub, tage]);
const fingerabdruck = async () => Object.fromEntries(await Promise.all(FUNKTIONEN.map(async ([n, sig]) => [n,
  (await eins(`select md5(p.prosrc) m, p.proacl::text acl, p.prosecdef s, p.proconfig::text c
     from pg_proc p where p.oid = to_regprocedure('public.${n}(${sig})')`)) || null])));
/** Le bloc « create or replace function public.<name>( … » jusqu'à la ligne « grant execute on function public.<sig> » comprise. */
const block = (sql, name, sig) => {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  const g = sql.indexOf(`grant execute on function public.${name}(${sig})`, a);
  return sql.slice(a, sql.indexOf("\n", g) + 1);
};
const to = (r) => (r ? r.f : undefined);
const ohneKommentar = (sql) => sql.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
/** Le corps neuf, privé de ce que 20261127110000 ajoute (lignes et fins de ligne marquées) = le corps d'avant. */
const ohneZusatz = (b) => b
  .replace(/\n {2}-- 20261127110000[^\n]*\n {2}if not public\.tagesbericht_schreibt\(p_profil\) then return; end if;/, "")
  .replace(/\n {2}-- 20261127110000[^\n]*\n {2}if not public\.tagesbericht_schreibt\(p_profil\) then\n[^\n]*\n {2}end if;/, "")
  .replace(/\n[^\n]*and public\.tagesbericht_schreibt\([a-z_.]+\) {3}-- 20261127110000[^\n]*/g, "")
  .replace("\n             ) w), '[]'::jsonb)", ") w), '[]'::jsonb)");

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG, "20261223149100_planspiel_alles_lesen_1_1223.sql"] });   // P1 (24.12) : 149100 (alles lesen) greffe une ligne dans tagesbericht_stand et _team ; le retour de 110000 rend le corps d'avant, sans elle
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, droles, name, aktiv) values ($1, $2, 'disposition', $3, $4, $5, true)",
      [k.sub, k.email, k.drole, k.droles, k.name]);
  }
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`,
  [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an", "tagesbericht:erinnerung": "an" })]);
  // quatre jours ouvrés passés (ni week-end ni férié RP), du plus récent au plus ancien
  TAGE = (await q(`select d::date::text d from generate_series(public.tagesbericht_heute() - 20, public.tagesbericht_heute() - 1, interval '1 day') d
    where extract(isodow from d) < 6
      and not (d::date = any (public.tagesbericht_feiertage_rp(extract(year from d)::int)))
    order by d desc limit 4`)).map((r) => r.d);
  await rpc("gf1", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "kasse", name: "Kasse", position: 2 },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.gf2.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.admin.sub, funktion_id: "kasse", rolle: "haupt", gueltig_ab: "2026-01-01" },
  ])]);
  vorher = await fingerabdruck();
}, 600_000);
afterAll(async () => { await db?.close?.(); });

describe("ohne-gf · 20261127110000 — la Geschäftsführung n'est pas une rédactrice attendue", () => {
  it("① avant : la GF en Vertretung est attendue (soll_tage, Stand offen, ligne d'équipe) ; les témoins aussi", async () => {
    expect(TAGE).toHaveLength(4);
    expect(vorher.tagesbericht_schreibt).toBe(null);
    const alle = [...TAGE].reverse();
    expect(await soll("gf2")).toEqual(alle);
    const s = await stand();
    expect(s[K.gf2.sub]).toEqual(alle);
    expect(s[K.bea.sub]).toEqual(alle);
    expect(s[K.admin.sub]).toEqual(alle);
    expect(s[K.gf1.sub]).toBeUndefined();   // sans affectation : jamais dans le Stand
    const t = await team();
    expect(Object.keys(t).sort()).toEqual([K.gf2.sub, K.admin.sub, K.bea.sub].sort());
    expect(t[K.gf2.sub].schreibt).toBeUndefined();
  });

  it("② après : la GF n'a aucun jour dû, sort du Stand et de l'équipe, ne se rappelle pas ; les témoins restent", async () => {
    await spielen(MIG_PFAD);
    const alle = [...TAGE].reverse();
    // la règle
    const regel = Object.fromEntries(await Promise.all(Object.keys(K).map(async (w) =>
      [w, (await eins("select public.tagesbericht_schreibt($1) s", [K[w].sub])).s])));
    expect(regel).toEqual({ gf1: false, gf2: false, admin: true, bea: true });
    // soll_tage
    expect(await soll("gf2")).toEqual([]);
    expect(await soll("gf1")).toEqual([]);
    expect(await soll("bea")).toEqual(alle);
    expect(await soll("admin")).toEqual(alle);
    // Stand
    const s = await stand();
    expect(Object.keys(s).sort()).toEqual([K.admin.sub, K.bea.sub].sort());
    expect(s[K.bea.sub]).toEqual(alle);
    // erinnern : la GF jamais (22023, avec sa raison) ; un Büro et l'Administrator toujours
    expect(await meldung(erinnern("gf2", [TAGE[0]]))).toBe("22023 Die Geschäftsführung schreibt keinen Tagesbericht");
    expect((await erinnern("bea", [TAGE[0]])).id).toBeTruthy();
    expect((await erinnern("admin", [TAGE[0]])).id).toBeTruthy();
    // l'équipe : l'affectation de la GF ne fait plus une ligne ; la forme des autres est inchangée
    let t = await team();
    expect(Object.keys(t).sort()).toEqual([K.admin.sub, K.bea.sub].sort());
    expect(Object.keys(t[K.bea.sub]).sort()).toEqual(["email", "funktionen", "person", "profil_id", "tage"]);
    // même un jour écrit par la GF n'en fait pas une ligne d'équipe (Kalender, Cockpit, Heute, choix de Lesen)
    await rpc("gf2", "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r", [TAGE[1], JSON.stringify({ status: "buero", eintraege: [] })]);
    t = await team();
    expect(t[K.gf2.sub]).toBeUndefined();
    expect(Object.keys(t).sort()).toEqual([K.admin.sub, K.bea.sub].sort());
    expect(await soll("gf2")).toEqual([]);
    expect((await stand())[K.gf2.sub]).toBeUndefined();
    // ses droits de lecture et de Leitung ne bougent pas : elle lit toujours le Stand et l'équipe
    expect(Object.keys(await stand("gf2")).length).toBe(2);
  });

  it("②bis le Stamm : aucune affectation active neuve pour la GF (22023) ; archiver reste permis ; un Büro, oui", async () => {
    const stamm = (ops) => rpc("gf1", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
    const NEIN = "22023 Zuordnung: die Geschäftsführung schreibt keinen Tagesbericht";
    expect(await meldung(stamm([{ art: "zuordnung", id: uid(31), profil_id: K.gf1.sub, funktion_id: "kasse", rolle: "vertretung", gueltig_ab: "2026-01-01" }]))).toBe(NEIN);
    expect(await meldung(stamm([{ art: "zuordnung", id: uid(32), profil_id: K.gf2.sub, funktion_id: "kasse", rolle: "haupt", gueltig_ab: "2026-01-01" }]))).toBe(NEIN);
    // l'affectation d'avant (Vertretung de la GF) s'archive — c'est ainsi qu'on la retire
    const z22 = { art: "zuordnung", id: uid(22), profil_id: K.gf2.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" };
    expect(await meldung(stamm([{ ...z22, archiviert: true }]))).toBe("ok");
    expect((await eins("select archiviert_am is not null a from public.tagesbericht_zuordnungen where id = $1", [uid(22)])).a).toBe(true);
    // … et ne se réactive pas
    expect(await meldung(stamm([z22]))).toBe(NEIN);
    expect((await eins("select archiviert_am is not null a from public.tagesbericht_zuordnungen where id = $1", [uid(22)])).a).toBe(true);
    // témoin : un Büro reçoit une affectation neuve
    expect(await meldung(stamm([{ art: "zuordnung", id: uid(33), profil_id: K.bea.sub, funktion_id: "kasse", rolle: "vertretung", gueltig_ab: "2026-01-01" }]))).toBe("ok");
  });

  it("③ le texte : corps d'avant + les seules lignes 20261127110000 ; droits à l'octet ; ni table, ni DELETE, ni paie", async () => {
    const mig = lies(MIG_PFAD);
    for (const [n, sig, quelle] of [
      ["tagesbericht_soll_tage", "uuid, date, date", ERINNERUNG], ["tagesbericht_stand", "date, date", ERINNERUNG],
      ["tagesbericht_erinnern", "uuid, date[]", ERINNERUNG], ["tagesbericht_team", "date, date", KOMPAKT]]) {
      const alt = block(lies(quelle), n, sig);
      const neu = block(mig, n, sig);
      expect(neu).not.toBe(alt);
      expect(ohneZusatz(neu)).toBe(alt);
    }
    const nachher = await fingerabdruck();
    for (const [n] of FUNKTIONEN.slice(1)) {
      expect({ acl: nachher[n].acl, s: nachher[n].s, c: nachher[n].c }).toEqual({ acl: vorher[n].acl, s: vorher[n].s, c: vorher[n].c });
    }
    const r = nachher.tagesbericht_schreibt;
    expect(r.s).toBe(true);
    expect(r.c).toMatch(/search_path=/);
    expect(r.acl).not.toMatch(/(^|[{,])(anon|authenticated|=)/);
    expect(r.acl).toMatch(/service_role=X/);
    const code = ohneKommentar(mig);
    expect(code).not.toMatch(/\b(delete\s+from|drop\s|alter table|create table|update\s+public\.)/i);
    // le seul insert est celui, d'avant, du corps de tagesbericht_erinnern (la ligne du rappel)
    expect(code.match(/\binsert\s+into\b/gi)).toEqual(["insert into"]);
    expect(block(lies(ERINNERUNG), "tagesbericht_erinnern", "uuid, date[]")).toContain("insert into public.tagesbericht_erinnerungen");
    expect(code).not.toMatch(/lohn|abwesenheit|zeitbefund|stundenzettel|urlaub_|hindernis/i);
    expect((code.match(/create or replace function/g) || []).length).toBe(6);
    expect((code.match(/create or replace trigger/g) || []).length).toBe(1);
  });

  it("④ aller → retour (md5 + ACL à l'octet, la GF redevient attendue) → re-aller", async () => {
    const nachher = await fingerabdruck();
    for (const [n, sig, quelle] of [
      ["tagesbericht_soll_tage", "uuid, date, date", ERINNERUNG], ["tagesbericht_stand", "date, date", ERINNERUNG],
      ["tagesbericht_erinnern", "uuid, date[]", ERINNERUNG], ["tagesbericht_team", "date, date", KOMPAKT]]) {
      expect(block(lies(INVERSE), n, sig)).toBe(block(lies(quelle), n, sig));
    }
    const trigger = async () => (await eins("select count(*)::int n from pg_trigger where tgname = 'tagesbericht_zuordnung_ohne_gf'")).n;
    expect(await trigger()).toBe(1);
    await spielen(INVERSE);
    expect(await fingerabdruck()).toEqual(vorher);
    expect(await trigger()).toBe(0);
    expect(to(await eins("select to_regprocedure('public.tagesbericht_zuordnung_ohne_gf()') f"))).toBe(null);
    // sans la garde, la GF reçoit de nouveau une affectation et redevient attendue
    await rpc("gf1", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify([
      { art: "zuordnung", id: uid(34), profil_id: K.gf1.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" }])]);
    expect((await soll("gf1")).length).toBe(4);
    expect((await stand("gf2"))[K.gf1.sub]).toBeTruthy();
    await spielen(MIG_PFAD);
    expect(await fingerabdruck()).toEqual(nachher);
    expect(await trigger()).toBe(1);
    expect(await soll("gf1")).toEqual([]);
    expect((await stand("gf2"))[K.gf1.sub]).toBeUndefined();
  });
});
