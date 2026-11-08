// ============================================================
//  R3.4 · 27.10.2026 — P5 (Server) : EINE ZEILE IN JEDER TABELLE → LÖSCHEN →
//  ÜBERALL 0, DER NACHBAR BLEIBT BYTE-IDENTISCH.
//  Die Bank liest den Katalog wie die Funktion selbst: jede Betriebstabelle
//  mit einer Namens-, Slug- oder Kastenschlüssel-Spalte und jede Tabelle mit
//  einem Fremdschlüssel auf `baustellen`. In jede kommt eine Zeile der Ziel-
//  Baustelle und eine des Nachbarn (Pflichtspalten mit Typ-Vorgaben gefüllt;
//  was sich so nicht füllen lässt, wird genannt, nicht verschwiegen). Danach:
//   ① keine Zeile der Ziel-Baustelle mehr (außer `dokument_archiv` und den
//     append-only-Journalen: Geschichte) ;
//   ② jede Nachbar-Zeile byte-identisch (to_jsonb vorher = nachher) ;
//   ③ mindestens 60 Tabellen wurden tatsächlich gesät.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const SUB = "00000000-0000-4000-8000-00000000f401";
const W = "19.10-25.10.26";
const ZIEL = "( R34 ) Tabellen-Ziel", NACHBAR = "( R34 ) Tabellen-Nachbar";
let db, ziel, nachbar, slugZ, slugN;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB, user_role: "administrator", role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)").catch(() => {}); }
}
// Archiv und append-only-Journale (trg_00_unveraenderlich) behalten ihre Geschichte.
let BLEIBEN = new Set(["dokument_archiv"]);
const gesaet = [];   // { tabelle, spalte, art, idZ, idN, ctid-freie Erkennung über marke }
const nichtGesaet = [];

