// ============================================================
//  LOHN 18.11.2026 — ticket M6, point 5a : le chemin des RPC de Bestätigung (schicht_bestaetigen /
//  schicht_ablehnen / woche_bestaetigen écrivent la TABLE zuweisungen) reçoit la même garde de mois clos
//  que state:conf2 et state:durchfuehrung (migration 20261118140000, déclencheur trg_17_lohn_monat_zuweisung,
//  clé lohn:monat_zu_conf2_durchfuehrung_1118, AUS). Deux mondes : SANS la migration (= aujourd'hui) et AVEC.
//  Octobre 2026 clos, novembre ouvert. Une Schicht le lundi de chaque semaine, envoyée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { packWeek } from "../../lib/woche.js";

const DATEI = "20261118140000_lohn_monat_zu_conf2_durchfuehrung.sql";
const NEU = "20261118140500_lohn_monat_zuweisung_garde_induit.sql";   // R-a : l'écriture induite jugée (migration NEUVE)
const SCHALTER = "lohn:monat_zu_conf2_durchfuehrung_1118";
const MA = "00000000-0000-4000-8000-00000000a001";
const KONTO = "00000000-0000-4000-8000-00000000a0a1";
const NAME = "Bert Beispiel";
const BAU = "00000000-0000-4000-8000-00000000b001";
//  Lundis portés par la base (UTC) : 12.10.2026 (octobre, clos) et 09.11.2026 (novembre, ouvert).
const WOCHEN = {
  okt: { tag: "12.10-18.10.26", monday: "2026-10-11T22:00:00.000Z", datum: "2026-10-12" },
  nov: { tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z", datum: "2026-11-09" },
};
const ENVOI = "2026-10-09T18:00:00.000Z";

const woche = (w) => ({ tag: w.tag, monday: w.monday, blocks: [{ titles: Array(7).fill("Baustelle Muster"), addr: "", rechnr: "",
  days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}` })),
  pers: [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion: "SAS", gemeldet: NAME, abgerechnet: "", auto: "" } : null)) }],
  mat: [] }] });

//  stand6904 : 20261118140000 seule (octet pour octet celle de 69043e5814), SANS 20261118140500.
async function welt(mitFix, stand6904 = false) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) {
    if (f === NEU && stand6904) continue;
    if (mitFix || (f !== DATEI && f !== NEU)) await spielen(db, f);
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, $2)", [MA, NAME]);
  await db.query("insert into auth.users (id, email) values ($1, 'bert@lohn.test')", [KONTO]);
  await db.query("insert into public.profiles (id, email, role) values ($1, 'bert@lohn.test', 'mitarbeiter')", [KONTO]);
  await db.query("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [KONTO, MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'Baustelle Muster')", [BAU]);
  const wa = {};
  for (const w of Object.values(WOCHEN)) {
    await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + w.tag, JSON.stringify(packWeek(woche(w)))]);
    const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
      values ($1, $2, '07:00', '15:00', $3) returning id`, [BAU, w.datum, `plan:${w.tag}:b0:t0`]);
    await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s.rows[0].id, MA]);
    wa[wKey(w.tag, NAME)] = ENVOI;
  }
  await db.query("insert into public.app_state (key, value) values ('state:wa', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(wa)]);
  await db.query("insert into public.app_state (key, value) values ('state:monatsabschluss', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" } })]);
  return db;
}
async function alsMa(db, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const zid = async (db, w) => (await db.query(`select z.id from public.zuweisungen z join public.schichten s on s.id = z.schicht_id
  where s.source_key = $1`, [`plan:${WOCHEN[w].tag}:b0:t0`])).rows[0].id;
const zeile = async (db, w) => (await db.query(`select z.status::text, z.bestaetigte_version, z.ablehnungsgrund from public.zuweisungen z
  where z.id = $1`, [await zid(db, w)])).rows[0];
//  Un geste du MA dans une transaction annulée : « ok » + la ligne, ou le code d'erreur.
async function geste(db, sql, args) {
  await db.exec("begin");
  try {
    const r = await alsMa(db, async () => {
      await db.exec("savepoint s");
      try { await db.query(sql, await args(db)); return "ok"; } catch (e) { await db.exec("rollback to savepoint s"); return e.code || String(e.message); }
    });
    return r === "ok" ? { r, okt: await zeile(db, "okt"), nov: await zeile(db, "nov") } : { r };
  } finally { await db.exec("rollback"); }
}
const GESTEN = {
  "schicht_bestaetigen Okt": ["select public.schicht_bestaetigen($1)", async (db) => [await zid(db, "okt")]],
  "schicht_bestaetigen Nov": ["select public.schicht_bestaetigen($1)", async (db) => [await zid(db, "nov")]],
  "schicht_ablehnen Okt": ["select public.schicht_ablehnen($1, 'krank')", async (db) => [await zid(db, "okt")]],
  "schicht_ablehnen Nov": ["select public.schicht_ablehnen($1, 'krank')", async (db) => [await zid(db, "nov")]],
  "woche_bestaetigen KW 42 (Okt)": ["select public.woche_bestaetigen(2026, 42)", async () => []],
  "woche_bestaetigen KW 46 (Nov)": ["select public.woche_bestaetigen(2026, 46)", async () => []],
};
const ZU = new Set(["schicht_bestaetigen Okt", "schicht_ablehnen Okt", "woche_bestaetigen KW 42 (Okt)"]);
async function matrix(db) { const o = {}; for (const [k, [sql, a]] of Object.entries(GESTEN)) o[k] = await geste(db, sql, a); return o; }
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);

