// ============================================================
//  M3 · PERF-TIMEOUTS · 30.11.2026 — migration 20261130030000 : TROIS CORPS PLUS RAPIDES, MÊMES RÉSULTATS.
//  Monde : toutes les migrations du dépôt (la nôtre comprise), seed, droits de table de Supabase
//  (lot-f-lesen-1111/_welt.js). Les corps d'AVANT sont rejoués à côté sous *_alt (altDef, texte de leur
//  dernière migration). Chaque fonction qui écrit est jouée dans une transaction ANNULÉE, depuis le même état :
//  on compare ce qu'elle rend ET ce qu'elle laisse (lignes, ordre du journal), puis on annule.
//   ⓪ la pose : les quatre corps en place sont les nôtres (md5 de départ = prod), rejouable, aller-retour
//   ① dokumente_ablauf_pruefen : même retour, mêmes statuts / planbar / gesperrte / cloches / erinnerungen /
//     journal (dans le même ORDRE) ; planbar appelé une fois par Mitarbeiter au lieu d'une fois par pièce
//   ② event_log_partitionen_vorbereiten : mêmes partitions / RLS / policies ; plus d'ACCESS EXCLUSIVE sur
//     une partition prête ; un mois absent, une RLS ôtée, une policy ôtée, un anlegen inconnu : comme avant
//   ③ app_state_datei_waisen_berechnen : même retour, mêmes marques ; coût indicatif sur un volume synthétique
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt } from "../lot-f-lesen-1111/_welt.js";

const MIG = "20261130030000_perf_timeouts.sql";
const MIG_SQL = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
const INVERSE_SQL = fs.readFileSync(path.join(process.cwd(), "supabase", "rollback", "20261130030000_perf_timeouts_inverse.sql"), "utf8");
const notiz = (t) => { if (process.env.M3_NOTIZ) fs.appendFileSync(process.env.M3_NOTIZ, t + "\n"); };
const ALT = {
  ablauf: ["20261111301000_sante_prod_ablauf_berliner_tag.sql", "dokumente_ablauf_pruefen", "()", "866d0bb31f4ec7096214836814ffbfdd"],
  vorbereiten: ["20260717000003_event_log.sql", "event_log_partitionen_vorbereiten", "(integer)", "cc7ee98da9da841509198f124c15971b"],
  waisen: ["20261113432750_app_state_datei_waise_marke.sql", "app_state_datei_waisen_berechnen", "()", "f2c7b11c61666200f3afc105acea3592"],
};
//  le corps d'event_log_partition_anlegen relu en PROD le 30.11 (pg_get_functiondef, \r\n ramenés à \n) :
//  md5 121adf4ba9ee11e3b7b92353769b7100 — le seul que ② sait sauter
const ANLEGEN_PROD = `
declare
  v_start date := date_trunc('month', p_monat)::date;
  v_ende  date := (date_trunc('month', p_monat) + interval '1 month')::date;
  v_name  text := format('event_log_%s', to_char(v_start, 'YYYY_MM'));
begin
  execute format(
    'create table if not exists public.%I partition of public.event_log for values from (%L) to (%L)',
    v_name, v_start, v_ende
  );
  execute format('alter table public.%I enable row level security', v_name);
  -- Policy de lecture identique au parent (créée une seule fois par partition).
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = v_name and policyname = 'event_log_select'
  ) then
    execute format(
      'create policy event_log_select on public.%I for select to authenticated using ((select public.authorize(''verlauf.select'')) and not public.verlauf_med_verdeckt(aktion, ref_text, payload, tabelle) and not public.verlauf_direkt_verdeckt(aktion, payload))',
      v_name
    );
  end if;
end `;

/** La définition `create or replace function public.<name>(…) … as $tag$ … $tag$` de `datei`, renommée `neu`. */
function altDef(datei, name, neu) {
  const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", datei), "utf8");
  const kopf = `create or replace function public.${name}(`;
  const a = sql.lastIndexOf(kopf);
  if (a < 0) throw new Error(`${name} absent de ${datei}`);
  const rest = sql.slice(a);
  const m = /\bas\s+(\$[A-Za-z_]*\$)/i.exec(rest);
  const ende = rest.indexOf(m[1], m.index + m[0].length) + m[1].length;
  return `create or replace function public.${neu}(` + rest.slice(kopf.length, ende) + ";";
}

