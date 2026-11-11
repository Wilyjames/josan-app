#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · M2.p-ma-l (11.11.2026) — SONDE DE LENTEUR, MITARBEITER, TÉLÉPHONE 360×740.
//
//  Écran par écran, sur le build de PROD local : temps jusqu'à l'écran utilisable (à froid, à chaud,
//  CPU ×4), requêtes (nombre, poids, doublons, cascade, ms de base), fichiers statiques chargés
//  (brut / gzip), commits React, tâches longues > 50 ms. 5 passages : médiane et pire.
//
//    TZ=UTC node scripts/profils-1111/ma-l-sonde.mjs --dist <dist> [--variante an|aus] [--laeufe 5]
//        [--cpu 4] [--rtt 150] [--bw 1500000] [--ecrans <regex>] [--json <fichier>] [--tete <sha>] [--neu-bauen] [--gonfle]
//
//  Ce qui est mesuré (définitions, pour rejouer à l'identique à chaque train) :
//    · demarrage-froid : contexte neuf (cache HTTP vide, pas de session), adresse / → formulaire de connexion immobile.
//    · connexion       : « Anmelden » → Plan utilisable (l'app s'ouvre toujours sur le Plan, maStartPlan).
//    · demarrage-chaud : nouvelle page du même contexte (cache HTTP plein, session) → Plan utilisable.
//    · chaque écran, À FROID : contexte neuf AVEC session (cache HTTP vide), démarrage jusqu'au repos sur le Plan,
//      puis le geste qui ouvre l'écran (1re ouverture : ses morceaux et ses lectures restent à charger).
//    · chaque écran, À CHAUD : même session, retour au Plan, puis le même geste une 2e fois.
//      Le préchargement au repos de l'app (lib/faulVorladen.js, 8 s après la session) est retenu pendant ces mesures
//      par son propre interrupteur (navigator.connection.saveData) et mesuré à part : écran « repos » (13 s sans geste).
//    · « utilisable » = marqueur de l'écran présent, plus de texte de chargement, aucune requête en cours,
//      DOM immobile depuis 700 ms ; le temps rendu est celui de la DERNIÈRE mutation du DOM depuis le geste.
//  Réseau : RTT 150 ms par réponse, 1,5 Mo/s partagés, 6 connexions (modèle « 4G » de scripts/r355/warm-zeit.mjs).
//  Sortie 0 = mesuré ; 2 = banc cassé. Cette sonde ne juge pas : les seuils sont dans ma-l-seuils.mjs.
//  DONNÉES INVENTÉES (monde du boot-bank). Local seulement, 0 requête hors 127.0.0.1.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { arg, flag, warten, median, pire, bancStarten, bauen, kontext, seite, bisNutzbar, KONTO_MA, PASSWORT } from "./ma-l-banc.mjs";

const VARIANTE = arg("variante", "an") === "aus" ? "aus" : "an";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-ma-l-dist-" + VARIANTE)));
const LAEUFE = Number(arg("laeufe", 5));
const CPU = Number(arg("cpu", 4));
const RTT = Number(arg("rtt", 150));
const BW = Number(arg("bw", 1.5e6));
const NUR = arg("ecrans") ? new RegExp(arg("ecrans")) : null;

// --- les gestes ---
const tap = (page, sel, text = "") => page.evaluate(({ sel: s, text: t }) => {
  const el = [...document.querySelectorAll(s)].find((e) => e.offsetParent !== null && (!t || (e.innerText || "").includes(t)));
  if (!el) return null; const ab = performance.now(); el.click(); return ab; }, { sel, text });
const anker = (a) => `[data-anker="${a}"]`;
const da = (sel) => new Function(`return !!document.querySelector(${JSON.stringify(sel)})`);

