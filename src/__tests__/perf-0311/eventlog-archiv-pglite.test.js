// ============================================================
//  perf-0311 (03.11.2026) — migration 20261103120500_perf_eventlog_archiv.
//   ① les marques de l'archive, tenues en DIFFÉRENCE, sont l'ensemble même de
//     la reconstruction complète (archiv_marken_aus(value)), écriture après
//     écriture ; une tranche allongée ne supprime ni ne réinsère l'existant ;
//   ② sept gardes ne s'arrêtent plus sur le journal — et seulement sur lui ;
//   ③ ④ la reprise met au journal-table les entrées du KV seul, aucune n'est
//     perdue, rejouable sans doublon, puis read_from.verlauf = tables.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261103120500_perf_eventlog_archiv.sql";
const P = "state:eventlog_archiv_tag_2026-10-";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
let v = 100;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, typeof wert === "string" ? wert : JSON.stringify(wert), v]); };
const e = (i, extra = {}) => ({ id: `p-${i}`, ts: `2026-10-15T0${i % 10}:00:00.000Z`, domaene: "plan",
  aktion: ["schicht_geaendert", "eintrag_richtiggestellt", "plan_kasten_freigegeben"][i % 3], akteur: "Probe", rolle: "master", ref: null, details: { i }, demo: false, ...extra });
const marken = async (key) => (await q("select marke from public.eventlog_archiv_marken where quelle = $1 order by marke collate \"C\"", [key])).map((z) => z.marke);
const voll = async (key) => (await q(`select m from public.app_state a, unnest(public.archiv_marken_aus(a.value)) m where a.key = $1 order by m collate "C"`, [key])).map((z) => z.m);
const gleich = async (key) => expect(await marken(key)).toEqual(await voll(key));

