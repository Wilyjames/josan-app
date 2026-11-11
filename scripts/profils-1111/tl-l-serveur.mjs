#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · TEAMLEITER · axe L — LE SERVEUR DERRIÈRE L'ÉCRAN (M2.p-tl-l).
//
//    node scripts/profils-1111/tl-l-serveur.mjs --etiquette t30 [--json <fichier>]
//
//  Une session Teamleiter complète (connexion, chaque écran du menu, volets,
//  cloche, Dispo-Team, recherche, rechargement) est jouée UNE fois sur le
//  banc local SANS délai de réseau (--rtt 0) ; on capte :
//   ① le journal par geste : chaque appel, dans l'ordre, octets et ms de base ;
//   ② les répétitions : le même appel exact (doublon) et la même porte appelée
//      ≥ 3 fois dans un geste avec des arguments différents (N+1) ;
//   ③ le SQL de chaque lecture de TABLE (hors RPC), rejoué en
//      EXPLAIN sous le rôle `authenticated` du Teamleiter avec
//      `enable_seqscan = off` : s'il reste un « Seq Scan », aucun index ne
//      sert ce filtre / ce tri (le double PgRest compare en ::text ; ici les
//      comparaisons sont remises au type de la colonne, comme PostgREST) ;
//   ④ `select *` (ou sans `select=`) et lectures sans `limit` sur une table ;
//   ⑤ les portes (RPC) les plus chères en ms de base (PGlite, une connexion).
//  Code de sortie 0 : c'est un relevé (les bancs .rouge jugent).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bancStarten, arg, PASSWORT } from "./tl-l-banc.mjs";

const ETIQUETTE = arg("etiquette", "lauf");
const KONTO = "p-rolle-teamleiter@bank.test";
const b = await bancStarten({ rtt: Number(arg("rtt", 0)), bw: Number(arg("bw", 1e12)), log: (s) => console.error(s) });

// --- capter le SQL des lectures de table ---
const sqlJournal = [];
const transaktion = b.db.transaction.bind(b.db);
b.db.transaction = (fn) => transaktion((tx) => { const q = tx.query.bind(tx); tx.query = (s, p) => { sqlJournal.push({ s, p }); return q(s, p); }; return fn(tx); });

const gesten = [];
let aktuell = null;
const beginne = (nom) => { aktuell = { nom, i0: b.appels.length, q0: sqlJournal.length }; };
const beende = () => { gesten.push({ ...aktuell, appels: b.appels.slice(aktuell.i0), sql: sqlJournal.slice(aktuell.q0) }); };
const klick = async (page, sel) => { const ok = await page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel); if (ok) await b.ruhe(page, { still: 500, max: 15000 }); return ok; };

// avant-passage (écritures de premier démarrage), non relevé
{
  const k = await b.kontext({ breite: 1440, hoehe: 900 });
  await k.page.goto(b.APP); await k.page.waitForSelector("input[type=email]");
  await k.page.getByText("Disposition", { exact: true }).first().click(); await k.page.waitForTimeout(300);
  await k.page.fill("input[type=email]", "p-rolle-master@bank.test"); await k.page.fill("input[type=password]", PASSWORT);
  await k.page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await k.page.waitForSelector("nav.side-nav", { state: "attached", timeout: 120000 }); await b.ruhe(k.page, { still: 1500, max: 40000 });
  await k.ctx.close();
}

const k = await b.kontext({ breite: 1440, hoehe: 900 });
const { page } = k;
await page.goto(b.APP); await page.waitForSelector("input[type=email]"); await b.ruhe(page);
await page.getByText("Disposition", { exact: true }).first().click(); await page.waitForTimeout(300);
await page.fill("input[type=email]", KONTO); await page.fill("input[type=password]", PASSWORT);
beginne("connexion");
await page.evaluate(() => document.querySelector("form button[type=submit]").click());
await page.waitForSelector("nav.side-nav", { state: "attached", timeout: 120000 }); await b.ruhe(page, { still: 1500, max: 40000 });
beende();
const views = await page.evaluate(() => [...document.querySelectorAll('nav.side-nav [data-anker^="menue-eintrag-"]')].map((el) => el.getAttribute("data-anker").replace("menue-eintrag-", "")));
const PLUS = { durchfuehrung: [["zeiterfassung", '[data-anker="df-volet-zeit"]']], abwesenheiten: [["zeiterfassung", '[data-anker="abw-volet-zeit"]']],
  datencenter: [["dossiers", '[data-anker="datencenter.blick.dossiers"]'], ["zuklaeren", '[data-anker="datencenter.blick.situationen"]']],
  fuel: [["anfragen", '[data-anker="kraftstoff.reiter-anfragen"]'], ["belege", '[data-anker="kraftstoff.reiter-belege"]'], ["verbrauch", '[data-anker="kraftstoff.reiter-verbrauch"]']],
  lage: [["kopf›glocke", '[data-anker="schale-glocke-knopf"]', true], ["kopf›dispo-team", '[data-anker="dispoteam.kopf"]', true], ["kopf›suche", '[data-anker="schale-suche-oeffnen"]', true]] };
