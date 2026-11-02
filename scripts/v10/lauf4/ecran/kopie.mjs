// ============================================================
//  LAUF 4 · K9 · LA COPIE FIGÉE DU PAQUET EN LIGNE (Wortlaut 540, §12 décision 2).
//
//  L'écran joue sur une copie figée du `dist` servi au J0, sur la machine,
//  sous une adresse qui contient « staging » : `umgebungVonHost`
//  (src/lib/umgebung.js) branche alors l'app sur la base du staging sans rien
//  construire. Les déploiements des autres fenêtres n'arrêtent plus la journée.
//
//  Trois sous-commandes, aucune n'écrit dans le dépôt ni sur une base :
//    einfrieren  --von <dist> [--nach <dossier>] [--erwartet index-XXXX.js]
//                copie le dist hors du dépôt, sous un dossier nommé par le
//                morceau d'entrée, et écrit KOPIE-MANIFEST.json (sha256 de
//                chaque fichier). Refuse si l'entrée diffère de --erwartet
//                (le nom lu sur les deux mondes par la coordination).
//    pruefen     --kopie <dossier>    relit chaque empreinte ; sortie 1 au premier écart
//    servieren   --kopie <dossier> [--port 4609] [--host lauf4.staging.localhost]
//                relit les empreintes PUIS sert. Une copie touchée n'est
//                jamais servie : elle ne serait plus « figée ».
//    herunterladen --von https://josan-app-staging.josan-cockpit.workers.dev
//                --erwartet index-XXXX.js [--nach <dossier>]
//                (dans le cloud, où aucun dist n'est construit) télécharge le
//                paquet que sert le staging : index.html, puis chaque fichier
//                qu'il nomme, de proche en proche (morceaux, feuilles, polices,
//                sw.js, manifeste), relève les en-têtes de sécurité de la
//                réponse et les écrit en _headers, puis fige le tout comme
//                `einfrieren`. Refuse un hôte qui ne mène pas au staging, et un
//                paquet dont l'entrée n'est pas celle que nomme la coordination.
//                Node lit le proxy du cloud avec NODE_USE_ENV_PROXY=1.
//
//  LA GARDE QUI COMPTE : le serveur refuse toute requête dont l'hôte ne
//  mène pas au staging selon `umgebungVonHost` lui-même. Sans elle, ouvrir
//  http://localhost:4609 servirait le même paquet, que l'app brancherait sur
//  la PRODUCTION (« tout autre hôte → produktion »).
//
//  Ce que le Worker fait et que ce serveur reproduit : les en-têtes de
//  dist/_headers ; le repli d'une page inconnue sur index.html
//  (wrangler.staging.jsonc, not_found_handling « single-page-application ») ;
//  /x servi par x.html. Deux écarts, voulus et nommés au démarrage : pas de
//  Strict-Transport-Security et pas de « upgrade-insecure-requests » dans la
//  CSP, parce que l'adresse locale est en http (ils casseraient chaque
//  ressource). Un fichier absent sous /assets/ rend 404 et non index.html :
//  un morceau manquant doit se voir, pas se lire comme du HTML.
// ============================================================
import { createServer, request as httpAnfrage } from "node:http";
import { request as httpsAnfrage } from "node:https";
import { lookup as dnsSuchen } from "node:dns";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, cpSync, renameSync, rmSync } from "node:fs";
import { join, dirname, resolve, sep, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { umgebungVonHost } from "../../../../src/lib/umgebung.js";

const ICI = dirname(fileURLToPath(import.meta.url));
export const RACINE = resolve(ICI, "..", "..", "..", "..");
export const MANIFEST = "KOPIE-MANIFEST.json";
export const STANDARD_HOST = "lauf4.staging.localhost";
export const STANDARD_PORT = 4609;

export function standardKopieWurzel(env = process.env) {
  return join(env.USERPROFILE || homedir(), "JosanV10", "lauf4-kopie");
}

/** Le morceau d'entrée nommé par index.html : « /assets/index-XXXX.js » → « index-XXXX.js ». */
export function eintrittAusIndex(html) {
  const m = String(html || "").match(/<script[^>]*type="module"[^>]*src="([^"]+)"/i)
    || String(html || "").match(/<script[^>]*src="([^"]+)"[^>]*type="module"/i);
  if (!m) return null;
  const u = m[1];
  const i = u.lastIndexOf("/");
  return i >= 0 ? u.slice(i + 1) : u;
}