const KV_ONLY = [e(900), e(901, { domaene: "unbekannt_dom" }), e(902)];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  const i = alle.indexOf(MIG);
  expect(i).toBeGreaterThan(0);
  for (const f of alle.slice(0, i)) await spielen(db, f);
  // l'état de Prod au 03.11 : dual + verlauf:kv aus ; des entrées au KV SEUL
  await q(`insert into public.app_config (key, value) values ('read_from', '{"verlauf":"dual","verlauf:kv":"aus","chat":"kv"}'::jsonb)
           on conflict (key) do update set value = excluded.value`);
  await kv("state:eventlog", [KV_ONLY[0]]);
  await kv(P + "15__09", [KV_ONLY[1], KV_ONLY[2]]);
  await kv(P + "14__08", [e(1), e(2)]);
  for (const f of alle.slice(i)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("perf-0311 · ① marques incrémentales = reconstruction complète", () => {
  it("allonger, réécrire, raccourcir, casser, réparer, effacer : toujours le même ensemble", async () => {
    const k = P + "20__10";
    const liste = [];
    for (let n = 0; n < 6; n++) { liste.push(e(100 + n)); await kv(k, liste); await gleich(k); }
    // réécriture qui retire une entrée et en change une autre
    await kv(k, [liste[0], e(150, { aktion: "neu_aktion" }), ...liste.slice(2)]); await gleich(k);
    expect(await marken(k)).not.toContain("p-101");
    // raccourcie à rien, puis illisible, puis lisible
    await kv(k, []); await gleich(k);
    await kv(k, "pas du json"); await gleich(k);
    expect(await marken(k)).toEqual(["", "*"]);
    await kv(k, [e(160)]); await gleich(k);
    // illisible PUIS allongée en apparence : pas de voie rapide sur un '*'
    await kv(k, "[1,2"); await kv(k, "[1,2,3]"); await gleich(k);
    // objets sans id, éléments scalaires, ids en double
    await kv(k, [e(170), { aktion: "ohne_id" }, 7, "x", e(170)]); await gleich(k);
    await kv(k, [e(170), { aktion: "ohne_id" }, 7, "x", e(170), e(171), { id: "seul" }]); await gleich(k);
    // la clé effacée : plus aucune marque
    await q("delete from public.app_state where key = $1", [k]);
    expect(await marken(k)).toEqual([]);
  });

  it("une tranche ALLONGÉE ne touche pas aux marques déjà posées (ni suppression, ni réinsertion)", async () => {
    const k = P + "21__11";
    const liste = [e(200), e(201), e(202)];
    await kv(k, liste);
    const avant = await q("select marke, xmin::text as x, ctid::text as c from public.eventlog_archiv_marken where quelle = $1 order by 1", [k]);
    liste.push(e(203), e(204));
    await kv(k, liste);
    await gleich(k);
    const apres = await q("select marke, xmin::text as x, ctid::text as c from public.eventlog_archiv_marken where quelle = $1 order by 1", [k]);
    for (const a of avant) expect(apres.find((z) => z.marke === a.marke)).toEqual(a);
    expect(apres.map((z) => z.marke)).toEqual(expect.arrayContaining(["p-203", "p-204"]));
  });

  it("aléatoire : 300 écritures sur 5 tranches, les marques valent toujours la reconstruction", async () => {
    let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const keys = [0, 1, 2, 3, 4].map((t) => P + "2" + t + "__1" + t);
    const stand = Object.fromEntries(keys.map((k) => [k, []]));
    for (let n = 0; n < 300; n++) {
      const k = keys[Math.floor(rnd() * keys.length)];
      const r = rnd();
      if (r < 0.7) stand[k] = [...stand[k], ...Array.from({ length: 1 + Math.floor(rnd() * 3) }, (_, j) => e(1000 + n * 4 + j))];
      else if (r < 0.85) stand[k] = stand[k].filter(() => rnd() > 0.3);
      else if (r < 0.92) stand[k] = stand[k].map((x) => (rnd() > 0.7 ? { ...x, aktion: "geaendert_" + n } : x));
      else stand[k] = [];
      await kv(k, stand[k]);
    }
    for (const k of keys) await gleich(k);
    // et la table entière : aucune marque orpheline, aucune manquante
    const diff = await q(`with soll as (select a.key q, m from public.app_state a, unnest(public.archiv_marken_aus(a.value)) m where a.key like '%eventlog_archiv%')
      select (select count(*) from soll s where not exists (select 1 from public.eventlog_archiv_marken x where x.quelle = s.q and x.marke = s.m))::int fehlt,
             (select count(*) from public.eventlog_archiv_marken x where not exists (select 1 from soll s where s.q = x.quelle and s.m = x.marke))::int zuviel`);
    expect(diff[0]).toEqual({ fehlt: 0, zuviel: 0 });
  });
});

describe("perf-0311 · ② les gardes qui ne jugent pas le journal", () => {
  const SIEBEN = ["app_state_override_trg", "app_state_schreibrechte_garde_trg", "trg_10_dokumentregel_wache", "trg_15_app_state_ma_tausch",
    "trg_15z_app_state_ist_pruefung", "trg_17_app_state_vorschuss", "trg_18_app_state_material_code"];
  // 07.11.2026 (train 24, SRV-APP-STATE-DECLENCHEURS 20261107100000) : six de ces WHEN sont
  // resserrées sur la clé que la garde juge (la 1re sortie de son corps). Le banc juge donc le
  // SENS de chaque WHEN, plus son texte : le journal ne la déclenche jamais, SA clé (et sa
  // jumelle demo:) toujours. Aucune garde n'est retirée.
  const STAMM = ["app:stammdaten", "demo:app:stammdaten"];
  const EIGEN = {
    app_state_override_trg: STAMM, app_state_schreibrechte_garde_trg: STAMM, trg_10_dokumentregel_wache: ["app:stammdaten"],
    trg_15_app_state_ma_tausch: ["state:sonstige_antraege", "demo:state:sonstige_antraege"],
    trg_17_app_state_vorschuss: ["state:sonstige_antraege", "demo:state:sonstige_antraege"],
    trg_15z_app_state_ist_pruefung: ["state:ist", "demo:state:ist"], trg_18_app_state_material_code: ["state:material", "demo:state:material"],
  };
  const JOURNAL = ["state:eventlog", "state:eventlog_archiv_tag_2026-10-30__09", "demo:state:eventlog_tag_2026-11-01", "state:eventlog_tag_2026-11-01"];
  const wenn = async (d, key) => {
    const cond = d.match(/WHEN \((.*)\) EXECUTE/)[1].replace(/new\.key/g, "$1::text");
    return (await q(`select (${cond}) as r`, [key]))[0].r;
  };
  it("portent un WHEN qui écarte le journal, gardent leur fonction et leurs événements", async () => {
    const rows = await q(`select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = any($1)`, [SIEBEN]);
    expect(rows.map((r) => r.tgname).sort()).toEqual([...SIEBEN].sort());
    for (const r of rows) {
      expect(r.d).toMatch(/ WHEN \(/);
      expect(r.d).toMatch(/(BEFORE|AFTER) INSERT OR UPDATE ON public\.app_state FOR EACH ROW/);
      for (const k of JOURNAL) expect([r.tgname, k, await wenn(r.d, k)]).toEqual([r.tgname, k, false]);
      for (const k of EIGEN[r.tgname]) expect([r.tgname, k, await wenn(r.d, k)]).toEqual([r.tgname, k, true]);
    }
  });
  it("les gardes qui jugent le journal (Mitarbeiter, registres) restent sans WHEN", async () => {
    const rows = await q(`select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass
      and tgname in ('trg_15_app_state_ma_eigene', 'trg_16_app_state_teilrecht', 'trg_17_app_state_feldprojektion')`);
    expect(rows.length).toBe(3);
    for (const r of rows) expect(r.d).not.toMatch(/eventlog/);
  });
  it("la garde reste entière pour SA clé : le WHEN laisse passer state:material", async () => {
    const d = (await q(`select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_18_app_state_material_code'`))[0].d;
    const cond = d.match(/WHEN \((.*)\) EXECUTE/)[1].replace(/new\.key/g, "$1");
    // app:stammdaten et state:ist ne passent plus depuis 20261107100000 : la fonction en sortait
    // à sa 1re ligne (clé ≠ state:material), c'est la même garde sans l'appel inutile.
    for (const [k, soll] of [["state:material", true], ["demo:state:material", true],
      ["state:eventlog", false], ["state:eventlog_archiv_tag_2026-10-30__09", false], ["demo:state:eventlog_tag_2026-11-01", false]])
      expect((await q(`select (${cond}) as r`, [k]))[0].r).toBe(soll);
  });
  it("rejouable : la seconde passe ne change rien", async () => {
    const vorher = await q(`select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass order by 1`);
    await spielen(db, MIG);
    // la chaîne qui suit et affine ces mêmes déclencheurs (20261107100000) est rejouée avec elle
    for (const f of migrationsListe().filter((x) => x === "20261107100000_srv_app_state_ausloeser_nur_wenn_noetig.sql")) await spielen(db, f);
    expect(await q(`select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass order by 1`)).toEqual(vorher);
  });
});

describe("perf-0311 · ③ ④ le journal en tables seules, aucun événement perdu", () => {
  it("les entrées du KV seul sont dans event_log, une fois chacune", async () => {
    for (const x of KV_ONLY) {
      const r = await q(`select count(*)::int n from public.event_log where quelle_key = 'verlauf' and payload ->> 'id' = $1`, [x.id]);
      expect(r[0].n).toBe(1);
    }
    // TOUTE entrée du KV du journal présente AVANT la bascule a sa ligne
    // (les tranches écrites ensuite par les bancs ① sont hors de la reprise)
    const fehlt = await q(`select count(*)::int n from public.app_state a, jsonb_array_elements(a.value::jsonb) x
      where a.key = any ($1)
        and jsonb_typeof(a.value::jsonb) = 'array' and jsonb_typeof(x) = 'object' and x ? 'id'
        and not exists (select 1 from public.event_log l where l.quelle_key = 'verlauf' and l.payload ->> 'id' = x ->> 'id')`, [["state:eventlog", P + "15__09", P + "14__08"]]);
    expect(fehlt[0].n).toBe(0);
  });
  it("read_from.verlauf = tables, le reste de la carte intact", async () => {
    const c = (await q(`select value from public.app_config where key = 'read_from'`))[0].value;
    // ZUG5 (04.11.2026) : LOT A (20261103170000 / 170100, joués après 120500) pose lui-même ses deux portes
    // schreib_zeile.plan_week / plan_index = ein ; le reste de la carte reste intact.
    expect(c).toEqual({ verlauf: "tables", "verlauf:kv": "aus", chat: "kv", "schreib_zeile.plan_week": "ein", "schreib_zeile.plan_index": "ein" });
  });
  it("rejouée : aucun doublon, la carte inchangée", async () => {
    const n0 = (await q(`select count(*)::int n from public.event_log`))[0].n;
    await spielen(db, MIG);
    expect((await q(`select count(*)::int n from public.event_log`))[0].n).toBe(n0);
    expect((await q(`select value ->> 'verlauf' v from public.app_config where key = 'read_from'`))[0].v).toBe("tables");
  });
  it("le serveur ne tire plus de copie KV (eventlog_schreib_zeile_an = false en tables)", async () => {
    await q(`update public.app_config set value = value || '{"schreib_zeile.eventlog":"ein"}'::jsonb where key = 'read_from'`);
    expect((await q(`select public.eventlog_schreib_zeile_an() r`))[0].r).toBe(false);
    await q(`update public.app_config set value = value - 'schreib_zeile.eventlog' where key = 'read_from'`);
  });
  it("le KV n'est pas touché par la migration", async () => {
    expect(JSON.parse((await q(`select value from public.app_state where key = 'state:eventlog'`))[0].value)).toEqual([KV_ONLY[0]]);
    expect(JSON.parse((await q(`select value from public.app_state where key = $1`, [P + "15__09"]))[0].value)).toEqual([KV_ONLY[1], KV_ONLY[2]]);
  });
});
