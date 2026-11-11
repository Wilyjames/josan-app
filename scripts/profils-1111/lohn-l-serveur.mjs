#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe L — SONDE 3 : LE SERVEUR DERRIÈRE CHAQUE ÉCRAN.
//  On part de l'ÉCRAN : connexion puis chaque entrée du menu (rôles lohn, verwaltung, 1440×900,
//  sans ligne modélisée), on garde EN MÉMOIRE chaque lecture partie vers Supabase, puis on
//  rejoue chaque lecture distincte sur le PGlite du banc, sous le rôle `authenticated` du compte :
//    · EXPLAIN (ANALYZE) × 5 → ms d'exécution (médiane, pire), lignes, octets rendus ;
//    · EXPLAIN avec `enable_seqscan = off` → les tables où il reste un Seq Scan : AUCUN index
//      utilisable pour ce filtre (dans un monde de banc petit, un Seq Scan « normal » ne prouve rien) ;
//    · un nœud Sort qui reste avec enable_sort = off → tri sans index ;
//    · `select *` (ou pas de select), lecture sans limit de plus de 100 Ko.
//  Les RPC d'écriture ne sont PAS rejouées (src/lib/leseAufrufe.js décide).
//  Sortie : docs/PROFILS-1111/mesures/lohn-l-serveur.json. Aucune réponse n'est gardée.
//    TZ=UTC node scripts/profils-1111/lohn-l-serveur.mjs [--rollen lohn,verwaltung] [--dist <dir>] [--aus <dossier>]
//  Code de sortie : 0 = mesuré ; 2 = banc cassé.
// ============================================================
import path from "node:path";
import { arg, bancOuvrir, schreiben, kopf, mediane, pire, schluessel } from "./lohn-l-banc.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { KONTEN } from "../r33/boot-bank/welt.mjs";
import { istLeseRpc } from "../../src/lib/leseAufrufe.js";

if (!process.argv.includes("--rtt")) process.argv.push("--rtt", "0");
const ROLLEN = String(arg("rollen", "lohn,verwaltung")).split(",");
const AUS = path.resolve(arg("aus", "docs/PROFILS-1111/mesures"));

class PgRestPlan extends PgRest {
  async alsKonto(sub, fn) { return super.alsKonto(sub, (tx) => fn({ query: (satz, werte) => { this.letzte = { satz, werte, sub }; return tx.query(satz, werte); }, exec: (x) => tx.exec(x) })); }
  plan(vor, opt = "analyze, format json") { const { satz, werte, sub } = this.letzte; return super.alsKonto(sub, async (tx) => { for (const v of vor) await tx.exec(v); return tx.query(`explain (${opt}) ${satz}`, werte); }); }
}
const knoten = (p, aus = []) => { aus.push(p); for (const k of p.Plans || []) knoten(k, aus); return aus; };

