// ============================================================
//  PROFILS-1111 · off-l · SONDE 3 — LE COÛT D'UNE MISE À JOUR DE VERSION, QUAND UN SEUL ÉCRAN CHANGE.
//
//  Deux builds : A (l'arbre) et B (le même arbre, UNE chaîne changée dans UN écran feuille — par défaut
//  src/modules/ma/MeineUnterschriften.jsx, un chunk de ~3 Ko). --b-bauen fabrique B dans un worktree jetable
//  (jamais commité).
//   ① statique : fichiers de B dont le NOM n'existe pas dans A = ce qu'un appareil à jour de A doit retélécharger
//      (octets bruts et brotli q5) ; part due à la cascade des empreintes (un chunk change de nom → tous ceux qui
//      l'importent changent de nom aussi, jusqu'au bundle d'entrée).
//   ② navigateur (--navigateur) : Mitarbeiter sur A, cache chaud ; le serveur passe à B ; second démarrage →
//      le SW s'installe, annonce « neue-version », la page se recharge : octets réellement retéléchargés
//      (journal du serveur), requêtes, fichiers de A restés au cache.
//  node scripts/profils-1111/off-l-maj.mjs --a DIST_A --b DIST_B [--b-bauen] [--navigateur] [--laeufe 5] [--aus F.json]
//  PR-off-l-02 · BANC ROUGE VOULU (compte, pas de temps) : code 1 tant que plus de MAX_RENOMMES (3) fichiers changent de nom
//  pour UN écran feuille modifié — le chunk de l'écran, et au plus le bundle d'entrée et la carte des écrans paresseux.
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { arg, flag, warten, dienen, welt, starten, kontext, anmelden, cacheInhalt, stat, maschine, NAV , anonym } from "./off-l-lib.mjs";

