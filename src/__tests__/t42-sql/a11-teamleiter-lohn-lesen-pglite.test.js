// ============================================================
//  A.mig · 14.11.2026 · train 42 · A11 = P47 — 20261113433690 : le Teamleiter LIT la paie (serveur),
//  SANS écriture, derrière read_from["lohn:teamleiter_lesen"] = "an" (forme (a) : l'ajout n'a lieu
//  que si l'interrupteur est AN au moment où le fichier tourne).
//   ⓪ témoin : teamleiter n'a aucun des trois droits ; il ne lit pas state:lohn ;
//   ① AUS : rejouer le fichier ne change aucune ligne de role_permissions ;
//   ② AN : exactement 3 lignes de plus (teamleiter → lohn.select, lohnsatz.select, lohn.saetze_lesen) ;
//      il lit state:lohn*, state:buero, state:lohnsaetze et les tables lohn_* ; pas les lignes à € ;
//   ③ AUCUNE écriture : app_state_schreibbar inchangé clé par clé, UPDATE = 0 ligne, politiques d'écriture fausses ;
//   ④ la raison mesurée de l'exclusion de lohn.betraege_lesen (UPDATE state:monatsabschluss 0 → 1) ;
//   ⑤ rejeu sous AN : idempotent ; aucune fonction posée.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433690_a11_teamleiter_lohn_lesen.sql"), "utf8");
const DREI = ["lohn.saetze_lesen", "lohn.select", "lohnsatz.select"];
const KEYS = ["state:lohn", "state:lohnmonat", "state:lohnauto", "state:lohnsaetze", "state:lohnkonditionen", "state:lohnkonfig",
  "state:lohnfreigabe", "state:lohnexporte", "state:lohnabzug_fuhrpark", "state:lohnsonderfall", "state:lohnklaerung", "state:lohnkosten",
  "state:buero", "state:buerokonfig", "state:bueroabschluss", "state:nachweis", "state:monatsabschluss", "state:personalakte", "state:verwaltung"];
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (an) => an
  ? q(`insert into public.app_config (key, value) values ('read_from', '{"lohn:teamleiter_lesen":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : q("update public.app_config set value = value - 'lohn:teamleiter_lesen' where key = 'read_from'");
const alleZeilen = async () => (await q("select rolle::text || '|' || permission z from public.role_permissions order by 1")).map((r) => r.z);
const tl = async () => (await q("select permission p from public.role_permissions where rolle = 'teamleiter' order by 1")).map((r) => r.p);
const fnZahl = async () => (await q("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public'"))[0].n;
let schluessel;   // toutes les clés jugées : la liste + chaque grundschluessel de la matrice d'écriture
const urteile = async () => {
  const r = {};
  for (const k of schluessel) {
    r[k] = await als(db, "teamleiter", async () => {
      const u = (await q("select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) s", [k]))[0];
      return { l: !!u.l, s: !!u.s };
    });
  }
  return r;
};
const update = async (k) => {
  await db.exec("begin");
  try {
    return await als(db, "teamleiter", async () => (await q("update public.app_state set value = value where key = $1 returning key", [k])).length);
  } finally { await db.exec("rollback"); }
};
// les politiques d'ÉCRITURE (insert/update/delete/all) qui nomment un des trois droits : leur expression,
// évaluée dans la session du teamleiter (celles sans colonne de ligne), doit rester FAUSSE.
let schreibPol;
const schreibUrteile = async () => als(db, "teamleiter", async () => {
  const r = {};
  for (const p of schreibPol) r[p.id] = (await q(`select coalesce((${p.expr}), false) v`))[0].v;
  return r;
});

let vorZeilen, vorUrteile;
beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of KEYS) await q("insert into public.app_state (key, value) values ($1, '{\"x\":1}'::jsonb) on conflict do nothing", [k]);
  schluessel = [...new Set([...KEYS, ...(await q("select distinct grundschluessel g from public.app_state_schreibmatrix where grundschluessel like 'state:%' or grundschluessel like 'app:%'")).map((r) => r.g)])].sort();
  schreibPol = await q(String.raw`select c.relname || '.' || p.polname || '.' || x.art id, x.expr
      from pg_policy p join pg_class c on c.oid = p.polrelid
      cross join lateral (values ('using', pg_get_expr(p.polqual, p.polrelid)), ('check', pg_get_expr(p.polwithcheck, p.polrelid))) x(art, expr)
     where p.polcmd in ('a', 'w', 'd', '*') and x.expr ~ '(lohn\.select|lohnsatz\.select|lohn\.saetze_lesen)'
       and x.expr !~ '(mitarbeiter_id|daten|key|status)' order by 1`);
  vorZeilen = await alleZeilen();
  vorUrteile = await urteile();
}, 600000);

describe("A11 · 433690 · Teamleiter lit la paie, sans écrire", () => {
  it("⓪ témoin : aucun des trois droits ; state:lohn illisible", async () => {
    const t = await tl();
    for (const r of DREI) expect(t).not.toContain(r);
    expect(t).not.toContain("lohn.betraege_lesen");
    expect(vorUrteile["state:lohn"].l).toBe(false);
    expect(vorUrteile["state:lohnsaetze"].l).toBe(false);
  });

  it("① AUS : rejouer le fichier ne change rien (role_permissions identique, ligne pour ligne)", async () => {
    await schalter(false);
    await db.exec(MIG);
    expect(await alleZeilen()).toEqual(vorZeilen);
    expect(await urteile()).toEqual(vorUrteile);
  });

  it("② AN : exactement 3 lignes de plus, toutes au teamleiter, toutes de lecture ; la paie se lit", async () => {
    await schalter(true);
    await db.exec(MIG);
    const nach = await alleZeilen();
    const neu = nach.filter((z) => !vorZeilen.includes(z));
    expect(neu.sort()).toEqual(DREI.map((r) => `teamleiter|${r}`).sort());
    expect(vorZeilen.filter((z) => !nach.includes(z))).toEqual([]);
    const arten = (await q("select distinct art from public.rechte_katalog where recht = any($1)", [DREI])).map((r) => r.art);
    expect(arten).toEqual(["lesen"]);
    const u = await urteile();
    for (const k of ["state:lohn", "state:lohnmonat", "state:lohnauto", "state:lohnsaetze", "state:lohnkonditionen", "state:buero", "state:nachweis"]) expect(u[k].l, k).toBe(true);
    // les lignes entières à € par personne restent fermées (lohn.betraege_lesen / freigabe_brutto_lesen absents)
    for (const k of ["state:monatsabschluss", "state:buerokonfig", "state:bueroabschluss", "state:lohnfreigabe"]) expect(u[k].l, k).toBe(false);
    const tab = await als(db, "teamleiter", async () => ({
      konfig: (await q("select count(*)::int n from public.lohn_konfig").then((r) => "ok", (e) => e.code)),
      zuschlag: (await q("select count(*)::int n from public.lohn_zuschlagsregeln").then(() => "ok", (e) => e.code)),
      a: (await q("select public.authorize('lohn.select') a, public.authorize('lohnsatz.select') b, public.authorize('lohn.saetze_lesen') c"))[0],
    }));
    expect(tab.konfig).toBe("ok");
    expect(tab.zuschlag).toBe("ok");
    expect(tab.a).toEqual({ a: true, b: true, c: true });
  });

  it("③ AUCUNE écriture : schreibbar inchangé clé par clé, UPDATE 0 ligne, politiques d'écriture des tables fausses", async () => {
    const u = await urteile();
    for (const k of schluessel) expect(u[k].s, k).toBe(vorUrteile[k].s);
    for (const k of KEYS) expect(await update(k), k).toBe(0);
    expect(schreibPol.length).toBeGreaterThan(5);
    for (const [id, v] of Object.entries(await schreibUrteile())) expect(v, id).toBe(false);
    const a = await als(db, "teamleiter", async () => (await q(
      "select public.authorize('lohn.write') w, public.authorize('abschluss.write') aw, public.authorize('lohnklaerung.antworten') k, public.authorize('lohn.betraege_lesen') b"))[0]);
    expect(a).toEqual({ w: false, aw: false, k: false, b: false });
    const neu = (await alleZeilen()).filter((z) => !vorZeilen.includes(z));
    expect(neu.filter((z) => /\|(schreiben\.|.*\.write$)/.test(z))).toEqual([]);
    expect((await q("select count(*)::int n from public.app_state_bereich_standard where drole = 'teamleiter' and bereich in ('lohn','lohn_abzuege','lohn_export','abschluss','buero')"))[0].n)
      .toBe(0);
  });

  it("④ la raison de l'exclusion de lohn.betraege_lesen : il rendrait state:monatsabschluss MODIFIABLE (schreiben.abschluss de prod)", async () => {
    expect(await update("state:monatsabschluss")).toBe(0);
    await db.exec("begin");
    try {
      await q("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'lohn.betraege_lesen') on conflict do nothing");
      const n = await als(db, "teamleiter", async () => (await q("update public.app_state set value = value where key = 'state:monatsabschluss' returning key")).length);
      expect(n).toBe(1);
    } finally { await db.exec("rollback"); }
    expect(await update("state:monatsabschluss")).toBe(0);
  });

  it("⑤ rejeu sous AN : idempotent ; aucune fonction posée", async () => {
    const vor = await alleZeilen();
    const f = await fnZahl();
    await db.exec(MIG);
    expect(await alleZeilen()).toEqual(vor);
    expect(await fnZahl()).toBe(f);
    await schalter(false);
  });
});
