// ============================================================
//  M10 · LOT T15 (04.12.2026) — « adac_bis n'est jamais alimentée par le miroir » (question 3 du lot T4+T5) :
//  LA MESURE. PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (plaques « XX-T 15… »).
//   ① le lien S100 (fin du Schutz ADAC) ne dépend PAS de la colonne : le fait D2 et le gardien lisent
//      state:fuhrpark — miroir éteint, colonne vide, le fait et la sonnerie existent ;
//   ② miroir éteint (app_config.kv_spiegel.fuhrpark absent) : la colonne n'est pas écrite ;
//   ③ miroir allumé : le miroir SERVEUR (kvs_fuhrpark_fahrzeuge, corps 20261105010100) écrit adac, adac_nummer et
//      adac_bis à chaque écriture du KV ; une ligne d'avant l'allumage vient par le rattrapage de la maison
//      (kv_spiegel_angleichen) ; date changée, retirée, horodatage : la colonne suit ;
//   ④ les deux écarts de lecture entre la colonne et le gardien (adac « vrai au sens JS », jour d'un horodatage) ;
//   ⑤ la sonde en lecture seule pour M3 (docs/schalter/sonde-adac-bis-spiegel-1204.sql) : 0 écart sur un miroir
//      sain, trouve l'écart volontaire, ne change rien ; le rattrapage de la maison ne referme pas un écart à KV égal ;
//   ⑥ le double écrivain du NAVIGATEUR (tSpeichern) n'envoie aucun champ ADAC : c'est lui que le constat du lot
//      T4+T5 décrivait — il ne recouvre donc pas non plus ce que le miroir a posé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const J = "2026-12-04T05:00:00.000Z";
const SONDE = path.join(process.cwd(), "docs/schalter/sonde-adac-bis-spiegel-1204.sql");
const FZ = (n, o = {}) => ({ id: `t15-fz${n}`, kennzeichen: `XX-T 15${n}`, typ: "auto", status: "verfuegbar", ...o });
const FLOTTE = [
  FZ(1, { adac: true, adacNummer: "T-151", adacBis: "2026-12-20" }),
  FZ(2, { adac: false }),
  FZ(3, { adac: true, adacNummer: "", adacBis: "" }),
];
const fp = (fahrzeuge) => ({ fahrzeuge, zuordnungen: [], fahrzeugAnfragen: [], protokolle: [], ereignisse: [], versicherungen: [], fuehrerscheine: {} });

let db; let v = 15000;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const kv = async (wert) => { v += 1; await q(`insert into public.app_state (key, value, version) values ('state:fuhrpark', $1, $2)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(wert), v]); };
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const spiegel = (an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('kv_spiegel', '{"fuhrpark":"an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"fuhrpark":"an"}'::jsonb`
  : `update public.app_config set value = value - 'fuhrpark' where key = 'kv_spiegel'`);
const zeile = async (n) => (await q("select adac, adac_nummer, to_char(adac_bis, 'YYYY-MM-DD') bis from public.fahrzeuge where source_key = $1 and daten is not null", [`t15-fz${n}`]))[0] || null;
const sonde = async () => (await q(fs.readFileSync(SONDE, "utf8")))[0].ist;
const stand = async () => JSON.stringify((await q(`select (select md5(coalesce(string_agg(source_key || coalesce(adac_bis::text, '-') || adac::text, '|' order by source_key), '')) from public.fahrzeuge) f,
  (select md5(string_agg(key || coalesce(value::text, ''), '|' order by key)) from public.app_state) s, (select md5(string_agg(key || value::text, '|' order by key)) from public.app_config) c,
  (select count(*)::int from public.kv_spiegel_fehler) e`))[0]);

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  await q("select set_config('tb.heute', '2026-12-04', false)");
  await spiegel(false);
  await kv(fp(FLOTTE));
}, 600000);
afterAll(async () => { await db?.close(); });

