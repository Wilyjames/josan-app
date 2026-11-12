#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · Einsatzleitung / Dispo · axe L — SONDE « serveur derrière l'écran ».
//
//  Un passage (1440×900) : connexion + chaque entrée du menu de l'Einsatzleitung. On capte CHAQUE requête SQL que
//  le double PostgREST envoie au PGlite du banc (texte, paramètres, ms), puis :
//   ① par requête HTTP : `select` absent ou « * » (select *), liste sans `limit` (pagination), poids de la réponse ;
//   ② par SELECT sur une table : EXPLAIN (FORMAT JSON) rejoué sous la rôle du compte avec `enable_seqscan = off` :
//      un « Seq Scan » qui RESTE alors qu'il est interdit = aucun index utilisable pour ce filtre / ce tri
//      (le monde du banc est petit : sans cela le planificateur choisit toujours le parcours séquentiel) ;
//   ③ par RPC de LECTURE (src/lib/leseAufrufe.js#istLeseRpc) : rejouée 5 fois, médiane et pire ms, octets rendus ;
//   ④ N+1 : même forme de requête (SQL identique, paramètres différents) envoyée ≥ 3 fois dans un même geste.
//
//    TZ=UTC node scripts/profils-1111/dispo-l-serveur.mjs [--dist <build>] [--etiquette avant-train30] [--ecrans <regex>]
//  Sortie : docs/PROFILS-1111/mesures/dispo-l-serveur-<étiquette>.json ; code 0 toujours (sonde).
//  Limite dite : PGlite (WASM, une connexion) n'est pas le Postgres de prod — les ms sont RELATIVES ; le plan, lui, vaut.
// ============================================================
import { arg, banc, ouvrir, demarrerEtConnecter, silence, clicMenu, menu, NAV, mp, ecrireJson, tete } from "./dispo-l-lib.mjs";
import { KONTEN } from "../r33/boot-bank/welt.mjs";
import { istLeseRpc } from "../../src/lib/leseAufrufe.js";

const ETIQ = arg("etiquette", "avant-train30");
const FILTRE = arg("ecrans") ? new RegExp(arg("ecrans"), "i") : null;
const b = await banc();
const konto = KONTEN.find((k) => k.drole === "einsatzleiter");