let alt, neu;
beforeAll(async () => { alt = await welt(false); neu = await welt(true); }, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("5a · mois clos sur le chemin des RPC de Bestätigung (table zuweisungen)", () => {
  it("AVANT (monde SANS) : constat — le MA confirme ou refuse une Schicht d'octobre (clos) par la RPC", async () => {
    const m = await matrix(alt);
    expect(m["schicht_bestaetigen Okt"].r).toBe("ok");
    expect(m["schicht_bestaetigen Okt"].okt.status).toBe("bestaetigt");
    expect(m["schicht_ablehnen Okt"].okt.status).toBe("abgelehnt");
    expect(m["woche_bestaetigen KW 42 (Okt)"].okt.status).toBe("bestaetigt");
    expect(m["woche_bestaetigen KW 46 (Nov)"].nov.status).toBe("bestaetigt");
  }, 120000);
  it("AUS (défaut) : identique à aujourd'hui, geste par geste, ligne par ligne", async () => {
    expect(await matrix(neu)).toEqual(await matrix(alt));
  }, 120000);
  it("AN : octobre (clos) → 42501 et rien d'écrit ; novembre (ouvert) → comme aujourd'hui", async () => {
    const aus = await matrix(alt);
    await schalter(neu, true);
    try {
      const an = await matrix(neu);
      for (const k of Object.keys(GESTEN)) {
        if (ZU.has(k)) expect(an[k], k).toEqual({ r: "42501" });
        else expect(an[k], k).toEqual(aus[k]);
      }
    } finally { await schalter(neu, false); }
  }, 120000);
  it("AN : une Bestätigung d'octobre DÉJÀ présente, réécrite à l'identique, et la version de Schicht induite passent ; le mois rouvert passe", async () => {
    const z = await zid(neu, "okt");
    await neu.query("update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 1, antwort_am = '2026-10-12T06:00:00Z' where id = $1", [z]);
    await schalter(neu, true);
    try {
      const gleich = await geste(neu, "update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 1, antwort_am = '2026-10-12T06:00:00Z' where id = $1", async () => [z]);
      expect(gleich.r).toBe("ok");
      const anders = await geste(neu, "update public.zuweisungen set status = 'abgelehnt', ablehnungsgrund = 'krank' where id = $1", async () => [z]);
      expect(anders.r).toBe("42501");
      await neu.exec("begin");
      try {   // une modification matérielle de la Schicht (sans claims : SQL de la dispo) incrémente aktuelle_schicht_version par déclencheur
        await neu.query("update public.schichten set bis = '16:00' where datum = '2026-10-12'");
      } finally { await neu.exec("rollback"); }
      await neu.exec("begin");
      try {
        await neu.query("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify({ "2026-10": { status: "offen" } })]);
        await alsMa(neu, async () => { await neu.query("select public.schicht_ablehnen($1, 'krank')", [z]); });
        expect((await zeile(neu, "okt")).status).toBe("abgelehnt");
      } finally { await neu.exec("rollback"); }
    } finally {
      await schalter(neu, false);
      await neu.query("update public.zuweisungen set status = 'offen', bestaetigte_version = null, antwort_am = null where id = $1", [z]);
    }
  }, 120000);
  //  R-a (M3) : l'écriture INDUITE sous claims de compte. presence_genehmigt_pruefen (déclencheur de presence) passe une
  //  Schicht VERTE en « pendeln » quand une absence est approuvée — c'est une Bestätigung qui change par induction.
  async function induit(db, { an }) {
    const z = await zid(db, "okt");
    await db.query("update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 1, antwort_am = '2026-10-12T06:00:00Z' where id = $1", [z]);
    if (an) await schalter(db, true);
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: "00000000-0000-4000-8000-0000000000c1", role: "authenticated" })]);
      await db.exec("savepoint s");
      let r;
      try {
        await db.query("insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ($1, 'urlaub', '2026-10-12', '2026-10-12', 'genehmigt')", [MA]);
        r = { r: "ok", status: (await zeile(db, "okt")).status };
      } catch (e) { await db.exec("rollback to savepoint s"); r = { r: e.code, msg: e.message }; }
      await db.exec("savepoint v");
      try {   // la version de Schicht induite (aktuelle_schicht_version) sous les mêmes claims : aucune colonne de Bestätigung
        await db.query("update public.schichten set bis = '16:00' where datum = '2026-10-12'");
        r.version = (await db.query("select aktuelle_schicht_version v from public.zuweisungen where id = $1", [z])).rows[0].v;
      } catch (e) { await db.exec("rollback to savepoint v"); r.version = e.code; }
      return r;
    } finally {
      await db.exec("rollback");
      if (an) await schalter(db, false);
      await db.query("update public.zuweisungen set status = 'offen', bestaetigte_version = null, antwort_am = null where id = $1", [z]);
    }
  }
  it("R-a · AVANT (monde SANS) : l'absence approuvée passe la Schicht verte d'octobre (clos) en « pendeln » par induction", async () => {
    expect(await induit(alt, { an: false })).toMatchObject({ r: "ok", status: "pendeln", version: 2 });
  }, 120000);
  it("R-a · AUS : identique ; AN : le passage induit est FERMÉ (42501, le mois nommé), la version de Schicht induite passe", async () => {
    expect(await induit(neu, { an: false })).toEqual(await induit(alt, { an: false }));
    const an = await induit(neu, { an: true });
    expect(an.r).toBe("42501");
    expect(an.msg).toMatch(/Monat 2026-10 ist abgeschlossen/);
    expect(an.version).toBe(2);
  }, 120000);
  it("R-a · ROUGE sans 20261118140500 (140000 = 69043e5814, D8 coupé) : sous AN, la même absence approuvée passait la Schicht d'octobre en « pendeln » — le trou que 140500 ferme", async () => {
    const db6904 = await welt(true, true);
    try {
      const sql140 = fs.readFileSync(path.join(MIG, DATEI), "utf8");
      expect(crypto.createHash("md5").update(sql140).digest("hex").slice(0, 12), "140000 = 69043e5814").toBe("2410fc1ec276");
      expect(sql140).toMatch(/if pg_trigger_depth\(\) > 1 then return new; end if;/);
      expect(fs.readFileSync(path.join(MIG, NEU), "utf8").replace(/--[^\n]*/g, "")).not.toMatch(/pg_trigger_depth/);
      expect((await db6904.query("select coalesce((select c.value ->> 'd8:ohne_zuweisungen' from public.app_config c where c.key = 'read_from'), 'absent') v")).rows[0].v).not.toBe("an");
      expect(await induit(db6904, { an: true })).toMatchObject({ r: "ok", status: "pendeln" });
    } finally { await db6904.close(); }
  }, 180000);
  //  R-c (M6) : une zuweisung DÉPLACÉE d'une Schicht à une autre (schicht_id change, rien d'autre), sous claims
  //  de compte. Le jour est lu sur la nouvelle ET sur l'ancienne Schicht : sortir d'un mois clos ou y entrer → 42501.
  async function verschieben(db, { von, nach, an }) {
    await db.exec("begin");
    try {
      if (an) await schalter(db, true);
      const ziel = (await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
        values ($1, $2, '07:00', '15:00', $3) returning id`, [BAU, nach, `plan:rc:${nach}`])).rows[0].id;
      const z = await zid(db, von);
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: "00000000-0000-4000-8000-0000000000c1", role: "authenticated" })]);
      await db.exec("savepoint s");
      try {
        await db.query("update public.zuweisungen set schicht_id = $1 where id = $2", [ziel, z]);
        return { r: "ok", datum: (await db.query("select s.datum::text d from public.zuweisungen z join public.schichten s on s.id = z.schicht_id where z.id = $1", [z])).rows[0].d };
      } catch (e) { await db.exec("rollback to savepoint s"); return { r: e.code, msg: e.message }; }
    } finally { await db.exec("rollback"); }
  }
  const WEGE = { "Okt (clos) → Nov (ouvert)": { von: "okt", nach: "2026-11-10" }, "Nov (ouvert) → Okt (clos)": { von: "nov", nach: "2026-10-13" },
    "Nov → Nov (ouvert, témoin)": { von: "nov", nach: "2026-11-10" } };
  it("R-c · AVANT (monde SANS) et AUS : la zuweisung se déplace dans les trois sens, identique", async () => {
    for (const [k, w] of Object.entries(WEGE)) {
      const a = await verschieben(alt, { ...w, an: false });
      expect(a, k).toEqual({ r: "ok", datum: w.nach });
      expect(await verschieben(neu, { ...w, an: false }), k).toEqual(a);
    }
  }, 120000);
  it("R-c · AN : sortir d'octobre (clos) vers novembre ou y entrer → 42501, octobre nommé ; novembre → novembre passe", async () => {
    for (const k of ["Okt (clos) → Nov (ouvert)", "Nov (ouvert) → Okt (clos)"]) {
      const r = await verschieben(neu, { ...WEGE[k], an: true });
      expect(r.r, k).toBe("42501");
      expect(r.msg, k).toMatch(/Monat 2026-10 ist abgeschlossen/);
    }
    expect(await verschieben(neu, { ...WEGE["Nov → Nov (ouvert, témoin)"], an: true })).toEqual({ r: "ok", datum: "2026-11-10" });
  }, 120000);
  it("rejouable : les deux migrations jouées deux fois de plus, même refus ; aucun DELETE", async () => {
    for (const f of [DATEI, NEU]) {
      const sql = fs.readFileSync(path.join(MIG, f), "utf8");
      expect(sql.replace(/--[^\n]*/g, ""), f).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b/i);
      await neu.exec(sql); await neu.exec(sql);
    }
    await schalter(neu, true);
    try {
      expect((await geste(neu, ...GESTEN["schicht_bestaetigen Okt"])).r).toBe("42501");
      expect((await induit(neu, { an: true })).r, "R-a après rejeu").toBe("42501");
    } finally { await schalter(neu, false); }
  }, 120000);
});
