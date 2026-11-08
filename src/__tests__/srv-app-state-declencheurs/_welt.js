// ============================================================
//  SRV-APP-STATE-DECLENCHEURS (LAUF 4, point 9 de lenteur) — le décor du banc.
//  Une base PGlite jouée de bout en bout SANS 20261107100000 (le monde d'avant),
//  puis des copies (clone) : AVANT tel quel, APRÈS = AVANT + la migration (ou un
//  mutant). Sur chaque copie, le même jeu d'écritures représentatif ; on relève
//  pour chaque écriture son issue, le nombre d'appels de chaque fonction de
//  déclencheur de app_state (pg_stat_user_functions, track_functions = 'pl'), et
//  à la fin l'empreinte de toutes les tables publiques.
// ============================================================
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { baseAufbauen, U, STAMMDATEN, setzen, schreiben } from "../w4/_ma-schreiben.js";

export const MIGRATION = "20261107100000_srv_app_state_ausloeser_nur_wenn_noetig.sql";
export const MIGRATION_SQL = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIGRATION), "utf8");

// Les fonctions dont la WHEN change, et quand leur appel est UTILE (la 1re sortie
// de leur corps n'est pas prise). Toutes les autres fonctions : mêmes appels qu'avant.
const STAMM = ["app:stammdaten", "demo:app:stammdaten"];
export const NUETZLICH = {
  app_state_override_uebernehmen: (o) => STAMM.includes(o.key),
  app_state_schreibrechte_garde: (o) => STAMM.includes(o.key),
  app_state_dokumentregel_wache: (o) => o.key === "app:stammdaten",
  app_state_ma_tausch_garde: (o) => ["state:sonstige_antraege", "demo:state:sonstige_antraege"].includes(o.key),
  app_state_ist_pruefung_garde: (o) => ["state:ist", "demo:state:ist"].includes(o.key),
  app_state_material_code_garde: (o) => ["state:material", "demo:state:material"].includes(o.key),
  app_state_ma_eigene_garde: (o) => o.jwt === "auth",
  app_state_teilrecht_garde: (o) => o.jwt === "auth",
  app_state_feldprojektion_garde: (o) => o.jwt === "auth",
  schreib_quittung_setzen: (o) => !!o.kopf,
};

export async function vorlage() {
  return baseAufbauen({ ohne: [MIGRATION] });
}

export async function kopie(vorl, sql = null) {
  const db = await vorl.clone();
  if (sql) { await db.exec(sql); }
  await db.exec("set track_functions = 'pl'; set stats_fetch_consistency = 'none'");
  return db;
}

const INTENT = "6f1c2a7e-0b4d-4c1e-9a55-3d2e8f7a1b90";

async function mitSitzung(db, o, fn) {
  if (o.jwt === "service") {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]);
    await db.exec("set role service_role");
  }
  if (o.kopf) await db.query("select set_config('request.headers', $1, false)", [JSON.stringify({ "x-schreib-intent": INTENT })]);
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.query("select set_config('request.headers', '', false)");
  }
}

// L'écrivain « auth » passe par schreiben() (porte REST simulée, rôle authenticated,
// claims posés par le décor W4). « kopf » : l'en-tête x-schreib-intent de la quittance.
// Le décor W4 remet les claims à '' en sortant : on pose l'en-tête dans la même session.
async function eineSchreibung(db, o) {
  if (o.jwt === "auth") {
    if (o.kopf) await db.query("select set_config('request.headers', $1, false)", [JSON.stringify({ "x-schreib-intent": INTENT })]);
    try { return await schreiben(db, o.wer, o.key, o.wert); } finally {
      await db.query("select set_config('request.headers', '', false)");
    }
  }
  return mitSitzung(db, o, async () => {
    try {
      if (o.loeschen) await db.query("delete from public.app_state where key = $1", [o.key]);
      else await setzen(db, o.key, o.wert);
      return { ok: true };
    } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
  });
}

const INV = (dup) => ({ inventar: [{ id: "a1", qrKennung: "ABC123" }, { id: "a2", qrKennung: dup ? "ABC123" : "XYZ789" }] });
const STAMM_MIT = (extra) => ({ ...STAMMDATEN, ...extra });

