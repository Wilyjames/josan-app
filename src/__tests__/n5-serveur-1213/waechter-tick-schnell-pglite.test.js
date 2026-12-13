// ============================================================
//  N5 (Z1, 13.12.2026) · migration 20261213500200_n5_sperrregel_einmal.
//  waechter_uhr_ticken : dokument_sperrregel() n'analyse plus app:stammdaten à chaque Mitarbeiter.
//    ① même mot que le corps d'avant pour toute valeur de app:stammdaten (absente, NULL, JSON invalide,
//      liste, objet sans règle, règle inconnue, les deux règles) ; une écriture DANS la transaction est vue ;
//      un ROLLBACK de sous-transaction aussi ; rien ne survit à la transaction ;
//    ② sur un volume proche de la prod : dokumente_ablauf_pruefen et le tick laissent EXACTEMENT les mêmes
//      lignes (planbar, gesperrte, statuts, cloches, erinnerungen, journal dans le même ordre), dans les deux
//      régimes (nur_abgelaufen, auch_fehlend) ;
//    ③ le tick est plus rapide (mesure jointe au rapport) ;
//    ④ la pose : garde md5, rejouable, droits inchangés, aller-retour par l'inverse.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt } from "../lot-f-lesen-1111/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213500200_n5_sperrregel_einmal.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213500200_n5_sperrregel_einmal_inverse.sql"), "utf8");
const ALT_MD5 = "7fb84f923db0fb0a1b901ac75d17e2ad";
const uid = (p, i) => `00000000-0000-4000-8000-${p}${String(i).padStart(10, "0")}`;
let W, db;
const q = (s, p) => W.q(s, p);
const eins = async (s, p) => (await q(s, p))[0];
const sortiert = (rows) => rows.map((r) => JSON.stringify(r)).sort();
async function probe(fn, lesen) {
  await db.exec("begin");
  try { const r = await fn(); return { r, nach: await lesen() }; } finally { await db.exec("rollback"); }
}
const altDef = INV.slice(INV.indexOf("create or replace function public.dokument_sperrregel()"), INV.indexOf("$$;") + 3)
  .replace("public.dokument_sperrregel()", "public.dokument_sperrregel_alt()");
const stamm = (v) => v === undefined ? q("delete from public.app_state where key = 'app:stammdaten'")
  : q("insert into public.app_state (key, value) values ('app:stammdaten', $1) on conflict (key) do update set value = excluded.value", [v]);
const beide = async () => (await eins("select public.dokument_sperrregel() neu, public.dokument_sperrregel_alt() alt"));

