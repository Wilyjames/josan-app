// ============================================================
//  Z1 · AUTO-PLAN (14.12.2026) — 20261214130000_autopilot_planung.sql sous un vrai Postgres (PGlite, toutes les migrations,
//  droits de production). DONNÉES INVENTÉES.
//   ① AUS (aucune clé, une seule des deux, valeur ≠ « an ») : autopilot_planung_an faux ; la cloche des Planungsfälle
//      rend {lauf:"aus"} comme hier ; la carte rend {an:false} ; aucune trace
//   ② les DEUX clés « an » et le niveau « plan » ≥ 2 (interface AUTO, autopilot_darf ; niveau 1 → AUS), clé propre absente : la cloche tourne seule, une trace « automatisch » par lauf qui écrit,
//      avec raison et profil ; la carte compte « heute automatisch erledigt »
//   ③ clé propre « an » : la cloche d'hier, sans trace (ce n'est pas l'autopilote qui agit)
//   ④ droits : carte 42501 pour anon et Mitarbeiter ; table fermée ; SECURITY DEFINER, search_path vide ; aucun DELETE
//   ⑥ L1 (refus sans Ersatz) : NON touché (décision DOK 14.12, classe paie de l'Ablauf Netz abwesenheit_ersatz) — corps,
//      réglages et droits d'hier ; autopilote allumé → {lauf:"aus"} tant que la clé propre est éteinte
//   ⑤ inverse : corps d'hier à l'octet, trace gardée ; rejouable ; re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { spielen, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261214130000_autopilot_planung.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261214130000_autopilot_planung_inverse.sql");
const DOM = "autopilot:plan_1214";
const MEI = "zwilling:autopilot_1214";
const EIGEN = "bestaetigung:planungsfall_erinnerung_1130";
const A = "aaaaaaaa-0000-4000-8000-0000001214a1";
const FAELLE = [{ id: A, tag: "14.12-20.12.26", day: 2, created_at: "2026-12-13T08:00:00.000Z", status: "offen",
  name: "Testperson Erfunden", beschreibung: "Erfunden", quelle: "abwesenheit", schichtKey: "b0:t2:p0" }];
const TAG = "2026-12-14T10:00:00.000Z";      // 11:00 Berlin
const MORGEN = "2026-12-15T10:00:00.000Z";

let db; let koerperVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const lauf = async (t) => (await q("select public.planungsfall_offen_erinnern($1::timestamptz) r", [t]))[0].r;
const an = async () => (await q("select public.autopilot_planung_an() a"))[0].a;
const stufe = (n) => q(`insert into public.zwilling_selbststaendigkeit (bereich, stufe, version)
  values ('planung', $1, coalesce((select max(version) from public.zwilling_selbststaendigkeit where bereich = 'planung'), 0) + 1)`, [n]);   // le réglage unique (interface AUTO)