describe("T15 adac_bis · ①② miroir éteint : la colonne est vide, S100 sonne quand même", () => {
  it("aucune ligne miroir ; la sonde le dit (spiegel null, 3 manquent)", async () => {
    expect(await zeile(1)).toBeNull();
    const s = await sonde();
    expect([s.spiegel_fuhrpark, s.kv_fahrzeuge, s.kv_mit_adac_bis, s.fehlt_in_tabelle, s.tabelle_mit_adac_bis]).toEqual([null, 3, 1, 3, 0]);
  });
  it("le fait D2 fuhrpark:adac_faellig et le gardien ADAC lisent state:fuhrpark : ils voient le véhicule", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter("fuhrpark:adac_frist_1204", "an");
    expect((await q("select public.tagesbericht_netz_ereignisse_fuhrpark() r"))[0].r).toEqual([{ typ: "fuhrpark:adac_faellig", objekt: "t15-fz1.20261220" }]);
    const soll = await q("select o_fakt from public._fz_adac_soll((select value::jsonb from public.app_state where key = 'state:fuhrpark'), $1::timestamptz)", [J]);
    expect(soll.map((r) => r.o_fakt)).toEqual(["fz-adac:t15-fz1:2026-12-20:30"]);
    const r = (await q("select public.fuhrpark_adac_ticken($1::timestamptz, false) r", [J]))[0].r;
    expect([r.lauf, r.soll]).toEqual(["gelaufen", 1]);
    expect(await zeile(1)).toBeNull();   // toujours aucune colonne : S100 n'en a pas besoin
    await schalter("fuhrpark:adac_frist_1204", null); await schalter("tagesbericht:netz", null);
  });
});

describe("T15 adac_bis · ③ miroir allumé : le miroir serveur alimente la colonne", () => {
  it("une écriture du KV d'après l'allumage pose adac, adac_nummer, adac_bis", async () => {
    await spiegel(true);
    await kv(fp([...FLOTTE, FZ(4, { adac: true, adacNummer: "T-154", adacBis: "2027-03-01" })]));
    expect(await zeile(4)).toEqual({ adac: true, adac_nummer: "T-154", bis: "2027-03-01" });
  });
  it("les lignes d'AVANT l'allumage (KV inchangé) viennent par le rattrapage de la maison ; ensuite 0 écart", async () => {
    const vor = await zeile(1);
    if (process.env.T15_ZEIGEN) process.stdout.write(`T15 ADAC avant rattrapage ${JSON.stringify(vor)} ${JSON.stringify(await sonde())}\n`);
    const r = (await q("select public.kv_spiegel_angleichen('fuhrpark', true) r"))[0].r;
    expect(r.schluessel_unlesbar).toBe(0);
    expect(await zeile(1)).toEqual({ adac: true, adac_nummer: "T-151", bis: "2026-12-20" });
    expect(await zeile(2)).toEqual({ adac: false, adac_nummer: null, bis: null });
    expect(await zeile(3)).toEqual({ adac: true, adac_nummer: null, bis: null });
    const s = await sonde();
    expect([s.spiegel_fuhrpark, s.kv_fahrzeuge, s.kv_mit_adac_bis, s.tabelle_mit_adac_bis, s.fehlt_in_tabelle, s.adac_bis_abweichend, s.adac_abweichend, s.spiegel_fehler_24h])
      .toEqual(["an", 4, 2, 2, 0, 0, 0, 0]);
    expect((await q("select public.kvs_fuhrpark_fahrzeuge_paritaet() p"))[0].p).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
  });
  it("date changée, retirée, ADAC décoché : la colonne suit le KV à chaque écriture", async () => {
    await kv(fp([FZ(1, { adac: true, adacNummer: "T-151", adacBis: "2027-12-20" }), ...FLOTTE.slice(1), FZ(4, { adac: true, adacNummer: "T-154", adacBis: "2027-03-01" })]));
    expect(await zeile(1)).toEqual({ adac: true, adac_nummer: "T-151", bis: "2027-12-20" });
    await kv(fp([FZ(1, { adac: true, adacNummer: "T-151", adacBis: null }), ...FLOTTE.slice(1), FZ(4, { adac: true, adacNummer: "T-154", adacBis: "2027-03-01" })]));
    expect(await zeile(1)).toEqual({ adac: true, adac_nummer: "T-151", bis: null });
    await kv(fp([FZ(1, { adac: false, adacNummer: "", adacBis: null }), ...FLOTTE.slice(1), FZ(4, { adac: true, adacNummer: "T-154", adacBis: "2027-03-01" })]));
    expect(await zeile(1)).toEqual({ adac: false, adac_nummer: null, bis: null });
    expect((await sonde()).adac_bis_abweichend).toBe(0);
    expect((await q("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'fuhrpark'"))[0].n).toBe(0);
  });
});