/** Les écrans : `vor` = gestes de préparation (non mesurés), `auf` = le geste mesuré, `bereit` = marqueur. */
const ECRANS = [
  { id: "heute", nom: "Heute", auf: [anker("ma-tab-heute")], bereit: anker("start.ma.tag") },
  { id: "plan", nom: "Plan (retour depuis Heute)", vor: [[anker("ma-tab-heute")]], auf: [anker("ma-tab-plan")], bereit: anker("ma-plan-karte") },
  { id: "plan-woche", nom: "Plan · semaine suivante", auf: ["button[aria-label='Nächste Woche']"], bereit: ".mx-q-wkziel" },
  { id: "stunden", nom: "Stunden", auf: [anker("ma-tab-stunden")], bereit: anker("ma-stunden-urlaub") },
  { id: "urlaub", nom: "Stunden · Urlaub beantragen (formulaire)", vor: [[anker("ma-tab-stunden")]], auf: [anker("ma-stunden-urlaub")], bereit: ".antrag-art-b" },
  { id: "team", nom: "Team / Chat (liste)", auf: [anker("ma-tab-chat")], bereit: ".mx-trow" },
  { id: "chat", nom: "Team · conversation Disposition", vor: [[anker("ma-tab-chat")]], auf: ["button.mx-btn.glass", "Chat Disposition"], bereit: ".mx-sendb" },
  { id: "einreichen", nom: "Team · Anträge & Belege (Einreichen)", vor: [[anker("ma-tab-chat")]], auf: [anker("ma-team-b1.antraege")], bereit: ".mx-c2-info" },
  { id: "antraege", nom: "Team · mes Anträge (« wartet auf Antwort »)", vor: [[anker("ma-tab-chat")]], auf: [anker("ma-team-b1.held-fuss")], bereit: "body" },
  { id: "tank", nom: "Tank", auf: [anker("ma-tab-tank")], bereit: ".mx-tkk" },
  { id: "material", nom: "Material", auf: [anker("ma-tab-material")], bereit: ".mx-mt-scan" },
  { id: "glocke", nom: "Benachrichtigungen (cloche)", auf: [anker("schale-glocke-knopf")], bereit: ".nc-close" },
  { id: "menu", nom: "Menu de tête (avatar)", auf: [anker("ma-kopf-menu")], bereit: anker("ma-avatar") },
  { id: "profil", nom: "Profil", vor: [[anker("ma-kopf-menu")]], auf: [anker("ma-avatar")], bereit: anker("ma-profil-tutorial") },
  { id: "suche", nom: "Suche (ouverture)", vor: [[anker("ma-kopf-menu")]], auf: ["button.mx-row", "Suchen"], bereit: "input[role=combobox]" },
  { id: "suche-tippen", nom: "Suche · saisie « Karl » → résultats", vor: [[anker("ma-kopf-menu")], ["button.mx-row", "Suchen"]], tippen: "Karl", bereit: "input[role=combobox]" },
].filter((e) => !NUR || NUR.test(e.id));

bauen(DIST, VARIANTE);
let banc;
try { banc = await bancStarten({ dist: DIST, rtt: RTT, bw: BW, gonfle: flag("gonfle"), log: (s) => console.error(s) }); }
catch (e) { console.error("BANC CASSÉ : " + (e.stack || e)); process.exit(2); }

const metriken = async (cdp) => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));

/** Plus longue chaîne de requêtes l'une APRÈS l'autre (cascade). */
function kette(reqs) {
  const l = [...reqs].sort((a, b) => a.s - b.s); const best = l.map(() => 1);
  for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) if (l[j].e <= l[i].s && best[j] + 1 > best[i]) best[i] = best[j] + 1;
  return l.length ? Math.max(...best) : 0;
}
const cle = (r) => `${r.m} ${r.pfad}${r.such ? " " + r.such.replace(/^\?select=[^&]*&?/, "?").slice(0, 110) : ""}${r.pk ? " " + r.pk.slice(0, 110) : ""}`;

