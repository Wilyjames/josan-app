// ============================================================
//  N1 (13.12.2026) · 20261213696100_n1_waechter_schutz_einmal — notifications_waechter_schutz juge « sans appelant »
//  AVANT la clé : une cloche écrite par le serveur (gardiens, Netz, t6) ne relit plus read_from.
//   ① mêmes refus et mêmes cloches qu'hier (le scénario du banc t41 UK-09 : 6 appelants × préfixes, retrait, remise,
//      Lesestand, contenu, cron), clé AUS et AN : monde avec 696100 = monde sans elle.
//   ② la clé basculée DANS la transaction : vue tout de suite (un appelant sans le droit, refusé), comme sans 696100.
//   ③ lectures d'app_config : 89 cloches écrites sans appelant en UNE instruction — ce trigger n'en lit plus aucune
//      (sans 696100 : une par cloche) ; avec un appelant, rien ne change.
//   ④ droits et trigger : ceux d'hier.  ⑤ l'inverse rend le corps de 20261113433298 à l'octet et n'efface rien.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN, als, code } from "../m2-s-droits/_welt.js";

const MIG = "20261213696100_n1_waechter_schutz_einmal.sql";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const INV = lies("supabase/rollback/20261213696100_n1_waechter_schutz_einmal_inverse.sql");
const UK09 = lies("supabase/migrations/20261113433298_t41_uk09_waechter_glocke_nur_mit_recht.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const J = JSON.stringify;
const SCHALTER = "waechter:glocke_nur_mit_recht";
const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
let neu; let alt;

function welt(db) {
  let lauf = 0;
  const glocke = (praefix) => ({ an: "dispo", typ: "waechter_test", id: `${praefix}n1-${++lauf}`, titel: "Gardien", text: "Hinweis" });
  const senden = (wer, g) => als(db, wer, () => code(db.query("select public.glocke_senden($1::jsonb)", [J([g])])));
  const zeilen = async (id) => (await db.query("select titel, text, zurueckgezogen_am is not null zurueck, gelesen_am is not null gelesen from public.notifications where quelle_id = $1 order by an", [id])).rows;
  const schalter = (an) => db.query(an ? "update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'"
    : "update public.app_config set value = value - $1::text where key = 'read_from'", [SCHALTER]);
  const aendern = async (wer, id, set) => {
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[wer].sub, role: "authenticated" })]);
      await db.query(`update public.notifications set ${set} where quelle_id = $1`, [id]);
      await db.exec("commit");
    } catch (e) { await db.exec("rollback"); throw e; }
  };
  const szenario = async () => {
    const r = {};
    const fall = async (k, wer, praefix) => { const g = glocke(praefix); r[k] = { code: await senden(wer, g), z: await zeilen(g.id) }; };
    await fall("tlBedarf", "teamleiter", "uk-bedarf:");
    await fall("ukBedarf", "unterkunft", "uk-bedarf:");
    await fall("elFreigabe", "einsatzleiter", "uk-freigabe:");
    await fall("lnbMahnung", "lnb", "ks-beleg-mahnung:");
    await fall("ksMahnung", "kraftstoff", "ks-beleg-mahnung:");
    await fall("tlAndere", "teamleiter", "beleg-fehlt:");
    const m = glocke("ks-beleg-mahnung:");
    await senden("kraftstoff", m);
    r.lnbZurueck = await als(db, "lnb", () => code(db.query("select public.glocke_zurueckziehen($1::text[])", [[m.id]])));
    await aendern("lnb", m.id, "zurueckgezogen_am = null");
    r.m = await zeilen(m.id);
    const m2 = glocke("ks-beleg-mahnung:");
    await senden("kraftstoff", m2);
    await aendern("lnb", m2.id, "gelesen_am = now()");
    await aendern("lnb", m2.id, "titel = 'Gefälscht'");
    r.m2 = await zeilen(m2.id);
    const s = glocke("uk-leerstand:");
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.query("insert into public.notifications (an, typ, quelle_id, titel, text) values ('dispo', 'waechter_test', $1, 'Cron', 'x')", [s.id]);
    r.cron = await zeilen(s.id);
    return r;
  };
  return { schalter, szenario };
}

beforeAll(async () => {
  neu = await weltAufbauen();
  alt = await weltAufbauen({ ohne: [MIG] });
}, 1_800_000);