for (const tour of ["", " (2e fois)"]) for (const v of views) {
  beginne(v + tour);
  await klick(page, `[data-anker="menue-eintrag-${v}"]`);
  const pfad = await page.evaluate(() => location.pathname);
  if (!(pfad === "/" + v || pfad.startsWith("/" + v + "/"))) await klick(page, `nav.zentrale-glieder [data-anker$=".${v}"]`);
  beende();
  for (const [nom, sel, zu] of PLUS[v] || []) {
    beginne((zu ? nom : v + "›" + nom) + tour);
    await klick(page, sel);
    beende();
    if (zu) { await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(300); }
  }
}
beginne("rechargement");
await page.reload(); await page.waitForSelector("nav.side-nav", { state: "attached", timeout: 120000 }); await b.ruhe(page, { still: 1500, max: 40000 });
beende();
await k.ctx.close();
b.db.transaction = transaktion;

// --- ① ② par geste ---
const kurz = (a) => `${a.m} ${a.pfad}${a.pfad.startsWith("rest:rpc/") ? (a.schluessel ? " [" + a.schluessel + "]" : "") : decodeURIComponent(a.suche).slice(0, 110)}`;
const parGeste = gesten.filter((g) => g.appels.length).map((g) => {
  const je = new Map(); const jeTuer = new Map();
  for (const a of g.appels) {
    const voll = `${a.m} ${a.pfad}${a.suche} ${a.koerper}`; je.set(voll, [...(je.get(voll) || []), a]);
    const tuer = `${a.m} ${a.pfad}${a.pfad.startsWith("rest:rpc/") ? "" : a.suche.replace(/=(eq|in|gt|gte|lt|lte)\.[^&]*/g, "=$1.…")}`; jeTuer.set(tuer, [...(jeTuer.get(tuer) || []), a]);
  }
  return { geste: g.nom, appels: g.appels.length, ko: Math.round(g.appels.reduce((x, a) => x + a.octets, 0) / 1024), db_ms: g.appels.reduce((x, a) => x + a.db, 0),
    doublons: [...je.values()].filter((l) => l.length > 1).map((l) => `${l.length}× ${kurz(l[0])}`),
    n_plus_1: [...jeTuer.entries()].filter(([, l]) => l.length >= 3 && new Set(l.map((a) => a.suche + a.koerper)).size >= 3).map(([t, l]) => `${l.length}× ${t.slice(0, 120)} (${new Set(l.map((a) => a.suche + a.koerper)).size} arguments différents)`),
    journal: g.appels.map((a) => `${kurz(a)} · ${a.octets} o · ${a.db} ms · ${a.st}`) };
});

// --- ③ ④ EXPLAIN de chaque forme de lecture de table ---
const formes = new Map();
for (const g of gesten) for (const q of g.sql) {
  if (!/^select .* from public\."/.test(q.s) || /^select (\* from )?public\."[a-z_0-9]+"\(/.test(q.s)) continue;   // tables seulement (pas « select * from public."fn"(…) »)
  const forme = q.s.replace(/\$\d+/g, "$").replace(/limit \d+/, "limit N").replace(/offset \d+/, "offset N");
  if (!formes.has(forme)) formes.set(forme, { sql: q.s, p: q.p, fois: 0, gestes: new Set() });
  const f = formes.get(forme); f.fois++; f.gestes.add(g.nom.replace(/ \(2e fois\)$/, ""));
}
const tl = b.KONTEN.find((x) => x.drole === "teamleiter");
const knoten = (p, aus = []) => { aus.push(p); for (const c of p.Plans || []) knoten(c, aus); return aus; };
const explain = [];
for (const [forme, f] of formes) {
  // comparaisons au type de la colonne (PostgREST), pas en ::text (double PgRest)
  const sql = f.sql.replace(/("[a-z_0-9]+")::text = any\((\$\d+)::text\[\]\)/g, "$1 = any($2)").replace(/("[a-z_0-9]+")::text (=|<>) (\$\d+)::text/g, "$1 $2 $3");
  const tabelle = /from public\."([a-z_0-9]+)"/.exec(sql)[1];
  let plan = null, fehler = null, zeilen = null, ms = null;
  try {
    await b.db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify({ sub: tl.id, role: "authenticated" }), tl.id]);
      await tx.exec("set local role authenticated");
      const an = await tx.query("explain (analyze, format json) " + sql, f.p);
      const r0 = an.rows[0]["QUERY PLAN"]; const j0 = typeof r0 === "string" ? JSON.parse(r0) : r0;
      ms = Math.round(j0[0]["Execution Time"] * 100) / 100; zeilen = j0[0].Plan["Actual Rows"];
      await tx.exec("set local enable_seqscan = off");
      const ex = await tx.query("explain (format json) " + sql, f.p);
      const r1 = ex.rows[0]["QUERY PLAN"]; plan = (typeof r1 === "string" ? JSON.parse(r1) : r1)[0].Plan;
    });
  } catch (e) { fehler = String(e.message || e).split("\n")[0].slice(0, 160); }
  const taille = (await b.db.query(`select count(*)::int n from public."${tabelle}"`)).rows[0].n;
  const alle = plan ? knoten(plan) : [];
  const seq = alle.filter((n) => n["Node Type"] === "Seq Scan").map((n) => `${n["Relation Name"]}${n.Filter ? " filtre " + String(n.Filter).slice(0, 140) : ""}`);
  const tri = alle.some((n) => n["Node Type"] === "Sort");
  explain.push({ table: tabelle, lignes_table: taille, forme: forme.slice(0, 260), fois: f.fois, gestes: [...f.gestes].slice(0, 6), ms_analyse: ms, lignes_rendues: zeilen,
    index: alle.filter((n) => n["Index Name"]).map((n) => n["Index Name"]), seq_scan_sans_index: seq, tri_sans_index: tri, select_etoile: /^select \* /.test(sql), sans_limit: !/ limit /.test(sql), ...(fehler ? { erreur: fehler } : {}) });
}