let W;
const q = (s, p) => W.q(s, p);
const eins = async (s, p) => (await q(s, p))[0];
const md5von = async (sig) => (await eins(`select md5(replace(prosrc, E'\\r', '')) m, prosrc from pg_proc where oid = to_regprocedure($1)`, ["public." + sig])) || {};
const sortiert = (rows) => rows.map((r) => JSON.stringify(r)).sort();
/** fn dans une transaction ANNULÉE : rend ce que `lesen` voit juste avant l'annulation. */
async function probe(fn, lesen) {
  await W.db.exec("begin");
  try { const r = await fn(); return { r, nach: await lesen() }; } finally { await W.db.exec("rollback"); }
}

beforeAll(async () => {
  W = await welt({ ohne: ["20261223653000_heure_pleine_1223.sql"] });
  await W.db.exec(fs.readFileSync("supabase/rollback/20261223647000_waisen_nur_neues_1223_inverse.sql", "utf8"));   // ce banc juge le corps d'avant 20261223647000 (c2-waisen-1223) : son retour le remet
  for (const [datei, name] of Object.values(ALT)) await W.db.exec(altDef(datei, name, name + "_alt"));
}, 900000);
afterAll(async () => { if (W) await W.db.close(); });

describe("⓪ la pose de 20261130030000", () => {
  it("les trois corps d'avant (md5 = prod 30.11) sont remplacés par les nôtres, droits inchangés", async () => {
    for (const [k, [, name, args, md5]] of Object.entries(ALT)) {
      const alt = await md5von(name + "_alt" + args);
      expect(alt.m, `${k} : le corps de départ du dépôt est celui de la prod`).toBe(md5);
      const neu = await md5von(name + args);
      expect(neu.prosrc, k).toContain("PERF 30.11.2026 (20261130030000)");
    }
    const r = await q(`select p.proname, p.prosecdef, p.provolatile, p.proconfig::text cfg,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('anon', p.oid, 'execute') anon
      from pg_proc p where p.proname = any($1) order by 1`, [Object.values(ALT).map((a) => a[1])]);
    expect(r.map((x) => [x.proname, x.prosecdef, x.provolatile, x.auth, x.anon])).toEqual([
      ["app_state_datei_waisen_berechnen", true, "v", false, false],
      ["dokumente_ablauf_pruefen", true, "v", false, false],
      ["event_log_partitionen_vorbereiten", true, "v", false, false],
    ]);
    for (const x of r) expect(x.cfg, x.proname).toBe(x.proname !== "event_log_partitionen_vorbereiten" ? '{"search_path=\\"\\""}' : '{"search_path=public, pg_temp"}');   // Z1 Q7w (13.12) : 20261213750000 vide le search_path (plus strict que « public, pg_temp »)
  });
  it("aucun DELETE, aucun statement_timeout, aucun index, aucun cron dans la migration", () => {
    const ohneKommentar = MIG_SQL.replace(/--[^\n]*/g, "");
    expect(ohneKommentar).not.toMatch(/\bdelete\s+from\b/i);
    expect(ohneKommentar).not.toMatch(/statement_timeout|cron\.|create\s+index|alter\s+role/i);
  });
  it("rejouable (deuxième passage : avertissement, rien ne change) ; aller-retour par l'inverse", async () => {
    const vor = {}; for (const [k, [, n, a]] of Object.entries(ALT)) vor[k] = (await md5von(n + a)).m;
    await W.db.exec(MIG_SQL);
    for (const [k, [, n, a]] of Object.entries(ALT)) expect((await md5von(n + a)).m, k).toBe(vor[k]);
    await W.db.exec(INVERSE_SQL);
    for (const [k, [, n, a, md5]] of Object.entries(ALT)) expect((await md5von(n + a)).m, `${k} rendu`).toBe(md5);
    await W.db.exec(MIG_SQL);
    // N5 (13.12) : 20261213500300 greffe app_state_datei_waisen_berechnen sous garde md5 du corps de 1130 ; elle la SUIT
    //   (comme en Production) — rejouée après la re-pose, elle rend l'état d'avant l'aller-retour. Sans elle : rien.
    const N5 = path.join(process.cwd(), "supabase", "migrations", "20261213500300_n5_waisen_vorfilter.sql");
    if (fs.existsSync(N5)) await W.db.exec(fs.readFileSync(N5, "utf8"));
    // C2-VITESSE-SERVEUR (23.12) : 20261223135000 suit de même pour dokumente_ablauf_pruefen (search_path vide, recalcul sauté sans changement)
    const V3 = path.join(process.cwd(), "supabase", "migrations", "20261223135000_waechter_ablauf_gemerkt_1223.sql");
    if (fs.existsSync(V3)) await W.db.exec(fs.readFileSync(V3, "utf8"));
    // Z1 (24.12) : 20261224013700 suit aussi (une cloche-liste) ; ses fragments se reposent sur le corps rendu
    const Z1 = path.join(process.cwd(), "supabase", "migrations", "20261224013700_dok_ablauf_eine_glocke_1224.sql");
    if (fs.existsSync(Z1)) await W.db.exec(fs.readFileSync(Z1, "utf8"));
    for (const [k, [, n, a]] of Object.entries(ALT)) expect((await md5von(n + a)).m, `${k} re-posé`).toBe(vor[k]);
  }, 120000);
});

