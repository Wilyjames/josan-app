// ============================================================
//  PROFILS-1111 · off-l · SONDE 2 — LE REJEU DE LA FILE HORS LIGNE À LA REPRISE DU RÉSEAU (10, 100, 500 entrées).
//
//  App ouverte et au repos (profil --rolle, chefin par défaut : elle peut écrire toute clé). On dépose N entrées
//  dans la file (« ausstand:schreiben », la forme exacte qu'écrit storage.js#ausstandMerken : une entrée par clé,
//  signée du compte), puis on annonce le retour du réseau (événement `online`, le déclencheur de storage.js:1608).
//  Mesuré jusqu'à la file vide : durée, requêtes Supabase (total, par entrée, en parallèle ou non), setItem /
//  getItem de localStorage (nombre, octets, ms bloquantes), tâches longues, commits React.
//  node scripts/profils-1111/off-l-rejeu.mjs [--n 10,100,500] [--cpu 4] [--laeufe 5] [--octets 200] [--aus F.json]
//  Code : 0 mesuré ; 1 = des entrées ne sont pas parties ; 2 banc cassé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { arg, flag, warten, bauen, dienen, welt, starten, kontext, anmelden, stat, maschine, NAV , anonym } from "./off-l-lib.mjs";

const ROLLE = arg("rolle", "chefin");
const CPU = Number(arg("cpu", 1));
const LAEUFE = Number(arg("laeufe", 5));
const NS = String(arg("n", "10,100,500")).split(",").map(Number);
const OCTETS = Number(arg("octets", 200));
const PRAEFIX = arg("praefix", "chat:konv:offl-sonde-");   // une famille que la chefin a le droit d'écrire (state:<inventé> est refusé par la RLS : 403)
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "off-l-dist-A")));
const AUS = arg("aus", null);
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.stack ? e.stack : e}`); process.exit(2); };

const SPION = () => {
  const m = (window.__m = { ls: { get: 0, set: 0, getB: 0, setB: 0, ms: 0, fileSet: 0, fileSetB: 0, fileGet: 0, fileGetB: 0 }, lang: [], commits: 0 });
  const P = Storage.prototype; const g = P.getItem, s = P.setItem;
  P.getItem = function (k) { const t = performance.now(); const v = g.call(this, k); m.ls.ms += performance.now() - t; m.ls.get++; m.ls.getB += v ? v.length : 0; if (k === "ausstand:schreiben") { m.ls.fileGet++; m.ls.fileGetB += v ? v.length : 0; } return v; };
  P.setItem = function (k, v) { const t = performance.now(); try { return s.call(this, k, v); } finally { m.ls.ms += performance.now() - t; m.ls.set++; m.ls.setB += String(v).length; if (k === "ausstand:schreiben") { m.ls.fileSet++; m.ls.fileSetB += String(v).length; } } };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) m.lang.push(Math.round(e.duration)); }).observe({ type: "longtask", buffered: true }); } catch { /* */ }
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, isDisabled: false, renderers: new Map(), inject() { return 1; }, onCommitFiberRoot() { m.commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} };
};

let srv, w, browser, konto;
try { await bauen(DIST, { neu: flag("neu-bauen") }); srv = await dienen(DIST); w = await welt({ log: (s) => console.error(s) }); browser = await starten(); } catch (e) { kaputt("montage", e); }
let zustand;
try { const { ctx } = await kontext(browser, { netz: w.netz, ...srv, breite: 1440, mobil: false }); const p = await ctx.newPage(); await p.goto(srv.APP, { waitUntil: "load" }); konto = await anmelden(p, ROLLE); await warten(4000); zustand = await ctx.storageState(); await ctx.close(); } catch (e) { kaputt("connexion", e); }

const ergebnis = {}; let offen = 0; let nr = 0;
for (const N of NS) {
  const passen = [];
  for (let i = 0; i < LAEUFE; i++) {
    nr++;
    try {
      const { ctx, netz } = await kontext(browser, { netz: w.netz, ...srv, breite: 1440, mobil: false, storageState: zustand });
      await ctx.addInitScript(SPION);
      const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page); if (CPU > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
      await page.goto(srv.APP, { waitUntil: "commit" }); await page.waitForSelector(NAV, { timeout: 120000 });
      // repos : plus de requête depuis 3 s
      { let l = netz.supa.length, seit = Date.now(); while (Date.now() - seit < 3000) { await warten(250); if (netz.supa.length !== l) { l = netz.supa.length; seit = Date.now(); } } }
      // dépôt de N entrées, forme de storage.js#ausstandMerken (json, ts, grund, konto)
      const taille = await page.evaluate(({ N, OCTETS, PRAEFIX, konto, nr }) => {
        const o = {}; for (let k = 0; k < N; k++) o[`${PRAEFIX}${nr}-${k}`] = { json: JSON.stringify({ nr: k, text: "x".repeat(OCTETS) }), ts: Date.now() - (N - k), grund: "netz", konto };
        const t = JSON.stringify(o); localStorage.setItem("ausstand:schreiben", t); return t.length;
      }, { N, OCTETS, PRAEFIX, konto: konto.id, nr });
      const vor = await page.evaluate(() => JSON.parse(JSON.stringify(window.__m))); netz.supa.length = 0;
      const t0 = Date.now(); await page.evaluate(() => window.dispatchEvent(new Event("online")));
      // jusqu'à la file vide (ou 180 s)
      let rest = N; let leer = null; let letzte = N; let seit = Date.now();
      while (Date.now() - t0 < 180000) { await warten(100); rest = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}")).length); if (rest === 0) { leer = Date.now() - t0; break; } if (rest !== letzte) { letzte = rest; seit = Date.now(); } else if (Date.now() - seit > 20000) break; }
      await warten(1500);
      const nach = await page.evaluate(() => JSON.parse(JSON.stringify(window.__m))); const supa = netz.supa.slice();
      // parallélisme : au plus combien de requêtes en vol ? (journal = fin de requête ; on regarde les écarts d'arrivée)
      const arten = {}; for (const r of supa) arten[r.kurz] = (arten[r.kurz] || 0) + 1;
      const angekommen = Number((await w.db.query("select count(*)::int n from app_state where key like $1", [`${PRAEFIX}${nr}-%`])).rows[0].n);
      passen.push({ N, tailleFile: taille, duree: leer, reste: rest, arrivees: angekommen, supa: supa.length, parEntree: +(supa.length / N).toFixed(2), sortes: arten, erreurs: supa.filter((r) => r.status >= 400).length,
        fileSet: nach.ls.fileSet - vor.ls.fileSet, fileSetOctets: nach.ls.fileSetB - vor.ls.fileSetB, fileGet: nach.ls.fileGet - vor.ls.fileGet, fileGetOctets: nach.ls.fileGetB - vor.ls.fileGetB, lsSet: nach.ls.set - vor.ls.set, lsSetOctets: nach.ls.setB - vor.ls.setB, lsGet: nach.ls.get - vor.ls.get, lsGetOctets: nach.ls.getB - vor.ls.getB, ls_ms: Math.round(nach.ls.ms - vor.ls.ms),
        longues_n: nach.lang.length - vor.lang.length, longues_ms: nach.lang.slice(vor.lang.length).reduce((a, b) => a + b, 0), longue_max: nach.lang.slice(vor.lang.length).reduce((a, b) => Math.max(a, b), 0), commits: nach.commits - vor.commits,
        exemple: i === 0 ? supa.slice(0, 8).map((r) => `${r.kurz} ${r.status} ${(r.body || "").slice(0, 80)}`) : undefined });
      if (rest) offen++;
      await ctx.close();
      console.error(`N=${N} passe ${i + 1}/${LAEUFE} : ${leer} ms · ${supa.length} requêtes · file écrite ${nach.ls.fileSet - vor.ls.fileSet}× (${nach.ls.fileSetB - vor.ls.fileSetB} o) · reste ${rest} · arrivées ${angekommen}`);
    } catch (e) { passen.push({ N, erreur: String(e && e.message || e).slice(0, 200) }); console.error(`N=${N} passe ${i + 1} : ERREUR ${String(e && e.message || e).slice(0, 200)}`); }
  }
  const z = (f) => { const a = passen.map(f).filter((x) => Number.isFinite(x)); return a.length ? stat(a) : null; };
  ergebnis[N] = { tailleFile: z((p) => p.tailleFile), duree_ms: z((p) => p.duree), ms_par_entree: z((p) => p.duree != null ? +(p.duree / N).toFixed(1) : NaN), supa: z((p) => p.supa), supa_par_entree: z((p) => p.parEntree), fileSet: z((p) => p.fileSet), fileSetOctets: z((p) => p.fileSetOctets), fileSet_x_taille: z((p) => +(p.fileSetOctets / p.tailleFile).toFixed(1)), fileGet: z((p) => p.fileGet), fileGetOctets: z((p) => p.fileGetOctets), fileGet_x_taille: z((p) => +(p.fileGetOctets / p.tailleFile).toFixed(1)), ls_ms: z((p) => p.ls_ms), longues_ms: z((p) => p.longues_ms), longue_max: z((p) => p.longue_max), commits: z((p) => p.commits), reste: z((p) => p.reste), arrivees: z((p) => p.arrivees), sortes: passen[0] && passen[0].sortes, exemple: passen[0] && passen[0].exemple, erreurs: passen.filter((p) => p.erreur).map((p) => p.erreur) };
}
await browser.close(); srv.server.close(); await w.zu();
const bilan = { sonde: "off-l-rejeu", commande: "node " + process.argv.slice(1).map((a) => a.replace(process.cwd() + "/", "")).join(" "), machine: await maschine(), rolle: ROLLE, cpu: CPU, passes: LAEUFE, octetsParEntree: OCTETS, resume: ergebnis };
console.log(JSON.stringify(ergebnis, (k, v) => (v && v.werte ? `${v.median} [${v.min}–${v.max}]` : v), 1));
if (AUS) { fs.mkdirSync(path.dirname(AUS), { recursive: true }); fs.writeFileSync(AUS, await anonym(JSON.stringify(bilan, null, 1))); console.error("écrit : " + AUS); }
process.exit(offen ? 1 : 0);