/** Une fenêtre de mesure : de `ab` (horloge de la page) à l'écran utilisable, puis au repos. */
async function fenster(page, cdp, { ab, bereit, m0, maskeOk = false, max = 60000 }) {
  let r;
  if (maskeOk) {   // le formulaire de connexion EST l'écran attendu
    const ende = performance.now() + max; let z = null; r = { ok: false, nutzbar: null, erst: null };
    while (performance.now() < ende) {
      z = await page.evaluate(() => ({ da: !!document.querySelector("input[type=email]"), mut: window.__mut || 0, jetzt: performance.now() })).catch(() => null);
      if (z && z.da && r.erst == null) r.erst = Math.round(z.jetzt - ab);
      if (z && z.da && banc.b.offen === 0 && z.jetzt - Math.max(z.mut, ab) > 700) { r.ok = true; r.nutzbar = Math.round(Math.max(z.mut, ab) - ab); break; }
      await warten(40);
    }
  } else r = await bisNutzbar(banc, page, { ab, bereit, max });
  const nReq = banc.b.reqs.length; const nStat = banc.b.statisch.length;
  await banc.ruhe(1200, 20000);
  const m1 = await metriken(cdp);
  const p = await page.evaluate((t) => ({ commits: (window.__commits || []).filter((x) => x >= t).length, lt: (window.__lt || []).filter(([s]) => s >= t - 1).map(([, d]) => d), knoten: document.getElementsByTagName("*").length }), ab).catch(() => ({ commits: null, lt: [], knoten: null }));
  const reqs = banc.b.reqs; const stat = banc.b.statisch.filter((x) => x.k !== "favicon.png");
  const sigs = new Map(); for (const q of reqs) sigs.set(q.sig, (sigs.get(q.sig) || 0) + 1);
  const dup = [...sigs.values()].reduce((a, n) => a + (n - 1), 0);
  const js = stat.filter((x) => /\.m?js$/.test(x.k) && x.st === 200);
  return { ok: r.ok, nutzbar: r.nutzbar, erst: r.erst,
    req_n: reqs.length, req_bis_nutzbar: nReq, req_kb: +(reqs.reduce((a, x) => a + x.roh, 0) / 1024).toFixed(1), req_gz_kb: +(reqs.reduce((a, x) => a + x.gz, 0) / 1024).toFixed(1),
    req_leer: reqs.filter((x) => x.m === "GET" && x.roh <= 2).length, req_dup: dup, kette: kette(reqs), db_ms: reqs.reduce((a, x) => a + x.db, 0), db_max: Math.max(0, ...reqs.map((x) => x.db)),
    req_fehler: reqs.filter((x) => x.st >= 400).length, schreib: reqs.filter((x) => /schreiben|setzen|senden/.test(x.pfad) || (x.m !== "GET" && x.m !== "HEAD" && !x.pfad.startsWith("rpc/") && !x.pfad.startsWith("auth:"))).length,
    stat_n: stat.filter((x) => x.st === 200).length, stat_bis_nutzbar: nStat, stat_304: stat.filter((x) => x.st === 304).length, js_n: js.length, stat_gz_kb: Math.round(stat.reduce((a, x) => a + x.gz, 0) / 1024), stat_br_kb: Math.round(stat.reduce((a, x) => a + x.br, 0) / 1024), stat_roh_kb: Math.round(stat.reduce((a, x) => a + x.roh, 0) / 1024),
    commits: p.commits, lt_n: p.lt.length, lt_max: Math.max(0, ...p.lt), lt_summe: p.lt.reduce((a, x) => a + x, 0), tbt: p.lt.reduce((a, x) => a + Math.max(0, x - 50), 0), knoten: p.knoten,
    script_ms: Math.round(((m1.ScriptDuration || 0) - (m0.ScriptDuration || 0)) * 1000), task_ms: Math.round(((m1.TaskDuration || 0) - (m0.TaskDuration || 0)) * 1000),
    layout_ms: Math.round((((m1.LayoutDuration || 0) + (m1.RecalcStyleDuration || 0)) - ((m0.LayoutDuration || 0) + (m0.RecalcStyleDuration || 0))) * 1000),
    _reqs: reqs.map((x) => `${x.s}-${x.e} ${x.st} ${cle(x)} ${x.roh}o db${x.db}`), _dups: [...new Set(reqs.filter((x) => sigs.get(x.sig) > 1).map((x) => `${sigs.get(x.sig)}× ${cle(x)}`))],
    _stat: stat.filter((x) => x.st === 200).map((x) => `${x.k} ${Math.round(x.roh / 1024)}/${Math.round(x.gz / 1024)} Ko`) };
}