// Le jeu d'écritures : chaque clé gardée avec et sans demo:, chaque identité
// (sans JWT, service_role, Dispo, MA), avec et sans en-tête, des refus attendus.
export const SZENARIO = [
  { n: "msgs-ohne-jwt", jwt: "none", key: "state:msgs", wert: [{ id: "m1", t: "a" }] },
  { n: "msgs-ohne-jwt-2", jwt: "none", key: "state:msgs", wert: [{ id: "m1", t: "a" }, { id: "m2", t: "b" }] },
  { n: "msgs-service", jwt: "service", key: "state:msgs", wert: [{ id: "m1", t: "a" }, { id: "m2", t: "b" }, { id: "m3" }] },
  { n: "msgs-dispo", jwt: "auth", wer: "dispo", key: "state:msgs", wert: [{ id: "m1", t: "a" }, { id: "m2", t: "b" }, { id: "m3" }, { id: "m4" }] },
  { n: "msgs-dispo-quittung", jwt: "auth", wer: "dispo", kopf: true, key: "state:msgs", wert: [{ id: "m1" }, { id: "m2" }, { id: "m3" }, { id: "m4" }, { id: "m5" }] },
  { n: "msgs-service-quittung", jwt: "service", kopf: true, key: "state:msgs", wert: [{ id: "m1" }] },
  { n: "stamm-service-rechte", jwt: "none", key: "app:stammdaten", wert: STAMM_MIT({ schreibrechte: { plan: ["einsatzleiter"], lohn: ["chefin"] } }) },
  { n: "stamm-demo-service-rechte", jwt: "none", key: "demo:app:stammdaten", wert: STAMM_MIT({ schreibrechte: { kraftstoff: ["kraftstoff"] } }) },
  { n: "stamm-dispo-rechte", jwt: "auth", wer: "dispo", key: "app:stammdaten", wert: STAMM_MIT({ schreibrechte: { plan: [] } }) },
  { n: "stamm-demo-dispo-rechte", jwt: "auth", wer: "dispo", key: "demo:app:stammdaten", wert: STAMM_MIT({ schreibrechte: {} }) },
  { n: "stamm-dispo-regel", jwt: "auth", wer: "dispo", key: "app:stammdaten", wert: STAMM_MIT({ schreibrechte: { plan: ["einsatzleiter"], lohn: ["chefin"] }, dokumentRegel: "streng" }) },
  { n: "stamm-dispo-firma", jwt: "auth", wer: "dispo", key: "app:stammdaten", wert: STAMM_MIT({ schreibrechte: { plan: ["einsatzleiter"], lohn: ["chefin"] }, firma: "Josan GmbH" }) },
  { n: "stamm-anna", jwt: "auth", wer: "anna", key: "app:stammdaten", wert: STAMM_MIT({ firma: "Anna" }) },
  { n: "material-dup", jwt: "none", key: "state:material", wert: INV(true) },
  { n: "material-ok", jwt: "none", key: "state:material", wert: INV(false) },
  { n: "material-dup-dispo", jwt: "auth", wer: "dispo", key: "state:material", wert: INV(true) },
  { n: "material-demo-dup", jwt: "none", key: "demo:state:material", wert: INV(true) },
  { n: "ist-service", jwt: "none", key: "state:ist", wert: { "anna-a|2026-11-02": { st: "offen", von: "07:00" } } },
  { n: "ist-dispo-meldung", jwt: "auth", wer: "dispo", key: "state:ist", wert: { "anna-a|2026-11-02": { st: "offen", von: "07:00", meldung: "x" } } },
  { n: "ist-demo-service", jwt: "none", key: "demo:state:ist", wert: { "k": { st: "offen" } } },
  { n: "ist-demo-dispo-meldung", jwt: "auth", wer: "dispo", key: "demo:state:ist", wert: { "k": { st: "offen", meldung: "y" } } },
  { n: "ist-anna-ok", jwt: "auth", wer: "anna", key: "state:ist", wert: { "anna-a|2026-11-02": { st: "ok", von: "07:00" } } },
  { n: "sonst-service", jwt: "none", key: "state:sonstige_antraege", wert: { antraege: [{ id: "t1", typ: "tausch", maId: "anna-a", schichtRef: { woche: "2026-W46", key: "s1" } }], checkins: [] } },
  { n: "sonst-anna-tausch", jwt: "auth", wer: "anna", key: "state:sonstige_antraege", wert: { antraege: [{ id: "t1", typ: "tausch", maId: "anna-a", schichtRef: { woche: "2026-W46", key: "s1" } }, { id: "t2", typ: "tausch", maId: "anna-a", schichtRef: { woche: "2026-W46", key: "s1" } }], checkins: [] } },
  { n: "sonst-demo-dispo", jwt: "auth", wer: "dispo", key: "demo:state:sonstige_antraege", wert: { antraege: [], checkins: [] } },
  { n: "fuelreq-service", jwt: "service", key: "state:fuelreq", wert: { belege: [], transaktionen: [] } },
  { n: "fuelreq-dispo", jwt: "auth", wer: "dispo", key: "state:fuelreq", wert: { belege: [{ id: "b1" }], transaktionen: [] } },
  { n: "qualis-dispo", jwt: "auth", wer: "dispo", key: "state:qualis", wert: [{ id: "q1" }] },
  { n: "qualis-ohne-jwt", jwt: "none", key: "state:qualis", wert: [{ id: "q1" }, { id: "q2" }] },
  { n: "conf2-anna", jwt: "auth", wer: "anna", key: "state:conf2", wert: { "2026-W46": { schichten: {} } } },
  { n: "conf2-dispo", jwt: "auth", wer: "dispo", key: "state:conf2", wert: { "2026-W46": { schichten: {} } } },
  { n: "anna-fremd", jwt: "auth", wer: "anna", key: "state:lohnsaetze", wert: { x: 1 } },
  { n: "projekte-service", jwt: "none", key: "state:projekte", wert: [{ id: "p1" }, { id: "p2" }] },
  { n: "projekte-weg-service", jwt: "none", key: "state:projekte", wert: [{ id: "p1" }] },
  { n: "projekte-gleich-service", jwt: "none", key: "state:projekte", wert: [{ id: "p1" }] },
  { n: "projekte-weg-dispo", jwt: "auth", wer: "dispo", key: "state:projekte", wert: [] },
  { n: "chat-dispo", jwt: "auth", wer: "dispo", key: "chat:konv:k1", wert: { messages: [{ id: "c1" }] } },
  { n: "plan-dispo", jwt: "auth", wer: "dispo", key: "plan:week:2026-W46", wert: { schichten: {} } },
  { n: "msgs-loeschen", jwt: "none", key: "state:msgs", loeschen: true },
  { n: "projekte-loeschen", jwt: "none", key: "state:projekte", loeschen: true },
];