// --- ⑤ portes les plus chères ---
const jeRpc = new Map();
for (const g of gesten) for (const a of g.appels) if (a.pfad.startsWith("rest:rpc/")) { const e = jeRpc.get(a.pfad) || { n: 0, db: 0, max: 0, octets: 0 }; e.n++; e.db += a.db; e.max = Math.max(e.max, a.db); e.octets += a.octets; jeRpc.set(a.pfad, e); }
const rpc = [...jeRpc.entries()].map(([p, e]) => ({ porte: p.slice(9), appels: e.n, db_ms_total: e.db, db_ms_max: e.max, ko_total: Math.round(e.octets / 1024) })).sort((x, y) => y.db_ms_total - x.db_ms_total);

const aus = { poste: "M2.p-tl-l", etiquette: ETIQUETTE, train: arg("train", ""), tete: b.kopf, monde: b.monde ? { gonfle: "86 MA, 2 ans (INVENTÉ, taille réelle inconnue)", ...b.monde } : "petit monde de banc", compte: KONTO, date: new Date().toISOString(),
  resume: { gestes: parGeste.length, appels: parGeste.reduce((x, g) => x + g.appels, 0), formes_sql_table: explain.length,
    sans_index: explain.filter((e) => e.seq_scan_sans_index.length).length, select_etoile: explain.filter((e) => e.select_etoile).length },
  explain, rpc: rpc.slice(0, 25), gestes: parGeste, double_inconnu: b.rest.fremd.slice(0, 12) };
const ziel = path.resolve(arg("json", `docs/PROFILS-1111/mesures/tl-l-serveur-${ETIQUETTE}.json`));
fs.mkdirSync(path.dirname(ziel), { recursive: true });
fs.writeFileSync(ziel, JSON.stringify(aus, null, 1) + "\n");

console.log(`\n## lectures de table : ${explain.length} formes`);
for (const e of explain) console.log(`${e.seq_scan_sans_index.length ? "SEQ " : "ok  "}${e.select_etoile ? "* " : "  "}${e.table} (${e.lignes_table} l.) ×${e.fois} ${e.ms_analyse} ms → ${e.index.join(",") || "—"} | ${e.forme.slice(0, 150)}${e.erreur ? " ERREUR " + e.erreur : ""}`);
console.log("\n## portes (RPC) par ms de base");
for (const r of rpc.slice(0, 15)) console.log(String(r.db_ms_total).padStart(6), "ms", String(r.appels).padStart(4), "×", String(r.db_ms_max).padStart(5), "max", String(r.ko_total).padStart(6), "Ko", r.porte);
console.log("\n## gestes avec répétitions");
for (const g of parGeste) if (g.doublons.length || g.n_plus_1.length || g.appels >= 8) console.log(`${g.geste}: ${g.appels} appels, ${g.ko} Ko, ${g.db_ms} ms base${g.doublons.length ? "\n   doublons: " + g.doublons.join(" | ") : ""}${g.n_plus_1.length ? "\n   N+1: " + g.n_plus_1.join(" | ") : ""}`);
console.log(`\nJSON : ${path.relative(process.cwd(), ziel)}`);
await b.schliessen();