const PLAN_DA = da(anker("ma-plan-karte") + ", .mx-q-wkziel");
async function bisPlan(page) { const ab = await page.evaluate(() => performance.now()).catch(() => 0); return bisNutzbar(banc, page, { ab, bereit: PLAN_DA, max: 90000 }); }

const DEBUT = performance.now();
const roh = {};   // id → { froid: [fenêtres], chaud: [fenêtres] }
const eintragen = (id, art, f) => { ((roh[id] ||= {})[art] ||= []).push(f); const { _reqs, _dups, _stat, ...k } = f; console.error(`[${Math.round((performance.now() - DEBUT) / 1000)} s] ${id} ${art} ${JSON.stringify(k)}`); };
let fremdAlle = 0; const seitenFehler = new Set();
let sitzung = null;

try {
  // ---------- 1. démarrage à froid, connexion, démarrage à chaud ----------
  if (!NUR || NUR.test("demarrage")) for (let i = 0; i < LAEUFE; i++) {
    const { ctx, fremd } = await kontext(banc);
    const { page, cdp, fehler } = await seite(ctx, CPU);
    banc.null(); let m0 = await metriken(cdp);
    await page.goto(banc.APP + "/", { waitUntil: "commit" });
    eintragen("demarrage", "froid", await fenster(page, cdp, { ab: 0, m0, maskeOk: true }));
    await page.fill("input[type=email]", KONTO_MA.email);
    await page.fill("input[type=password]", PASSWORT);
    banc.null(); m0 = await metriken(cdp);
    const ab = await page.evaluate(() => { const t = performance.now(); document.querySelector("form button[type=submit]").click(); return t; });
    eintragen("connexion", "froid", await fenster(page, cdp, { ab, bereit: PLAN_DA, m0, max: 120000 }));
    await banc.ruhe(2500);
    sitzung = await ctx.storageState();
    await page.close();
    const w = await seite(ctx, CPU);
    banc.null(); m0 = await metriken(w.cdp);
    await w.page.goto(banc.APP + "/", { waitUntil: "commit" });
    eintragen("demarrage", "chaud", await fenster(w.page, w.cdp, { ab: 0, bereit: PLAN_DA, m0, max: 120000 }));
    fremdAlle += fremd.length; for (const f of [...fehler, ...w.fehler]) seitenFehler.add(f);
    await ctx.close();
  }
  if (!sitzung) {   // --ecrans sans « demarrage » : une connexion non mesurée pour avoir la session
    const { ctx } = await kontext(banc); const { page } = await seite(ctx, 1);
    await page.goto(banc.APP + "/"); await page.fill("input[type=email]", KONTO_MA.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click()); await bisPlan(page); await banc.ruhe(2000);
    sitzung = await ctx.storageState(); await ctx.close();
  }

  // ---------- 1bis. le repos : ce que l'app charge TOUTE SEULE après le Plan (préchargement des écrans « faul », 8 s) ----------
  if (!NUR || NUR.test("repos")) for (let i = 0; i < LAEUFE; i++) {
    const { ctx, fremd } = await kontext(banc);
    await ctx.addInitScript((s) => { try { for (const o of s.origins || []) if (o.origin === location.origin) for (const kv of o.localStorage || []) if (localStorage.getItem(kv.name) == null) localStorage.setItem(kv.name, kv.value); } catch { /* stockage fermé */ } }, sitzung);
    const { page, cdp, fehler } = await seite(ctx, CPU);
    await page.goto(banc.APP + "/", { waitUntil: "commit" });
    await bisPlan(page); await banc.ruhe(1500, 6000);
    banc.null(); const m0 = await metriken(cdp);
    const ab = await page.evaluate(() => performance.now());
    await warten(13000);   // VERZOEGERUNG_MS = 8000 + creux (5 s au plus)
    eintragen("repos", "froid", await fenster(page, cdp, { ab, bereit: PLAN_DA, m0, max: 30000 }));
    fremdAlle += fremd.length; for (const f of fehler) seitenFehler.add(f);
    await ctx.close();
  }

  // ---------- 2. chaque écran : à froid (contexte neuf + session), puis à chaud ----------
  for (const E of ECRANS) for (let i = 0; i < LAEUFE; i++) {
    const { ctx, fremd } = await kontext(banc, { sparen: true });   // le préchargement au repos est mesuré à part (« repos »)
    await ctx.addInitScript((s) => { try { for (const o of s.origins || []) if (o.origin === location.origin) for (const kv of o.localStorage || []) if (localStorage.getItem(kv.name) == null) localStorage.setItem(kv.name, kv.value); } catch { /* stockage fermé */ } }, sitzung);
    const { page, cdp, fehler } = await seite(ctx, CPU);
    banc.null(); let m0 = await metriken(cdp);
    await page.goto(banc.APP + "/", { waitUntil: "commit" });
    const start = await fenster(page, cdp, { ab: 0, bereit: PLAN_DA, m0, max: 120000 });
    eintragen("demarrage-session", "froid", start);   // cache HTTP vide, session présente : le cas « l'app a été mise à jour »
    await banc.ruhe(2000, 30000);
    for (const art of ["froid", "chaud"]) {
      if (art === "chaud") {   // retour au Plan, au repos
        await page.keyboard.press("Escape").catch(() => {}); await warten(150);
        await page.evaluate(() => { for (const b of document.querySelectorAll("button.mx-x, button.nc-close, button.m-x, button[aria-label='Zurück']")) if (b.offsetParent !== null) b.click(); }).catch(() => {});
        await warten(300);
        await tap(page, anker("ma-tab-plan")); await bisPlan(page); await banc.ruhe(1200, 20000);
        if (E.id === "plan-woche") { await tap(page, "button[aria-label='Vorherige Woche']"); await warten(400); await banc.ruhe(1200, 20000); }
      }
      let fehlt = false;
      for (const v of E.vor || []) { const t = await tap(page, v[0], v[1] || ""); if (t == null) fehlt = true; await warten(500); await banc.ruhe(1200, 20000); }
      banc.null(); m0 = await metriken(cdp);
      let ab;
      if (E.tippen) { ab = await page.evaluate(() => performance.now()); await page.locator("input[role=combobox]").first().pressSequentially(E.tippen, { delay: 60 }).catch(() => { fehlt = true; }); }
      else ab = await tap(page, E.auf[0], E.auf[1] || "");
      if (ab == null || fehlt) { eintragen(E.id, art, { ok: false, nutzbar: null, geste_fehlt: true, _reqs: [], _dups: [], _stat: [] }); continue; }
      eintragen(E.id, art, await fenster(page, cdp, { ab, bereit: da(E.bereit), m0, max: 45000 }));
    }
    fremdAlle += fremd.length; for (const f of fehler) seitenFehler.add(f);
    await ctx.close();
  }
} catch (e) { console.error("BANC CASSÉ : " + (e.stack || e)); await banc.close(); process.exit(2); }