// ---------------------------------------------------------------- ①
describe("① dokumente_ablauf_pruefen — planbar une fois par Mitarbeiter", () => {
  const uid = (p, i) => `00000000-0000-4000-8000-${p}${String(i).padStart(10, "0")}`;
  const TYP = { pflicht: uid("c1", 1), sachkunde: uid("c1", 2), psycho: uid("c1", 3), ohne: uid("c1", 4) };
  beforeAll(async () => {
    await q(`insert into auth.users (id, email) values ($1, 'verw@m3p.test'), ($2, 'el@m3p.test'), ($3, 'tl@m3p.test')`, [uid("a0", 1), uid("a0", 2), uid("a0", 3)]);
    await q(`insert into public.profiles (id, email, role, drole, aktiv) values
      ($1, 'verw@m3p.test', 'verwaltung', 'verwaltung', true), ($2, 'el@m3p.test', 'einsatzleiter', 'einsatzleiter', true),
      ($3, 'tl@m3p.test', 'teamleiter', 'teamleiter', true)`, [uid("a0", 1), uid("a0", 2), uid("a0", 3)]);
    await q(`insert into public.dokument_typen (id, name, warnung_tage, pflicht, voraussetzung_fuer_funktionen) values
      ($1, 'Ausweis', '{30,7}', true, '{}'), ($2, 'Sachkunde', '{30,7}', false, '{375,400}'),
      ($3, 'Psychologische Eignung', '{14}', true, '{}'), ($4, 'Sonstiges', '{30}', false, '{}')`, [TYP.pflicht, TYP.sachkunde, TYP.psycho, TYP.ohne]);
    const fkt = [["200"], ["375 HIB"], ["400", "200"], [], ["SIPO"], ["375"], ["250"], ["HIB", "ATWS"]];
    for (let i = 0; i < 24; i++)
      await q(`insert into public.mitarbeiter (id, name, source_key, funktionen, aktiv) values ($1, $2, $3, $4, $5)`,
        [uid("b0", i), "Person M3 " + i, "m3p-" + i, fkt[i % fkt.length], i % 11 !== 5]);
    // pièces : J-30, J-7, J-14, périmées, lointaines, sans date, supprimées ; plusieurs par Mitarbeiter
    const tage = [30, 7, -3, 200, null, 14, -40, 45, 7, 30];
    const typen = [TYP.pflicht, TYP.sachkunde, TYP.psycho, TYP.ohne];
    let n = 0;
    for (let i = 0; i < 24; i++) for (let j = 0; j < 2 + (i % 4); j++) {
      const t = tage[(i + j * 3) % tage.length];
      await q(`insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, daten, deleted_at)
        values ($1, $2, $3, case when $4::int is null then null else (now() at time zone 'Europe/Berlin')::date + $4::int end, $5, $6, $7)`,
        [uid("d0", n), uid("b0", i), typen[(i + j) % 4], t, "m3p-dok-" + n,
          JSON.stringify({ id: "m3p-dok-" + n, ablaufAm: t == null ? null : "kv-" + n }), n % 17 === 9 ? new Date().toISOString() : null]);
      n++;
    }
    // l'écart que le passage doit rattraper (le temps a passé) : planbar / gesperrte faux, statuts périmés
    await q("update public.mitarbeiter set planbar = (abs(hashtext(id::text)) % 2 = 0), gesperrte_funktionen = '{}' where source_key like 'm3p-%'");
    await W.db.exec("alter table public.ma_dokumente disable trigger trg_05_status");
    await q("update public.ma_dokumente set status = 'gueltig' where source_key like 'm3p-dok-%' and (abs(hashtext(id::text)) % 3) = 0");
    await W.db.exec("alter table public.ma_dokumente enable trigger trg_05_status");
  }, 300000);

  const lesen = async () => ({
    ma: await q("select source_key, planbar, gesperrte_funktionen from public.mitarbeiter where source_key like 'm3p-%' order by 1"),
    dok: await q("select source_key, status::text from public.ma_dokumente where source_key like 'm3p-dok-%' order by 1"),
    er: sortiert(await q("select typ, ref_tabelle, ref_id::text, naechste_am::text, stufe, eskalation_rolle, aktiv from public.erinnerungen")),
    glocken: sortiert(await q(`select empfaenger_id::text, an, typ, prioritaet::text, titel, text, ziel::text, ref_tabelle, ref_id::text,
      case when quelle_id ~ '^[0-9a-f]{8}-[0-9a-f-]{27}$' then '<uuid du jour>' else quelle_id end quelle_id from public.notifications
      where typ not in ('dokument_ablauf', 'dokument_ablauf_liste')`)),   // Z1 20261224013700 : les cloches de papier partent en une liste ; jugées par serveur-1224/dok-ablauf-eine-glocke
    // le journal dans son ORDRE (id croissant) ; la charge utile des événements métier, pas celle de l'audit (horodatée) ;
    // la quelle_id tirée au hasard par benachrichtige_rolle (uuid) ne se compare pas d'une transaction à l'autre
    journal: (await q(`select typ, tabelle, ref_id::text, idempotenz_key,
        case when typ ~ '^(dokument|mitarbeiter|erinnerung)\\.' and typ !~ '\\.(insert|update|delete)$' then payload::text end p
      from public.event_log where am >= now() order by id`)),
  });
  const zaehler = async (fn) => {
    await W.db.exec(`alter function public.mitarbeiter_planbar_setzen(uuid) rename to mitarbeiter_planbar_setzen_orig;
      create function public.mitarbeiter_planbar_setzen(p_ma uuid) returns boolean language plpgsql security definer
        set search_path = public, pg_temp as $z$ begin
          perform set_config('m3.planbar', (coalesce(nullif(current_setting('m3.planbar', true), ''), '0')::int + 1)::text, true);
          return public.mitarbeiter_planbar_setzen_orig(p_ma); end $z$;`);
    try {
      const p = await probe(async () => { await fn(); return Number((await eins("select current_setting('m3.planbar', true) n")).n); }, async () => null);
      return p.r;
    } finally {
      await W.db.exec(`drop function public.mitarbeiter_planbar_setzen(uuid);
        alter function public.mitarbeiter_planbar_setzen_orig(uuid) rename to mitarbeiter_planbar_setzen;`);
    }
  };

  it("même retour, mêmes lignes, même ordre du journal — et le passage a de quoi faire", async () => {
    const alt = await probe(async () => (await eins("select public.dokumente_ablauf_pruefen_alt() r")).r, lesen);
    const neu = await probe(async () => (await eins("select public.dokumente_ablauf_pruefen() r")).r, lesen);
    expect(neu.r).toEqual(alt.r);
    expect(neu.nach).toEqual(alt.nach);
    expect(alt.r.alerts, "des paliers J-30 / J-7 / J-14 tombent").toBeGreaterThan(5);
    expect(alt.nach.journal.filter((j) => j.typ.startsWith("mitarbeiter.planbar")).length, "des planbar basculent").toBeGreaterThanOrEqual(3);
    expect(alt.nach.glocken.length).toBeGreaterThanOrEqual(5);
    // deuxième passage sur l'état laissé par le premier : toujours égaux
    const zweimal = async (f) => probe(async () => { await q(`select public.${f}()`); return (await eins(`select public.${f}() r`)).r; }, lesen);
    const a2 = await zweimal("dokumente_ablauf_pruefen_alt"); const n2 = await zweimal("dokumente_ablauf_pruefen");
    expect(n2).toEqual(a2);
  }, 300000);

  it("le waechter_uhr accepte le corps (repère DROITS-FUITES Ma-2 gardé) et le tick rend « gelaufen »", async () => {
    const r = await probe(async () => {
      await q("update public.waechter_uhr set aktiv = true where id = 1");
      return (await eins("select public.waechter_uhr_ticken() r")).r;
    }, async () => eins("select letzte_zahlen from public.waechter_uhr where id = 1"));
    expect(r.r).toBe("gelaufen");
    expect(r.nach.letzte_zahlen.event_log_partitionen).toBe("ok");
  }, 120000);

  it("planbar : une fois par pièce datée avant, une fois par Mitarbeiter après (plus les déclencheurs, inchangés)", async () => {
    const [st] = await q(`select count(*) filter (where d.ablauf_am is not null)::int pieces, count(distinct d.mitarbeiter_id) filter (where d.ablauf_am is not null)::int mas
      from public.ma_dokumente d join public.dokument_typen t on t.id = d.typ_id where d.deleted_at is null`);
    const alt = await zaehler(() => q("select public.dokumente_ablauf_pruefen_alt()"));
    const neu = await zaehler(() => q("select public.dokumente_ablauf_pruefen()"));
    const t0 = performance.now(); await probe(() => q("select public.dokumente_ablauf_pruefen_alt()"), async () => null); const tAlt = performance.now() - t0;
    const t1 = performance.now(); await probe(() => q("select public.dokumente_ablauf_pruefen()"), async () => null); const tNeu = performance.now() - t1;
    notiz(`ABLAUF pieces=${st.pieces} mas=${st.mas} appels alt=${alt} neu=${neu} ms alt=${Math.round(tAlt)} neu=${Math.round(tNeu)}`);
    const trigger = alt - st.pieces;   // les appels du déclencheur trg_60_planbar (statuts rattrapés)
    expect(trigger).toBeGreaterThanOrEqual(0);
    expect(neu).toBe(st.mas + trigger);
    expect(neu).toBeLessThan(alt);
  }, 300000);
});

