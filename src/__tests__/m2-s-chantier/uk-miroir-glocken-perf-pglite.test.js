// ============================================================
//  M2 · S-CHANTIER (11.11.2026) — UNTERKUNFT : COÛTS (banc de perf, joué en série).
//  ① uk-03 : la policy du miroir unterkunft_kv_eintraege appelle app_state_lesbar(quelle) PAR LIGNE.
//  ② le coût d'une écriture de state:unterkunft (≈ 400 Ko) avec et sans miroir — constat, trouvé acceptable.
//  ③ les index des filtres réels du miroir (quelle) — trouvés justes.
//  ④ uk-04 (soupçon) : le retrait des cloches du logement filtre notifications par `quelle_id like 'uk-…:%'` ;
//     l'index notifications_quelle_idx n'est pas text_pattern_ops : sous une collation non C il ne sert pas.
//     pglite est en collation C (l'index y sert) ; la preuve est donc une SIMULATION sur une copie de la table.
//  Aucune borne en ms : on compare avant/après (rapport) ou on lit le plan.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const plan = async (sql) => (await q("explain (analyze, costs off, timing off) " + sql)).map((r) => r["QUERY PLAN"]).join("\n");
const ms = async (fn, n = 5) => { const t = []; await fn(); for (let i = 0; i < n; i += 1) { const a = performance.now(); await fn(); t.push(performance.now() - a); } t.sort((x, y) => x - y); return t[Math.floor(n / 2)]; };
const ALLE = [...DROLES, "ma"];
const N_ZAHLUNGEN = 4000;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261111421100_s_chantier_spiegel_lesen_einmal_je_abfrage.sql"] })   // monde d'AVANT S-CHANTIER-06 (le vert d'après : spiegel-lesen-einmal-perf-pglite);
  await db.exec(`insert into public.app_config (key, value) values ('kv_spiegel', '{"unterkunft": "an", "unterkunft_zahlungen": "an"}')
                 on conflict (key) do update set value = public.app_config.value || excluded.value`);
  // 80 maisons × (40 séjours + 24 loyers) ≈ 400 Ko ; 4000 échéances ≈ 550 Ko (≈ 80 contrats sur 4 ans)
  await db.exec(`insert into public.app_state (key, value, version) values
    ('state:unterkunft', (select jsonb_build_object('unterkuenfte', jsonb_agg(jsonb_build_object('id', 'h' || h, 'name', 'Haus ' || h, 'adresse', 'Erfundene Str. ' || h, 'kostenMonat', 900 + h, 'plaetze', 6,
        'belegungen', (select jsonb_agg(jsonb_build_object('id', 'b' || h || '-' || b, 'maId', 'ma-' || ((h * 7 + b) % 300), 'name', 'Person ' || ((h * 7 + b) % 300), 'von', '2026-01-01', 'bis', '')) from generate_series(1, 40) b),
        'zahlungen', (select jsonb_agg(jsonb_build_object('id', 'z' || h || '-' || z, 'monat', '2026-' || lpad(((z % 12) + 1)::text, 2, '0'), 'betrag', 900)) from generate_series(1, 24) z))))::text
       from generate_series(1, 80) h), 1),
    ('state:unterkunft_zahlungen', (select jsonb_build_object('zahlungen', jsonb_agg(jsonb_build_object('id', 'uz:v' || (z % 80) || ':' || z, 'unterkunftId', 'h' || (z % 80), 'vertragId', 'v' || (z % 80),
        'monat', '2026-' || lpad(((z % 12) + 1)::text, 2, '0'), 'betragSoll', 900, 'betragIst', 0, 'status', 'offen')))::text from generate_series(1, ${N_ZAHLUNGEN}) z), 1)`);
  await db.exec("analyze public.unterkunft_kv_eintraege");
}, 180000);
afterAll(async () => { if (db) await db.close(); });

const FIX = `
  create or replace function public.unterkunft_kv_quellen_lesbar() returns text[]
  language sql stable security definer set search_path to 'public', 'pg_temp' as $$
    with x as materialized (select distinct e.quelle as k from public.unterkunft_kv_eintraege e)
    select coalesce(array_agg(x.k), '{}'::text[]) from x where public.app_state_lesbar(x.k)
  $$;
  revoke all on function public.unterkunft_kv_quellen_lesbar() from public, anon;
  grant execute on function public.unterkunft_kv_quellen_lesbar() to authenticated, service_role;
  drop policy unterkunft_kv_eintraege_lesen on public.unterkunft_kv_eintraege;
  create policy unterkunft_kv_eintraege_lesen on public.unterkunft_kv_eintraege for select to authenticated
    using (quelle = any ((select public.unterkunft_kv_quellen_lesbar())::text[]));`;

