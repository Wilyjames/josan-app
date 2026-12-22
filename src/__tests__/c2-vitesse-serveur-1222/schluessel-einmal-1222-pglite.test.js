// ============================================================
//  C2-VITESSE-SERVEUR (22.12.2026, compte 2) · 20261222125500_perf_schluessel_einmal_1222 (PGlite, arbre entier, clés de prod).
//   ① clé perf:schluessel_einmal_1222 AN = AUS : perf_netz_wort_memo_1221_an et fix_eine_abwesenheit_1217_an pour chaque valeur
//      (an, aus, absente, null, nombre, « AN », carte absente ou vide) ; netz_eskalation_lesen et netz_zwilling_verlauf entiers ;
//   ② la valeur changée DANS la même instruction est vue, son annulation aussi, et la clé elle-même coupée en route ;
//   ③ app_config lue une fois par instruction (compteur) ; lecture seule ; ④ droits, pose ×2, inverse ×2 à l'octet.
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { weltGross } from "../../../scripts/c2-vitesse/gross.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const PROD = { ...JSON.parse(fs.readFileSync(path.join(HIER, "../guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8")),
  "tagesbericht:ablauf": "an", "tagesbericht:modul": "an", "zwilling:eskalation_1204": "an", "netz:zwilling_verlauf_1201": "an", "fix:eine_abwesenheit_1217": "an", "perf:netz_wort_memo_1221": "an" };
const J = (x) => JSON.stringify(x);
const NEU = "perf:schluessel_einmal_1222"; const K1 = "perf:netz_wort_memo_1221"; const K2 = "fix:eine_abwesenheit_1217";
const MIG = "supabase/migrations/20261222125500_perf_schluessel_einmal_1222.sql";
const INV = "supabase/rollback/20261222125500_perf_schluessel_einmal_1222_inverse.sql";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const karte = async (o) => { const w = { ...PROD, ...o }; for (const k of Object.keys(w)) if (w[k] === undefined) delete w[k]; await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [J(w)]); };
const beide = async () => (await q("select public.perf_netz_wort_memo_1221_an() a, public.fix_eine_abwesenheit_1217_an() b"))[0];
const ruf = async (f) => { await W.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await W.exec("set local role authenticated");
  const r = (await q(`select public.${f} v`))[0].v; await W.exec("commit"); return r; } catch (e) { await W.exec("rollback"); return `fehler ${e.code} ${e.message}`; } };