/** Un dossier est-il sous un autre (ou le même) ? */
export function liegtUnter(kind, eltern) {
  const r = relative(resolve(eltern), resolve(kind));
  return r === "" || (!r.startsWith("..") && !r.startsWith(sep) && !/^[A-Za-z]:/.test(r));
}

/** Toutes les entrées d'un dossier, chemins relatifs en « / », triés. */
export function dateienListe(dir) {
  const out = [];
  const gehe = (d) => {
    for (const n of readdirSync(d).sort()) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) gehe(p);
      else out.push(relative(dir, p).split(sep).join("/"));
    }
  };
  gehe(dir);
  return out.filter((f) => f !== MANIFEST);
}

export function manifestBauen(dir, extra = {}) {
  const dateien = {};
  for (const f of dateienListe(dir)) dateien[f] = createHash("sha256").update(readFileSync(join(dir, f))).digest("hex");
  const index = existsSync(join(dir, "index.html")) ? readFileSync(join(dir, "index.html"), "utf8") : "";
  return { eintritt: eintrittAusIndex(index), anzahl: Object.keys(dateien).length, dateien, ...extra };
}

/** Rend la liste des écarts entre un dossier et son manifeste ; vide = figée. */
export function manifestPruefen(dir, manifest) {
  const ecarts = [];
  const jetzt = manifestBauen(dir);
  for (const [f, h] of Object.entries(manifest.dateien || {})) {
    if (!(f in jetzt.dateien)) ecarts.push(`absent : ${f}`);
    else if (jetzt.dateien[f] !== h) ecarts.push(`modifié : ${f}`);
  }
  for (const f of Object.keys(jetzt.dateien)) if (!(f in (manifest.dateien || {}))) ecarts.push(`ajouté : ${f}`);
  if (manifest.eintritt && jetzt.eintritt !== manifest.eintritt) ecarts.push(`entrée ${jetzt.eintritt} au lieu de ${manifest.eintritt}`);
  return ecarts;
}

/**
 * CE QUE LE SERVEUR SERT EST-IL BIEN LA COPIE FIGÉE ?
 *
 * `manifestPruefen` vérifie la copie SUR LE DISQUE. Elle ne dit rien de ce
 * qu'un serveur répond : un Vite oublié sur le port, une copie d'avant, un
 * serveur lancé depuis un autre arbre répondraient tout aussi bien, et on
 * mesurerait l'app de quelqu'un d'autre en signant un vert sur la sienne.
 *
 * La fenêtre Plugin l'a payé le 13.10 sur son propre terrain : le volet
 * d'aperçu lancé PAR NOM servait l'arbre du checkout principal, 1 477 670
 * octets contre 1 628 911 attendus, et quatre marqueurs à zéro occurrence.
 * Son terrain n'est pas le mien (un Vite avec `?dev=dispo`, pas la copie
 * figée), mais la discipline l'est : on vérifie par marqueur AVANT de mesurer.
 *
 * Ici le marqueur est le meilleur possible, parce que la copie est figée : le
 * sha256 du MORCEAU D'ENTRÉE tel qu'il est servi, comparé au manifeste. Rend
 * { ok, grund, eintritt, erwartet, erhalten }.
 */