describe("uk-03 · miroir unterkunft_kv_eintraege : app_state_lesbar(quelle) évalué par ligne", () => {
  const lesen = (wer) => als(db, wer, () => q("select count(*)::int n from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft_zahlungen'"));

  it(`constat : ${N_ZAHLUNGEN} lignes du miroir — le plan porte « Filter: app_state_lesbar(quelle) », la lecture d'un profil Dispo coûte au moins ×20 celle du propriétaire`, async () => {
    expect((await lesen("unterkunft"))[0].n).toBe(N_ZAHLUNGEN);
    const p = await als(db, "unterkunft", () => plan("select count(*) from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft_zahlungen'"));
    expect(p).toMatch(/Filter: .*app_state_lesbar\(quelle\)/);
    const dispo = await ms(() => lesen("unterkunft"), 3);
    const su = await ms(() => q("select count(*)::int n from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft_zahlungen'"), 3);
    console.log(`[uk-03] miroir ${N_ZAHLUNGEN} lignes : profil unterkunft ${dispo.toFixed(0)} ms · propriétaire ${su.toFixed(2)} ms · rapport ×${(dispo / su).toFixed(0)}`);
    expect(dispo / su).toBeGreaterThan(20);
  }, 120000);   // 6 lectures à ≈ 3 s pièce dans le monde SANS 421100 : c'est la faute elle-même qui prend ce temps

  it("après (correction proposée, jouée dans une transaction puis annulée) : mêmes lignes pour les 16 rôles, la fonction n'est plus appelée par ligne, au moins ×20 plus vite", async () => {
    const vorher = {};
    for (const r of ALLE) vorher[r] = (await als(db, r, () => q("select count(*)::int n from public.unterkunft_kv_eintraege")))[0].n;
    const avant = await ms(() => lesen("unterkunft"), 3);
    await db.exec("begin");
    try {
      await db.exec(FIX);
      const nachher = {};
      for (const r of ALLE) nachher[r] = (await als(db, r, () => q("select count(*)::int n from public.unterkunft_kv_eintraege")))[0].n;
      expect(nachher).toEqual(vorher);
      expect(nachher.ma).toBe(0); expect(nachher.lohn).toBe(N_ZAHLUNGEN + 80);
      const p = await als(db, "unterkunft", () => plan("select count(*) from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft_zahlungen'"));
      expect(p).not.toMatch(/Filter: .*app_state_lesbar\(quelle\)/);
      expect(p).toMatch(/InitPlan/);
      const apres = await ms(() => lesen("unterkunft"), 3);
      console.log(`[uk-03] avant ${avant.toFixed(0)} ms · après ${apres.toFixed(1)} ms · rapport ×${(avant / apres).toFixed(0)}`);
      expect(avant / apres).toBeGreaterThan(20);
    } finally { await db.exec("rollback"); }
  }, 120000);   // 16 lectures « avant » à ≈ 2 s pièce : c'est la faute elle-même qui prend ce temps

  it("S-CHANTIER-06 (uk-03), monde SANS 421100 : la policy du miroir rappelle app_state_lesbar à chaque ligne", async () => {
    const p = await als(db, "unterkunft", () => plan("select count(*) from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft_zahlungen'"));
    expect(p).toMatch(/Filter: .*app_state_lesbar\(quelle\)/);
  });
});

describe("uk · coût d'une écriture et index du miroir (constat : juste)", () => {
  it("une écriture de state:unterkunft (≈ 400 Ko, 1 maison changée) : miroir allumé contre éteint — le miroir ne coûte pas ×5 ; 1 seule ligne du miroir bouge", async () => {
    const gr = (await q("select length(value)::int n from public.app_state where key = 'state:unterkunft'"))[0].n;
    expect(gr).toBeGreaterThan(300 * 1024);
    let i = 0;
    const schreiben = () => als(db, "unterkunft", () => q("update public.app_state set value = replace(value, $1, $2), version = version + 1 where key = 'state:unterkunft' returning version",
      [`"Haus 1${i % 2 ? "x" : ""}"`, `"Haus 1${i++ % 2 ? "" : "x"}"`]));
    const an = await ms(schreiben, 6);
    const v0 = (await q("select max(kv_version)::int v, count(*)::int n from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft'"))[0];
    await schreiben();
    const v1 = (await q("select count(*)::int n from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft' and kv_version > $1", [v0.v]))[0].n;
    expect(v0.n).toBe(80); expect(v1).toBe(1);
    await db.exec("update public.app_config set value = value - 'unterkunft' where key = 'kv_spiegel'");
    const aus = await ms(schreiben, 6);
    await db.exec(`update public.app_config set value = value || '{"unterkunft": "an"}' where key = 'kv_spiegel'`);
    console.log(`[uk perf] écriture state:unterkunft ${Math.round(gr / 1024)} Ko : miroir allumé ${an.toFixed(1)} ms · éteint ${aus.toFixed(1)} ms`);
    expect(an / aus).toBeLessThan(5);
    expect((await q("select count(*)::int n from public.kv_spiegel_fehler"))[0].n).toBe(0);
  });

  it("le filtre du miroir (quelle = …) et la ligne (quelle, teil, eintrag_id) passent par la clé primaire ; les miroirs unterkunft_entscheidungen/_kandidaten n'ont que `id` et ne sont filtrés par rien d'autre", async () => {
    const a = await plan("select 1 from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft' and teil = '' and eintrag_id = 'h7'");
    expect(a).toMatch(/unterkunft_kv_eintraege_pkey/); expect(a).not.toMatch(/Seq Scan/);
    const b = await plan("select count(*) from public.unterkunft_kv_eintraege where quelle = 'state:unterkunft'");
    expect(b).toMatch(/unterkunft_kv_eintraege_pkey/);
  });
});