beforeAll(async () => {
  W = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [J(PROD)]);
  await weltGross(W, 0.2);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:schluessel_einmal_1222", () => {
  it("① AN = AUS : les deux fonctions pour chaque valeur ; netz_eskalation_lesen et netz_zwilling_verlauf entiers", async () => {
    const WERTE = ["an", "aus", undefined, null, 1, true, "AN", "an ", "", { an: 1 }]; const ja = [];
    for (const a of WERTE) for (const b of WERTE) {
      await karte({ [K1]: a, [K2]: b, [NEU]: "aus" }); const aus = await beide(); await karte({ [K1]: a, [K2]: b, [NEU]: "an" });
      expect(await beide(), J([a, b])).toEqual(aus); if (aus.a && aus.b) ja.push([a, b]);
    }
    expect(ja).toEqual([["an", "an"]]);
    const alt = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
    for (const v of [[], "x", null, {}]) { await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [J(v)]).catch(() => null); expect(await beide(), J(v)).toEqual({ a: false, b: false }); }
    await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [J(alt)]);
    for (const o of [{}, { [K1]: "aus" }, { [K2]: "aus" }]) {
      await karte({ ...o, [NEU]: "aus" }); const e0 = await ruf("netz_eskalation_lesen()"); const v0 = await ruf("netz_zwilling_verlauf(28)");
      await karte({ ...o, [NEU]: "an" }); const e1 = await ruf("netz_eskalation_lesen()"); const v1 = await ruf("netz_zwilling_verlauf(28)");
      expect(J(e0).slice(0, 60)).not.toMatch(/fehler/); expect(J(v0).slice(0, 60)).not.toMatch(/fehler/);
      expect(e1, J(o)).toEqual(e0); expect(v1.stand, J(o)).toBe(v0.stand);
    }
  }, 900000);

  it("② changée dans la même instruction : vue ; annulée : vue ; la clé coupée en route", async () => {
    await W.exec("create temp table bank_9 (n int, ist boolean, soll boolean)");
    for (const v of ["an", "aus"]) {
      await karte({ [K2]: "aus", [NEU]: v }); await q("delete from bank_9");
      await W.exec(`do $x$ begin
        insert into bank_9 select 0, public.fix_eine_abwesenheit_1217_an(), false;
        update public.app_config set value = value || '{"${K2}": "an"}' where key = 'read_from';
        insert into bank_9 select 1, public.fix_eine_abwesenheit_1217_an(), true;
        begin
          update public.app_config set value = value || '{"${K2}": "aus"}' where key = 'read_from';
          if public.fix_eine_abwesenheit_1217_an() then raise exception 'veraltet' using errcode = 'P0099'; end if;
          raise exception 'zurück';
        exception when raise_exception then null; end;
        insert into bank_9 select 2, public.fix_eine_abwesenheit_1217_an(), true;
        update public.app_config set value = value || '{"${NEU}": "aus"}' where key = 'read_from';
        insert into bank_9 select 3, public.fix_eine_abwesenheit_1217_an(), true;
        update public.app_config set value = value || '{"${NEU}": "an", "${K2}": "aus"}' where key = 'read_from';
        insert into bank_9 select 4, public.fix_eine_abwesenheit_1217_an(), false;
        delete from public.app_config where key = 'read_from';
        insert into bank_9 select 5, public.fix_eine_abwesenheit_1217_an(), false;
        insert into public.app_config (key, value) values ('read_from', '${J(PROD)}'::jsonb);
      end $x$`);
      const r = await q("select * from bank_9 order by n"); expect(r.length).toBe(6); for (const x of r) expect(x.ist, `${v} pas ${x.n}`).toBe(x.soll);
    }
  }, 900000);

  it("③ une lecture de la carte par instruction ; en lecture seule aussi", async () => {
    await karte({ [NEU]: "an" }); await W.exec("set track_functions = 'all'"); await W.exec("begin read only");
    const zahl = async () => (await q("select coalesce(pg_stat_get_xact_function_calls('public.perf_schluessel_einmal_1222_an()'::regprocedure), 0)::int n"))[0].n;
    const vor = await zahl(); const r = await q("select count(*) filter (where public.fix_eine_abwesenheit_1217_an())::int n from generate_series(1, 300) g(i) where i > 0"); const n = (await zahl()) - vor;
    await W.exec("rollback"); await W.exec("set track_functions = 'none'");
    expect(r[0].n).toBe(300); expect(n).toBe(1);
  }, 900000);

  it("④ droits ; pose ×2 ; inverse ×2 : corps de 20261222110000 et 20261217200400 à l'octet", async () => {
    const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
    const korpus = (f, name) => { const s = fs.readFileSync("supabase/migrations/" + f, "utf8"); const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("$$", i) + 2; return s.slice(a, s.indexOf("$$", a)); };
    const prosrc = async (n) => (await q("select prosrc from pg_proc where proname = $1", [n]))[0]?.prosrc;
    const recht = async (f) => (await q("select has_function_privilege('authenticated', $1, 'execute') a, has_function_privilege('anon', $1, 'execute') n, has_function_privilege('service_role', $1, 'execute') s", ["public." + f]))[0];
    for (const m of [MIG, INV]) {
      for (let i = 0; i < 2; i++) await W.exec(lies(m));
      expect(await recht("perf_netz_wort_memo_1221_an()"), m).toEqual({ a: false, n: false, s: true }); expect(await recht("fix_eine_abwesenheit_1217_an()"), m).toEqual({ a: true, n: false, s: true });
      if (m === MIG) for (const f of ["schluessel_gemerkt_1222(text)", "perf_schluessel_einmal_1222_an()"]) expect(await recht(f), f).toEqual({ a: false, n: false, s: true });
    }
    expect(await prosrc("perf_netz_wort_memo_1221_an")).toBe(korpus("20261222110000_perf_netz_wort_memo_1221.sql", "perf_netz_wort_memo_1221_an"));
    expect(await prosrc("fix_eine_abwesenheit_1217_an")).toBe(korpus("20261217200400_fix_eine_abwesenheit.sql", "fix_eine_abwesenheit_1217_an"));
    expect(await prosrc("schluessel_gemerkt_1222")).toBeUndefined(); expect(await prosrc("perf_schluessel_einmal_1222_an")).toBeUndefined();
  }, 900000);
});
