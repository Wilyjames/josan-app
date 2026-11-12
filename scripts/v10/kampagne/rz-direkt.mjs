// ============================================================
//  VT2609 · RZ-DIREKT — lanceur direct d'une recette rz-*.schirm.mjs,
//  qui contourne la garde partagée de schirm.mjs (scripts/v10/gemeinsam.mjs,
//  fonctions schirmLesen/schirmDeutung/sitzungAmSchirm).
//
//  LE DÉFAUT MESURÉ (11.09.2026, chaîne Kraftstoff) : schirmDeutung ne
//  reconnaît « connecté » que par `nav.side-nav` (la coquille des comptes de
//  rôle) — jamais par `nav.tabbar` (la coquille MOBILE du Mitarbeiter,
//  App.jsx l.13154-13159, rendue pour tout compte mNN de la campagne).
//  Preuve : `JOSAN_V10_KAMPAGNE=1 JOSAN_V10_UHR=2026-09-24T06:00:00+02:00
//  node scripts/v10/schirm/schirm.mjs --url <staging>
//  --profil …/profil-vt2609-m03 --filtre vt2609-uhr` — état « unentschieden »
//  pendant 150 s (le plafond « jeton vivant »), verdict SANS MESURE, ALORS
//  QUE l'écran affiche correctement le tabbar MA. Toute recette « braucht:
//  sitzung » posée sous un profil mNN est donc actuellement SAUTÉE par
//  schirm.mjs, jamais jouée — pas seulement celles de Kraftstoff : les
//  familles ma-tag, ma-antrag, ma-vorschuss, ma-rueckgabe (REZEPTE.md §5)
//  tournent toutes sous mNN et partagent le même sort. Consigné dans
//  BEFUNDE.jsonl : le correctif propre (reconnaître `nav.tabbar` comme
//  « angemeldet » dans schirmDeutung) revient au pupitre — scripts/v10/
//  gemeinsam.mjs est hors du périmètre d'une recette (REZEPTE.md §4.6).
//
//  25.09.2026 — CETTE GARDE EST RÉPARÉE, ET CET EN-TÊTE LE DISAIT ENCORE
//  CASSÉE. `schirmDeutung` reconnaît la coquille mobile du Mitarbeiter depuis
//  (gemeinsam.mjs:340, `maApp: .maapp || nav.tabbar`, et :386 « la coquille du
//  Mitarbeiter est rendue … : l'app ne se rend pas sans session »). Les
//  familles ma-tag, ma-antrag, ma-vorschuss, ma-rueckgabe se jouent donc par
//  le joueur officiel (spielen.mjs → schirm.mjs), comme le paragraphe suivant
//  l'annonçait pour « le jour où la garde est réparée ». Ce jour est passé.
//
//  Le texte au-dessus reste, parce qu'il porte la MESURE du 11.09 et qu'une
//  mesure ne s'efface pas ; mais il ne décrit plus le présent. Ne pas partir
//  d'ici pour contourner une garde qui tient : un contournement inutile cache
//  les défauts que la garde attrape.
//
//  CE SCRIPT NE REMPLACE PAS schirm.mjs : il sert UNIQUEMENT à la mise au
//  point (contrat §3.3, gestes d'essai) tant que la garde n'est pas
//  réparée. Il prend la MÊME écluse par profil (CHROME-<profil>) que
//  schirm.mjs pour ne jamais heurter un lancement concurrent sur le même
//  dossier Chrome, ouvre Chrome sur le MÊME profil, installe la même
//  horloge de test, et appelle `probe.joue(page, o)` de la recette visée —
//  sans jamais lire nav.side-nav. Le jour où la garde est réparée, le
//  joueur officiel (spielen.mjs → schirm.mjs) rejoue la même recette sans
//  ce détour, aucun fichier de recette n'a besoin de changer.
//
//  Usage :
//    node scripts/v10/kampagne/rz-direkt.mjs --profil <chemin ABSOLU> \
//      --url <base> --rezept rz-ma-kraftstoff-anfrage \
//      --gesten '<JSON [{id,tag,profil,text,ref,params}]>' \
//      [--uhr <ISO>] [--rapport <nom>.json]
//  (JOSAN_V10_GESTEN et JOSAN_V10_UHR sont acceptées à la place des drapeaux.)
// ============================================================
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { join, dirname, isAbsolute } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homedir } from "node:os";
import puppeteer from "puppeteer-core";
import { chromePfad, ZAEHLER_QUELLE } from "../gemeinsam.mjs";
import { mitSchleuse } from "../moteur/schleuse.mjs";
import { bildPfad } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

const args = process.argv.slice(2);
const lireArg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };

