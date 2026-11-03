// ============================================================
//  PERF 03.11.2026 · B — LA PUBLICATION supabase_realtime = CE QUE LE CLIENT
//  ÉCOUTE (migration 20261103120300).
//
//   ① la liste gardée par la migration (balises PERF-0311-GEHOERT) est
//     EXACTEMENT l'ensemble des tables que le code client écoute : chaque
//     `postgres_changes` du dépôt (hors bancs), avec sa table littérale ou
//     les clés de KARTE (realtimeTabellenKarte.js) pour tabellen_rt ;
//   ② la publication de Prod (61 tables, relevé du 03.11) rejouée sous
//     PGlite : après la migration, il reste exactement les tables écoutées
//     (celles qui existent), et pas une de plus ;
//   ③ rejouable : une seconde fois, rien ne bouge ; sans publication, rien ne
//     casse ; aucune table écoutée n'est retirée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, MIG, migrationsListe, spielen, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";
import { KARTE } from "../../data/realtimeTabellenKarte.js";

const DATEI = "20261103120300_perf_realtime_publikation.sql";
const SQL = () => ohneSupabaseExtension(fs.readFileSync(path.join(MIG, DATEI), "utf8"));
const PROD_03_11 = ["akten", "anschlag_kv_eintraege", "antraege_kv_eintraege", "app_state_signal", "ausgangsdokumente", "baustellen",
  "baustellen_kv_hinweise", "bestaetigung_kv_eintraege", "bestaetigung_kv_rueckmeldungen", "chat_kv_nachrichten", "dateien_kv_bleibend",
  "dateien_kv_eintraege", "dispo_profile", "dokumentationen", "dossiers", "durchfuehrung_kv_eintraege", "fahrgemeinschaft_kv_eintraege",
  "fahrzeug_anfragen", "fahrzeug_protokolle", "fahrzeug_zuordnungen", "fahrzeuge", "kanal_kv_eintraege", "kaskade_kv_eintraege", "kaskaden",
  "konversation_teilnehmer", "konversationen", "koordination_kv_eintraege", "kraftstoff_anfragen", "kraftstoff_kv_eintraege",
  "kraftstoff_lohnabzuege", "kraftstoff_nachrichten", "kraftstoff_rueckzahlungen", "kraftstoff_transaktionen", "leistungsnachweise",
  "ln_anfragen", "ln_klaerungen", "ln_kv_anfragen", "ln_kv_nachweise", "lohn_kv_eintraege", "lohnkosten_kv_perioden", "lohnsatz_kv_eintraege",
  "ma_kv_qualis", "material_kv_eintraege", "monatsabschluss_kv_eintraege", "nachrichten", "notation_kv_eintraege", "notifications",
  "plan_praesenz", "planung_kv_eintraege", "qm_kv_eintraege", "rechnung_kv_eintraege", "role_permissions", "sakra_kanal_nachrichten",
  "schichten", "sentinelle_konstate", "sentinelle_kv_eintraege", "statistik_kv_eintraege", "tankbelege", "unterkunft_kv_eintraege",
  "zeitbefunde", "zuweisungen"];

/** Les fichiers JS du client (src/, hors bancs). */
function clientDateien(dir = path.join(process.cwd(), "src"), aus = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") clientDateien(p, aus); }
    else if (/\.(jsx?|mjs|tsx?)$/.test(e.name) && !/\.test\./.test(e.name)) aus.push(p);
  }
  return aus;
}

/** Les tables écoutées : chaque `.on("postgres_changes", { … table: "x" })`, et KARTE pour la boucle de tabellen_rt. */
function gehoerteTabellen() {
  const t = new Set();
  let schleife = false;
  for (const f of clientDateien()) {
    const s = fs.readFileSync(f, "utf8");
    for (const m of s.matchAll(/\.on\(\s*["']postgres_changes["']\s*,\s*\{([^}]*)\}/g)) {
      const lit = m[1].match(/table:\s*["']([a-z0-9_]+)["']/);
      if (lit) t.add(lit[1]);
      else if (/table:\s*tabelle\b/.test(m[1]) && /Object\.keys\(KARTE\)/.test(s)) schleife = true;
      else throw new Error(`${f} : postgres_changes sans table lisible — le banc doit l'apprendre`);
    }
  }
  expect(schleife, "tabellen_rt (boucle sur KARTE) trouvé").toBe(true);
  for (const k of Object.keys(KARTE)) t.add(k);
  return [...t].sort();
}

function migrationsListeGehoert() {
  const s = fs.readFileSync(path.join(MIG, DATEI), "utf8");
  const block = s.slice(s.indexOf("PERF-0311-GEHOERT-ANFANG"), s.indexOf("PERF-0311-GEHOERT-ENDE"));
  return [...block.replace(/--[^\n]*/g, "").matchAll(/'([a-z0-9_]+)'/g)].map((m) => m[1]).sort();
}

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const publiziert = async () => (await q(
  "select tablename from pg_publication_tables where pubname = 'supabase_realtime' order by tablename")).map((z) => z.tablename);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((x) => x !== DATEI)) await spielen(db, f);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("PERF-0311 B · la publication garde ce que le client écoute", () => {
  it("① la liste de la migration = les tables écoutées par le code client", () => {
    const gehoert = gehoerteTabellen();
    expect(gehoert).toContain("app_state_signal");
    expect(gehoert).toContain("role_permissions");
    expect(migrationsListeGehoert()).toEqual(gehoert);
  });

  it("② la publication de Prod, rejouée : il reste exactement les tables écoutées", async () => {
    const da = (await q("select tablename from pg_tables where schemaname = 'public'")).map((z) => z.tablename);
    for (const t of PROD_03_11) {
      if (!da.includes(t)) continue;
      const drin = (await q("select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = $1", [t])).length;
      if (!drin) await db.exec(`alter publication supabase_realtime add table public.${t}`);
    }
    const vorher = await publiziert();
    expect(vorher.length, "la plupart des 61 tables de Prod existent sous PGlite").toBeGreaterThan(40);
    await db.exec(SQL());
    const nachher = await publiziert();
    const soll = gehoerteTabellen().filter((t) => da.includes(t));
    expect(nachher).toEqual(soll);
    // rien d'écouté n'a été retiré
    for (const t of soll) expect(vorher, t).toContain(t);
  });

  it("③ rejouable : une seconde fois rien ne bouge ; sans publication, rien ne casse", async () => {
    const avant = await publiziert();
    await db.exec(SQL());
    expect(await publiziert()).toEqual(avant);
    await db.exec("drop publication supabase_realtime");
    await db.exec(SQL());
    await db.exec("create publication supabase_realtime");
    for (const t of avant) await db.exec(`alter publication supabase_realtime add table public.${t}`);
    expect(await publiziert()).toEqual(avant);
  });
});