const spur = () => q("select art, grund, profil, anzahl from public.autopilot_planung_spur order by id");
const heute = () => als(db, "einsatzleiter", async () => (await q("select public.autopilot_planung_heute() r"))[0].r);
const l1 = async (t) => (await q("select public.l1_abgelehnt_ohne_ersatz_ticken($1::timestamptz) r", [t]))[0].r;
const l1Koerper = async () => (await q("select prosrc from pg_proc where oid = 'public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz)'::regprocedure"))[0].prosrc;
let l1Vorher;
const koerper = async () => (await q("select prosrc from pg_proc where oid = 'public.planungsfall_offen_erinnern(timestamptz)'::regprocedure"))[0].prosrc;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  koerperVorher = await koerper();
  l1Vorher = await l1Koerper();
  await spielen(db, MIG);
  await spielen(db, MIG);   // rejouable
  await q("insert into public.app_state (key, value, version) values ('state:planungsfaelle', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(FAELLE)]);
  for (const k of [DOM, MEI, EIGEN]) await schalter(k, null);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("AUTO-PLAN · autopilote de la Planung (premier lot)", () => {
  it("① AUS : aucune clé, une seule, ou ≠ « an » → l'app d'hier", async () => {
    expect(await an()).toBe(false);
    expect(await lauf(TAG)).toEqual({ lauf: "aus" });
    expect(await heute()).toEqual({ an: false });
    for (const [d, m] of [["an", null], [null, "an"], ["an", "ein"], ["aus", "an"]]) {
      await schalter(DOM, d); await schalter(MEI, m);
      expect(await an(), `${d}/${m}`).toBe(false);
      expect(await lauf(TAG)).toEqual({ lauf: "aus" });
    }
    await schalter(DOM, null); await schalter(MEI, null);
    expect(await spur()).toEqual([]);
    expect((await q("select count(*)::int n from public.notifications where quelle_id like 'planungsfall-offen:%'"))[0].n).toBe(0);
  });

  it("② les deux clés : la cloche tourne seule, trace « automatisch », carte comptée", async () => {
    await schalter(DOM, "an"); await schalter(MEI, "an");
    expect(await an(), "réglage « planung » absent : le global de départ (4, 120200)").toBe(true);
    await stufe(1);
    expect(await an(), "niveau 1 : rien").toBe(false);
    expect(await lauf(TAG), "niveau 1 : la cloche d'hier (AUS)").toEqual({ lauf: "aus" });
    expect(await spur()).toEqual([]);
    await stufe(2);
    expect(await an()).toBe(true);
    const r = await lauf(TAG);
    expect(r.lauf).toBe("gelaufen");
    expect(r.geschrieben).toBeGreaterThan(0);
    const s = await spur();
    expect(s).toEqual([{ art: "planungsfall_erinnert", grund: "Planungsfall offen — automatisch erinnert, bis die Einsatzleitung ihn klärt", profil: "dispo:einsatzleiter", anzahl: r.geschrieben }]);
    expect((await lauf(TAG)).geschrieben, "rejeu le même jour : rien").toBe(0);
    expect((await spur()).length, "rien écrit → aucune trace").toBe(1);
    const h = await heute();
    expect(h.an).toBe(true);
    expect(h.je_art).toEqual({ planungsfall_erinnert: r.geschrieben });
    expect(h.letzte).toHaveLength(1);
    expect(JSON.stringify(h), "aucun nom, aucune description").not.toMatch(/Testperson|Erfunden/);
  });

  it("③ clé propre « an » : la cloche d'hier, sans trace d'autopilote", async () => {
    await schalter(EIGEN, "an");
    const vorher = (await spur()).length;
    const r = await lauf(MORGEN);
    expect(r.geschrieben).toBeGreaterThan(0);
    expect((await spur()).length).toBe(vorher);
    await schalter(EIGEN, null);
  });

  it("④ droits, texte", async () => {
    expect(await code(als(db, "ma", () => q("select public.autopilot_planung_heute()")))).toBe("42501");
    await db.exec("set role anon");
    try { expect(await code(q("select public.autopilot_planung_heute()"))).toBe("42501"); } finally { await db.exec("reset role"); }
    expect(await code(als(db, "einsatzleiter", () => q("select * from public.autopilot_planung_spur")))).toBe("42501");
    expect(await code(als(db, "einsatzleiter", () => q("select public.autopilot_planung_an()")))).toBe("42501");
    const f = await q(`select p.proname, p.prosecdef, p.proconfig from pg_proc p where p.pronamespace = 'public'::regnamespace
      and p.proname in ('autopilot_planung_an', 'autopilot_planung_heute', 'planungsfall_offen_erinnern') order by 1`);
    expect(f.map((x) => [x.proname, x.prosecdef, x.proconfig])).toEqual([
      ["autopilot_planung_an", true, ["search_path=\"\""]], ["autopilot_planung_heute", true, ["search_path=\"\""]],
      ["planungsfall_offen_erinnern", true, ["search_path=\"\""]]]);
    expect((await q("select relrowsecurity r from pg_class where oid = 'public.autopilot_planung_spur'::regclass"))[0].r).toBe(true);
    expect((await q("select count(*)::int n from public.tabellen_klassen where tabelle = 'autopilot_planung_spur'"))[0].n).toBe(1);
    const t = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(t).not.toMatch(/\bdelete\s+from\b/i);
    expect(t, "jamais la paie").not.toMatch(/\b(lohn|stundenzettel|zeitbefund)\w*/i);
  });

  it("⑥ L1 (décision DOK 14.12 : passer par l'existant, classe paie) : NON touché — corps d'hier, clé propre seule", async () => {
    expect(await l1Koerper(), "L1 d'hier, à l'octet").toBe(l1Vorher);
    await schalter(DOM, "an"); await schalter(MEI, "an");
    await q("do $$ begin if to_regclass('public.waechter_uhr') is not null then update public.waechter_uhr set aktiv = true where id = 1; end if; end $$");
    expect(await l1(TAG), "autopilote allumé : L1 reste à sa clé propre").toEqual({ lauf: "aus" });
    const f = (await q("select p.prosecdef, p.proconfig from pg_proc p where p.oid = 'public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz)'::regprocedure"))[0];
    expect([f.prosecdef, f.proconfig]).toEqual([true, ["search_path=public, pg_temp"]]);
    const r = (await q(`select has_function_privilege('anon', 'public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz)', 'execute') a,
      has_function_privilege('authenticated', 'public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz)', 'execute') b`))[0];
    expect(r).toEqual({ a: false, b: false });
    const t = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    expect(t, "aucune ligne L1 dans la migration").not.toMatch(/l1_abgelehnt/);
  });

  it("⑤ inverse : corps d'hier à l'octet, trace gardée ; rejouable ; re-aller", async () => {
    const n = (await spur()).length;
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    expect(await koerper()).toBe(koerperVorher);
    expect(await l1Koerper(), "L1 d'hier, à l'octet").toBe(l1Vorher);
    expect((await q("select proconfig from pg_proc where oid = 'public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz)'::regprocedure"))[0].proconfig).toEqual(["search_path=public, pg_temp"]);
    expect((await q("select to_regprocedure('public.autopilot_planung_an()') p"))[0].p).toBeNull();
    expect((await spur()).length).toBe(n);
    expect(await lauf("2026-12-16T10:00:00.000Z"), "clé propre absente : l'app d'hier même autopilote allumé").toEqual({ lauf: "aus" });
    await spielen(db, MIG);
    expect(await an()).toBe(true);
  });
});