export async function serviertePruefen({ basis, manifest, holen = holenMitFetch } = {}) {
  const eintritt = manifest && manifest.eintritt;
  if (!eintritt) return { ok: false, grund: "le manifeste de la copie ne nomme pas son morceau d'entrée : rien à confronter" };
  const erwartet = (manifest.dateien || {})[`assets/${eintritt}`] || (manifest.dateien || {})[eintritt] || null;
  if (!erwartet) return { ok: false, grund: `le manifeste ne porte pas le sha256 de son morceau d'entrée (${eintritt})`, eintritt };
  // LA BARRE HAUTE DU VÉRIFICATEUR : le NOM du morceau d'entrée, relevé sur
  // CE QUI EST SERVI (son `index.html`) et comparé au manifeste. Le nom porte
  // l'empreinte du contenu, donc il prouve QUEL build répond. On le relève
  // avant le contenu, pour que le refus dise « un autre build » au lieu d'un
  // 404 qui laisserait croire à un serveur cassé.
  try {
    const i = await holen(new URL("/index.html", basis).toString());
    if (i.status === 200) {
      const serviert = eintrittAusIndex(i.body.toString("utf8"));
      if (serviert && serviert !== eintritt) {
        return {
          ok: false, eintritt, erwartet, serviert,
          grund: `UN AUTRE BUILD EST SERVI : son index.html nomme « ${serviert} » comme morceau d'entrée, le manifeste attend « ${eintritt} ».`
            + " Le nom porte l'empreinte du contenu : ce n'est pas la copie figée",
        };
      }
    }
  } catch { /* l'index ne se lit pas : le sha256 ci-dessous le dira */ }
  const url = new URL(`/assets/${eintritt}`, basis).toString();
  let antwort;
  try { antwort = await holen(url); } catch (e) { return { ok: false, grund: `le morceau d'entrée ne se charge pas (${url}) : ${e.message}`, eintritt, erwartet }; }
  if (antwort.status !== 200) return { ok: false, grund: `le morceau d'entrée répond ${antwort.status} (${url}) : ce n'est pas la copie figée`, eintritt, erwartet };
  const octets = antwort.body;
  const erhalten = createHash("sha256").update(octets).digest("hex");
  if (erhalten !== erwartet) {
    return {
      ok: false, eintritt, erwartet, erhalten,
      grund: `CE QUI EST SERVI N'EST PAS LA COPIE FIGÉE : ${url} rend ${octets.length} octets de sha256 ${erhalten.slice(0, 16)}…,`
        + ` le manifeste attend ${erwartet.slice(0, 16)}… — un autre serveur, un autre arbre, ou une copie d'avant répond sur cette adresse`,
    };
  }
  return { ok: true, eintritt, erwartet, erhalten, grund: `copie figée confirmée : ${eintritt} sert le sha256 du manifeste` };
}

/**
 * dist/_headers, au format de Cloudflare : un motif de chemin en colonne 0,
 * puis ses en-têtes indentés. Rend [{ muster, kopf: [[nom, valeur]] }].
 */
export function headersParsen(text) {
  const regeln = [];
  let aktuell = null;
  for (const roh of String(text || "").split(/\r?\n/)) {
    if (!roh.trim() || roh.trim().startsWith("#")) continue;
    if (!/^\s/.test(roh)) { aktuell = { muster: roh.trim(), kopf: [] }; regeln.push(aktuell); continue; }
    if (!aktuell) continue;
    const i = roh.indexOf(":");
    if (i > 0) aktuell.kopf.push([roh.slice(0, i).trim(), roh.slice(i + 1).trim()]);
  }
  return regeln;
}

const passt = (muster, pfad) => {
  if (muster.endsWith("*")) return pfad.startsWith(muster.slice(0, -1));
  return pfad === muster;
};

/** Les en-têtes d'un chemin, avec les deux écarts voulus (http local). */
export function headersFuer(pfad, regeln) {
  const out = {};
  for (const r of regeln) if (passt(r.muster, pfad)) for (const [k, v] of r.kopf) {
    if (/^strict-transport-security$/i.test(k)) continue;
    let w = v;
    if (/^content-security-policy$/i.test(k)) w = w.split(";").map((s) => s.trim()).filter((s) => s && s !== "upgrade-insecure-requests").join("; ");
    out[k] = w;
  }
  return out;
}

/** L'hôte mène-t-il au staging ? (la règle de l'app, pas une copie d'elle) */
export function hostErlaubt(hostKopf) {
  const h = String(hostKopf || "").replace(/:\d+$/, "").replace(/^\[|\]$/g, "");
  return umgebungVonHost(h) === "staging";
}

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".webp": "image/webp", ".ico": "image/x-icon", ".mp4": "video/mp4", ".woff": "font/woff", ".woff2": "font/woff2",
  ".ttf": "font/ttf", ".wasm": "application/wasm", ".txt": "text/plain; charset=utf-8", ".pdf": "application/pdf",
  ".traineddata": "application/octet-stream", ".gz": "application/gzip", ".map": "application/json",
};
export const mimeVon = (f) => MIME[extname(f).toLowerCase()] || "application/octet-stream";

/**
 * Le fichier à servir pour un chemin d'URL. Rend { datei, status } ; jamais
 * un chemin hors de la copie.
 */
export function pfadAufloesen(wurzel, urlPfad, existiert = existsSync) {
  let p;
  try { p = decodeURIComponent(String(urlPfad || "/").split("?")[0].split("#")[0]); } catch { return { datei: null, status: 400 }; }
  if (p.includes("\0")) return { datei: null, status: 400 };
  const ziel = resolve(wurzel, "." + p);
  if (!liegtUnter(ziel, wurzel)) return { datei: null, status: 403 };
  const istDatei = (f) => existiert(f) && (existiert === existsSync ? statSync(f).isFile() : true);
  if (p !== "/" && istDatei(ziel)) return { datei: ziel, status: 200 };
  if (p.endsWith("/") && istDatei(join(ziel, "index.html"))) return { datei: join(ziel, "index.html"), status: 200 };
  if (!extname(p) && istDatei(ziel + ".html")) return { datei: ziel + ".html", status: 200 };
  if (p.startsWith("/assets/") || p.startsWith("/fonts/")) return { datei: null, status: 404 };
  return { datei: join(wurzel, "index.html"), status: 200 };
}

