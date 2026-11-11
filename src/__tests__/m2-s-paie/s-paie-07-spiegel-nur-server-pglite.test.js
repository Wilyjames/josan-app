// ============================================================
//  M2.s-paie · S-PAIE-07 (11.11.2026) — migration
//  20261111420200_s_paie_07_spiegel_nur_server_schalter.sql
//  INTERRUPTEUR read_from.paie_spiegel_nur_server (AUS par défaut).
//
//  ist_zeiten, zeitbefunde, lohn_klaerungsfaelle sont des MIROIRS que le
//  serveur remplit depuis le KV (kvs_*, SECURITY DEFINER). Leurs policies
//  laissent pourtant écrire et SUPPRIMER en REST. Mesuré, droits de production.
//
//  DEUX MONDES du même décor (droits-fuites/_basis.js) : « ohne » sans la
//  migration, « mit » avec.
//   ① AUS (défaut) : la matrice des écritures REST directes — 16 rôles × 3
//      tables × (insérer, modifier, supprimer) — est la même que sans la
//      migration, case pour case ; et la lecture aussi.
//   ② EIN : plus AUCUNE écriture REST directe, pour aucun rôle (42501 ou
//      0 ligne) ; la lecture inchangée ; et le trou existait bien sans la
//      migration (au moins une écriture directe par table passait).
//   ③ EIN : le chemin du serveur continue — un rôle de bureau écrit
//      state:ist / state:zeitbefunde / state:lohnklaerung en REST, et les
//      miroirs suivent (kv_spiegel armé).
//  ROUGE sans la migration : S_PAIE_ROT=1 (« mit » sans elle) → ② tombe.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111420200_s_paie_07_spiegel_nur_server_schalter.sql";
const ROT = process.env.S_PAIE_ROT === "1";
const TABS = ["ist_zeiten", "zeitbefunde", "lohn_klaerungsfaelle"];
const ANNA = "a0000000-0000-4000-8000-0000000000a1";
const CARL = "a0000000-0000-4000-8000-0000000000c3";
const W = {};

const KV = {
  "state:ist": { KW45_0_2_0: { von: "07:00", bis: "15:30", maId: "anna-a", name: "Anna Arndt" }, KW45_0_2_1: { von: "07:00", bis: "15:00", maId: "carl-c", name: "Carl Cohn" } },
  "state:zeitbefunde": {
    "s1|2026-11-04|m:anna-a": { id: "s1|2026-11-04|m:anna-a", sid: "s1", tag: "2026-11-04", person: { name: "Anna Arndt", maId: "anna-a" }, praesenz: { status: "anwesend" }, korrekturen: [] },
    "s1|2026-11-04|m:carl-c": { id: "s1|2026-11-04|m:carl-c", sid: "s1", tag: "2026-11-04", person: { name: "Carl Cohn", maId: "carl-c" }, praesenz: { status: "offen" }, korrekturen: [] } },
  "state:lohnklaerung": [
    { id: "k1", nummer: "K-2026-11-001", monat: "2026-11", name: "Anna Arndt", maId: "anna-a", grund: "x", status: "offen", frage: "?" },
    { id: "k2", nummer: "K-2026-11-002", monat: "2026-11", name: "Carl Cohn", maId: "carl-c", grund: "y", status: "offen" }],
};

async function welt(mitMig) {
  const db = await basisAufbauen({ ohne: mitMig ? [] : [MIG] });
  const q = (s, p) => db.query(s, p);
  await db.exec("set session_replication_role = replica");
  await q("insert into public.mitarbeiter (id, name, source_key) values ($1, 'Anna Arndt', 'anna-a'), ($2, 'Carl Cohn', 'carl-c')", [ANNA, CARL]);
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [ANNA, KONTEN.ma.sub]);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", email: "ma@df.test" }, { id: "carl-c", name: "Carl Cohn" }] })]);
  // les miroirs, armés pour tous les domaines
  await q(`insert into public.app_config (key, value) select 'kv_spiegel', jsonb_object_agg(d, 'an')
             from (select distinct domaene d from public.kv_spiegel_quellen) x
           on conflict (key) do update set value = excluded.value`);
  // une ligne par personne dans chaque miroir (posée en base : c'est le décor)
  await q(`insert into public.ist_zeiten (id, woche_tag, block_idx, tag_idx, pos_idx, mitarbeiter_id, ma_name, von, bis, source_key)
           values (gen_random_uuid(), 'KW40', 0, 1, 0, $1, 'Anna Arndt', '07:00', '15:00', 'probe|a'),
                  (gen_random_uuid(), 'KW40', 0, 1, 1, $2, 'Carl Cohn', '07:00', '15:00', 'probe|c')`, [ANNA, CARL]);
  await q(`insert into public.zeitbefunde (id, befund_schluessel, sid, tag, ma_schluessel, ma_name, mitarbeiter_id)
           values (gen_random_uuid(), 's:s0|p:anna arndt', 's0', '2026-10-01', 'anna arndt', 'Anna Arndt', $1),
                  (gen_random_uuid(), 's:s0|p:carl cohn', 's0', '2026-10-01', 'carl cohn', 'Carl Cohn', $2)`, [ANNA, CARL]);
  await q(`insert into public.lohn_klaerungsfaelle (id, nummer, monat, name, grund, mitarbeiter_id, source_key)
           select gen_random_uuid(), 900 + i, '2026-10', n, 'probe', m, 'probe|' || i
             from (values (1, 'Anna Arndt', $1::uuid), (2, 'Carl Cohn', $2::uuid)) v(i, n, m)`, [ANNA, CARL]);
  await db.exec("set session_replication_role = origin");
  return db;
}
const schalter = (db, an) => db.query(`update public.app_config set value = case when $1 then value || '{"paie_spiegel_nur_server":"ein"}'::jsonb
                                         else value - 'paie_spiegel_nur_server' end where key = 'read_from'`, [an]);