const PROFIL = lireArg("--profil", null);
const BASE = lireArg("--url", "https://josan-app-staging.josan-cockpit.workers.dev");
const REZEPT = lireArg("--rezept", "");
const UHR = (process.env.JOSAN_V10_UHR || lireArg("--uhr", "") || "").trim();
const GESTEN_BRUT = process.env.JOSAN_V10_GESTEN || lireArg("--gesten", "[]");
const RAPPORT = lireArg("--rapport", `RZ-DIREKT-${REZEPT}.json`);

if (!PROFIL || !isAbsolute(PROFIL)) { console.error("rz-direkt: --profil (chemin ABSOLU) est requis"); process.exit(2); }
if (!REZEPT) { console.error("rz-direkt: --rezept <nom-de-fichier-sans-extension> est requis"); process.exit(2); }
if (UHR && Number.isNaN(new Date(UHR).getTime())) { console.error(`rz-direkt: --uhr REFUSÉ (« ${UHR} »)`); process.exit(2); }

process.env.JOSAN_V10_GESTEN = GESTEN_BRUT; // la recette le relit via gestenLesen()

// Même feinte d'horloge que schirm.mjs (copiée : schirm.mjs est un script à
// exécution directe, l'importer déclencherait tout son CLI).
const uhrQuelle = (offsetMs) => `(() => {
  const RealDate = Date; let offset = ${Math.round(offsetMs)};
  try { const z = sessionStorage.getItem("__josanUhrZiel"); if (z) offset = new RealDate(z).getTime() - RealDate.now(); } catch (e) {}
  const NL = String.fromCharCode(10);
  const __josanUhrFremd = () => {
    const lim = Error.stackTraceLimit; Error.stackTraceLimit = 8;
    const s = String(new Error().stack || ""); Error.stackTraceLimit = lim;
    const lignes = s.split(NL).slice(1).filter((l) => l.indexOf("__josanUhr") < 0);
    return lignes.length > 0 && lignes[0].indexOf("/assets/supabase-") >= 0;
  };
  const __josanUhrNow = () => RealDate.now() + (__josanUhrFremd() ? 0 : offset);
  function __josanUhrDate(...a) {
    if (!new.target) return new RealDate(__josanUhrNow()).toString();
    return a.length === 0 ? new RealDate(__josanUhrNow()) : new RealDate(...a);
  }
  __josanUhrDate.prototype = RealDate.prototype;
  __josanUhrDate.now = __josanUhrNow;
  __josanUhrDate.parse = RealDate.parse; __josanUhrDate.UTC = RealDate.UTC;
  Object.defineProperty(__josanUhrDate, "name", { value: "Date" });
  window.Date = __josanUhrDate;
  // 09.10.2026 (LAUF 3) : un saut d horloge n est pas une inactivite ; voir
  // le meme bloc dans scripts/v10/schirm/schirm.mjs (SitzungsWache, 25 min).
  window.__josanUhr = {
    setzen: (iso) => { offset = new RealDate(iso).getTime() - RealDate.now(); try { sessionStorage.setItem("__josanUhrZiel", iso); } catch (e) {} try { window.dispatchEvent(new Event("pointerdown")); } catch (e) {} return offset; },
    offset: () => offset, echt: () => RealDate.now(), ziel: () => new RealDate(RealDate.now() + offset).toISOString(),
  };
})();`;

// 11.09.2026 (LAUF 2) — LE POOL TIENT LE PROFIL, PAS L'ÉCLUSE. Depuis que
// `chrome-pool.mjs` garde un Chrome ouvert par profil (ordre de le propriétaire : « les
// fenêtres ne se ferment plus »), l'écluse se libère à la fin d'une recette mais
// le navigateur, lui, reste en vie. Un rz-direkt qui lançait SON Chrome sur le
// même userDataDir mourait aussitôt : « The browser is already running for … ».
// Il se connecte donc au pool comme le lanceur (schirm.mjs l.482-500), et ne
// relance le sien que si le pool ne répond pas.
async function poolVerbinden(profil) {
  if (!profil) return null;
  let karte = null;
  try {
    const p = join(homedir(), "JosanV10", "chrome-pool.json");
    if (!existsSync(p)) return null;
    karte = JSON.parse(readFileSync(p, "utf8"));
  } catch { return null; }
  try {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 90000);
    const u = `http://127.0.0.1:${karte.port}/ws?profil=${encodeURIComponent(profil)}`;
    const r = await fetch(u, { signal: ac.signal }).then((x) => x.json()).finally(() => clearTimeout(t));
    return r && r.ws ? r : null;
  } catch (e) {
    console.log(`  pool : injoignable (${String((e && e.message) || e).slice(0, 80)}) — lancement classique`);
    return null;
  }
}