// ---------- 3. médiane et pire ----------
const FELDER = ["nutzbar", "erst", "req_n", "req_kb", "req_gz_kb", "req_leer", "req_dup", "kette", "db_ms", "db_max", "req_fehler", "schreib", "stat_n", "js_n", "stat_gz_kb", "stat_roh_kb", "commits", "lt_n", "lt_max", "lt_summe", "tbt", "script_ms", "task_ms", "layout_ms", "knoten"];
const ecrans = {};
for (const [id, arten] of Object.entries(roh)) { ecrans[id] = { nom: (ECRANS.find((e) => e.id === id) || {}).nom || id };
  for (const [art, l] of Object.entries(arten)) {
    const z = { n: l.length, ok: l.filter((x) => x.ok).length };
    for (const f of FELDER) { z[f] = { med: median(l.map((x) => x[f])), pire: pire(l.map((x) => x[f])) }; }
    z.nutzbar.vals = l.map((x) => x.nutzbar);
    // le passage médian (par temps) donne la liste des requêtes et des fichiers
    const s = [...l].filter((x) => x.nutzbar != null).sort((a, b) => a.nutzbar - b.nutzbar); const mitte = s[Math.floor((s.length - 1) / 2)] || l[0];
    z.requetes = (mitte._reqs || []).slice(0, 60); z.doublons = mitte._dups || []; z.fichiers = mitte._stat || [];
    ecrans[id][art] = z; } }