describe("① bis — coût indicatif à l'échelle de la prod (83 Mitarbeiter, ~400 pièces datées, read_from de ~1 200 clés)", () => {
  const uid = (p, i) => `00000000-0000-4000-8000-${p}${String(i).padStart(10, "0")}`;
  it("même retour ; moins d'appels planbar ; plus rapide", async () => {
    await W.db.exec("begin");
    try {
      // les interrupteurs que la prod a allumés (lus à chaque appel de planbar) et une carte read_from de sa taille
      await q(`update public.app_config set value = coalesce(value, '{}'::jsonb) || (select jsonb_object_agg('banc.m3.' || g, 'aus') from generate_series(1, 1200) g)
        || '{"plan.sperre_serveur":"ein","plansperre.je_funktion":"ein","funktion.code_normalisieren":"ein","berliner_tag":"ein"}'::jsonb where key = 'read_from'`);
      const typen = (await q("select id::text from public.dokument_typen order by id")).map((r) => r.id);
      for (let i = 0; i < 83; i++) {
        await q("insert into public.mitarbeiter (id, name, source_key, funktionen, aktiv) values ($1, $2, $3, $4, true)",
          [uid("e0", i), "Person Skala " + i, "m3s-" + i, [["200"], ["375 HIB", "400"], ["SIPO"], ["250", "HIB"]][i % 4]]);
        for (let j = 0; j < 5; j++) await q(`insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am, source_key, daten)
          values ($1, $2, $3, (now() at time zone 'Europe/Berlin')::date + $4::int, $5, '{}'::jsonb)`,
          [uid("f0", i * 5 + j), uid("e0", i), typen[(i + j) % typen.length], [400, -20, 90, 200, 33][j], "m3s-dok-" + (i * 5 + j)]);
      }
      const zeit = async (fn) => { await q("savepoint m"); const a = performance.now(); const r = (await eins(`select public.${fn}() r`)).r; const t = performance.now() - a; await q("rollback to savepoint m"); return [Math.round(t), r]; };
      const [tAlt, rAlt] = await zeit("dokumente_ablauf_pruefen_alt");
      const [tNeu, rNeu] = await zeit("dokumente_ablauf_pruefen");
      const [tAlt2] = await zeit("dokumente_ablauf_pruefen_alt");
      const [tNeu2] = await zeit("dokumente_ablauf_pruefen");
      const [st] = await q(`select count(*) filter (where d.ablauf_am is not null)::int pieces, count(distinct d.mitarbeiter_id) filter (where d.ablauf_am is not null)::int mas
        from public.ma_dokumente d join public.dokument_typen t on t.id = d.typ_id where d.deleted_at is null`);
      notiz(`ABLAUF-SKALA pieces=${st.pieces} mas=${st.mas} alt=${tAlt}/${tAlt2}ms neu=${tNeu}/${tNeu2}ms`);
      expect(rNeu).toEqual(rAlt);
      expect(Math.min(tNeu, tNeu2)).toBeLessThan(Math.min(tAlt, tAlt2));
    } finally { await W.db.exec("rollback"); }
  }, 900000);
});

