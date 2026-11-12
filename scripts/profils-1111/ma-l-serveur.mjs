#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · M2.p-ma-l (11.11.2026) — LE SERVEUR DERRIÈRE LES ÉCRANS DU MITARBEITER.
//
//  1. Un tour d'app sans ralenti (tous les écrans de ma-l-sonde) : chaque requête Supabase est gardée brute.
//  2. Chaque requête DISTINCTE est rejouée contre le PGlite du banc (toutes les migrations, RLS du compte MA) :
//       · temps de base : 5 passages, médiane et pire ;
//       · index : rejouée avec `enable_seqscan = off` ; une table dont le compteur `seq_scan` monte quand même n'a
//         AUCUN index utilisable pour ce filtre/tri (le planificateur n'avait pas d'autre chemin) ;
//       · EXPLAIN des lectures de table (GET) ; `select *` ; lecture sans limite (pagination) ; lignes et octets rendus.
//  3. N+1 : même fonction ou même table appelée plusieurs fois sur un même écran.
//
//    TZ=UTC node scripts/profils-1111/ma-l-serveur.mjs --dist <dist> [--json <fichier>] [--volume 200]
//
//  --volume N : avant le rejeu, N lignes inventées de plus dans les tables que le MA lit et qui grossissent avec
//  l'usage (notifications, team_*, anträge …) ne sont PAS ajoutées par défaut : le monde du banc est petit, les temps
//  de base sont donc des planchers ; l'index, lui, se juge sans volume (enable_seqscan = off).
//  DONNÉES INVENTÉES. Local seulement. Sortie 0 = mesuré ; 2 = banc cassé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { arg, warten, median, pire, bancStarten, bauen, kontext, seite, bisNutzbar, ohneNamen, KONTO_MA, PASSWORT } from "./ma-l-banc.mjs";

const VARIANTE = arg("variante", "an") === "aus" ? "aus" : "an";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-ma-l-dist-" + VARIANTE)));
bauen(DIST, VARIANTE);
let banc;
try { banc = await bancStarten({ dist: DIST, rtt: 0, bw: 1e9, gonfle: process.argv.includes("--gonfle") }); } catch (e) { console.error("BANC CASSÉ : " + (e.stack || e)); process.exit(2); }
const { db } = banc;

// ---------- 1. le tour d'app ----------
const anker = (a) => `[data-anker="${a}"]`;
const tap = (page, sel, text = "") => page.evaluate(({ sel: s, text: t }) => { const el = [...document.querySelectorAll(s)].find((e) => e.offsetParent !== null && (!t || (e.innerText || "").includes(t))); if (el) el.click(); return !!el; }, { sel, text });
const TOUR = [["heute", [anker("ma-tab-heute")]], ["stunden", [anker("ma-tab-stunden")]], ["urlaub", [anker("ma-stunden-urlaub")]], ["team", [anker("ma-tab-chat")]],
  ["chat", ["button.mx-btn.glass", "Chat Disposition"]], ["team", [anker("ma-tab-chat")]], ["einreichen", [anker("ma-team-b1.antraege")]], ["team", [anker("ma-tab-chat")]], ["antraege", [anker("ma-team-b1.held-fuss")]],
  ["tank", [anker("ma-tab-tank")]], ["material", [anker("ma-tab-material")]], ["glocke", [anker("schale-glocke-knopf")]], ["menu", [anker("ma-kopf-menu")]], ["profil", [anker("ma-avatar")]],
  ["plan", [anker("ma-tab-plan")]], ["plan-woche", ["button[aria-label='Nächste Woche']"]], ["menu", [anker("ma-kopf-menu")]], ["suche", ["button.mx-row", "Suchen"]]];