beforeAll(async () => {
  W = await welt(); db = W.db;
  await db.exec(altDef);
  // volume proche de la prod (serveur-1213 / perf 30.11) : 83 Mitarbeiter, 457 pièces, 15 types, Stammdaten de 600 Ko
  for (const [i, r] of [["a0", "verwaltung"], ["a1", "einsatzleiter"], ["a2", "teamleiter"]].entries()) {
    await q("insert into auth.users (id, email) values ($1, $2)", [uid(r[0], 1), `${r[1]}@n5t.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, $3, $3, true)", [uid(r[0], 1), `${r[1]}@n5t.test`, r[1]]);
    void i;
  }
  for (let k = 0; k < 15; k++) await q("insert into public.dokument_typen (id, name, warnung_tage, pflicht, voraussetzung_fuer_funktionen, daten) values ($1, $2, '{30,7}', $3, $4, $5)",
    [uid("c1", k), k === 3 ? "Bahnarzt" : k === 2 ? "Psychologische Eignung" : "Typ " + k, k < 4, k < 4 ? "{}" : (k % 2 ? "{375,400}" : "{100,150}"),
      JSON.stringify({ kategorie: k % 3 ? "sicherheit" : "medizinisch", fehltSperrtFuerFunktionen: ["375"] })]);
  const fkt = [["200"], ["375 HIB"], ["400", "200"], [], ["SIPO"], ["375"], ["250"], ["HIB", "ATWS"]];
  for (let i = 0; i < 83; i++) await q("insert into public.mitarbeiter (id, name, source_key, funktionen, aktiv) values ($1, $2, $3, $4, $5)",
    [uid("b0", i), "Person N5 " + i, "n5t-" + i, fkt[i % 8], i % 13 !== 6]);
  const tage = [30, 7, -3, 200, null, 14, -40, 45, 7, 30, -1, 0];
  for (let n = 0; n < 457; n++) await q(`insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, daten, deleted_at)
      values ($1, $2, $3, case when $4::int is null then null else (now() at time zone 'Europe/Berlin')::date + $4::int end, $5, $6, $7)`,
    [uid("d0", n), uid("b0", n % 83), uid("c1", (n * 7) % 15), tage[n % tage.length], "n5t-dok-" + n,
      JSON.stringify({ id: "n5t-dok-" + n, ablaufAm: "kv-" + n }), n % 19 === 4 ? new Date().toISOString() : null]);
  await q("update public.mitarbeiter set planbar = (abs(hashtext(id::text)) % 2 = 0), gesperrte_funktionen = '{}' where source_key like 'n5t-%'");
  await q("update public.waechter_uhr set aktiv = true where id = 1");
}, 900000);
afterAll(async () => { await db?.close(); });

describe("① le même mot, toujours", () => {
  const werte = [undefined, null, "kein json {", "[1,2]", "\"auch_fehlend\"", "{}", '{"dokumentRegel":"auch_fehlend"}',
    '{"dokumentRegel":"nur_abgelaufen"}', '{"dokumentRegel":5}', '{"dokumentRegel":"AUCH_FEHLEND"}', '{"x":{"dokumentRegel":"auch_fehlend"}}'];
  it("chaque valeur, dans sa transaction", async () => {
    const seen = new Set();
    for (const v of werte) {
      await stamm(v);
      const r = await beide();
      expect(r.neu, JSON.stringify(v)).toBe(r.alt);
      seen.add(r.alt);
    }
    expect([...seen].sort()).toEqual(["auch_fehlend", "nur_abgelaufen"]);
  });
  it("une écriture DANS la transaction est vue ; un ROLLBACK de sous-transaction aussi ; rien ne survit", async () => {
    await stamm('{"dokumentRegel":"nur_abgelaufen"}');
    await db.exec("begin");
    try {
      expect(await beide()).toEqual({ neu: "nur_abgelaufen", alt: "nur_abgelaufen" });
      await stamm('{"dokumentRegel":"auch_fehlend"}');
      expect(await beide()).toEqual({ neu: "auch_fehlend", alt: "auch_fehlend" });
      await db.exec("savepoint s1");
      await stamm('{"dokumentRegel":"nur_abgelaufen"}');
      expect(await beide()).toEqual({ neu: "nur_abgelaufen", alt: "nur_abgelaufen" });
      await db.exec("rollback to savepoint s1");
      expect(await beide()).toEqual({ neu: "auch_fehlend", alt: "auch_fehlend" });
      await stamm(undefined);
      expect(await beide()).toEqual({ neu: "nur_abgelaufen", alt: "nur_abgelaufen" });
    } finally { await db.exec("rollback"); }
    expect((await eins("select coalesce(current_setting('josan.n5_sperrregel', true), '') m")).m).toBe("");
    expect(await beide()).toEqual({ neu: "nur_abgelaufen", alt: "nur_abgelaufen" });
  });
});

describe("② ③ le tick : mêmes lignes, plus vite", () => {
  const lesen = async () => ({
    ma: await q("select source_key, planbar, gesperrte_funktionen from public.mitarbeiter where source_key like 'n5t-%' order by 1"),
    dok: await q("select source_key, status::text from public.ma_dokumente where source_key like 'n5t-dok-%' order by 1"),
    er: sortiert(await q("select typ, ref_tabelle, ref_id::text, naechste_am::text, stufe, eskalation_rolle, aktiv from public.erinnerungen")),
    glocken: sortiert(await q(`select empfaenger_id::text, an, typ, prioritaet::text, titel, text, ziel::text, ref_tabelle, ref_id::text,
      case when quelle_id ~ '^[0-9a-f]{8}-[0-9a-f-]{27}$' then '<uuid>' else quelle_id end quelle_id from public.notifications`)),
    journal: await q(`select typ, tabelle, ref_id::text, idempotenz_key,
        case when typ ~ '^(dokument|mitarbeiter|erinnerung)\\.' and typ !~ '\\.(insert|update|delete)$' then payload::text end p
      from public.event_log where am >= now() order by id`),
    uhr: await q("select letzter_lauf_ok, letzter_grund, letzte_zahlen from public.waechter_uhr"),
  });
  const mitAlt = async (fn) => {
    await db.exec(`alter function public.dokument_sperrregel() rename to dokument_sperrregel_neu;
      alter function public.dokument_sperrregel_alt() rename to dokument_sperrregel;`);
    try { return await fn(); } finally {
      await db.exec(`alter function public.dokument_sperrregel() rename to dokument_sperrregel_alt;
        alter function public.dokument_sperrregel_neu() rename to dokument_sperrregel;`);
    }
  };
  for (const regel of ["nur_abgelaufen", "auch_fehlend"]) {
    it(`régime ${regel} : dokumente_ablauf_pruefen puis le tick, mêmes lignes ; le tick plus rapide`, async () => {
      await stamm(JSON.stringify({ dokumentRegel: regel, mitarbeiter: Array.from({ length: 300 }, (_, i) => ({ id: "x-" + i, notiz: "n".repeat(2048) })) }));
      const lauf = async () => {
        const a = performance.now();
        const r = await probe(async () => (await eins("select public.dokumente_ablauf_pruefen() r")).r, lesen);
        const b = performance.now();
        const t = await probe(async () => (await eins("select public.waechter_uhr_ticken() r")).r, lesen);
        return { r, t, msAblauf: b - a, msTick: performance.now() - b };
      };
      const alt = await mitAlt(lauf);
      const neu = await lauf();
      expect(neu.r).toEqual(alt.r);
      expect(neu.t.r).toBe("gelaufen");
      expect(neu.t).toEqual(alt.t);
      expect(alt.r.nach.journal.filter((j) => j.typ.startsWith("mitarbeiter.planbar")).length, "des planbar basculent").toBeGreaterThan(0);
      expect(neu.msTick, `tick ${neu.msTick.toFixed(0)} ms contre ${alt.msTick.toFixed(0)} ms`).toBeLessThan(alt.msTick);
      fs.appendFileSync(process.env.N5_MESURES || "/dev/null",
        `${regel} : dokumente_ablauf_pruefen ${alt.msAblauf.toFixed(0)} → ${neu.msAblauf.toFixed(0)} ms ; waechter_uhr_ticken ${alt.msTick.toFixed(0)} → ${neu.msTick.toFixed(0)} ms\n`);
    }, 600000);
  }
});

describe("④ la pose", () => {
  const info = async () => eins(`select md5(replace(prosrc, E'\\r', '')) m, prosecdef, provolatile, proconfig::text cfg,
      has_function_privilege('anon', oid, 'execute') anon, has_function_privilege('authenticated', oid, 'execute') auth
    from pg_proc where oid = to_regprocedure('public.dokument_sperrregel()')`);
  it("posée ; rejouable ; l'inverse rend le corps d'avant (md5) ; un corps inconnu n'est pas remplacé", async () => {
    const neu = await info();
    expect(neu.m).not.toBe(ALT_MD5);
    expect([neu.prosecdef, neu.provolatile, neu.cfg, neu.anon, neu.auth]).toEqual([true, "s", '{"search_path=\\"\\""}', false, true]);   // Z1 Q7w (13.12) : 20261213750000 vide le search_path (plus strict que « public, pg_temp »)
    await db.exec(MIG);
    expect((await info()).m).toBe(neu.m);
    await db.exec(INV);
    const alt = await info();
    expect(alt.m).toBe(ALT_MD5);
    expect([alt.prosecdef, alt.provolatile, alt.anon, alt.auth]).toEqual([true, "s", false, true]);
    await db.exec(MIG);
    expect((await info()).m).toBe(neu.m);
    // un corps inconnu : laissé tel quel
    await db.exec(INV);
    await db.exec("create or replace function public.dokument_sperrregel() returns text language sql stable security definer set search_path = public, pg_temp as $$ select 'nur_abgelaufen'::text $$");
    const fremd = (await info()).m;
    await db.exec(MIG);
    expect((await info()).m).toBe(fremd);
    await db.exec(INV); await db.exec(MIG);
    expect((await info()).m).toBe(neu.m);
  });
  it("aucun DELETE, DROP, TRUNCATE, index, cron ni timeout dans la migration", () => {
    const sql = MIG.replace(/--[^\n]*/g, "");
    expect(sql).not.toMatch(/\bdelete\s+from\b|\bdrop\s|\btruncate\b|create\s+index|cron\.|statement_timeout/i);
  });
});