describe("uk-04 (soupçon) · retrait des cloches du logement : `quelle_id like 'uk-…:%'` sur notifications", () => {
  const RAEUMEN = (t) => `select 1 from ${t} x where x.zurueckgezogen_am is null
     and ((x.quelle_id like 'uk-zahlung:%' and x.typ in ('unterkunft_zahlung_faellig', 'unterkunft_zahlung_ueberfaellig'))
       or (x.quelle_id like 'uk-vertrag:%' and x.typ in ('unterkunft_vertrag_ablauf', 'unterkunft_kuendigungsfrist')))`;
  const BEDARF = (t) => `select 1 from ${t} n where n.typ = 'unterkunft_bedarf_offen' and n.quelle_id like 'uk-bedarf:%' and n.zurueckgezogen_am is null`;

  beforeAll(async () => {
    await db.exec(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, quelle_id)
      select '00000000-0000-4000-8000-000006110605', 'dispo:unterkunft', case when g % 50 = 0 then 'unterkunft_zahlung_faellig' else 'sonstiges' end, 'info', 't',
             case when g % 50 = 0 then 'uk-zahlung:' || g else 'x-' || g end from generate_series(1, 40000) g;
      analyze public.notifications;
      create table public.uk_probe_notif (like public.notifications including defaults);
      alter table public.uk_probe_notif alter column quelle_id type text collate "en_US";
      insert into public.uk_probe_notif select * from public.notifications;
      create index uk_probe_notif_quelle_idx on public.uk_probe_notif using btree (quelle_id) where (quelle_id is not null);
      analyze public.uk_probe_notif;`);
  }, 120000);

  it("constat (pglite, collation C) : 40 000 cloches — uk_fristen_glocken et uk_bedarf_fuehren retirent par notifications_quelle_idx, pas de Seq Scan", async () => {
    expect((await q("select datcollate from pg_database where datname = current_database()"))[0].datcollate).toBe("C");
    const a = await plan(RAEUMEN("public.notifications")), b = await plan(BEDARF("public.notifications"));
    expect(a).toMatch(/notifications_quelle_idx|notifications_glocke_lesen_idx/); expect(a).not.toMatch(/Seq Scan/);
    expect(b).not.toMatch(/Seq Scan/);
  });

  it("SIMULATION (copie de la table, quelle_id en collation en_US, même index btree simple) : les deux retraits balaient les 40 000 lignes ; avec un index text_pattern_ops ils n'en lisent plus que 800 et 0", async () => {
    const a = await plan(RAEUMEN("public.uk_probe_notif")), b = await plan(BEDARF("public.uk_probe_notif"));
    expect(a).toMatch(/Seq Scan on uk_probe_notif/); expect(b).toMatch(/Seq Scan on uk_probe_notif/);
    expect(a).toMatch(/Rows Removed by Filter: 39200/);
    await db.exec("create index uk_probe_notif_quelle_muster_idx on public.uk_probe_notif using btree (quelle_id text_pattern_ops) where (quelle_id is not null); analyze public.uk_probe_notif;");
    const a2 = await plan(RAEUMEN("public.uk_probe_notif")), b2 = await plan(BEDARF("public.uk_probe_notif"));
    console.log("[uk-04] simulation en_US — avant : Seq Scan (39 200 lignes écartées) · après :", a2.split("\n")[0], "|", b2.split("\n")[0]);
    expect(a2).toMatch(/uk_probe_notif_quelle_muster_idx/); expect(a2).not.toMatch(/Seq Scan/);
    expect(b2).toMatch(/uk_probe_notif_quelle_muster_idx/);
  });
});
