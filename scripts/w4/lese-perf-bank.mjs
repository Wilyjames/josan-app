#!/usr/bin/env node
// ============================================================
//  27.10.2026 · W4 « Lese-Umstellung » — LE BANC DE COÛT, AVANT / APRÈS
//  20261027110500 (forme tenue seulement en lecture tables, porte allégée).
//
//  Deux bases PGlite, mêmes données de taille Staging (mesurée le 27.10 :
//  state:dokumente 8,7 Mo / 982 documents, state:msgs 65 Ko, 85 clés geo:) :
//    AVANT = toutes les migrations sauf 20261027110500 ;
//    APRÈS = toutes.
//  Mesure, en ms (PGlite, un seul cœur : les rapports comptent, pas l'absolu) :
//    · une écriture de state:dokumente, domaine LU AU KV (miroir allumé) ;
//    · la même, domaine en tables ;
//    · la porte, une clé, en tables : qualis, msgs, dokumente ; 40 clés geo: en un appel.
//  Lecture seule hors PGlite : rien ne sort de la machine.
//    node scripts/w4/lese-perf-bank.mjs
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, ohneSupabaseExtension, VORHER } from "../lib/migrations-bootstrap.mjs";

const MIG = path.join(process.cwd(), "supabase", "migrations");
const PERF = "20261027110500";
const MASTER = "00000000-0000-4000-8000-0000000b0001";

function liste() {
  return fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
}

const fueller = (n) => "x".repeat(n);
function dokumente(n = 982) {
  return Array.from({ length: n }, (_, i) => ({
    id: `dok-${i}`, nummer: `R-2026-${String(i).padStart(5, "0")}`, typ: i % 3 ? "rechnung" : "angebot",
    kunde: `Kunde ${i % 40}`, datum: "2026-10-01", status: "erstellt",
    positionen: Array.from({ length: 12 }, (_, j) => ({ pos: j, text: fueller(560), menge: j, preis: 12.5 })),
  }));
}
function msgs(n = 160) {
  return Array.from({ length: n }, (_, i) => ({ id: `m-${i}`, von: `ma-${i % 9}`, an: "dispo", text: fueller(360), ts: "2026-10-27T08:00:00Z" }));
}

async function bauen(mitPerf) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  for (const f of liste()) {
    if (!mitPerf && f.startsWith(PERF)) continue;
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8"))));
  }
  await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", "seed.sql"), "utf8")));
  await db.exec(`grant usage on schema public to authenticated, anon;
    grant select, insert, update, delete on all tables in schema public to authenticated;`);
  await db.query("insert into auth.users (id, email) values ($1, 'master@perf.test')", [MASTER]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'master@perf.test', 'dispo', 'master')", [MASTER]);
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an","msgs":"an","qualis":"an","geo":"an"}'::jsonb)
                  on conflict (key) do update set value = excluded.value`);
  return db;
}
let v = 100;
const schreiben = (db, key, wert) => { v += 1; return db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const modus = (db, karte) => db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte)]);
async function zeit(fn, n = 1) {
  const t0 = performance.now();
  for (let i = 0; i < n; i++) await fn();
  return (performance.now() - t0) / n;
}
async function tuer(db, keys) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query("select key, quelle, abweichung, octet_length(value) b from public.kv_tabellen_lesen($1::text[])", [keys])).rows; }
  finally { await db.exec("reset role"); }
}

async function messen(mitPerf) {
  const db = await bauen(mitPerf);
  const D = dokumente();
  const geo = Array.from({ length: 40 }, (_, i) => `geo:perf-${i}`);
  await modus(db, {});
  await schreiben(db, "state:dokumente", D);
  await schreiben(db, "state:msgs", msgs());
  await schreiben(db, "state:qualis", [{ id: "q1", maId: "ma1", name: "SAKRA" }]);
  for (const k of geo) await schreiben(db, k, { lat: 49.4, lon: 8.6 });
  const r = { bytes_dokumente: JSON.stringify(D).length };
  // écriture, domaine lu au KV (miroir allumé) : une pièce change
  r.schreiben_dokumente_kv_ms = await zeit(() => schreiben(db, "state:dokumente", D.map((d, i) => (i === 7 ? { ...d, status: "versandt" + v } : d))), 2);
  r.schreiben_msgs_kv_ms = await zeit(() => schreiben(db, "state:msgs", msgs(160 + (v % 3))), 3);
  // lecture tables (forme posée comme le fait la bascule)
  await modus(db, { "kvs:dokumente": "tables", "kvs:msgs": "tables", "kvs:qualis": "tables", "kvs:geo": "tables" });
  for (const d of ["dokumente", "msgs", "qualis", "geo"]) await db.query("select public.kv_lese_paritaet($1, true)", [d]);
  r.schreiben_dokumente_tables_ms = await zeit(() => schreiben(db, "state:dokumente", D.map((d, i) => (i === 9 ? { ...d, status: "bezahlt" + v } : d))), 2);
  r.schreiben_msgs_tables_ms = await zeit(() => schreiben(db, "state:msgs", msgs(160 + (v % 3))), 3);
  for (const k of ["state:qualis", "state:msgs", "state:dokumente"]) {
    let z;
    r[`tuer_${k}_ms`] = await zeit(async () => { [z] = await tuer(db, [k]); }, 3);
    r[`tuer_${k}_quelle`] = `${z.quelle}${z.abweichung ? "/" + z.abweichung : ""}`;
  }
  r.tuer_40_geo_ein_aufruf_ms = await zeit(() => tuer(db, geo), 3);
  await db.close();
  return r;
}

const vorher = await messen(false);
const nachher = await messen(true);
console.log("Messung".padEnd(34), "vorher".padStart(12), "nachher".padStart(12));
for (const k of Object.keys(vorher)) {
  const f = (x) => (typeof x === "number" ? x.toFixed(1) : String(x));
  console.log(k.padEnd(34), f(vorher[k]).padStart(12), f(nachher[k]).padStart(12));
}