describe("T15 adac_bis · ④ les deux écarts de lecture entre la colonne et le gardien", () => {
  it("adac « ja » (vrai au sens JS) : le gardien sonne, la colonne dit false ; horodatage : la colonne garde le jour écrit, le gardien le jour de Berlin", async () => {
    await kv(fp([FZ(5, { adac: "ja", adacBis: "2026-12-10" }), FZ(6, { adac: true, adacBis: "2026-12-09T23:30:00.000Z" })]));
    expect(await zeile(5)).toEqual({ adac: false, adac_nummer: null, bis: "2026-12-10" });
    expect(await zeile(6)).toEqual({ adac: true, adac_nummer: null, bis: "2026-12-09" });
    const soll = await q("select o_fakt from public._fz_adac_soll((select value::jsonb from public.app_state where key = 'state:fuhrpark'), $1::timestamptz) order by 1", [J]);
    expect(soll.map((r) => r.o_fakt)).toEqual(["fz-adac:t15-fz5:2026-12-10:7", "fz-adac:t15-fz6:2026-12-09T23:30:00.000Z:7"]);
    // la sonde compare par les expressions du miroir : ces deux lectures ne sont PAS un écart du miroir
    const s = await sonde();
    expect([s.adac_bis_abweichend, s.adac_abweichend]).toEqual([0, 0]);
    await kv(fp([...FLOTTE, FZ(4, { adac: true, adacNummer: "T-154", adacBis: "2027-03-01" })]));
  });
});

describe("T15 adac_bis · ⑤ la sonde", () => {
  it("un SELECT, aucun verbe d'écriture ; l'état ne bouge pas ; elle trouve l'écart volontaire, et lui seul", async () => {
    const sql = fs.readFileSync(SONDE, "utf8").replace(/--[^\n]*/g, "");
    expect(/\b(insert|update|delete|truncate|alter|drop|create|grant|revoke|perform|call)\b/i.test(sql)).toBe(false);
    expect(/kennzeichen|adac_nummer|adacNummer|name/i.test(sql)).toBe(false);   // des nombres seulement
    const vor = await stand();
    const s0 = await sonde();
    expect(await stand()).toBe(vor);
    expect([s0.fehlt_in_tabelle, s0.adac_bis_abweichend, s0.adac_abweichend]).toEqual([0, 0, 0]);
    await db.exec("set session_replication_role = replica; update public.fahrzeuge set adac_bis = null where source_key = 't15-fz1'; set session_replication_role = origin;");   // banc seulement
    const s1 = await sonde();
    expect([s1.fehlt_in_tabelle, s1.adac_bis_abweichend, s1.adac_abweichend]).toEqual([0, 1, 0]);
    // CONSTAT (banc du 04.12) : le rattrapage de la maison NE referme PAS un écart de colonne quand le KV n'a pas changé —
    // kvs_fuhrpark_fahrzeuge n'écrit que si `daten` diffère (« and t.daten is distinct from excluded.daten ») ; seule
    // une écriture du KV qui change CE véhicule le referme. La sonde reste le seul témoin : question à M3 dans le rapport.
    await q("select public.kv_spiegel_angleichen('fuhrpark', true)");
    expect((await sonde()).adac_bis_abweichend).toBe(1);
    await db.exec("set session_replication_role = replica; update public.fahrzeuge set adac_bis = '2026-12-20' where source_key = 't15-fz1'; set session_replication_role = origin;");   // banc seulement : état rendu
    expect((await sonde()).adac_bis_abweichend).toBe(0);
  });
});

describe("T15 adac_bis · ⑥ le double écrivain du navigateur", () => {
  // M40-P8 (05.12), décision M10 132 : le constat du lot T4+T5 (« tSpeichern n'envoie aucun champ ADAC ») est corrigé par la
  // prod afd5b1e51c (adac-speichern de M9 : tSpeichern pose adac / adac_nummer / adac_bis) ; le cas l'affirme désormais (hier : toBe(false))
  it("tSpeichern pose les champs ADAC (corrigé par afd5b1e51c, adac-speichern de M9) ; kv.speichern les écrit dans state:fuhrpark", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/fuhrpark/repository.js"), "utf8");
    const a = src.indexOf("async function tSpeichern(f)");
    expect(a).toBeGreaterThan(0);
    const koerper = src.slice(a, src.indexOf("\n}\n", a));
    expect(/adac/i.test(koerper)).toBe(true);
    expect(/adacBis: fahrzeug\.adacBis \|\| null/.test(src)).toBe(true);
  });
});