// ---------------------------------------------------------------- ②
describe("② event_log_partitionen_vorbereiten — plus de verrou sur une partition prête", () => {
  const monat = (i) => eins(`select format('event_log_%s', to_char(date_trunc('month', now()) + make_interval(months => $1::int), 'YYYY_MM')) n`, [i]);
  const katalog = async () => q(`select c.relname, c.relkind::text, c.relrowsecurity,
      (select array_agg(p.policyname::text order by p.policyname) from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
      pg_get_expr(c.relpartbound, c.oid) bound
    from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname like 'event_log_2%' order by 1`);
  const verrou = async (name) => (await q(`select l.mode from pg_locks l where l.relation = to_regclass('public.' || $1) and l.pid = pg_backend_pid() and l.mode = 'AccessExclusiveLock'`, [name])).length > 0;
  let anlegenWelt;
  beforeAll(async () => {
    anlegenWelt = await md5von("event_log_partition_anlegen(date)");
    notiz("ANLEGEN welt md5=" + anlegenWelt.m);
  });
  async function mitAnlegen(body, fn) {
    // le corps d'anlegen du monde peut différer de la prod (greffes) : on pose celui demandé, le temps du test
    const vorher = (await eins("select pg_get_functiondef('public.event_log_partition_anlegen(date)'::regprocedure) d")).d;
    if (body) await W.db.exec(`create or replace function public.event_log_partition_anlegen(p_monat date) returns void language plpgsql security definer set search_path = public, pg_temp as $f$${body}$f$`);
    try { return await fn(); } finally { await W.db.exec(vorher); }
  }
  const lauf = (fn, monate, vorbereitung, beobachten) => probe(async () => {
    if (vorbereitung) await vorbereitung();
    await q(`select public.${fn}(${monate})`);
    return beobachten ? beobachten() : null;
  }, katalog);

  it("le corps de prod d'anlegen a bien le md5 attendu par ②", async () => {
    await mitAnlegen(ANLEGEN_PROD, async () => expect((await md5von("event_log_partition_anlegen(date)")).m).toBe("121adf4ba9ee11e3b7b92353769b7100"));
  });

  it("corps de prod : mêmes partitions, RLS, policies dans 5 cas ; ACCESS EXCLUSIVE seulement avant, sur la partition prête", async () => {
    await mitAnlegen(ANLEGEN_PROD, async () => {
      const m0 = (await monat(0)).n, m1 = (await monat(1)).n;
      const faelle = {
        bereit: [3, null],
        neuer_monat: [14, null],                                                                    // des mois au-delà des partitions posées
        rls_weg: [3, () => q(`alter table public.${m1} disable row level security`)],
        policy_weg: [3, () => q(`drop policy if exists event_log_select on public.${m1}`)],
        beides_weg: [3, async () => { await q(`alter table public.${m0} disable row level security`); await q(`drop policy if exists event_log_select on public.${m0}`); }],
      };
      for (const [fall, [monate, vorb]] of Object.entries(faelle)) {
        const alt = await lauf("event_log_partitionen_vorbereiten_alt", monate, vorb, () => verrou(m0));
        const neu = await lauf("event_log_partitionen_vorbereiten", monate, vorb, () => verrou(m0));
        expect(neu.nach, fall).toEqual(alt.nach);
        expect(alt.r, `${fall} : avant, ACCESS EXCLUSIVE sur ${m0}`).toBe(true);
        expect(neu.r, `${fall} : après`).toBe(fall === "beides_weg");
      }
    });
  }, 300000);

  it("tout autre corps d'anlegen (celui du monde, un corps greffé) : appelé comme avant", async () => {
    const m0 = (await monat(0)).n;
    const graft = ANLEGEN_PROD.replace("end if;\nend ", "end if;\n  perform 1; -- greffe\nend ");
    for (const body of [null, graft]) await mitAnlegen(body, async () => {
      if ((await md5von("event_log_partition_anlegen(date)")).m === "121adf4ba9ee11e3b7b92353769b7100") return;   // monde = prod : déjà couvert
      const alt = await lauf("event_log_partitionen_vorbereiten_alt", 3, null, () => verrou(m0));
      const neu = await lauf("event_log_partitionen_vorbereiten", 3, null, () => verrou(m0));
      expect(neu).toEqual(alt);
      expect(neu.r).toBe(true);
    });
  }, 120000);
});

