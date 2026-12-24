// ============================================================
//  Z5 (24.12.2026) — LES PAGES DES BANCS SE CHARGENT PLUS VITE.
//
//  Constat mesuré : un banc de navigateur pose un script d'un seul morceau (jusqu'à 20 Mo) dans CHAQUE page qu'il ouvre.
//  `page.addScriptTag({ content })` l'envoie en texte par le fil de commande de Chromium : environ 3 s par page, et un banc
//  d'accessibilité en ouvre 80. Le même script lu par le navigateur à une adresse locale : moins d'une seconde.
//
//  Ce module se pose à la place de "playwright" POUR LES BANCS (test.alias de vite.config.js) et ne change RIEN à ce qu'un
//  banc écrit ni à ce qu'il contrôle :
//    · seuls les scripts classiques de plus de 300 000 signes donnés en texte passent par l'adresse locale ; tout le reste
//      (petits scripts, modules, chemins, adresses) va à Playwright tel quel ;
//    · chaque page a toujours son contexte neuf et y exécute le script en entier : rien n'est partagé entre deux pages ;
//    · la route que le banc pose pour refuser le réseau ne voit pas cette adresse-là, ni ses écouteurs « request » : ce que
//      le banc compte comme sortie réseau reste ce que l'ÉCRAN demande ;
//    · l'adresse est refusée, injoignable ou lente (un banc qui simule une connexion lente) : le script est posé en texte, comme avant.
//  PLAYWRIGHT_SCHNELL=aus l'éteint.
//  Banc : src/__tests__/playwright-schnell-1224.test.js.
// ============================================================
import http from "node:http";
import process from "node:process";
import { createRequire } from "node:module";

const echt = createRequire(import.meta.url)("playwright");
const AN = process.env.PLAYWRIGHT_SCHNELL !== "aus";
export const AB_ZEICHEN = 300000;

let dienst = null; let zahl = 0; const offen = new Map();
/** Le petit serveur de ce fichier de banc : il ne connaît que les scripts en train d'être posés. */
const dienstOeffnen = () => (dienst ||= new Promise((ja, nein) => {
  const s = http.createServer((q, a) => { const t = offen.get(q.url);
    if (t == null) { a.writeHead(404); a.end(); return; }
    a.writeHead(200, { "content-type": "text/javascript; charset=utf-8", "access-control-allow-origin": "*", "cache-control": "no-store", connection: "close" }); a.end(t); });
  s.on("error", nein); s.listen(0, "127.0.0.1", () => { s.unref(); ja(`http://127.0.0.1:${s.address().port}`); });
}));

const EREIGNISSE = new Set(["request", "response", "requestfinished", "requestfailed"]);
const stumm = (ziel, eigen) => { const e = ziel.emit; ziel.emit = function emit(art, x, ...r) {
  if (EREIGNISSE.has(art)) { try { if (eigen.has(x.url())) return false; } catch { /* pas une requête : passe */ } }
  return e.call(this, art, x, ...r); }; };

function seiteSchnell(page, eigen) {
  if (page.__schnell) return; Object.defineProperty(page, "__schnell", { value: true });
  stumm(page, eigen);
  const alt = page.addScriptTag.bind(page);
  page.addScriptTag = async (o = {}) => {
    const { content, type, url, path } = o || {};
    if (typeof content !== "string" || content.length < AB_ZEICHEN || type || url || path) return alt(o);
    const weg = `/${++zahl}.js`; let adresse; try { adresse = (await dienstOeffnen()) + weg; } catch { return alt(o); }
    const durch = (r) => r.continue(); offen.set(weg, content); eigen.add(adresse);
    try {
      await page.route(adresse, durch);
      // Le texte est LU à l'adresse locale, puis posé EN LIGNE, comme le fait Playwright : un script chargé par « src » résoudrait ses import()
      // relatifs contre cette adresse (ecrans-172-1217 : trois requêtes que l'écran ne fait pas).
      const griff = await page.evaluateHandle((u) => new Promise((ja) => { const x = new XMLHttpRequest(); x.open("GET", u); x.onerror = x.ontimeout = () => ja(null); x.timeout = 8000;
        x.onload = () => { if (x.status !== 200) { ja(null); return; } const s = document.createElement("script"); s.type = "text/javascript"; s.text = x.responseText; document.head.appendChild(s); ja(s); }; x.send(); }), adresse);
      return griff.asElement() || await alt(o);
    } finally { offen.delete(weg); await page.unroute(adresse, durch).catch(() => {}); }
  };
}
const kontextSchnell = (ctx) => { if (ctx.__schnell) return ctx; Object.defineProperty(ctx, "__schnell", { value: true }); const eigen = new Set(); stumm(ctx, eigen);
  const np = ctx.newPage.bind(ctx); ctx.newPage = async (...a) => { const p = await np(...a); seiteSchnell(p, eigen); return p; }; return ctx; };
export function browserSchnell(browser) {
  const nc = browser.newContext.bind(browser); browser.newContext = async (...a) => kontextSchnell(await nc(...a));
  const np = browser.newPage.bind(browser); browser.newPage = async (...a) => { const p = await np(...a); const eigen = new Set(); stumm(p.context(), eigen); seiteSchnell(p, eigen); return p; };
  return browser;
}

// Posé sur le vrai module, comme la garde banc-ohne-prod (setup-banc-ohne-prod.mjs), qui vient APRÈS et enveloppe ce lancement-ci.
if (AN && !echt.__schnell) { Object.defineProperty(echt, "__schnell", { value: true });
  const start = echt.chromium.launch.bind(echt.chromium); echt.chromium.launch = async (...a) => browserSchnell(await start(...a)); }
export const { chromium, firefox, webkit, devices, errors, request, selectors } = echt;
export default echt;