export function servieren({ kopie, port = STANDARD_PORT, host = STANDARD_HOST, adressen = ["127.0.0.1", "::1"], log = console.log } = {}) {
  const manifest = JSON.parse(readFileSync(join(kopie, MANIFEST), "utf8"));
  const ecarts = manifestPruefen(kopie, manifest);
  if (ecarts.length) throw new Error(`copie non figée (${ecarts.length} écart(s)) : ${ecarts.slice(0, 5).join(" ; ")}`);
  if (!hostErlaubt(host)) throw new Error(`hôte « ${host} » refusé : il ne mène pas au staging selon umgebungVonHost`);
  const regeln = existsSync(join(kopie, "_headers")) ? headersParsen(readFileSync(join(kopie, "_headers"), "utf8")) : [];
  const handler = (req, res) => {
    if (!hostErlaubt(req.headers.host)) {
      res.writeHead(421, { "content-type": "text/plain; charset=utf-8" });
      res.end(`Hôte « ${req.headers.host} » refusé : seule une adresse qui contient « staging » est servie (sinon l'app irait sur la production).`);
      return;
    }
    const pfad = String(req.url || "/").split("?")[0];
    const { datei, status } = pfadAufloesen(kopie, pfad);
    if (!datei) { res.writeHead(status, { "content-type": "text/plain; charset=utf-8" }); res.end(String(status)); return; }
    const kopf = { ...headersFuer(pfad, regeln), "content-type": mimeVon(datei) };
    if (datei.endsWith("index.html") || datei.endsWith("sw.js")) kopf["cache-control"] = "no-cache";
    res.writeHead(status, kopf);
    res.end(req.method === "HEAD" ? undefined : readFileSync(datei));
  };
  const server = [];
  const bereit = [];
  for (const adresse of adressen) {
    const s = createServer(handler);
    bereit.push(new Promise((r) => {
      s.on("error", (e) => { log(`  ${adresse} : ${e.code || e.message} (l'autre adresse suffit à Chrome)`); r(null); });
      s.listen(port, adresse, () => r(s.address().port));
    }));
    server.push(s);
  }
  log(`Copie figée servie : http://${host}:${port}/  (entrée ${manifest.eintritt}, ${manifest.anzahl} fichiers, empreintes vérifiées)`);
  log("  écarts voulus au Worker : sans Strict-Transport-Security, CSP sans upgrade-insecure-requests (adresse locale en http)");
  return {
    bereit: Promise.all(bereit).then((ports) => ports.find((x) => x) || null),
    schliessen: () => Promise.all(server.map((s) => new Promise((r) => (s.listening ? s.close(() => r()) : r())))),
  };
}

// ------------------------------------------------------------
//  LE TÉLÉCHARGEMENT DU PAQUET EN LIGNE (cloud)
// ------------------------------------------------------------
const TEXT_ENDUNG = /\.(html|js|mjs|css|json|webmanifest|svg|txt)$/i;
const DATEI_ENDUNG = "js|mjs|css|png|svg|jpg|jpeg|webp|gif|ico|mp4|webmanifest|json|html|wasm|traineddata|gz|woff2?|ttf|txt|pdf|map";
export const KOPF_SICHERHEIT = Object.freeze([
  "content-security-policy", "strict-transport-security", "x-content-type-options", "x-frame-options",
  "referrer-policy", "permissions-policy", "cross-origin-opener-policy", "x-permitted-cross-domain-policies",
]);

/**
 * Les chemins qu'un fichier texte nomme, résolus contre son propre chemin :
 * absolus (« /assets/x.js », « /sw.js »), relatifs (« ./x.js », « url(x.woff2) »)
 * et « assets/x.js » sans barre (Vite, new URL(…, import.meta.url)).
 */