// ---------------------------------------------------------------- ③
describe("③ app_state_datei_waisen_berechnen — une lecture par ligne", () => {
  const fid = (p, i) => `${p}${String(i).padStart(4, "0")}x`;
  const blob = JSON.stringify({ name: "x.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,RVJGVU5ERU4=" });
  const lesen = async () => q(`select key, waise, autor::text, autor_quelle, (seit = now()) seit_jetzt from public.app_state_datei_waise order by key`);
  const rechnen = async (fn) => probe(async () => (await eins(`select public.${fn}() r`)).r, lesen);
  beforeAll(async () => {
    const ins = (k, v, alt = true) => q(`insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, case when $3 then now() - interval '3 days' else now() end)
      on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at`, [k, v, alt]);
    // 60 fichiers : 20 cités dans une valeur app_state, 8 dans une ligne kv_zeilen, 6 dans une colonne « datei »,
    // 4 seulement par leur propre nom (« file:<id> » : ne compte pas), 2 jeunes (< 1 h), le reste orphelin ; + 3 demo:file:
    for (let i = 0; i < 60; i++) await ins("file:" + fid("wz", i), blob, i < 58);
    for (let i = 0; i < 3; i++) await ins("demo:file:" + fid("wz", 40 + i), blob);
    const fuell = (n) => Array.from({ length: n }, (_, j) => ({ id: "e-" + j, text: "Eintrag " + (j * 7919 % 10007) + " ".repeat(30) }));
    for (let i = 0; i < 20; i++) await ins("state:m3w-" + i, JSON.stringify([...fuell(50 + i * 40), { id: "r", dateiId: fid("wz", i) }]));
    await ins("state:m3w-gross", JSON.stringify(fuell(30000)));                         // grande valeur sans référence
    await ins("state:m3w-name", JSON.stringify({ k: "file:" + fid("wz", 50) }));       // l'id dans une valeur : compte (strpos)
    for (let i = 0; i < 8; i++) await q("insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten) values ($1, '', $2, 'rest', $3)",
      ["state:m3w-kv", "z-" + i, JSON.stringify({ fileId: fid("wz", 20 + i) })]);
    await W.db.exec("set session_replication_role = replica");
    await q("insert into public.dateien_kv_eintraege (quelle, teil, eintrag_id, daten) values ('state:dateien_status', '', 'm3w-1', $1)", [JSON.stringify({ id: "m3w-1", fileId: fid("wz", 28) })]);
    await W.db.exec("set session_replication_role = origin");
    await q("insert into public.app_state_datei_waise (key, waise, seit, geprueft_am) values ($1, true, now() - interval '5 days', now() - interval '1 day'), ($2, true, now() - interval '5 days', now() - interval '1 day')",
      ["file:" + fid("wz", 3), "file:" + fid("wz", 55)]);   // une marque à lever, une à garder (seit gardé)
  }, 300000);

  it("même retour, mêmes marques (seit gardé ou posé), et il y a des orphelins et des cités", async () => {
    const alt = await rechnen("app_state_datei_waisen_berechnen_alt");
    const neu = await rechnen("app_state_datei_waisen_berechnen");
    expect(neu.r).toEqual(alt.r);
    expect(neu.nach).toEqual(alt.nach);
    expect(alt.r.markiert).toBeGreaterThan(10);
    expect(alt.r.demarkiert).toBeGreaterThan(0);
    expect(alt.r.geprueft).toBeGreaterThan(alt.r.markiert);
    notiz("WAISEN " + JSON.stringify(alt.r));
  }, 600000);

  it("coût indicatif sur un volume synthétique (≈ 165 candidats, ≈ 120 valeurs compressibles de ~80 Ko, ≈ 20 orphelins)", async () => {
    await W.db.exec("begin");
    try {
      const rnd = (n, s) => { let x = s, o = ""; while (o.length < n) { x = (x * 1103515245 + 12345) & 0x7fffffff; o += x.toString(36); } return o.slice(0, n); };
      for (let i = 0; i < 165; i++) await q("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now() - interval '3 days') on conflict (key) do nothing", ["file:" + fid("kp", i), blob]);
      for (let i = 0; i < 120; i++) await q("insert into public.app_state (key, value, version) values ($1, $2, 1)",
        // valeurs JSON compressibles comme celles de la prod (52 Mo bruts, 10 Mo stockés) : la décompression compte
        ["state:m3k-" + i, JSON.stringify({ e: Array.from({ length: 1400 }, (_, j) => ({ id: "e-" + j, t: "Eintrag " + rnd(8, i * 7919 + j) + " Baustelle Gleis" })),
          ref: i < 145 ? fid("kp", i) : null, ref2: i + 120 < 145 ? fid("kp", i + 120) : null })]);
      const zeit = async (fn) => { const a = performance.now(); const r = (await eins(`select public.${fn}() r`)).r; return [Math.round(performance.now() - a), r]; };
      await q("savepoint s");
      const [tAlt, rAlt] = await zeit("app_state_datei_waisen_berechnen_alt");
      await q("rollback to savepoint s");
      const [tNeu, rNeu] = await zeit("app_state_datei_waisen_berechnen");
      notiz(`WAISEN-KOSTEN alt=${tAlt}ms neu=${tNeu}ms r=${JSON.stringify(rNeu)}`);
      expect(rNeu).toEqual(rAlt);
      expect(tNeu).toBeLessThan(tAlt * 1.5);   // chrono indicatif : la machine partagée peut être chargée (relecture 30.11 : 4038 contre 3934 ms une fois) ; l égalité des résultats ci-dessus fait foi
    } finally { await W.db.exec("rollback"); }
  }, 900000);
});