/** Un geste REST de `wer`, annulé. Rend "ok:<lignes>" ou le code SQLSTATE. */
async function geste(db, wer, sql, params = []) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await db.query(sql, params);
    return "ok:" + r.rows.length;
  } catch (e) { return e.code || "ERR"; } finally { await db.exec("rollback"); }
}
/** La copie d'une ligne d'Anna, avec des clés neuves (pour INSERT). */
async function kopie(db, t) {
  const r = await db.query(`select to_jsonb(x) j from public.${t} x where x.mitarbeiter_id = $1 limit 1`, [ANNA]);
  const j = r.rows[0].j;
  j.id = "b0000000-0000-4000-8000-00000000" + String(Math.floor(Math.random() * 9000) + 1000);
  if ("source_key" in j) j.source_key = "kopie|" + j.id;
  if ("befund_schluessel" in j) j.befund_schluessel = "s:kopie|p:" + j.id;
  if ("pos_idx" in j) j.pos_idx = 7;
  if ("nummer" in j) j.nummer = 990;
  return JSON.stringify(j);
}
async function matrix(db) {
  const m = {};
  for (const t of TABS) {
    const k = await kopie(db, t);
    for (const wer of Object.keys(KONTEN)) {
      m[`${t}|${wer}|lesen`] = await geste(db, wer, `select 1 from public.${t}`);
      m[`${t}|${wer}|einf`] = await geste(db, wer, `insert into public.${t} select (jsonb_populate_record(null::public.${t}, $1::jsonb)).* returning 1`, [k]);
      m[`${t}|${wer}|aend`] = await geste(db, wer, `update public.${t} set updated_at = updated_at returning 1`);
      m[`${t}|${wer}|loesch`] = await geste(db, wer, `delete from public.${t} returning 1`);
    }
  }
  return m;
}

beforeAll(async () => {
  W.ohne = await welt(false);
  W.mit = await welt(!ROT);
}, 300000);
afterAll(async () => { for (const d of [W.ohne, W.mit]) if (d) await d.close(); });

describe("S-PAIE-07 — miroirs de la paie : plus d'écriture REST directe (interrupteur)", () => {
  it("① AUS : la matrice REST (16 rôles × 3 tables × lire/insérer/modifier/supprimer) est celle d'avant", async () => {
    await schalter(W.ohne, false); await schalter(W.mit, false);
    W.vorher = await matrix(W.ohne);
    const aus = await matrix(W.mit);
    expect(aus).toEqual(W.vorher);
  }, 300000);

  it("② EIN : aucune écriture directe ne passe ; la lecture ne change pas ; le trou existait", async () => {
    await schalter(W.mit, true);
    const ein = await matrix(W.mit);
    await schalter(W.mit, false);
    if (process.env.S_PAIE_BERICHT) fs.writeFileSync(process.env.S_PAIE_BERICHT, JSON.stringify({ vorher: W.vorher, ein }, null, 1));
    const offen = [];
    for (const [k, v] of Object.entries(ein)) {
      if (k.endsWith("|lesen")) { expect(v, k).toBe(W.vorher[k]); continue; }
      if (!(v === "42501" || v === "ok:0" || v === W.vorher[k] && !String(v).startsWith("ok:"))) offen.push(`${k}=${v}`);
    }
    expect(offen).toEqual([]);
    // sans la migration, des écritures directes passaient — sur chaque table, dont des suppressions
    for (const t of TABS) {
      const durch = Object.entries(W.vorher).filter(([k, v]) => k.startsWith(t + "|") && !k.endsWith("|lesen") && /^ok:[1-9]/.test(v));
      expect(durch.length, t).toBeGreaterThan(0);
    }
    expect(W.vorher["ist_zeiten|einsatzleiter|loesch"]).toMatch(/^ok:[1-9]/);
    expect(W.vorher["zeitbefunde|lohn|loesch"]).toMatch(/^ok:[1-9]/);
    expect(W.vorher["ist_zeiten|ma|aend"]).toMatch(/^ok:[1-9]/);   // le Mitarbeiter réécrit sa ligne miroir
  }, 300000);

  it("③ EIN : le serveur remplit toujours les miroirs depuis le KV", async () => {
    await schalter(W.mit, true);
    const db = W.mit;
    const vor = {};
    for (const t of TABS) vor[t] = (await db.query(`select count(*)::int n from public.${t}`)).rows[0].n;
    for (const [k, v] of Object.entries(KV)) {
      const r = await geste(db, "master", "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1 returning 1", [k, JSON.stringify(v)]);
      expect(r, k).toBe("ok:1");
    }
    // geste() annule : on rejoue sans annuler, sous la session de bureau
    await db.exec("begin");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.master.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    for (const [k, v] of Object.entries(KV)) await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
    await db.exec("commit");
    const fehler = (await db.query("select domaene, sqlstate, meldung from public.kv_spiegel_fehler")).rows;
    expect(fehler.filter((f) => f.sqlstate === "42501"), JSON.stringify(fehler)).toEqual([]);
    const nach = {};
    for (const t of TABS) nach[t] = (await db.query(`select count(*)::int n from public.${t}`)).rows[0].n;
    const gewachsen = TABS.filter((t) => nach[t] > vor[t]);
    expect(gewachsen.length, JSON.stringify({ vor, nach, fehler })).toBeGreaterThan(0);
    await schalter(db, false);
  }, 300000);
});