// --- capture SQL : on enveloppe db.transaction (le double passe toujours par là) ---
const sqls = []; let geste = "?"; let capture = true;
const transactionNue = b.db.transaction.bind(b.db);
b.db.transaction = (fn) => transactionNue((tx) => fn(new Proxy(tx, { get(t, k) {
  if (k !== "query") { const v = t[k]; return typeof v === "function" ? v.bind(t) : v; }
  return async (sql, params) => { const t0 = performance.now(); try { return await t.query(sql, params); } finally { if (capture && !/set_config\('request\.jwt/.test(sql)) sqls.push({ geste, sql, params: params || [], ms: performance.now() - t0 }); } };
} })));

const o = await ouvrir(b, { taille: "1440x900" });
const suivre = setInterval(() => { geste = o.etat.geste; }, 5);
await demarrerEtConnecter(o, b);
for (const t of (await menu(o.page)).filter((x) => !FILTRE || FILTRE.test(x))) {
  o.etat.geste = geste = "ecran:" + t; o.etat.t0 = performance.now();
  await o.page.evaluate(clicMenu, { sel: NAV, t }); await o.page.waitForTimeout(350); await silence(o, { still: 400, max: 5000 });
}
clearInterval(suivre); capture = false;
const reqs = o.reqs.slice();
await o.fermer();

// --- ① requêtes HTTP : select *, pagination, poids ---
const parChemin = new Map();
for (const r of reqs) {
  if (r.chemin.startsWith("rpc/") || r.m !== "GET" || /^(token|user|logout)/.test(r.chemin)) continue;
  const k = r.chemin + "?select=" + (r.sel || "(absent)") + (r.lim ? "&limit" : "");
  const e = parChemin.get(k) || { table: r.chemin, select: r.sel || "(absent)", limit: !!r.lim, n: 0, octets_max: 0, gestes: new Set() };
  e.n++; e.octets_max = Math.max(e.octets_max, r.b); e.gestes.add(r.geste); parChemin.set(k, e);
}
const http = [...parChemin.values()].map((e) => ({ ...e, gestes: [...e.gestes].slice(0, 4), select_etoile: e.select === "(absent)" || e.select === "*" }));

// --- ② EXPLAIN sous la rôle, parcours séquentiel interdit ---
const sousCompte = (fn) => transactionNue(async (tx) => {
  await tx.query("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify({ sub: konto.id, role: "authenticated" }), konto.id]);
  await tx.exec("set local role authenticated");
  return fn(tx);
});
const formes = new Map();   // SQL identique → { n, ms, params d'un exemple, gestes }
for (const s of sqls) { const e = formes.get(s.sql) || { sql: s.sql, n: 0, ms: [], params: s.params, parGeste: {} }; e.n++; e.ms.push(s.ms); e.parGeste[s.geste] = (e.parGeste[s.geste] || 0) + 1; formes.set(s.sql, e); }
const marcher = (n, f) => { f(n); for (const c of n.Plans || []) marcher(c, f); };
// Le double (pgrest.mjs) compare tout en ::text (« "id"::text = $1::text ») : son SQL cacherait les index.
// On rebâtit donc, depuis la requête HTTP, le SQL du vrai PostgREST : colonne nue, littéral non typé.
const lit = (v) => "'" + String(v).replace(/'/g, "''") + "'";
const ident = (c) => '"' + String(c).replace(/"/g, "") + '"';
function sqlDeRequete(r) {
  const u = new URL("http://x/" + r.sig.slice(r.sig.indexOf(" ") + 1).split(" ")[0]);
  const ou = []; let ordre = ""; let limite = "";
  for (const [k, roh] of u.searchParams) {
    if (k === "select" || k === "offset" || k === "on_conflict" || k === "columns") continue;
    if (k === "order") { ordre = " order by " + roh.split(",").map((x) => { const [c, sens, nulls] = x.split("."); return ident(c) + (sens === "desc" ? " desc" : "") + (nulls === "nullslast" ? " nulls last" : nulls === "nullsfirst" ? " nulls first" : ""); }).join(", "); continue; }
    if (k === "limit") { limite = " limit " + Number(roh); continue; }
    let v = roh; let non = false; if (v.startsWith("not.")) { non = true; v = v.slice(4); }
    const i = v.indexOf("."); const op = v.slice(0, i); const reste = v.slice(i + 1); let c;
    if (op === "in") c = `${ident(k)} in (${reste.replace(/^\(|\)$/g, "").split(",").map((x) => lit(x.replace(/^"|"$/g, ""))).join(", ")})`;
    else if (op === "is") c = `${ident(k)} is ${/^(null|true|false)$/.test(reste) ? reste : "null"}`;
    else { const o2 = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=", like: "like", ilike: "ilike" }[op]; if (!o2) return null; c = `${ident(k)} ${o2} ${lit(/like/.test(op) ? reste.replace(/\*/g, "%") : reste)}`; }
    ou.push(non ? `not (${c})` : c);
  }
  const cols = !r.sel || r.sel === "*" ? "*" : r.sel.split(",").map((c) => ident(c.split(":").pop().split("->")[0])).join(", ");
  return { sql: `select ${cols} from public.${ident(r.chemin)}${ou.length ? " where " + ou.join(" and ") : ""}${ordre}${limite}`, forme: r.chemin + " | filtres: " + [...u.searchParams.keys()].filter((k) => !["select", "order", "limit", "offset"].includes(k)).map((k) => k + "." + u.searchParams.get(k).split(".")[0]).join(", ") + (ordre ? " | tri:" + ordre.slice(9) : "") + (limite ? " | limit" : "") };
}
const vus = new Map();
for (const r of reqs) { if (r.m !== "GET" || r.chemin.startsWith("rpc/") || /^(token|user|logout)/.test(r.chemin)) continue; const q = sqlDeRequete(r); if (!q) continue; const e = vus.get(q.forme) || { ...q, n: 0, octets_max: 0 }; e.n++; if (r.b >= e.octets_max) { e.octets_max = r.b; e.sql = q.sql; } vus.set(q.forme, e); }
const plans = [];
for (const e of vus.values()) {
  try {
    const r = await sousCompte(async (tx) => { await tx.exec("set local enable_seqscan = off"); return tx.query("explain (format json) " + e.sql); });
    const racine = r.rows[0]["QUERY PLAN"][0].Plan; const seq = []; const idx = []; let tri = false;
    marcher(racine, (n) => { if (n["Node Type"] === "Seq Scan") seq.push({ table: n["Relation Name"], filtre: String(n.Filter || "").slice(0, 200) }); if (/Index/.test(n["Node Type"])) idx.push(n["Index Name"]); if (n["Node Type"] === "Sort") tri = true; });
    plans.push({ forme: e.forme, n: e.n, octets_max: e.octets_max, seq_scan_force: seq, index: [...new Set(idx)].filter(Boolean), tri_sans_index: tri, sql: e.sql.replace(/\s+/g, " ").slice(0, 200) });
  } catch (err) { plans.push({ forme: e.forme, n: e.n, erreur: String(err.message || err).slice(0, 160) }); }
}

// --- ③ RPC de lecture rejouées 5 fois ---
const rpcs = [];
for (const e of formes.values()) {
  const m = /^\s*select\s+public\."?([a-z_0-9]+)"?\s*\(/i.exec(e.sql) || /\bfrom\s+public\."?([a-z_0-9]+)"?\s*\(/i.exec(e.sql); if (!m) continue;
  const nom = m[1]; const lecture = istLeseRpc(nom);
  const z = { rpc: nom, appels: e.n, lecture, ms_capture: mp(e.ms.map((x) => Math.round(x * 10) / 10)), gestes: Object.keys(e.parGeste).slice(0, 4) };
  if (lecture) {
    const ms = []; let octets = 0;
    for (let i = 0; i < 5; i++) { try { const t0 = performance.now(); const r = await sousCompte((tx) => tx.query(e.sql, e.params)); ms.push(Math.round((performance.now() - t0) * 10) / 10); octets = JSON.stringify(r.rows).length; } catch (err) { z.erreur = String(err.message || err).slice(0, 120); break; } }
    z.rejoue_ms = mp(ms); z.octets = octets;
  }
  rpcs.push(z);
}
// regrouper par nom de RPC (plusieurs jeux de paramètres)
const parRpc = new Map();
for (const z of rpcs) { const e = parRpc.get(z.rpc) || { rpc: z.rpc, lecture: z.lecture, appels: 0, formes: 0, pire_ms: 0, med_ms: [], octets_max: 0, gestes: new Set() };
  e.appels += z.appels; e.formes++; e.pire_ms = Math.max(e.pire_ms, (z.rejoue_ms && z.rejoue_ms.pire) || z.ms_capture.pire || 0); e.med_ms.push((z.rejoue_ms && z.rejoue_ms.med) || z.ms_capture.med || 0); e.octets_max = Math.max(e.octets_max, z.octets || 0); z.gestes.forEach((g) => e.gestes.add(g)); parRpc.set(z.rpc, e); }
const rpcListe = [...parRpc.values()].map((e) => ({ ...e, med_ms: mp(e.med_ms).med, gestes: [...e.gestes].slice(0, 4) })).sort((a, b2) => b2.pire_ms - a.pire_ms);

// --- ④ N+1 : même SQL ≥ 3 fois dans un même geste (hors connexion : le démarrage est jugé par la sonde « écrans ») ---
const nPlus1 = [];
for (const e of formes.values()) for (const [g, n] of Object.entries(e.parGeste)) if (n >= 3) nPlus1.push({ geste: g, n, sql: e.sql.replace(/\s+/g, " ").slice(0, 200) });

const parGeste = {}; for (const s of sqls) parGeste[s.geste] = (parGeste[s.geste] || 0) + 1;
ecrireJson(`dispo-l-serveur-${ETIQ}.json`, { sonde: "dispo-l-serveur", etiquette: ETIQ, tete: tete(), compte: konto.email, sql_captures: sqls.length, formes: formes.size, sql_par_geste: parGeste, requetes_http: reqs.length,
  http: http.sort((a, b2) => b2.octets_max - a.octets_max), select_etoile: http.filter((x) => x.select_etoile).map((x) => x.table), sans_limit: http.filter((x) => !x.limit).map((x) => `${x.table} (${x.octets_max} o max, ×${x.n})`),
  seq_scan_force: plans.filter((p) => p.seq_scan_force && p.seq_scan_force.length), plans, rpc: rpcListe, n_plus_1: nPlus1.sort((a, b2) => b2.n - a.n) });
await b.fermer();
