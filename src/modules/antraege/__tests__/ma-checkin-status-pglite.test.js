// ============================================================
//  07.11.2026 · Lot ma-checkin-ns (c) — le check-in à statut côté base
//  (migration 20261108208100_ma_checkin_status.sql), PGlite, toutes les
//  migrations, les droits du dépôt joués tels quels. DONNÉES INVENTÉES.
//   ① le Mitarbeiter écrit POUR LUI SEUL : sa référence (son maId), horodaté
//     serveur, premier geste gardé, feierabend après vor Ort ;
//   ② il ne lit que ses lignes, n'écrit rien en direct ;
//   ③ l'Einsatzleitung (schreiben.plan) lit ; un Mitarbeiter non ;
//   ④ clef neuve : aucune écriture dans app_state (state:anwesen intact) ;
//   ⑤ relecture C.aud-droits (km7h) : la Schicht, son début et sa Baustelle
//     viennent du PLAN — p_start et p_baustelle du client sont ignorés ; une
//     référence sans Schicht au plan pour ce MA, ou stornée, est refusée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000c6001";
const MA2 = "00000000-0000-4000-8000-0000000c6002";
const EL = "00000000-0000-4000-8000-0000000c6003";
const REF1 = "02.11-08.11.26:0:5:MA-CS1";
const REF2 = "02.11-08.11.26:0:5:MA-CS2";
const REF_SPAET = "02.11-08.11.26:3:4:MA-CS1";   // le scénario de C (r-aud-droits-checkin-puenktlich), Schicht posée au plan
const REF_STORNO = "02.11-08.11.26:1:5:MA-CS1";
const REF_FREMD = "02.11-08.11.26:2:5:MA-CS1";   // Schicht au plan, mais au nom de MA2
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const wert = async (sql, p) => Object.values((await q(sql, p))[0])[0];
async function als(sub, fn, role = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role })]);
  await db.exec(`set role ${role}`);
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return String(e.message || e); } };
const melden = (ref, st, start = null) => wert("select public.ma_status_melden($1, $2, $3::timestamptz, 'BS vom Client')", [ref, st, start]);
let appStateVorher;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-CS1', 'Erster Status') returning id");
  const M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-CS2', 'Zweiter Status') returning id");
  for (const [id, n] of [[MA1, "cs1"], [MA2, "cs2"], [EL, "csel"]]) await db.query(`insert into auth.users (id, email) values ($1, '${n}@beispiel.de')`, [id]);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'cs1@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-CS1', $4),
      ($2, 'cs2@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-CS2', $5),
      ($3, 'csel@beispiel.de', 'disposition', 'einsatzleiter', '{}', true, null, null)`, [MA1, MA2, EL, M1, M2]);
  // LE PLAN (tables) : une semaine, cinq Schichten. REF1/REF2 : aujourd'hui il y a 7 min ;
  // REF_SPAET : début il y a 2 h ; REF_STORNO : stornée ; REF_FREMD : au nom de MA2 seul.
  const W = await wert("insert into public.plan_wochen (tag, monday) values ('02.11-08.11.26', date '2026-11-02') returning id");
  const B = await wert("insert into public.baustellen (name) values ('BS vom Plan') returning id");
  const schicht = async (bi, tag, vorMin, status = "geplant") => wert(`insert into public.schichten
      (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag)
      values ($1, ((now() - make_interval(mins => $2)) at time zone 'Europe/Berlin')::date,
              ((now() - make_interval(mins => $2)) at time zone 'Europe/Berlin')::time(0), null, 'Tag', $3::public.schicht_status, $4, $5, $6) returning id`,
    [B, vorMin, status, W, bi, tag]);
  const zeile = (s, m, i = 0) => q("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, $2, 'Probe', $3)", [s, i, m]);
  const S0 = await schicht(0, 5, 7); await zeile(S0, M1, 0); await zeile(S0, M2, 1);
  const S3 = await schicht(3, 4, 120); await zeile(S3, M1);
  const S1 = await schicht(1, 5, 7, "storniert"); await zeile(S1, M1);
  const S2 = await schicht(2, 5, 7); await zeile(S2, M2);
  appStateVorher = await wert("select count(*)::int from public.app_state");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_checkin_status · le Mitarbeiter pour lui seul", () => {
  it("unterwegs puis vor Ort : horodatés par le serveur, minuten = écart au début", async () => {
    const u = await als(MA1, () => melden(REF1, "unterwegs"));
    expect(u).toMatchObject({ ref: REF1, status: "unterwegs", vorOrtAm: null, feierabendAm: null });
    expect(u.unterwegsAm).toBeTruthy();
    const v = await als(MA1, () => melden(REF1, "vor_ort", new Date(Date.now() + 3 * 3600000).toISOString()));   // p_start client faux : ignoré
    expect(v.vorOrtAm).toBeTruthy();
    expect(v.minuten).toBeGreaterThanOrEqual(6);
    expect(v.minuten).toBeLessThanOrEqual(8);
    expect(v.unterwegsAm).toBe(u.unterwegsAm);   // le premier geste est gardé
  });
  it("rejouer « vor Ort » ne déplace ni l'heure ni les minutes", async () => {
    const avant = await als(MA1, () => q("select vor_ort_am, minuten from public.ma_checkin_status"));
    await als(MA1, () => melden(REF1, "vor_ort", new Date().toISOString()));
    expect(await als(MA1, () => q("select vor_ort_am, minuten from public.ma_checkin_status"))).toEqual(avant);
  });
  it("feierabend exige vor Ort ; ensuite il passe", async () => {
    expect(await als(MA2, () => fehler(() => melden(REF2, "feierabend")))).toMatch(/erst vor Ort melden/);
    const f = await als(MA1, () => melden(REF1, "feierabend"));
    expect(f.feierabendAm).toBeTruthy();
  });
  it("jamais pour un autre : la référence d'un collègue, un statut inconnu, un compte sans fiche, l'anonyme", async () => {
    expect(await als(MA1, () => fehler(() => melden(REF2, "unterwegs")))).toMatch(/nur für die eigene Schicht/);
    expect(await als(MA1, () => fehler(() => melden(REF1, "anwesend")))).toMatch(/Status unbekannt/);
    expect(await als(MA1, () => fehler(() => melden("kaputt", "unterwegs")))).toMatch(/Schicht unbekannt/);
    expect(await als(MA1, () => fehler(() => melden("02.11-08.11.26:9:5:MA-CS1", "unterwegs")))).toMatch(/Schicht nicht im Plan/);
    expect(await als(EL, () => fehler(() => melden(REF1, "unterwegs")))).toMatch(/nur für Mitarbeiter/);
    expect(await als(null, () => fehler(() => melden(REF1, "unterwegs")), "anon")).toMatch(/permission denied/);
  });
  it("il ne lit que ses lignes et n'écrit rien en direct", async () => {
    expect((await als(MA2, () => q("select zuweisung_ref from public.ma_checkin_status")))).toEqual([]);
    expect((await als(MA1, () => q("select zuweisung_ref from public.ma_checkin_status"))).map((x) => x.zuweisung_ref)).toEqual([REF1]);
    expect(await als(MA2, () => fehler(() => q("insert into public.ma_checkin_status (profile_id, zuweisung_ref) values ($1, $2)", [MA2, REF2])))).toBeTruthy();
    await als(MA1, () => q("update public.ma_checkin_status set minuten = 0"));
    expect(await wert("select minuten from public.ma_checkin_status where profile_id = $1", [MA1])).toBeGreaterThanOrEqual(6);
  });
});

describe("ma_status_lesen · l'Einsatzleitung", () => {
  it("einsatzleiter lit les statuts du jour ; un Mitarbeiter est refusé", async () => {
    const l = await als(EL, () => wert("select public.ma_status_lesen(null)"));
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ ref: REF1, mitarbeiterId: "MA-CS1", baustelle: "BS vom Plan" });   // la Baustelle du plan, pas le libellé client
    expect(l[0].feierabendAm).toBeTruthy();
    expect(await als(MA1, () => fehler(() => q("select public.ma_status_lesen(null)")))).toMatch(/keine Berechtigung/);
  });
  it("clef neuve : aucune écriture dans app_state (state:anwesen, zeitbefund intacts)", async () => {
    expect(await wert("select count(*)::int from public.app_state")).toBe(appStateVorher);
  });
});

describe("relecture C.aud-droits (km7h) · la Schicht vient du plan", () => {
  it("le MA arrive 2 h après le début du plan mais envoie p_start = maintenant : l'Einsatzleitung lit ~120′, pas 0′", async () => {
    await als(MA1, () => melden(REF_SPAET, "vor_ort", new Date().toISOString()));
    const e = (await als(EL, () => wert("select public.ma_status_lesen(null)"))).find((x) => x.ref === REF_SPAET);
    expect(e.minuten).not.toBe(0);
    expect(e.minuten).toBeGreaterThanOrEqual(119);
    expect(e.minuten).toBeLessThanOrEqual(121);
    expect(e.baustelle).toBe("BS vom Plan");
    expect(Math.abs(new Date(e.startAm).getTime() - (Date.now() - 120 * 60000))).toBeLessThan(90000);
  });
  it("le scénario tel que C l'a écrit (aucune Schicht au plan pour cette référence) est REFUSÉ, rien n'est écrit", async () => {
    const vorher = await wert("select count(*)::int from public.ma_checkin_status");
    expect(await als(MA1, () => fehler(() => melden("02.11-08.11.26:3:5:MA-CS1", "vor_ort", new Date().toISOString())))).toMatch(/Schicht nicht im Plan/);
    expect(await wert("select count(*)::int from public.ma_checkin_status")).toBe(vorher);
  });
  it("une Schicht du plan au nom d'un AUTRE : refusée ; une Schicht stornée : refusée", async () => {
    expect(await als(MA1, () => fehler(() => melden(REF_FREMD, "unterwegs")))).toMatch(/Schicht nicht im Plan/);
    expect(await als(MA1, () => fehler(() => melden(REF_STORNO, "unterwegs")))).toMatch(/Schicht findet nicht statt/);
  });
});

// MA-TELEFON 23.12.2026 (20261223560000) — le statut touché sans réseau garde l'heure du geste.
describe("ma_status_nachmelden · le geste fait sans réseau", () => {
  const nach = (ref, st, am) => wert("select public.ma_status_nachmelden($1, $2, $3::timestamptz)", [ref, st, am]);
  const vor = (min) => new Date(Date.now() - min * 60000).toISOString();
  const zeile = (ref) => als(MA2, () => q("select * from public.ma_checkin_status where zuweisung_ref = $1", [ref])).then((l) => l[0]);
  it("arrivé après coup : l'heure du geste (à l'heure, pas en retard), marqué « nachgemeldet », premier geste gardé", async () => {
    const am = vor(9);   // la Schicht a commencé il y a 7 min : il était là 2 min avant
    const r = await als(MA2, () => nach(REF2, "vor_ort", am));
    expect(r.minuten).toBeGreaterThanOrEqual(-3); expect(r.minuten).toBeLessThanOrEqual(-1);
    expect(new Date(r.vorOrtAm).toISOString()).toBe(am);
    await als(MA2, () => nach(REF2, "vor_ort", vor(1)));
    expect(new Date((await zeile(REF2)).vor_ort_am).toISOString()).toBe(am);
    expect((await zeile(REF2)).nachgemeldet_am).toBeTruthy();
    await als(MA2, () => nach(REF2, "feierabend", vor(1)));
    expect((await zeile(REF2)).feierabend_am).toBeTruthy();
  });
  it("mêmes gardes : autre personne, hors plan, sans « vor Ort », trop vieux, futur, sans compte", async () => {
    expect(await als(MA1, () => fehler(() => nach(REF2, "unterwegs", vor(5))))).toMatch(/nur für die eigene Schicht/);
    expect(await als(MA1, () => fehler(() => nach("02.11-08.11.26:9:5:MA-CS1", "unterwegs", vor(5))))).toMatch(/Schicht nicht im Plan/);
    expect(await als(MA1, () => fehler(() => nach(REF_STORNO, "vor_ort", vor(5))))).toMatch(/findet nicht statt/);
    expect(await als(MA1, () => fehler(() => nach(REF1, "vor_ort", vor(4 * 24 * 60))))).toMatch(/Zeitpunkt unbekannt/);
    expect(await als(MA1, () => fehler(() => nach(REF1, "vor_ort", vor(-60))))).toMatch(/Zeitpunkt unbekannt/);
    expect(await als(null, () => fehler(() => nach(REF1, "vor_ort", vor(1))), "anon")).toMatch(/permission denied/);
  });
  it("le retour (rollback) enlève la porte et la marque, les lignes restent", async () => {
    const n = await wert("select count(*)::int from public.ma_checkin_status");
    await db.exec("begin"); await db.exec(fs.readFileSync("supabase/rollback/20261223560000_ma_status_nachmelden_1223_inverse.sql", "utf8"));
    expect(await wert("select count(*)::int from public.ma_checkin_status")).toBe(n);
    expect(await wert("select count(*)::int from pg_proc where proname = 'ma_status_nachmelden'")).toBe(0);
    await db.exec("rollback");
  });
});