const aus = { sonde: "ma-l-sonde", tete: arg("tete", ""), monde: banc.monde ? { gonfle: "86 MA, 2 ans — INVENTÉ, taille réelle inconnue", ...banc.monde } : "petit monde du boot-bank", variante: "VITE_MA_SCHLANK=" + VARIANTE, quand: new Date().toISOString(), appareil: "360x740, mobile, CPU x" + CPU, reseau: `RTT ${RTT} ms, ${BW / 1e6} Mo/s partagés, 6 connexions`, passages: LAEUFE,
  etranger: fremdAlle, double_manque: [...new Set(banc.b.rest.fremd)].slice(0, 20), erreurs_page: [...seitenFehler].slice(0, 20), ecrans };
if (arg("json")) { fs.mkdirSync(path.dirname(path.resolve(arg("json"))), { recursive: true }); fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1) + "\n"); }
console.log(`\nMA · 360×740 · CPU ×${CPU} · ${aus.reseau} · ${VARIANTE} · médiane / pire de ${LAEUFE}`);
console.log("écran".padEnd(20), "cas".padEnd(6), "utilisable ms".padStart(15), "req".padStart(5), "Ko".padStart(7), "dbl".padStart(4), "vide".padStart(5), "chaîne".padStart(7), "fich".padStart(5), "gz Ko".padStart(7), "commits".padStart(8), "LT n".padStart(5), "LT max".padStart(7), "TBT".padStart(6));
for (const [id, e] of Object.entries(ecrans)) for (const art of ["froid", "chaud"]) { const z = e[art]; if (!z) continue;
  console.log(id.padEnd(20), art.padEnd(6), `${z.nutzbar.med} / ${z.nutzbar.pire}`.padStart(15), String(z.req_n.med).padStart(5), String(z.req_kb.med).padStart(7), String(z.req_dup.med).padStart(4), String(z.req_leer.med).padStart(5), String(z.kette.med).padStart(7), String(z.stat_n.med).padStart(5), String(z.stat_gz_kb.med).padStart(7), String(z.commits.med).padStart(8), String(z.lt_n.med).padStart(5), String(z.lt_max.med).padStart(7), String(z.tbt.med).padStart(6)); }
console.log(`requêtes hors 127.0.0.1 : ${fremdAlle} · appels que le double ne sait pas : ${aus.double_manque.length} · erreurs de page : ${aus.erreurs_page.length}`);
await banc.close();
if (flag("streng") && fremdAlle > 0) process.exit(1);
