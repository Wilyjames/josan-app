// ============================================================
//  08.11.2026 · B.k5 · lot ma-heute-srv — « Fahrgemeinschaft · Ich komme? »
//  (migration 20261108250100_ma_fg_antwort.sql), PGlite, toutes les migrations,
//  les droits du dépôt joués tels quels. DONNÉES INVENTÉES.
//   ① la table ne se lit ni ne s'écrit en direct (MA, Einsatzleitung, anon)
//   ② ALLER-RETOUR MA → Dispo : le MA répond « ja » pour SA prochaine Schicht,
//     l'Einsatzleitung (schreiben.plan) le lit, avec la Baustelle et le début du PLAN
//   ③ « nein » exige un grund (3–300, sans contrôle, sans emoji de santé) ;
//     « ja » efface le grund — MUTANT FG_MUTANT=2 (grund non exigé) : ③ tombe
//   ④ changer d'avis remplace la réponse (anzahl, geaendert_am) ; rejouer la même
//     ne compte rien ; aucune ligne supprimée
//   ⑤ la Schicht d'un autre, une Schicht hors plan, stornée, déjà commencée :
//     refusées — MUTANT FG_MUTANT=3 (début non vérifié) : ⑤ tombe
//   ⑥ qui lit : le MA ses réponses seulement ; un MA ne lit pas celles de la Dispo ;
//     anon, compte sans mitarbeiter_uuid, compte désactivé : refusés —
//     MUTANT FG_MUTANT=1 (fg_antworten_lesen sans schreiben.plan) : ⑥ tombe
//   ⑦ aucune écriture dans app_state ; la table dit sa classe ; anon n'exécute rien
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000f6001";
const MA2 = "00000000-0000-4000-8000-0000000f6002";
const EL = "00000000-0000-4000-8000-0000000f6003";
const ALT = "00000000-0000-4000-8000-0000000f6004";   // Mitarbeiter désactivé
const WOCHE = "09.11-15.11.26";
const REF_MORGEN = WOCHE + ":0:1:MA-FG1";    // dans 2 h, aux noms de MA1 et MA2
const REF_MORGEN2 = WOCHE + ":0:1:MA-FG2";
const REF_BEGONNEN = WOCHE + ":1:1:MA-FG1";  // commencée il y a 10 min
const REF_STORNO = WOCHE + ":2:1:MA-FG1";    // stornée
const REF_FREMD = WOCHE + ":3:1:MA-FG1";     // au plan, mais au nom de MA2 seul
const REF_LEER = WOCHE + ":4:1:MA-FG1";      // aucune Schicht
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const wert = async (sql, p) => Object.values((await q(sql, p))[0])[0];
async function als(sub, fn, role = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(sub ? { sub, role } : { role })]);
  await db.exec(`set role ${role}`);
  try { return await fn(); } catch (e) { return e.code || String(e.message || e); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const antworten = (wer, ref, kommt, grund = null) => als(wer, () => wert("select public.ma_fg_antworten($1, $2, $3)", [ref, kommt, grund]));
const meine = (wer) => als(wer, () => wert("select public.ma_fg_antwort_meine()"));
const dispo = (wer, role) => als(wer, () => wert("select public.fg_antworten_lesen()"), role);
const zeile = async (who, ref) => (await q("select kommt, grund, anzahl, geaendert_am from public.ma_fg_antwort where profile_id = $1 and zuweisung_ref = $2", [who, ref]))[0];
let appStateVorher;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-FG1', 'Erste Fahrt') returning id");
  const M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-FG2', 'Zweite Fahrt') returning id");
  const M4 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-FG4', 'Alte Fahrt') returning id");
  for (const [id, n] of [[MA1, "fg1"], [MA2, "fg2"], [EL, "fgel"], [ALT, "fg4"]]) await db.query(`insert into auth.users (id, email) values ($1, '${n}@beispiel.de')`, [id]);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'fg1@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-FG1', $5),
      ($2, 'fg2@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-FG2', $6),
      ($3, 'fgel@beispiel.de', 'disposition', 'einsatzleiter', '{}', true, null, null),
      ($4, 'fg4@beispiel.de', 'mitarbeiter', null, '{}', false, 'MA-FG4', $7)`, [MA1, MA2, EL, ALT, M1, M2, M4]);
  const W = await wert(`insert into public.plan_wochen (tag, monday) values ('${WOCHE}', date '2026-11-09') returning id`);
  const B = await wert("insert into public.baustellen (name) values ('BS Fahrgemeinschaft') returning id");
  // abMin > 0 : dans abMin minutes ; < 0 : commencée il y a -abMin minutes
  const schicht = async (bi, tag, abMin, status = "geplant") => wert(`insert into public.schichten
      (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag)
      values ($1, ((now() + make_interval(mins => $2)) at time zone 'Europe/Berlin')::date,
              ((now() + make_interval(mins => $2)) at time zone 'Europe/Berlin')::time(0), null, 'Tag', $3::public.schicht_status, $4, $5, $6) returning id`,
    [B, abMin, status, W, bi, tag]);
  const sz = (s, m, i = 0) => q("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, $2, 'Probe', $3)", [s, i, m]);
  const S0 = await schicht(0, 1, 120); await sz(S0, M1, 0); await sz(S0, M2, 1); await sz(S0, M4, 2);
  const S1 = await schicht(1, 1, -10); await sz(S1, M1);
  const S2 = await schicht(2, 1, 120, "storniert"); await sz(S2, M1);
  const S3 = await schicht(3, 1, 120); await sz(S3, M2);
  const mutant = async (fn, alt, neu) => {
    const src = (await q(`select pg_get_functiondef('${fn}'::regprocedure) d`))[0].d;
    const n = src.replace(alt, neu); if (n === src) throw new Error("Mutant : motif introuvable " + fn); await db.exec(n);
  };
  if (process.env.FG_MUTANT === "1") await mutant("public.fg_antworten_lesen(date)", "if auth.uid() is null or not public.hat_recht('schreiben.plan') then", "if auth.uid() is null then");
  if (process.env.FG_MUTANT === "2") await mutant("public.ma_fg_antworten(text,boolean,text)", "if v_grund is null or char_length(v_grund) < 3", "if false and char_length(v_grund) < 3");
  if (process.env.FG_MUTANT === "3") await mutant("public.ma_fg_antworten(text,boolean,text)", "if v_start is not null and v_start <= now() then", "if false then");
  appStateVorher = await wert("select count(*)::int from public.app_state");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_fg_antwort · « Ich komme? » de la Fahrgemeinschaft", () => {
  it("① la table ne se lit ni ne s'écrit en direct", async () => {
    for (const who of [MA1, EL]) {
      const r = await als(who, () => q("select * from public.ma_fg_antwort"));
      expect(r === "42501" || (Array.isArray(r) && r.length === 0), who).toBe(true);
      expect(await als(who, () => q("insert into public.ma_fg_antwort (profile_id, zuweisung_ref, mitarbeiter_id, kommt) values ($1, 'x:0:1:MA-FG1', 'MA-FG1', true)", [MA1]))).toBe("42501");
    }
    const anon = await als(null, () => q("select * from public.ma_fg_antwort"), "anon");
    expect(anon === "42501" || (Array.isArray(anon) && anon.length === 0)).toBe(true);
  });

  it("② aller-retour MA → Dispo : « ja » pour sa prochaine Schicht, la Dispo le lit", async () => {
    const r = await antworten(MA1, REF_MORGEN, true, "wird ignoriert");
    expect(r).toMatchObject({ ref: REF_MORGEN, kommt: true, grund: null, baustelle: "BS Fahrgemeinschaft" });
    expect(r.startAm).toBeTruthy();
    const d = await dispo(EL);
    expect(Array.isArray(d)).toBe(true);
    expect(d.find((x) => x.ref === REF_MORGEN)).toMatchObject({ mitarbeiterId: "MA-FG1", kommt: true, grund: null, baustelle: "BS Fahrgemeinschaft" });
    expect(JSON.stringify(d)).not.toContain("@");
  });

  it("③ « nein » exige un grund valable ; « ja » l'efface", async () => {
    for (const g of [null, "", "  ", "ab", "x".repeat(301), "a\u0007bc", "Heute 🤒 zuhause", "Termin 🏥"])
      expect(await antworten(MA2, REF_MORGEN2, false, g), JSON.stringify(g)).toBe("22023");
    expect(await zeile(MA2, REF_MORGEN2)).toBeUndefined();
    expect(await antworten(MA2, REF_MORGEN2, false, "  Fahre   selbst  ")).toMatchObject({ kommt: false, grund: "Fahre selbst" });
    expect(await antworten(MA2, REF_MORGEN2, null)).toBe("22023");
    const d = (await dispo(EL)).find((x) => x.ref === REF_MORGEN2);
    expect(d).toMatchObject({ mitarbeiterId: "MA-FG2", kommt: false, grund: "Fahre selbst" });
  });

  it("④ changer d'avis remplace ; rejouer ne compte rien ; rien n'est supprimé", async () => {
    const a = await zeile(MA1, REF_MORGEN);
    expect(a.anzahl).toBe(1);
    await antworten(MA1, REF_MORGEN, true);                              // la même réponse
    expect((await zeile(MA1, REF_MORGEN)).anzahl).toBe(1);
    expect(await antworten(MA1, REF_MORGEN, false, "Auto in der Werkstatt")).toMatchObject({ kommt: false, grund: "Auto in der Werkstatt" });
    expect(await zeile(MA1, REF_MORGEN)).toMatchObject({ kommt: false, grund: "Auto in der Werkstatt", anzahl: 2 });
    expect(await antworten(MA1, REF_MORGEN, true)).toMatchObject({ kommt: true, grund: null });
    expect(await zeile(MA1, REF_MORGEN)).toMatchObject({ kommt: true, grund: null, anzahl: 3 });
    expect(Number(await wert("select count(*)::int from public.ma_fg_antwort where zuweisung_ref = $1", [REF_MORGEN]))).toBe(1);
  });

  it("⑤ la Schicht d'un autre, hors plan, stornée, déjà commencée : refusées", async () => {
    expect(await antworten(MA1, REF_MORGEN2, true), "maId d'un autre").toBe("42501");
    expect(await antworten(MA1, REF_FREMD, true), "au plan au nom d'un autre").toBe("22023");
    expect(await antworten(MA1, REF_LEER, true), "hors plan").toBe("22023");
    expect(await antworten(MA1, REF_STORNO, true), "stornée").toBe("22023");
    expect(await antworten(MA1, REF_BEGONNEN, true), "déjà commencée").toBe("22023");
    expect(await antworten(MA1, "kaputt", true)).toBe("22023");
    for (const r of [REF_FREMD, REF_LEER, REF_STORNO, REF_BEGONNEN]) expect(await zeile(MA1, r), r).toBeUndefined();
  });

  it("⑥ qui lit : le MA ses réponses ; la Dispo sous schreiben.plan ; les autres non", async () => {
    const m1 = await meine(MA1);
    expect(m1.map((x) => x.ref)).toEqual([REF_MORGEN]);
    expect((await meine(MA2)).map((x) => x.ref)).toEqual([REF_MORGEN2]);
    expect(await dispo(MA1), "un Mitarbeiter ne lit pas les réponses des autres").toBe("42501");
    expect(await dispo(null, "anon")).toBe("42501");
    expect(await meine(EL), "compte sans mitarbeiter_uuid").toBe("42501");
    expect(await meine(ALT), "compte désactivé").toBe("42501");
    expect(await antworten(ALT, WOCHE + ":0:1:MA-FG4", true), "compte désactivé").toBe("42501");
    expect(await antworten(EL, REF_MORGEN, true)).toBe("42501");
    expect(await als(null, () => wert("select public.ma_fg_antworten($1, true)", [REF_MORGEN]), "anon")).toBe("42501");
  });

  it("⑦ aucune écriture dans app_state ; la classe ; anon n'exécute rien", async () => {
    expect(await wert("select count(*)::int from public.app_state")).toBe(appStateVorher);
    expect(await wert("select klasse from public.tabellen_klassen where tabelle = 'ma_fg_antwort'")).toBe("betrieb");
    expect(await wert("select string_agg(p.proname, ',') from pg_proc p where p.proname in ('ma_fg_antworten', 'ma_fg_antwort_meine', 'fg_antworten_lesen') and has_function_privilege('anon', p.oid, 'execute')")).toBeNull();
  });
});