export function verweiseFinden(text, eigenerPfad = "/") {
  const out = new Set();
  const basisDir = eigenerPfad.replace(/[^/]*$/, "");
  const nimm = (p) => {
    if (!p || p.startsWith("//") || /^[a-z]+:/i.test(p)) return;
    const abs = p.startsWith("/") ? p : (basisDir + p).replace(/\/\.\//g, "/");
    const teile = [];
    for (const t of abs.split("/")) { if (t === "..") teile.pop(); else if (t !== ".") teile.push(t); }
    const n = teile.join("/").replace(/^(?!\/)/, "/").split(/[?#]/)[0];
    if (new RegExp(`\\.(${DATEI_ENDUNG})$`, "i").test(n)) out.add(n);
  };
  const t = String(text || "");
  for (const m of t.matchAll(/["'`(]\s*(\/?(?:assets|fonts|icons|download|ocr|tesseract)\/[^"'`)\s?#]+)/g)) nimm(m[1].startsWith("/") ? m[1] : "/" + m[1]);
  for (const m of t.matchAll(new RegExp(`["'\`(](\\/[A-Za-z0-9_.-]+\\.(?:${DATEI_ENDUNG}))["'\`)]`, "g"))) nimm(m[1]);
  for (const m of t.matchAll(new RegExp(`["'\`(]\\s*(\\.{1,2}\\/[^"'\`)\\s?#]+\\.(?:${DATEI_ENDUNG}))`, "g"))) nimm(m[1]);
  for (const m of t.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) if (!m[1].startsWith("data:")) nimm(m[1]);
  for (const m of t.matchAll(/new URL\(\s*["'`]([^"'`]+)["'`]\s*,\s*import\.meta\.url/g)) nimm(m[1].startsWith("/") || m[1].startsWith(".") ? m[1] : "./" + m[1]);
  for (const m of t.matchAll(/(?:href|src)=["']([^"']+)["']/g)) nimm(m[1]);
  return [...out];
}

/** Les en-têtes de sécurité d'une réponse, rendus au format _headers. */
export function headersText(kopfRoot, kopfAssets = {}) {
  const zeilen = ["# Relevé sur la réponse en ligne par kopie.mjs herunterladen (LAUF 4, K9).", "/*"];
  for (const k of KOPF_SICHERHEIT) if (kopfRoot[k]) zeilen.push(`  ${k}: ${kopfRoot[k]}`);
  if (kopfAssets["cache-control"]) zeilen.push("/assets/*", `  Cache-Control: ${kopfAssets["cache-control"]}`);
  return zeilen.join("\n") + "\n";
}

/**
 * Télécharge le paquet servi par `von` dans `ziel` (un dossier vide hors du
 * dépôt). `holen(url)` rend { status, headers: {}, body: Buffer } : fetch en
 * vrai, une doublure au banc. Rend { eintritt, dateien, fehlend }.
 */
export async function paketHolen({ von, ziel, erwartet, holen, max = 6000, log = console.log }) {
  const u = new URL(von);
  if (!hostErlaubt(u.host)) throw new Error(`hôte « ${u.host} » refusé : seul le staging se télécharge (umgebungVonHost)`);
  if (!erwartet) throw new Error("--erwartet est obligatoire : le nom du morceau d'entrée que la coordination a lu sur les deux mondes");
  const root = await holen(new URL("/", u).toString());
  if (root.status !== 200) throw new Error(`« / » rend ${root.status}`);
  const index = root.body.toString("utf8");
  const eintritt = eintrittAusIndex(index);
  if (eintritt !== erwartet) throw new Error(`le staging sert ${eintritt}, la coordination attend ${erwartet} : ce n'est pas le paquet du test`);
  mkdirSync(ziel, { recursive: true });
  writeFileSync(join(ziel, "index.html"), root.body);
  const gesehen = new Set(["/", "/index.html"]);
  const schlange = verweiseFinden(index, "/");
  const fehlend = [];
  let kopfAssets = {};
  let n = 1;
  while (schlange.length) {
    const p = schlange.shift();
    if (gesehen.has(p)) continue;
    gesehen.add(p);
    if (++n > max) throw new Error(`plus de ${max} fichiers : le parcours s'arrête au lieu de tourner sans fin`);
    const r = await holen(new URL(p, u).toString());
    const typ = String((r.headers && r.headers["content-type"]) || "");
    // Le repli SPA du Worker rend index.html pour un fichier absent : ce n'est pas le fichier.
    if (r.status !== 200 || (typ.includes("text/html") && !p.endsWith(".html"))) { fehlend.push(`${p} (${r.status}${typ.includes("text/html") ? ", repli html" : ""})`); continue; }
    const datei = join(ziel, ...p.split("/").filter(Boolean));
    if (!liegtUnter(datei, ziel)) { fehlend.push(`${p} (hors du dossier)`); continue; }
    mkdirSync(dirname(datei), { recursive: true });
    writeFileSync(datei, r.body);
    if (p.startsWith("/assets/") && !kopfAssets["cache-control"]) kopfAssets = r.headers || {};
    if (TEXT_ENDUNG.test(p)) for (const v of verweiseFinden(r.body.toString("utf8"), p)) if (!gesehen.has(v)) schlange.push(v);
  }
  writeFileSync(join(ziel, "_headers"), headersText(root.headers || {}, kopfAssets));
  log(`Paquet ${eintritt} téléchargé : ${n} fichier(s), ${fehlend.length} absent(s)${fehlend.length ? ` (${fehlend.slice(0, 5).join(" ; ")})` : ""}`);
  return { eintritt, dateien: n, fehlend };
}

/**
 * UN SOUS-DOMAINE DE `.localhost` NE SE RÉSOUT PAS CHEZ NODE, ET C'EST CE QUI A
 * ARRÊTÉ LA PHASE F LE 15.10.2026.
 *
 * Le pré-contrôle de `spielen.mjs` demande le morceau d'entrée AVANT d'ouvrir un
 * navigateur, et il le demandait PAR NOM :
 *   « le morceau d'entrée ne se charge pas
 *     (http://lauf4.staging.localhost:4609/assets/index-B5qs7fIN.js) : fetch failed »
 * alors que `curl` sur la MÊME adresse au MÊME instant rendait 200. Mon README
 * disait pourtant la cause sans savoir qu'elle mordrait ici : « Chrome envoie
 * `*.localhost` sur la machine elle-même ». CHROME, oui — le résolveur que node
 * utilise, NON : il connaît `localhost` et refuse ses sous-domaines. Mesuré dans
 * ce conteneur Linux, donc ce n'est même pas une affaire de Windows :
 *   dns.lookup("lauf4.staging.localhost") → ENOTFOUND
 *   fetch("http://lauf4.staging.localhost:4697/") → fetch failed (cause ENOTFOUND)
 *
 * ET LE REMÈDE NE DOIT PAS AFFAIBLIR LA GARDE. Demander `127.0.0.1:4609` tout
 * court rend **421 Misdirected Request**, et c'est VOULU : le serveur refuse un
 * hôte qui ne mène pas au staging (`umgebungVonHost`), parce que
 * `http://localhost:4609` brancherait l'app sur la PRODUCTION. On parle donc au
 * serveur PAR L'ADRESSE en lui posant l'en-tête `Host` du nom d'origine : il voit
 * le bon hôte, la garde reste entière, et c'est bien la copie figée qu'on relit.
 *
 * DEUX CHOSES MESURÉES QUI DÉCIDENT DE LA FORME :
 *  · `fetch` de node JETTE l'en-tête `Host` en silence (c'est un en-tête
 *    interdit) : vérifié, le serveur reçoit `127.0.0.1:4699`. Le repli passe donc
 *    par `node:http`, où `headers.host` est honoré ;
 *  · le repli ne se déclenche QUE sur un échec de résolution d'un nom en
 *    `.localhost`, et il le DIT (`ueberIp`). Un repli muet cacherait un serveur
 *    éteint derrière un succès.
 */
const DNS_FEHLER = new Set(["ENOTFOUND", "EAI_AGAIN", "EAI_NODATA", "EAI_NONAME", "EAI_FAIL", "EAI_NXDOMAIN"]);

/** Le nom est-il un sous-domaine de `.localhost`, que la norme réserve à la boucle locale ? */
export function unterLocalhost(url) {
  try { const u = new URL(url); return /\.localhost$/i.test(u.hostname); } catch { return false; }
}

/**
 * LE CODE D'UN ÉCHEC DE RÉSOLUTION, CHERCHÉ PARTOUT OÙ NODE LE RANGE.
 *
 * 15.10.2026, durcissement — et la raison est que je ne peux PAS mesurer sur la
 * machine où ça se joue. `fetch` de node (undici) n'enveloppe pas toujours la
 * même chose : le code est tantôt sur l'erreur, tantôt sur son `cause`, tantôt
 * dans les `errors` d'un AggregateError quand plusieurs adresses ont été
 * essayées, et la chaîne peut avoir deux étages. Ma première écriture ne lisait
 * que `e.code` et `e.cause.code` : sur un Windows qui rend un AggregateError, le
 * repli ne se serait PAS déclenché et la phase F serait restée bloquée avec le
 * même message, alors que le remède était là. On cherche donc en profondeur.
 */
export function dnsFehlerCode(e, tiefe = 0) {
  if (!e || tiefe > 4) return null;
  if (typeof e.code === "string" && DNS_FEHLER.has(e.code)) return e.code;
  for (const sous of Array.isArray(e.errors) ? e.errors : []) {
    const c = dnsFehlerCode(sous, tiefe + 1);
    if (c) return c;
  }
  return dnsFehlerCode(e.cause, tiefe + 1);
}

/** La même adresse, demandée à la boucle locale avec l'en-tête `Host` d'origine. */
export function ueberBoucle(url, { ip = "127.0.0.1", anfrage = null } = {}) {
  const u = new URL(url);
  const senden = anfrage || (u.protocol === "https:" ? httpsAnfrage : httpAnfrage);
  const port = u.port || (u.protocol === "https:" ? 443 : 80);
  return new Promise((loes, weise) => {
    const req = senden({
      host: ip, port, path: `${u.pathname}${u.search}`, method: "GET",
      headers: { host: u.host }, rejectUnauthorized: false,
    }, (r) => {
      const stuecke = [];
      r.on("data", (c) => stuecke.push(c));
      r.on("end", () => loes({
        status: r.statusCode, headers: Object.fromEntries(Object.entries(r.headers).map(([k, v]) => [k.toLowerCase(), Array.isArray(v) ? v.join(", ") : v])),
        body: Buffer.concat(stuecke), ueberIp: ip,
      }));
      r.on("error", weise);
    });
    // UN ÉCHEC DU REPLI DOIT DIRE QU'IL EST UN REPLI, sans quoi la machine de la
    // phase F lirait « ECONNREFUSED 127.0.0.1 » sans savoir qu'on y est arrivé
    // parce que le NOM ne se résolvait pas. Le diagnostic coûte une phrase.
    req.on("error", (err) => {
      err.message = `par la boucle locale (${ip}, en-tête Host « ${u.host} », le nom ne se résolvant pas) : ${err.message}`;
      weise(err);
    });
    req.end();
  });
}

/** Le nom se résout-il ? Posé AVANT de demander, pour ne pas dépendre de la forme d'une erreur. */
export function nameLoest(hostname) {
  return new Promise((loes) => dnsSuchen(hostname, (e) => loes(!e)));
}

/**
 * Le `holen` réel : fetch de Node (avec NODE_USE_ENV_PROXY=1 derrière le proxy du
 * cloud), SAUF pour un `.localhost` dont le nom ne se résout pas — celui-là passe
 * par la boucle locale en portant son nom dans `Host`.
 *
 * L'ORDRE EST VOULU : on DEMANDE AU RÉSOLVEUR d'abord, au lieu d'essayer et de
 * lire le code d'une erreur. C'est le seul test qui ne dépende pas de la façon
 * dont undici emballe son échec, et je ne peux pas mesurer sur la machine de la
 * phase F : un repli qui ne se déclenche pas y laisserait le même « fetch failed »
 * avec le remède déjà écrit à côté. La lecture du code reste en SECOND filet,
 * pour un nom qui se résout mais dont la connexion échoue quand même.
 */
export async function holenMitFetch(url) {
  if (unterLocalhost(url)) {
    const u = new URL(url);
    if (!(await nameLoest(u.hostname))) return await ueberBoucle(url);
  }
  try {
    const r = await fetch(url, { redirect: "follow" });
    const headers = {};
    r.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
    return { status: r.status, headers, body: Buffer.from(await r.arrayBuffer()) };
  } catch (e) {
    if (!dnsFehlerCode(e) || !unterLocalhost(url)) throw e;
    return await ueberBoucle(url);
  }
}

/**
 * Le commit de l'arbre d'où sort une copie, ou null hors d'un dépôt. On ne
 * fabrique pas un faux : « inconnu » est une information, un hash inventé non.
 */
export function baumHash(lauf = null) {
  // Le `trim` est ICI et pas dans le lanceur : sinon un lanceur injecté (un
  // banc) rendrait un hash avec son saut de ligne, et la comparaison mentirait.
  const roh = lauf || ((cmd) => execFileSync("git", cmd, { cwd: RACINE, encoding: "utf8" }));
  const f = (cmd) => String(roh(cmd)).trim();
  try {
    const kopf = f(["rev-parse", "HEAD"]);
    let schmutzig = false;
    try { schmutzig = f(["status", "--porcelain"]).length > 0; } catch { schmutzig = false; }
    return { commit: kopf, schmutzig };
  } catch { return null; }
}

export function einfrieren({ von, nach, erwartet = null, log = console.log }) {
  if (!existsSync(join(von, "index.html"))) throw new Error(`« ${von} » n'a pas d'index.html : ce n'est pas un dist`);
  const index = readFileSync(join(von, "index.html"), "utf8");
  const eintritt = eintrittAusIndex(index);
  if (!eintritt) throw new Error("index.html ne nomme aucun morceau d'entrée (script type=module)");
  if (erwartet && erwartet !== eintritt) throw new Error(`le dist porte ${eintritt}, le monde en ligne ${erwartet} : ce n'est pas le paquet servi`);
  const wurzel = nach || standardKopieWurzel();
  if (liegtUnter(wurzel, RACINE)) throw new Error(`la copie vit hors du dépôt (« ${wurzel} » est dedans)`);
  const ziel = join(wurzel, eintritt.replace(/\.js$/, ""));
  if (existsSync(join(ziel, MANIFEST))) {
    const alt = JSON.parse(readFileSync(join(ziel, MANIFEST), "utf8"));
    const ecarts = manifestPruefen(ziel, alt);
    if (ecarts.length) throw new Error(`une copie ${eintritt} existe déjà et n'est plus figée : ${ecarts.slice(0, 3).join(" ; ")}`);
    log(`Copie déjà figée : ${ziel}`);
    return ziel;
  }
  mkdirSync(wurzel, { recursive: true });
  const tmp = `${ziel}.tmp-${process.pid}`;
  cpSync(von, tmp, { recursive: true });
  // LE HASH DE L'ARBRE JOUÉ, à côté du marqueur. Demandé par la coordination le
  // 13.10 : la séance de la porte 3 avait tourné sur un arbre d'un cran en
  // arrière du socle, sans conséquence cette fois, mais l'écart grandit train
  // après train. Le manifeste portait la source et l'heure, pas le commit :
  // une copie figée ne disait donc pas DE QUEL ARBRE elle sortait.
  const manifest = manifestBauen(tmp, {
    quelle: resolve(von), gefroren: new Date().toISOString(), erwartet: erwartet || null, baum: baumHash(),
  });
  writeFileSync(join(tmp, MANIFEST), JSON.stringify(manifest, null, 2) + "\n");
  renameSync(tmp, ziel);
  log(`Copie figée : ${ziel} (entrée ${eintritt}, ${manifest.anzahl} fichiers)`);
  return ziel;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
  const befehl = args[0];
  try {
    if (befehl === "einfrieren") einfrieren({ von: resolve(arg("--von", "dist")), nach: arg("--nach"), erwartet: arg("--erwartet") });
    else if (befehl === "pruefen") {
      const k = arg("--kopie");
      const e = manifestPruefen(k, JSON.parse(readFileSync(join(k, MANIFEST), "utf8")));
      for (const x of e) console.error(x);
      console.log(e.length ? `Copie NON figée : ${e.length} écart(s).` : "Copie figée : toutes les empreintes concordent.");
      process.exit(e.length ? 1 : 0);
    } else if (befehl === "servieren") servieren({ kopie: arg("--kopie"), port: Number(arg("--port", STANDARD_PORT)), host: arg("--host", STANDARD_HOST) });
    else if (befehl === "herunterladen") {
      const wurzel = arg("--nach") || standardKopieWurzel();
      if (liegtUnter(wurzel, RACINE)) throw new Error(`la copie vit hors du dépôt (« ${wurzel} » est dedans)`);
      const tmp = join(wurzel, `_download-${process.pid}`);
      const r = await paketHolen({ von: arg("--von", "https://josan-app-staging.josan-cockpit.workers.dev"), ziel: tmp, erwartet: arg("--erwartet"), holen: holenMitFetch });
      if (r.fehlend.length) console.log(`  ${r.fehlend.length} fichier(s) nommé(s) mais absent(s) : une page qui les demande rendra 404 (visible, jamais masqué)`);
      try { einfrieren({ von: tmp, nach: wurzel, erwartet: arg("--erwartet") }); }
      finally { rmSync(tmp, { recursive: true, force: true }); }
    }
    else { console.error("Usage : kopie.mjs einfrieren|pruefen|servieren|herunterladen (voir l'en-tête)"); process.exit(2); }
  } catch (e) { console.error(`KOPIE : ${e.message}`); process.exit(2); }
}