const A = path.resolve(arg("a", path.join(process.env.BANK_TMP || "/tmp", "off-l-dist-A")));
const B = path.resolve(arg("b", path.join(process.env.BANK_TMP || "/tmp", "off-l-dist-B")));
const ZIEL = arg("ziel", "src/modules/ma/MeineUnterschriften.jsx");
const LAEUFE = Number(arg("laeufe", 5));
const AUS = arg("aus", null);
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.stack ? e.stack : e}`); process.exit(2); };
const br = (f) => zlib.brotliCompressSync(fs.readFileSync(f), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }).length;

if (flag("b-bauen")) {
  try {
    const wt = path.join(process.env.BANK_TMP || "/tmp", "off-l-wt-B");
    if (!fs.existsSync(wt)) execFileSync("git", ["worktree", "add", "--detach", wt, "HEAD"], { stdio: "inherit" });
    if (!fs.existsSync(path.join(wt, "node_modules"))) fs.symlinkSync(path.join(process.cwd(), "node_modules"), path.join(wt, "node_modules"));
    const f = path.join(wt, ZIEL); let s = fs.readFileSync(path.join(process.cwd(), ZIEL), "utf8");
    const m = /tt\("([^"]{6,})"\)/.exec(s); if (!m) throw new Error("aucune chaîne tt(\"…\") dans " + ZIEL);
    s = s.replace(m[0], `tt("${m[1]} ")`); fs.writeFileSync(f, s);   // UNE chaîne, un espace de plus
    console.error(`B : « ${m[1]} » + un espace, dans ${ZIEL}`);
    execFileSync("node", [path.join(wt, "scripts/profils-1111/off-l-bauen.mjs"), B], { cwd: wt, stdio: "inherit", env: { ...process.env } });
  } catch (e) { kaputt("build B", e); }
}
for (const d of [A, B]) if (!fs.existsSync(path.join(d, "sw.js"))) kaputt("dist", d + " manque");

// ① statique
const liste = (d) => new Map(fs.readdirSync(path.join(d, "assets")).map((f) => [f, fs.statSync(path.join(d, "assets", f)).size]));
const a = liste(A), b = liste(B);
const stamm = (f) => f.replace(/-[A-Za-z0-9_-]{8}(\.[a-z0-9.]+)$/, "$1");
const neu = [...b.keys()].filter((f) => !a.has(f));
const inhaltGleich = (f) => { const alt = [...a.keys()].find((x) => stamm(x) === stamm(f)); if (!alt) return null; const x = fs.readFileSync(path.join(A, "assets", alt), "utf8"), y = fs.readFileSync(path.join(B, "assets", f), "utf8"); let diff = 0; const n = Math.max(x.length, y.length); if (x.length !== y.length) diff = Math.abs(x.length - y.length); let i = 0; while (i < Math.min(x.length, y.length) && diff < 100000) { if (x[i] !== y[i]) diff++; i++; } return { alt, differences: diff, longueur: n }; };
const detail = neu.map((f) => { const g = inhaltGleich(f); return { fichier: f, octets: b.get(f), br: br(path.join(B, "assets", f)), caracteresChanges: g ? g.differences : null }; }).sort((x, y) => y.octets - x.octets);
const swAendert = fs.readFileSync(path.join(A, "sw.js"), "utf8") !== fs.readFileSync(path.join(B, "sw.js"), "utf8");
const statique = { fichiersBuild: b.size, octetsBuild: [...b.values()].reduce((x, y) => x + y, 0), renommes_n: neu.length, renommes_octets: detail.reduce((x, d) => x + d.octets, 0), renommes_br: detail.reduce((x, d) => x + d.br, 0),
  // la « vraie » différence : le chunk de l'écran touché ; le reste n'a changé que par les NOMS qu'il cite
  vraiChangement_octets: Math.min(...detail.map((d) => d.octets)), swChange: swAendert, detail };
console.log(`① statique : ${neu.length} fichier(s) sur ${b.size} changent de nom → ${statique.renommes_octets} o bruts (${statique.renommes_br} o brotli) à retélécharger pour ${ZIEL}`);
for (const d of detail) console.log(`   ${d.fichier}  ${d.octets} o (${d.br} br)  ${d.caracteresChanges} caractère(s) différent(s)`);

// ② navigateur
let navigateur = null;
if (flag("navigateur")) {
  let srv, w, browser;
  try { srv = await dienen(A); w = await welt({ log: (s) => console.error(s) }); browser = await starten(); } catch (e) { kaputt("montage", e); }
  const passen = [];
  for (let i = 0; i < LAEUFE; i++) {
    try {
      srv.zustand.dist = A;
      const { ctx } = await kontext(browser, { netz: w.netz, ...srv, breite: 390, mobil: true });
      let page = await ctx.newPage(); await page.goto(srv.APP, { waitUntil: "load" }); await anmelden(page, "mitarbeiter");
      await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
      await page.reload({ waitUntil: "load" }); await page.waitForSelector(NAV);
      // cache chaud de A : on attend le vorrat (8 s de retard voulu) et la stabilité
      { let vor = -1, seit = Date.now(); const ab = Date.now(); while (Date.now() - ab < 90000) { await warten(1000); const n = (await cacheInhalt(page)).length; if (n !== vor) { vor = n; seit = Date.now(); } else if (Date.now() - seit >= 12000) break; } }
      const vorher = await cacheInhalt(page); await page.close();
      // le serveur passe à B ; second démarrage
      srv.zustand.dist = B; srv.zustand.log.length = 0;
      page = await ctx.newPage(); let neuladungen = 0; page.on("framenavigated", (f) => { if (f === page.mainFrame()) neuladungen++; });
      const t0 = Date.now(); await page.goto(srv.APP, { waitUntil: "commit" }); await page.waitForSelector(NAV, { timeout: 120000 });
      // jusqu'à ce que la page tourne sur B (bundle d'entrée de B chargé) et que le cache ne bouge plus
      const einstiegB = [...b.keys()].find((f) => /^index-.*\.js$/.test(f));
      let aufB = null; { const ab = Date.now(); while (Date.now() - ab < 120000) { await warten(500); const ok = await page.evaluate((f) => !!document.querySelector(`script[src*="${f}"]`), einstiegB).catch(() => false); if (ok) { aufB = Date.now() - t0; break; } } }
      await page.waitForSelector(NAV, { timeout: 120000 }).catch(() => {});
      { let vor = -1, seit = Date.now(); const ab = Date.now(); while (Date.now() - ab < 90000) { await warten(1000); const n = (await cacheInhalt(page).catch(() => [])).length; if (n !== vor) { vor = n; seit = Date.now(); } else if (Date.now() - seit >= 12000) break; } }
      const nachher = await cacheInhalt(page); const log = srv.zustand.log.slice();
      const namenB = new Set([...b.keys()].map((f) => "/assets/" + f));
      passen.push({ t_surB_ms: aufB, navigations: neuladungen, site_n: log.length, site_octets: log.reduce((x, r) => x + r.bytes, 0), site_br: log.reduce((x, r) => x + r.br, 0), assets_n: log.filter((r) => r.p.startsWith("/assets/")).length, assets_octets: log.filter((r) => r.p.startsWith("/assets/")).reduce((x, r) => x + r.bytes, 0),
        cacheAvant: vorher.length, cacheApres: nachher.length, cacheApres_octets: nachher.reduce((x, c) => x + c.bytes, 0), perimesRestes_n: nachher.filter((c) => c.url.startsWith("/assets/") && !namenB.has(c.url)).length, perimesRestes_octets: nachher.filter((c) => c.url.startsWith("/assets/") && !namenB.has(c.url)).reduce((x, c) => x + c.bytes, 0), liste: i === 0 ? log.map((r) => r.p + (r.s304 ? " 304" : " " + r.bytes)) : undefined });
      console.error(`passe ${i + 1}/${LAEUFE} : sur B en ${aufB} ms · ${log.length} requêtes · ${log.reduce((x, r) => x + r.bytes, 0)} o`);
      await ctx.close();
    } catch (e) { passen.push({ erreur: String(e && e.message || e).slice(0, 200) }); console.error("ERREUR " + String(e && e.message || e).slice(0, 200)); }
  }
  await browser.close(); srv.server.close(); await w.zu();
  const z = (f) => { const x = passen.map(f).filter((v) => Number.isFinite(v)); return x.length ? stat(x) : null; };
  navigateur = { passes: LAEUFE, t_surB_ms: z((p) => p.t_surB_ms), navigations: z((p) => p.navigations), site_n: z((p) => p.site_n), site_octets: z((p) => p.site_octets), site_br: z((p) => p.site_br), assets_n: z((p) => p.assets_n), assets_octets: z((p) => p.assets_octets), cacheAvant: z((p) => p.cacheAvant), cacheApres: z((p) => p.cacheApres), perimesRestes_n: z((p) => p.perimesRestes_n), perimesRestes_octets: z((p) => p.perimesRestes_octets), liste: passen[0] && passen[0].liste, erreurs: passen.filter((p) => p.erreur).map((p) => p.erreur) };
  console.log("② navigateur : " + JSON.stringify(navigateur, (k, v) => (v && v.werte ? `${v.median} [${v.min}–${v.max}]` : v), 1));
}
const bilan = { sonde: "off-l-maj", commande: "node " + process.argv.slice(1).map((x) => x.replace(process.cwd() + "/", "")).join(" "), machine: await maschine(), ecranTouche: ZIEL, statique, navigateur };
if (AUS) { fs.mkdirSync(path.dirname(AUS), { recursive: true }); fs.writeFileSync(AUS, await anonym(JSON.stringify(bilan, null, 1))); console.error("écrit : " + AUS); }
const MAX_RENOMMES = 3;
if (statique.renommes_n > MAX_RENOMMES) { console.log(`ROUGE PR-off-l-02 : ${statique.renommes_n} fichiers changent de nom (borne ${MAX_RENOMMES}) pour un écran de ${statique.vraiChangement_octets} o`); process.exit(1); }
console.log(`VERT PR-off-l-02 : ${statique.renommes_n} fichier(s) changent de nom`);
process.exit(0);
