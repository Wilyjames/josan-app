#!/usr/bin/env node
// ============================================================
//  27.10.2026 · R3.2 — LE BANC DE LA RECHERCHE DANS L'ARCHIVE, AVANT / APRÈS
//  20261029150000 (marques au lieu de la regex).
//
//  Une base PGlite, toutes les migrations ; une archive de taille Prod
//  (relevé du 21.10 : 216 lignes, 13 Mo ; ici 300 tranches de ≈ 45 Ko et
//  l'ancienne clé de 3,5 Mo), rôle authenticated (master), RLS active :
//    AVANT = la requête de PostgREST d'avant (`like` + `value ~ jetons`) ;
//    APRÈS = app_state_praefix_marken (la même famille, les tranches marquées).
//  Deux lectures, comme la marque de rectification : [R], puis [R] + 40 ids.
//  Et le prix à l'écriture d'une tranche (le déclencheur des marques).
//  PGlite, un seul cœur : les rapports comptent, pas l'absolu.
//  FORM=staging : la forme relevée sur Staging le 27.10 (34 lignes, 14,3 Mo,
//  la plus grosse 4,8 Mo, l'ancienne clé 3,6 Mo ; une ligne rendue par appel).
//    node scripts/w4/archiv-suche-bank.mjs   |   FORM=staging node scripts/w4/archiv-suche-bank.mjs
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, ohneSupabaseExtension, VORHER } from "../lib/migrations-bootstrap.mjs";

const MIG = path.join(process.cwd(), "supabase", "migrations");
const MASTER = "00000000-0000-4000-8000-0000000b0002";
const P = "state:eventlog_archiv";
const R = "eintrag_richtiggestellt";

function liste() {
  return fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
}
let n = 0;
const eintrag = () => { n += 1; return { id: `ev-${n}`, aktion: n % 4999 ? "schicht_geaendert" : R, akteur: "Probe Person", rolle: "dispo",
  domaene: "planung", ref: n % 4999 ? { schicht: `s-${n}` } : { korrigiert: `ev-${n - 50}` }, details: { text: "x".repeat(170) },
  ts: "2026-10-01T08:00:00Z" }; };
const scheibe = (k, m = 150) => Array.from({ length: m }, eintrag);
const STAGING = process.env.FORM === "staging";

const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(SUPABASE_DEKOR);
for (const f of liste()) await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8"))));
await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", "seed.sql"), "utf8")));
await db.exec(`grant usage on schema public to authenticated, anon;
  grant select, insert, update, delete on all tables in schema public to authenticated;`);
await db.query("insert into auth.users (id, email) values ($1, 'master@archiv.test')", [MASTER]);
await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'master@archiv.test', 'dispo', 'master')", [MASTER]);
let v = 100;
const schreiben = (key, wert) => { v += 1; return db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const zeit = async (fn, k = 3) => { const t0 = performance.now(); for (let i = 0; i < k; i++) await fn(); return (performance.now() - t0) / k; };
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); }
}

const keys = Array.from({ length: STAGING ? 32 : 300 }, (_, t) => `${P}_tag_2026-${String(7 + Math.floor(t / 28 / 24)).padStart(2, "0")}-${String(1 + (Math.floor(t / 24) % 28)).padStart(2, "0")}__${String(t % 24).padStart(2, "0")}`);
// Staging : 32 tranches de ≈ 190 Ko, une de 4,8 Mo, l'ancienne clé 3,6 Mo
for (const k of keys) await schreiben(k, scheibe(k, STAGING ? 600 : 150));
if (STAGING) await schreiben(`${P}_tag_2026-10-27`, scheibe(null, 15000));
await schreiben(P, Array.from({ length: 11000 }, eintrag));
const bytes = (await db.query(`select count(*)::int n, sum(octet_length(value))::bigint b from public.app_state where key like '${P}%'`)).rows[0];
const ids = Array.from({ length: 40 }, (_, i) => `ev-${1 + i * 997}`);

const r = { form: STAGING ? "staging" : "prod-21.10", tranchen: bytes.n, mo: (Number(bytes.b) / 1e6).toFixed(1) };
for (const [name, jetons] of [["R", [R]], ["R+40ids", [R, ...ids]]]) {
  let a, b;
  r[`vorher_${name}_ms`] = await als(() => zeit(async () => { a = (await db.query(`select key, value from public.app_state
     where key like $1 and value ~ $2 order by key limit 20000`, [P + "%", jetons.join("|")])).rows; }));
  r[`nachher_${name}_ms`] = await als(() => zeit(async () => { b = (await db.query(
    "select key, value from public.app_state_praefix_marken($1, $2::text[], null, 20000)", [P, jetons])).rows; }));
  r[`vorher_${name}_zeilen`] = a.length;
  r[`nachher_${name}_zeilen`] = b.length;
}
// le prix d'une écriture de tranche : avec / sans le déclencheur
const k0 = keys[keys.length - 1];
r.schreiben_tranche_mit_marken_ms = await zeit(() => schreiben(k0, scheibe(k0)), 5);
await db.exec("alter table public.app_state disable trigger trg_97_archiv_marken");
r.schreiben_tranche_ohne_marken_ms = await zeit(() => schreiben(k0, scheibe(k0)), 5);
await db.exec("alter table public.app_state enable trigger trg_97_archiv_marken");
await db.close();
for (const [k, x] of Object.entries(r)) console.log(k.padEnd(34), typeof x === "number" ? x.toFixed(1) : x);