const art = `CHROME-${String(PROFIL).replace(/[^A-Za-z0-9_-]+/g, "_").slice(-60)}`;
const resultat = await mitSchleuse(art, `rz-direkt-${process.pid}`, async () => {
  const pool = await poolVerbinden(PROFIL);
  const navigateur = pool
    ? await puppeteer.connect({ browserWSEndpoint: pool.ws, protocolTimeout: 420000 })
    : await puppeteer.launch({
      executablePath: chromePfad(), headless: "new", userDataDir: PROFIL,
      args: ["--no-first-run", "--disable-extensions", "--hide-scrollbars", "--disable-gpu", "--disable-component-update"],
    });
  if (pool) console.log(`  navigateur : PARTAGÉ par le pool (ouvert depuis ${pool.seit})`);
  try {
    const page = await navigateur.newPage();
    // 11.09.2026, 18 h : le compteur d'écritures en vol, comme schirm.mjs (sans lui, schreibungenAbwarten
    // rendait « rien en vol » et la recette rechargeait par-dessus ses écritures : constat de l'agent F3).
    try { await page.evaluateOnNewDocument(ZAEHLER_QUELLE); } catch { /* la page dira */ }
    if (UHR) await page.evaluateOnNewDocument(uhrQuelle(new Date(UHR).getTime() - Date.now()));
    page.setDefaultNavigationTimeout(90000);
    await page.setViewport({ width: 1280, height: 900 });
    const schuss = page.screenshot.bind(page);
    page.screenshot = (opts, ...rest) => (opts && typeof opts.path === "string" && opts.path)
      ? (() => { const ziel = bildPfad(opts.path); try { mkdirSync(dirname(ziel), { recursive: true }); } catch { /* déjà là */ } return schuss({ ...opts, path: ziel }, ...rest); })()
      : schuss(opts, ...rest);
    const consoleErreurs = [];
    page.on("console", (m) => { if (m.type() === "error") consoleErreurs.push(m.text().slice(0, 200)); });
    page.on("pageerror", (e) => consoleErreurs.push(String(e).slice(0, 200)));

    const ligne = { nom: REZEPT, verdict: "VERT", assertions: [], mesures: {}, console_erreurs: consoleErreurs };
    const o = {
      base: BASE,
      ok: (cond, phrase) => { ligne.assertions.push({ ok: !!cond, phrase }); if (!cond) ligne.verdict = "ROUGE"; },
      mesure: (nom, valeur) => { ligne.mesures[nom] = valeur; },
      attendre: (ms) => new Promise((r) => setTimeout(r, ms)),
    };
    let probe;
    try {
      ({ probe } = await import(pathToFileURL(join(repo, "scripts/v10/schirm/proben", `${REZEPT}.schirm.mjs`)).href));
    } catch (e) {
      ligne.verdict = "ROUGE";
      ligne.assertions.push({ ok: false, phrase: `import impossible : ${String(e).slice(0, 300)}` });
      await page.close();
      return ligne;
    }
    try {
      await probe.joue(page, o);
    } catch (e) {
      ligne.verdict = "ROUGE";
      ligne.assertions.push({ ok: false, phrase: `exception : ${String(e).slice(0, 300)}` });
    }
    await page.close();
    return ligne;
  } finally {
    if (pool) {
      // Le Chrome du pool reste OUVERT : une page blanche d'abord (jamais de
      // navigateur sans fenêtre), les nôtres refermées, puis on se déconnecte.
      try {
        const leer = await navigateur.newPage();
        for (const p of await navigateur.pages()) if (p !== leer) { try { await p.close(); } catch { /* déjà fermée */ } }
      } catch { /* le pool survivra */ }
      try { navigateur.disconnect(); } catch { /* déjà déconnecté */ }
    } else await navigateur.close();
  }
});

if (!resultat.genommen) {
  console.error(`rz-direkt: écluse ${art} NON obtenue — ${JSON.stringify(resultat).slice(0, 300)}`);
  process.exit(2);
}
const ligne = resultat.wert;
const rapportChemin = join(repo, "docs/AUTOPILOT/V10", RAPPORT);
writeFileSync(rapportChemin, JSON.stringify({
  joue_le: new Date().toISOString(), outil: "rz-direkt (garde .side-nav contournée, voir en-tête)",
  rezept: REZEPT, profil: PROFIL, base: BASE, uhr: UHR || null, sondes: [ligne],
}, null, 2));
console.log(`  profil : ${PROFIL}`);
console.log(`  rezept : ${REZEPT}`);
for (const a of ligne.assertions) console.log(`  ${a.ok ? "vert " : "ROUGE"} ${a.phrase}`);
for (const [k, v] of Object.entries(ligne.mesures)) {
  if (!String(k).startsWith("geste:")) continue;
  console.log(`  ${k} => ${JSON.stringify(v).slice(0, 300)}`);
}
if (ligne.console_erreurs.length) console.log(`  ${ligne.console_erreurs.length} erreur(s) console : ${ligne.console_erreurs.slice(0, 3).join(" | ")}`);
console.log(`RZ-DIREKT: ${ligne.verdict} — rapport ${rapportChemin}`);
process.exit(ligne.verdict === "ROUGE" ? 1 : 0);