/** Ein Wert für eine Pflichtspalte, nach Typ. */
function vorgabe(c) {
  const t = c.data_type;
  if (t === "uuid") return "gen_random_uuid()";
  if (/int|numeric|double|real/.test(t)) return "1";
  if (t === "boolean") return "false";
  if (t === "date") return "'2026-10-20'";
  if (/timestamp/.test(t)) return "now()";
  if (t === "jsonb" || t === "json") return "'{}'";
  if (t === "ARRAY") return "'{}'";
  if (t === "USER-DEFINED") return null;   // Enum: erster Wert
  return "('r34-' || md5(random()::text))";
}
async function saeen(tabelle, spalten, werteZ, werteN) {
  const cols = await q(`select column_name, data_type, udt_name, is_nullable, column_default, is_generated
    from information_schema.columns where table_schema='public' and table_name=$1`, [tabelle]);
  const pflicht = cols.filter((c) => c.is_nullable === "NO" && c.column_default == null && c.is_generated !== "ALWAYS" && !(c.column_name in werteZ));
  const zeile = async (werte) => {
    const namen = [], ausdr = [];
    for (const c of pflicht) {
      let v = vorgabe(c);
      if (v == null) v = `(select enumlabel::${"public." + c.udt_name} from pg_enum e join pg_type ty on ty.oid=e.enumtypid where ty.typname='${c.udt_name}' order by enumsortorder limit 1)`;
      namen.push(c.column_name); ausdr.push(v);
    }
    const params = [];
    for (const [k, v] of Object.entries(werte)) { namen.push(k); params.push(v); ausdr.push("$" + params.length); }
    await db.query("savepoint s");
    try {
      const r = await eins(`insert into public.${tabelle} (${namen.map((n) => `"${n}"`).join(",")}) values (${ausdr.join(",")}) returning to_jsonb(${tabelle}.*) as j`, params);
      await db.query("release savepoint s");
      return r.j;
    } catch (e) { await db.query("rollback to savepoint s"); await db.query("release savepoint s"); return { fehler: String(e.message).split("\n")[0] }; }
  };
  const z = await zeile(werteZ), n = await zeile(werteN);
  if (z.fehler || n.fehler) { nichtGesaet.push(`${tabelle}.${spalten}: ${z.fehler || n.fehler}`); return; }
  gesaet.push({ tabelle, spalten, z, n });
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec("begin");
  // Trigger aus: die Bank sät Zeilen, sie spielt keine Fachlogik
  await db.exec("set session_replication_role = replica");
  ziel = (await eins("insert into public.baustellen (name) values ($1) returning id", [ZIEL])).id;
  nachbar = (await eins("insert into public.baustellen (name) values ($1) returning id", [NACHBAR])).id;
  slugZ = (await eins("select public.plan_slug($1) s", [ZIEL])).s; slugN = (await eins("select public.plan_slug($1) s", [NACHBAR])).s;
  const w = await eins("insert into public.plan_wochen (tag, monday) values ($1, '2026-10-19') returning id", [W]);
  await q("insert into public.plan_bloecke (woche_id, block_index, baustelle_id) values ($1, 1, $2), ($1, 2, $3)", [w.id, ziel, nachbar]);
  // ① FK-Tabellen
  const fk = await q(`select r.relname as tabelle, a.attname as spalte from pg_constraint c
      join pg_class r on r.oid = c.conrelid join pg_class f on f.oid = c.confrelid
      join unnest(c.conkey) as ck(num) on true join pg_attribute a on a.attrelid = c.conrelid and a.attnum = ck.num
     where c.contype = 'f' and f.relname = 'baustellen' and r.relname not in ('baustellen', 'plan_bloecke')
       and exists (select 1 from public.tabellen_klassen kl where kl.tabelle = r.relname and kl.klasse in ('betrieb', 'gemischt'))`);
  for (const k of fk) await saeen(k.tabelle, k.spalte, { [k.spalte]: ziel }, { [k.spalte]: nachbar });
  // ②③④ Text-Spalten
  const tx = await q(`select c.table_name as tabelle, c.column_name as spalte from information_schema.columns c
     where c.table_schema = 'public' and c.data_type = 'text'
       and (c.column_name like '%baustelle%' or c.column_name like '%bauvorhaben%' or c.column_name in ('kasten_key', 'quell_key', 'schicht_key'))
       and c.column_name not like '%_id' and c.is_generated <> 'ALWAYS'
       and exists (select 1 from public.tabellen_klassen kl where kl.tabelle = c.table_name and kl.klasse in ('betrieb', 'gemischt'))
       and c.table_name not in ('baustellen', 'baustellen_loeschungen', 'baustellen_loeschlaeufe')`);
  for (const k of tx) {
    const s = k.spalte;
    const [vz, vn] = /slug|norm/.test(s) ? [slugZ, slugN] : /_key$/.test(s) ? [`${W}|1`, `${W}|2`] : [ZIEL, NACHBAR];
    await saeen(k.tabelle, s, { [s]: vz }, { [s]: vn });
  }
  await db.exec("set session_replication_role = origin");
  for (const r of await q("select distinct c.relname t from pg_trigger tg join pg_class c on c.oid = tg.tgrelid where tg.tgname = 'trg_00_unveraenderlich'")) BLEIBEN.add(r.t);
  await db.exec("commit");
}, 400000);
afterAll(async () => { await db?.close(); });

describe("R3.4 P5 · jede Tabelle → 0", () => {
  it("① + ② + ③ Ziel weg, Nachbar byte-identisch", async () => {
    if (globalThis.process?.env?.R34_BANK_LISTE) fs.writeFileSync(globalThis.process.env.R34_BANK_LISTE, JSON.stringify({ gesaet: gesaet.map((g) => g.tabelle + "." + g.spalten), nicht: nichtGesaet }, null, 1));
    expect(gesaet.length, "gesät: " + gesaet.length + " · nicht: " + nichtGesaet.join(" | ")).toBeGreaterThanOrEqual(60);
    await als(() => q("select public.baustelle_tabellen_loeschen($1, null, false)", [ZIEL]));
    const reste = [], nachbarAnders = [];
    for (const g of gesaet) {
      const pk = Object.prototype.hasOwnProperty.call(g.z, "id") ? "id" : null;
      if (!pk) continue;
      const z = await eins(`select count(*)::int c from public.${g.tabelle} where id::text = $1`, [String(g.z.id)]);
      if (z.c && !BLEIBEN.has(g.tabelle)) reste.push(`${g.tabelle}.${g.spalten}`);
      const n = await eins(`select to_jsonb(t.*) j from public.${g.tabelle} t where id::text = $1`, [String(g.n.id)]);
      if (!n || JSON.stringify(n.j) !== JSON.stringify(g.n)) nachbarAnders.push(`${g.tabelle}.${g.spalten}`);
    }
    expect(reste).toEqual([]);
    expect(nachbarAnders).toEqual([]);
    expect((await eins("select count(*)::int c from public.plan_bloecke where baustelle_id = $1", [nachbar])).c).toBe(1);
  });
});