describe("N1 · 696100 : notifications_waechter_schutz, « sans appelant » jugé avant la clé", () => {
  it("① mêmes refus et mêmes cloches qu'hier (scénario UK-09), clé AUS et AN", async () => {
    const W = { neu: welt(neu), alt: welt(alt) };
    for (const an of [false, true]) {
      const r = {};
      for (const k of ["neu", "alt"]) { await W[k].schalter(an); r[k] = await W[k].szenario(); }
      expect(J(r.neu), `clé ${an}`).toBe(J(r.alt));
      if (an) expect(r.neu.tlBedarf.z.length, "clé AN : le Teamleiter sans le droit est refusé").toBe(0);
      expect(r.neu.cron.length, "sans appelant : écrite").toBeGreaterThan(0);
    }
  }, 900_000);

  it("② la clé basculée DANS la transaction : vue tout de suite, comme sans 696100", async () => {
    const res = [];
    for (const db of [neu, alt]) {
      await db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [SCHALTER]);
      await db.exec("begin");
      try {
        await db.query("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [SCHALTER]);
        await db.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.teamleiter.sub, role: "authenticated" })]);
        await db.query("insert into public.notifications (an, typ, quelle_id, titel, text) values ('dispo', 'waechter_test', 'uk-bedarf:n1-tx', 'T', 'x')");
        res.push((await db.query("select count(*)::int n from public.notifications where quelle_id = 'uk-bedarf:n1-tx'")).rows[0].n);
      } finally { await db.exec("rollback"); }
    }
    expect(res).toEqual([0, 0]);
  }, 300_000);

  it("③ 89 cloches sans appelant en une instruction : ce trigger ne lit plus la clé (sans 696100 : une lecture par cloche)", async () => {
    const messen = async (db, n, mitKonto) => {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [mitKonto ? J({ sub: KONTEN.kraftstoff.sub, role: "authenticated" }) : ""]);
        const v = (await db.query(`select ${scans} r`)).rows[0].r;
        await db.query(`insert into public.notifications (an, typ, quelle_id, titel, text) select 'dispo', 'waechter_test', 'uk-leerstand:n1-' || g, 'Cron', 'x' from generate_series(1, ${n}) g`);
        return (await db.query(`select ${scans} r`)).rows[0].r - v;
      } finally { await db.exec("rollback"); }
    };
    const z = {};
    for (const an of [false, true]) {
      for (const [k, db] of [["neu", neu], ["alt", alt]]) {
        await db.query(an ? "update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'"
          : "update public.app_config set value = value - $1::text where key = 'read_from'", [SCHALTER]);
        z[`${k}_${an ? "an" : "aus"}`] = { ohne1: await messen(db, 1, false), ohne89: await messen(db, 89, false), mit1: await messen(db, 1, true), mit89: await messen(db, 89, true) };
      }
    }
    fs.appendFileSync(process.env.N1_NOTIZ || "/dev/null", `[n1-waechter] ${J(z)}\n`);
    for (const k of ["an", "aus"]) {
      const n = z[`neu_${k}`]; const a = z[`alt_${k}`];
      expect(a.ohne89 - n.ohne89, J(z)).toBe(89);   // sans appelant : la lecture par cloche de ce trigger a disparu
      expect(a.ohne1 - n.ohne1, J(z)).toBe(1);
      expect(n.mit89, J(z)).toBe(a.mit89);   // avec un appelant : comme hier
    }
  }, 600_000);

  it("④ droits et trigger : ceux d'hier", async () => {
    const meta = async (db) => (await db.query(`select p.proacl::text acl, p.prosecdef d, p.proconfig::text c,
      (select string_agg(t.tgname || ':' || t.tgtype, ',') from pg_trigger t where t.tgfoid = p.oid) tr
      from pg_proc p where p.oid = 'public.notifications_waechter_schutz()'::regprocedure`)).rows[0];
    expect(await meta(neu)).toEqual(await meta(alt));
  });

  it("⑤ l'inverse rend le corps de 20261113433298 à l'octet, n'efface rien", async () => {
    expect(korpus(INV, "notifications_waechter_schutz")).toBe(korpus(UK09, "notifications_waechter_schutz"));
    expect(INV).not.toMatch(/\b(drop|delete|truncate)\b/i);
    await neu.exec("begin");
    try {
      await neu.exec(INV);
      expect((await neu.query("select prosrc r from pg_proc where oid = 'public.notifications_waechter_schutz()'::regprocedure")).rows[0].r).toBe(korpus(UK09, "notifications_waechter_schutz"));
    } finally { await neu.exec("rollback"); }
  });
});