async function appelle(db, funktionen) {
  await db.query("select pg_stat_force_next_flush()");
  await db.query("select 1");
  const r = await db.query("select funcname, calls from pg_stat_user_functions where schemaname = 'public' and funcname = any($1)", [funktionen]);
  const m = Object.fromEntries(funktionen.map((f) => [f, 0]));
  for (const x of r.rows) m[x.funcname] = Number(x.calls);
  return m;
}

export async function ausloeserFunktionen(db) {
  const r = await db.query(`select distinct p.proname from pg_trigger t join pg_proc p on p.oid = t.tgfoid
                             where t.tgrelid = 'public.app_state'::regclass and not t.tgisinternal order by 1`);
  return r.rows.map((x) => x.proname);
}

// Empreinte de chaque table publique, sans ce qui dépend de l'horloge ou du hasard
// (horodatages, uuid tirés, séquences).
export async function abdruck(db) {
  const spalten = (await db.query(`
    select c.table_name t, array_agg(c.column_name::text order by c.ordinal_position) weg
      from information_schema.columns c join information_schema.tables x
        on x.table_schema = c.table_schema and x.table_name = c.table_name and x.table_type = 'BASE TABLE'
     where c.table_schema = 'public'
       and (c.data_type like 'timestamp%' or c.data_type = 'date' and c.column_default is not null
            or coalesce(c.column_default, '') ~ '(gen_random_uuid|nextval|now\\(\\)|uuid_generate|clock_timestamp|txid)'
            or c.is_identity = 'YES')
     group by 1`)).rows;
  const ohne = Object.fromEntries(spalten.map((s) => [s.t, s.weg]));
  const tabellen = (await db.query(`select table_name t from information_schema.tables
                                     where table_schema = 'public' and table_type = 'BASE TABLE' order by 1`)).rows.map((x) => x.t);
  const aus = {};
  for (const t of tabellen) {
    const r = await db.query(
      `select count(*)::int n, md5(coalesce(string_agg(z, '|' order by z), '')) h
         from (select (to_jsonb(x) - $1::text[])::text z from public.${'"' + t.replace(/"/g, '""') + '"'} x) y`, [ohne[t] || []]);
    aus[t] = `${r.rows[0].n}:${r.rows[0].h}`;
  }
  return aus;
}

export async function spielen(db) {
  const funktionen = await ausloeserFunktionen(db);
  const schritte = [];
  let vor = await appelle(db, funktionen);
  for (const o of SZENARIO) {
    const ausgang = await eineSchreibung(db, o);
    const nach = await appelle(db, funktionen);
    const aufrufe = {};
    for (const f of funktionen) aufrufe[f] = nach[f] - vor[f];
    schritte.push({ n: o.n, op: o, ausgang: ausgang.ok ? "ok" : `${ausgang.code}:${ausgang.message}`, aufrufe });
    vor = nach;
  }
  return { schritte, abdruck: await abdruck(db) };
}

export async function ausloeserDefs(db) {
  const r = await db.query(`select tgname, pg_get_triggerdef(oid) d from pg_trigger
                             where tgrelid = 'public.app_state'::regclass and not tgisinternal order by 1`);
  return r.rows;
}

export { U };