let b;
try { b = await bancOuvrir(); } catch (e) { console.error("BANC CASSÉ : " + e.message); process.exit(2); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const groesse = new Map((await b.db.query(`select c.relname, c.reltuples::bigint n, (select count(*) from pg_index i where i.indrelid = c.oid) idx from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'`)).rows.map((r) => [r.relname, r]));
const erg = { ...kopf(), sonde: "lohn-l-serveur", rollen: {} };
for (const rolle of ROLLEN) {
  const s = await b.sitzung(rolle, 1440);
  await s.ruhig(20000, 1500);
  const views = await s.page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((el) => el.getAttribute("data-view")))]);
  const von = new Map();   // empreinte → { r, écrans }
  const merken = (ecran, ab) => { for (const x of s.reqs.slice(ab)) { if (!von.has(x.f)) von.set(x.f, { x, ecrans: new Set() }); von.get(x.f).ecrans.add(ecran); } };
  merken("connexion", 0);
  for (const v of views) { const ab = s.reqs.length;
    await s.aktion(v, () => s.page.evaluate(async (v) => { const el = document.querySelector(`nav.side-nav [data-view="${v}"]`); if (!el) return false; el.click(); await new Promise((r) => requestAnimationFrame(() => r()));
      const g = document.querySelector(`.zentrale-glied[data-anker$=".${v}"]`); if (g && !g.classList.contains("an")) g.click(); return true; }, v), "true");
    merken(v, ab); }
  await s.schliessen();
  const rest = new PgRestPlan(b.db, nutzer);
  const zeilen = [];
  for (const { x, ecrans } of von.values()) {
    const u = new URL(x._r.url);
    const rpc = u.pathname.startsWith("/rest/v1/rpc/") ? u.pathname.slice(13) : null;
    if (u.pathname.startsWith("/auth/")) continue;
    if (x.m !== "GET" && !(rpc && istLeseRpc(rpc))) { zeilen.push({ k: x.k, m: x.m, ecrans: [...ecrans], nicht_rejoue: "écriture" }); continue; }
    rest.letzte = null;
    const a = await rest.behandeln(x._r);
    if (!rest.letzte || a.status >= 400) { zeilen.push({ k: x.k, m: x.m, ecrans: [...ecrans], statut: a.status }); continue; }
    const ms = []; let plan = null;
    for (let i = 0; i < 5; i++) { try { const r = await rest.plan([]); plan = r.rows[0]["QUERY PLAN"][0]; ms.push(Math.round(plan["Execution Time"] * 100) / 100); } catch (e) { ms.push(null); plan = plan || { fehler: String(e.message).slice(0, 80) }; } }
    let ohneIndex = [], sortOhneIndex = false;
    if (!rpc) { try { const r = await rest.plan(["set local enable_seqscan = off", "set local enable_sort = off", "set local enable_bitmapscan = on"], "format json");
      const alle = knoten(r.rows[0]["QUERY PLAN"][0].Plan);
      ohneIndex = [...new Set(alle.filter((n) => n["Node Type"] === "Seq Scan" && String(n.Schema || "public") === "public").map((n) => n["Relation Name"]))];
      sortOhneIndex = alle.some((n) => n["Node Type"] === "Sort"); } catch { /* plan illisible */ } }
    const sel = u.searchParams.get("select");
    zeilen.push({ k: x.k, m: x.m, rpc: !!rpc, ecrans: [...ecrans].slice(0, 12), n_ecrans: ecrans.size, exec_ms: mediane(ms), exec_ms_pire: pire(ms), lignes: x.z, ko_brut: Math.round(x.roh / 102.4) / 10, ko_gz: Math.round(x.b / 102.4) / 10,
      filtres: [...u.searchParams.keys()].filter((p) => !["select", "order", "limit", "offset", "columns"].includes(p)), tri: u.searchParams.get("order") ? u.searchParams.get("order").replace(/\d+/g, "*") : null,
      limit: u.searchParams.get("limit") ? Number(u.searchParams.get("limit")) : null, select_etoile: !rpc && (!sel || sel === "*"),
      sans_index: ohneIndex.map((t) => `${t} (${(groesse.get(t) || {}).n ?? "?"} lignes, ${(groesse.get(t) || {}).idx ?? "?"} index)`), tri_sans_index: sortOhneIndex });
  }
  zeilen.sort((a, b2) => (b2.exec_ms || 0) - (a.exec_ms || 0));
  erg.rollen[rolle] = { lectures_distinctes: zeilen.length, somme_exec_ms: Math.round(zeilen.reduce((a, z) => a + (z.exec_ms || 0), 0)), zeilen };
  console.log(`\n${rolle} — ${zeilen.length} lectures distinctes`);
  console.log("ms".padStart(8), "pire".padStart(8), "Ko brut".padStart(9), "lignes".padStart(7), "écrans".padStart(7), " clé");
  for (const z of zeilen.slice(0, 25)) console.log(String(z.exec_ms ?? "-").padStart(8), String(z.exec_ms_pire ?? "-").padStart(8), String(z.ko_brut ?? "-").padStart(9), String(z.lignes ?? "-").padStart(7), String(z.n_ecrans ?? "-").padStart(7), " " + z.m + " " + z.k.slice(0, 90) + (z.sans_index && z.sans_index.length ? "  ⚠ sans index : " + z.sans_index.join(", ") : "") + (z.tri_sans_index ? "  ⚠ tri sans index" : "") + (z.select_etoile ? "  ⚠ select *" : ""));
}
void schluessel;
schreiben(path.join(AUS, "lohn-l-serveur.json"), erg);
await b.schliessen();