banc.b.aufnahme = []; banc.b.ecran = "connexion";
try {
  const { ctx } = await kontext(banc, { sparen: true });
  const { page } = await seite(ctx, 1);
  await page.goto(banc.APP + "/"); await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.fill("input[type=email]", KONTO_MA.email); await page.fill("input[type=password]", PASSWORT);
  const ab = await page.evaluate(() => { const t = performance.now(); document.querySelector("form button[type=submit]").click(); return t; });
  await bisNutzbar(banc, page, { ab, bereit: () => !!document.querySelector(".maapp"), max: 90000 }); await banc.ruhe(2000);
  for (const [id, g] of TOUR) {
    await page.keyboard.press("Escape").catch(() => {}); await warten(100);
    if (g[0].includes("ma-tab-")) await page.evaluate(() => { for (const b of document.querySelectorAll("button.mx-x, button.nc-close, button.m-x, button[aria-label='Zurück']")) if (b.offsetParent !== null) b.click(); }).catch(() => {});
    banc.b.ecran = id; await tap(page, g[0], g[1] || ""); await warten(600); await banc.ruhe(1200, 15000);
  }
  if (await page.locator("input[role=combobox]").count()) { banc.b.ecran = "suche-tippen"; await page.locator("input[role=combobox]").first().pressSequentially("Karl", { delay: 40 }).catch(() => {}); await warten(800); await banc.ruhe(1200, 15000); }
  await ctx.close();
} catch (e) { console.error("BANC CASSÉ (tour) : " + (e.stack || e)); await banc.close(); process.exit(2); }
const brut = banc.b.aufnahme.filter((r) => /\/rest\/v1\//.test(r.url)); banc.b.aufnahme = null;
await banc.browser.close().catch(() => {});

// ---------- 2. le rejeu ----------
const cleVon = (r) => r.method + " " + r.url + " " + (r.body || "");
const distinct = new Map();
for (const r of brut) { const k = cleVon(r); if (!distinct.has(k)) distinct.set(k, { ...r, ecrans: new Set(), n: 0 }); const d = distinct.get(k); d.ecrans.add(r.ecran); d.n++; }
const ecrire = (r) => r.method !== "GET" && r.method !== "HEAD" && !/\/rpc\/[a-z_]*(lesen|_read|liste|stand|meine|schlank|suche|praefix)/.test(r.url);   // on ne rejoue pas une écriture
const statTabellen = async () => { await db.query("select pg_stat_clear_snapshot()").catch(() => {});
  return new Map((await db.query("select relname, coalesce(seq_scan,0)::int s, coalesce(seq_tup_read,0)::bigint t, coalesce(idx_scan,0)::int i from pg_stat_user_tables where schemaname = 'public'")).rows.map((x) => [x.relname, { s: Number(x.s), t: Number(x.t), i: Number(x.i) }])); };
const groesse = new Map((await db.query("select c.relname, c.reltuples::bigint n, (select count(*) from pg_index i where i.indrelid = c.oid)::int idx from pg_class c join pg_namespace ns on ns.oid = c.relnamespace where ns.nspname = 'public' and c.relkind = 'r'")).rows.map((x) => [x.relname, { n: Number(x.n), idx: x.idx }]));
await db.exec("analyze").catch(() => {});
const zeilen = async (t) => Number((await db.query(`select count(*)::int n from public."${t.replace(/"/g, "")}"`)).rows[0].n);

const lignes = [];
for (const r of distinct.values()) {
  const u = new URL(r.url); const pfad = u.pathname.replace("/rest/v1/", ""); const rpc = pfad.startsWith("rpc/");
  const z = { quoi: `${r.method} ${pfad}`, filtre: ohneNamen(decodeURIComponent(u.search)).slice(0, 200), corps: ohneNamen(String(r.body || "")).slice(0, 140), ecrans: [...r.ecrans], appels: r.n };
  if (ecrire(r)) { z.ecriture = true; lignes.push(z); continue; }
  // temps de base, 5 passages
  const ms = []; let antwort = null;
  for (let i = 0; i < 5; i++) { const t0 = banc.b.rest.dbMs; antwort = await banc.b.rest.behandeln({ method: r.method, url: r.url, headers: r.headers, body: r.body }); ms.push(+(banc.b.rest.dbMs - t0).toFixed(1)); }
  z.st = antwort.status; z.ms_med = median(ms); z.ms_pire = pire(ms); z.octets = Buffer.byteLength(antwort.body || "");
  try { const j = JSON.parse(antwort.body || "null"); z.lignes = Array.isArray(j) ? j.length : (j == null ? 0 : 1); } catch { z.lignes = null; }
  // index : sans seq scan permis, qui en fait encore ?
  const vor = await statTabellen();
  await db.exec("set enable_seqscan = off");
  try { await banc.b.rest.behandeln({ method: r.method, url: r.url, headers: r.headers, body: r.body }); } finally { await db.exec("reset enable_seqscan"); }
  const nach = await statTabellen();
  z.seq = []; z.idx = [];
  for (const [t, a] of nach) { const b0 = vor.get(t) || { s: 0, t: 0, i: 0 }; if (a.s > b0.s) z.seq.push({ table: t, fois: a.s - b0.s, lignes_lues: a.t - b0.t }); if (a.i > b0.i) z.idx.push(t); }
  for (const s of z.seq) s.lignes_table = await zeilen(s.table);
  if (!rpc) {
    z.select_etoile = !u.searchParams.get("select") || u.searchParams.get("select") === "*";
    z.sans_limite = !u.searchParams.get("limit") && !/=eq\./.test(u.search) && !/=in\./.test(u.search);
  }
  lignes.push(z);
}

// ---------- 3. N+1 par écran ----------
const parEcran = new Map();
for (const r of brut) { const u = new URL(r.url); const k = r.ecran + " | " + r.method + " " + u.pathname.replace("/rest/v1/", ""); parEcran.set(k, (parEcran.get(k) || 0) + 1); }
const repetes = [...parEcran].filter(([, n]) => n >= 3).map(([k, n]) => `${n}× ${k}`).sort();

const aus = { sonde: "ma-l-serveur", tete: arg("tete", ""), monde: banc.monde ? { gonfle: "86 MA, 2 ans — INVENTÉ, taille réelle inconnue", ...banc.monde } : "petit monde du boot-bank", quand: new Date().toISOString(), compte: "p-rolle-mitarbeiter@bank.test", requetes_du_tour: brut.length, distinctes: distinct.size,
  tables: Object.fromEntries([...groesse].filter(([t]) => lignes.some((l) => (l.seq || []).some((s) => s.table === t))).map(([t, g]) => [t, g])),
  lentes: lignes.filter((l) => l.ms_med != null).sort((a, b) => b.ms_med - a.ms_med).slice(0, 12).map((l) => ({ quoi: l.quoi, corps: l.corps, ms_med: l.ms_med, ms_pire: l.ms_pire, octets: l.octets, ecrans: l.ecrans })),
  repetes_par_ecran: repetes, lignes };
if (arg("json")) { fs.mkdirSync(path.dirname(path.resolve(arg("json"))), { recursive: true }); fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1) + "\n"); }
console.log(`requêtes du tour : ${brut.length} · distinctes : ${distinct.size}`);
console.log("ms méd/pire".padStart(12), "octets".padStart(8), "lignes".padStart(7), " requête");
for (const l of [...lignes].sort((a, b) => (b.ms_med || 0) - (a.ms_med || 0))) console.log(`${l.ecriture ? "(écriture)" : l.ms_med + " / " + l.ms_pire}`.padStart(12), String(l.octets ?? "").padStart(8), String(l.lignes ?? "").padStart(7), " " + l.quoi + " " + (l.corps || l.filtre).slice(0, 90) + (l.seq && l.seq.length ? "   SEQ(sans index) : " + l.seq.map((s) => `${s.table}×${s.fois} (${s.lignes_table} l.)`).join(", ") : "") + (l.select_etoile ? "   SELECT *" : "") + (l.sans_limite ? "   SANS LIMITE" : ""));
console.log("\nrépétées ≥ 3 fois sur un même écran :\n  " + (repetes.join("\n  ") || "aucune"));
await banc.close();
