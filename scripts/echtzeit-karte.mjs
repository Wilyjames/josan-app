// ============================================================
//  26.10.2026 · W2 P04 — LA CARTE « CLÉ app_state → REQUÊTES TANSTACK ».
//
//  Audit P04 : une clé dont `invalidierungFuer` (lib/echtzeitAbgleich.js) ne
//  connaissait pas les lecteurs relançait TOUTES les requêtes actives (au plus
//  une fois par 15 s). La carte écrite à la main n'en connaissait que quatre.
//  Ce relevé la tire du CODE : pour chaque `useQuery`/`useQueries`, la racine
//  de sa `queryKey` et le fichier de sa `queryFn` ; pour ce fichier et ses
//  imports directs, les clés app_state qu'il nomme. Il écrit
//  `src/lib/echtzeitKarte.js` ; le banc `echtzeit-karte-vollstaendig.test.js`
//  le relance et exige l'identité : un `useQuery` neuf ou une clé neuve sans
//  ligne dans la carte se voit au banc, pas en production.
//
//  Sur-approximation VOULUE : une clé nommée par le fichier d'un lecteur le
//  relance, même si ce fichier ne fait que l'écrire. Relancer une requête de
//  trop coûte une lecture ; en oublier une laisserait un écran périmé.
//
//  Usage : node scripts/echtzeit-karte.mjs          (écrit la carte)
//          node scripts/echtzeit-karte.mjs --check  (code 1 si périmée)
// ============================================================
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { istPaie } from "./lib/paie-pfad.mjs";

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const KARTE_REL = "src/lib/echtzeitKarte.js";

// Fichiers-carrefours : ils nomment des clés de toute la maison sans en être
// les lecteurs (magasin, client, application historique, la carte elle-même).
const KNOTEN = new Set([
  "src/lib/storage.js", "src/supabase.js", "src/i18n.js", "src/data/queryClient.js",
  "src/legacy/App.jsx", "src/lib/echtzeitAbgleich.js", KARTE_REL,
]);
// Un fichier qui nomme autant de clés est un REGISTRE (sauvegarde, démo,
// cascade de suppression, textes de collision) : il ne lit pas pour un écran.
const REGISTER_AB = 25;

// 29.10.2026 · K4-EGRESS-KARTE (EGRESS-Bericht #43 6498369792, 4b) — racines
// dont la queryFn est CONNUE : la sur-approximation (fichier du lecteur et ses
// imports) leur prêtait des clés qu'elles ne lisent pas, et chaque écriture de
// ces clés relisait les 6 MB de `state:dokumente`. Toutes les lectures
// `["dokumente", …]` passent par `dokumentAblage.liste()` (ablage.js `lies()` :
// un seul sGet, DOKUMENTE_KEY), `dokumenteKoepfe()` (koepfe.js) ou
// `maDokumenteLesen()` (maKatalog.js, le plan arrive par la queryKey) — aucune
// ne lit les clés ci-dessous. Chacune garde ses propres lecteurs.
const NICHT_GELESEN = {
  dokumente: [
    "state:fuelreq", "state:tankbelegzuordnung",   // postfachLage.js → managementRepository.js (Kraftstoff/LN-Stand, requêtes voisines)
    "state:zeitbefunde", "state:ist", "state:anwesen", "state:durchfuehrung",   // Zeiterfassung.jsx (queryFn locale `dokumenteLaden` = ablage.liste) et zeitbefund/logic.js
    "state:akten",   // GlobalSearch.jsx → akte.js : la requête ["akten"] voisine
    "state:nichtkonformitaeten",   // BaustellenPostfach.jsx → audit/nichtkonformitaeten.js : la requête ["nichtkonformitaeten"]
    "file:*", "file:kfd-demo-ln7", "file:lnf-demo-kl",   // files.js (saveFile, écriture) et managementRepository.js : les octets, jamais le catalogue
  ],
  // K4-GPT-PERF-D2 (30.10.2026) : ln/hooks.js lit ses documents par `dokumenteListeAbfrage()` (listenLeser.js) ; la fenêtre
  // de la requête voisine ["fin","raw"] (sGet("state:finanzen")) l'attrapait. ["fin"] ne lit jamais state:dokumente.
  fin: ["state:dokumente",
    // 29.11.2026 (M3 qthd, option b) : dateien/logic.js (lu par la racine ["fin"] au travers de BaustellenPostfach.jsx)
    // n'importe data/backendFlag.js QUE pour readFromKarte (la carte des clés, ln:papier_haken_ln_1128, e26a6f9d68),
    // jamais pour lire chat:bilanz, que backendFlag.js nomme pour son propre usage : ["fin"] ne lit pas chat:bilanz.
    "chat:bilanz"],
};
const nichtGelesen = (wurzel, k) => (NICHT_GELESEN[wurzel] || []).includes(k);

// Les familles de clés d'app_state (src/modules/diagnose/sammler.js l.53).
const PRAEFIXE = ["state", "app", "plan", "foto", "lohn", "ln", "chat", "file", "backup", "demo"];
// Trop larges pour dire quoi que ce soit : `"state:" + x` ne nomme pas de lecteur.
const NUR_PRAEFIX = new Set(["state:", "app:", "plan:"]);

function alleDateien(dir, aus = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (istPaie(p)) { (aus.paie ||= []).push(p); continue; }   // I154j : la paie n'est ni lue ni parcourue
    const st = statSync(p);
    if (st.isDirectory()) { if (n !== "__tests__" && n !== "node_modules") alleDateien(p, aus); }
    else if (/\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n)) aus.push(p);
  }
  return aus;
}

/** Le code sans ses commentaires (les chaînes `"http://…"` restent : `:` précède). */
export function ohneKommentare(t) {
  return t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[\s;,{}()[\]])\/\/.*$/gm, "$1");
}

function aufloesen(von, spec) {
  if (!spec.startsWith(".")) return null;
  const basis = resolve(dirname(von), spec);
  for (const k of [basis, basis + ".js", basis + ".jsx", basis + ".mjs", join(basis, "index.js")]) {
    if (existsSync(k) && statSync(k).isFile()) return k;
  }
  return null;
}

function analysieren(abs, code) {
  const importe = new Map();   // nom local → fichier
  const alleImporte = new Set();
  const reImport = /import\s+([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
  let m;
  while ((m = reImport.exec(code))) {
    const ziel = aufloesen(abs, m[2]);
    if (!ziel) continue;
    alleImporte.add(ziel);
    const kopf = m[1];
    const standard = kopf.match(/^([A-Za-z_$][\w$]*)/);
    if (standard) importe.set(standard[1], ziel);
    const ns = kopf.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/);
    if (ns) importe.set(ns[1], ziel);
    const benannt = kopf.match(/\{([\s\S]*)\}/);
    if (benannt) for (const teil of benannt[1].split(",")) {
      const t = teil.trim().split(/\s+as\s+/);
      const lokal = (t[1] || t[0] || "").trim();
      if (lokal) importe.set(lokal, ziel);
    }
  }
  const reDyn = /import\(\s*["']([^"']+)["']\s*\)/g;
  while ((m = reDyn.exec(code))) { const z = aufloesen(abs, m[1]); if (z) alleImporte.add(z); }
  const reExp = /export\s+[\s\S]*?\s+from\s+["']([^"']+)["']/g;
  while ((m = reExp.exec(code))) { const z = aufloesen(abs, m[1]); if (z) alleImporte.add(z); }

  const schluessel = new Set();
  const reKey = new RegExp(`["'\`]((?:${PRAEFIXE.join("|")}):[A-Za-z0-9_.:-]*)(\\$\\{)?`, "g");
  while ((m = reKey.exec(code))) {
    let k = m[1];
    if (NUR_PRAEFIX.has(k)) continue;
    if (m[2] && !/[:_-]$/.test(k)) k += "*";   // `state:x${…}` : famille
    else if (m[2] || /[:_-]$/.test(k)) k += "*";
    schluessel.add(k);
  }

  const qkKonst = [];
  const reKonst = /(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)\s*=>\s*)?\[\s*["'`]([\w:-]+)["'`]/g;
  while ((m = reKonst.exec(code))) qkKonst.push([m[1], m[2]]);
  // `Object.freeze(["racine", …])` et `[...AUTRE_QK, "suite"]` (racine héritée).
  const reFrei = /(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*Object\.freeze\(\s*\[\s*["'`]([\w:-]+)["'`]/g;
  while ((m = reFrei.exec(code))) qkKonst.push([m[1], m[2]]);
  const reSpread = /(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*\[\s*\.\.\.\s*([A-Za-z_$][\w$]*)/g;
  while ((m = reSpread.exec(code))) qkKonst.push([m[1], { erbt: m[2] }]);
  return { importe, alleImporte, schluessel, qkKonst };
}

/** Les lectures TanStack d'un fichier : [{ wurzel, quellen: [fichier…] }]. */
function lesungen(abs, code, info, qkName, offen = [], istKnoten = () => false) {
  const aus = [];
  if (!/\buseQuer(?:y|ies)\s*\(/.test(code)) return aus;
  const reQk = /queryKey\s*:\s*/g;
  let m;
  while ((m = reQk.exec(code))) {
    // Une invalidation (`invalidateQueries({ queryKey: … })`) n'est pas une lecture.
    const davor = code.slice(Math.max(0, m.index - 60), m.index);
    if (/(invalidateQueries|setQueryData|getQueryData|cancelQueries|removeQueries|refetchQueries|resetQueries|fetchQuery|prefetchQuery|ensureQueryData|setQueriesData|getQueriesData|isFetching)\s*\(\s*\{?\s*$/.test(davor)) continue;
    const nach = code.slice(m.index + m[0].length, m.index + m[0].length + 120);
    let wurzeln = [];
    let t;
    if ((t = nach.match(/^\[\s*["'`]([\w:-]+)["'`]/))) wurzeln = [t[1]];
    else if ((t = nach.match(/^\[\s*\.\.\.\s*([A-Za-z_$][\w$]*)/))) wurzeln = [...(qkName.get(t[1]) || [])];
    else if ((t = nach.match(/^([A-Za-z_$][\w$]*)/))) wurzeln = [...(qkName.get(t[1]) || [])];
    // `cond ? [...A_QK, "nur", …] : A_QK` : les deux branches partagent la racine de la première.
    if (!wurzeln.length && (t = nach.match(/^[A-Za-z_$][\w$.]*\s*\?\s*\[\s*\.\.\.\s*([A-Za-z_$][\w$]*)/))) wurzeln = [...(qkName.get(t[1]) || [])];
    if (!wurzeln.length) { offen.push(relative(RACINE, abs).split("\\").join("/") + " · queryKey: " + nach.split("\n")[0].slice(0, 50)); continue; }
    const rest = code.slice(m.index, m.index + 900);
    const naechste = rest.indexOf("queryKey", 9);
    const fenster = naechste > 0 ? rest.slice(0, naechste) : rest;
    const fn = fenster.indexOf("queryFn");
    const quellen = new Map();   // fichier → avec ses imports directs ?
    if (fn >= 0) {
      const ausdruck = fenster.slice(fn, fn + 400);
      const reId = /\b([A-Za-z_$][\w$]*)\s*(?:\.\s*[A-Za-z_$][\w$]*\s*)*\(/g;
      let n;
      while ((n = reId.exec(ausdruck))) {
        const z = info.importe.get(n[1]);
        // `sGet("state:x")` en ligne : la clé est dans CE fichier, pas au magasin.
        if (z && istKnoten(z)) { if (!quellen.has(abs)) quellen.set(abs, false); }
        else if (z) quellen.set(z, true);
      }
      // Une constante importée passée en argument (`sGet(AZK_KORREKTUR_KEY)`) :
      // son fichier nomme la clé.
      const reName = /\b([A-Za-z_$][\w$]*)\b/g;
      while ((n = reName.exec(ausdruck))) {
        const z = info.importe.get(n[1]);
        if (z && !istKnoten(z) && !quellen.has(z)) quellen.set(z, false);
      }
    }
    // queryFn locale (fonction du fichier) : le fichier lui-même et ses imports.
    if (!quellen.size) quellen.set(abs, true);
    for (const w of wurzeln) aus.push({ wurzel: w, quellen: [...quellen] });
  }
  return aus;
}

// ---- I154j : garde de paie -----------------------------------------------------------------------------------------
// Les fichiers de paie (scripts/lib/paie-pfad.mjs) ne sont JAMAIS lus. Leur part de la carte (des racines de requêtes
// de paie, des clés qu'ils sont seuls à nommer) vient d'un instantané FIGÉ, tiré UNE fois par différence entre la carte
// committée et la carte calculée sans eux : scripts/echtzeit-karte.gesperrt.json. Aucun fichier de paie n'a été ouvert
// pour le tirer. Si la liste des NOMS de paie change, le script s'arrête : l'instantané est à renouveler par le compte 1.
// Limite voulue : un changement DANS un fichier de paie (même nom) n'est plus suivi par la carte.
const GESPERRT = join(RACINE, "scripts/echtzeit-karte.gesperrt.json");
export function sperreAnwenden(karte, paieNamen, sperre = JSON.parse(readFileSync(GESPERRT, "utf8"))) {
  const vorher = sperre.paieNamen.length, jetzt = paieNamen.length;
  if (JSON.stringify(sperre.paieNamen) !== JSON.stringify(paieNamen)) {
    throw new Error(`echtzeit-karte : la liste des fichiers de paie a changé (${vorher} → ${jetzt}) — instantané scripts/echtzeit-karte.gesperrt.json à renouveler par le compte 1`);
  }
  const ziele = new Map(Object.entries(karte.ziele).map(([k, w]) => [k, new Set(w)]));
  for (const [k, w] of Object.entries(sperre.zieleWeg)) for (const x of w) { ziele.get(k)?.delete(x); if (ziele.get(k)?.size === 0) ziele.delete(k); }
  for (const [k, w] of Object.entries(sperre.zielePlus)) { if (!ziele.has(k)) ziele.set(k, new Set()); for (const x of w) ziele.get(k).add(x); }
  const bekannt = new Set(karte.bekannt);
  for (const k of sperre.bekanntWeg) bekannt.delete(k);
  for (const k of sperre.bekanntPlus) bekannt.add(k);
  const offen = karte.offen.filter((x) => !sperre.offenWeg.includes(x));
  return {
    ziele: Object.fromEntries([...ziele.keys()].sort().map((k) => [k, [...ziele.get(k)].sort()])),
    bekannt: [...bekannt].sort(),
    offen: offen.sort(),
  };
}

export function karteBerechnen(racine = RACINE, { mitSperre = true } = {}) {
  const roh = karteOhnePaie(racine);
  // Une autre racine (banc, arbre jetable) : l'instantané n'est pas mêlé ; la paie reste sautée.
  const { paieNamen, ...ohne } = roh;
  return mitSperre && resolve(racine) === RACINE ? sperreAnwenden(ohne, paieNamen) : ohne;
}

function karteOhnePaie(racine) {
  const dateien = alleDateien(join(racine, "src"));
  const paieNamen = (dateien.paie || []).map((p) => relative(racine, p).split("\\").join("/")).sort();
  const infos = new Map();
  const qkName = new Map();
  for (const abs of dateien) {
    const code = ohneKommentare(readFileSync(abs, "utf8"));
    const info = analysieren(abs, code);
    infos.set(abs, { info, code });
    for (const [n, w] of info.qkKonst) {
      if (!qkName.has(n)) qkName.set(n, new Set());
      qkName.get(n).add(w);
    }
  }
  // Racines héritées (`[...REGISTER_QK, "zeiger"]`) : résolues après coup.
  for (let runde = 0; runde < 4; runde++) {
    for (const [, satz] of qkName) for (const w of [...satz]) {
      if (typeof w === "object" && qkName.has(w.erbt)) {
        const geerbt = [...qkName.get(w.erbt)].filter((x) => typeof x === "string");
        if (geerbt.length) { satz.delete(w); for (const g of geerbt) satz.add(g); }
      }
    }
  }
  for (const [, satz] of qkName) for (const w of [...satz]) if (typeof w !== "string") satz.delete(w);
  const rel = (abs) => relative(racine, abs).split("\\").join("/");
  const knoten = (abs) => KNOTEN.has(rel(abs)) || (infos.get(abs)?.info.schluessel.size || 0) >= REGISTER_AB;
  const schluesselVon = (abs) => (knoten(abs) ? [] : [...(infos.get(abs)?.info.schluessel || [])]);
  const ziele = new Map();     // clé → Set(racines)
  const offen = [];            // lectures dont la racine n'a pas pu être lue : le banc les exige vides
  const bekannt = new Set();
  for (const [abs, { info }] of infos) {
    if (knoten(abs)) continue;
    for (const k of info.schluessel) bekannt.add(k);
  }
  for (const [abs, { info, code }] of infos) {
    for (const { wurzel, quellen } of lesungen(abs, code, info, qkName, offen, knoten)) {
      for (const [q, mitImporten] of quellen) {
        const kreis = new Set([q, ...(mitImporten ? infos.get(q)?.info.alleImporte || [] : [])]);
        for (const d of kreis) for (const k of schluesselVon(d)) {
          if (nichtGelesen(wurzel, k)) continue;
          if (!ziele.has(k)) ziele.set(k, new Set());
          ziele.get(k).add(wurzel);
        }
      }
    }
  }
  const sortiert = (m) => Object.fromEntries([...m.keys()].sort().map((k) => [k, [...m.get(k)].sort()]));
  return { ziele: sortiert(ziele), bekannt: [...bekannt].sort(), offen: offen.sort(), paieNamen };
}

export function karteQuelle(karte) {
  const exakt = {}; const praefix = {};
  for (const [k, w] of Object.entries(karte.ziele)) {
    if (k.endsWith("*")) praefix[k.slice(0, -1)] = w; else exakt[k] = w;
  }
  const ohneLeser = karte.bekannt.filter((k) => !karte.ziele[k]);
  const zeilen = (o) => Object.entries(o).map(([k, w]) => `  ${JSON.stringify(k)}: ${JSON.stringify(w.map((x) => [x]))},`).join("\n");
  return `// ============================================================
//  GÉNÉRÉ par scripts/echtzeit-karte.mjs (26.10.2026 · W2 P04) — ne pas
//  éditer à la main : \`node scripts/echtzeit-karte.mjs\` le réécrit, et le
//  banc echtzeit-karte-vollstaendig.test.js exige qu'il soit à jour.
//  Clé app_state → racines des requêtes TanStack qui la lisent.
// ============================================================

/** Clés exactes → queryKeys (racines) de leurs lecteurs. */
export const ECHTZEIT_KARTE = {
${zeilen(exakt)}
};

/** Familles (préfixe) → queryKeys de leurs lecteurs. */
export const ECHTZEIT_KARTE_PRAEFIX = {
${zeilen(praefix)}
};

/** Clés nommées par le code et lues par AUCUNE requête TanStack. */
export const ECHTZEIT_OHNE_LESER = ${JSON.stringify(ohneLeser.filter((k) => !k.endsWith("*")), null, 2)};

/** Familles nommées par le code et lues par aucune requête TanStack. */
export const ECHTZEIT_OHNE_LESER_PRAEFIX = ${JSON.stringify(ohneLeser.filter((k) => k.endsWith("*")).map((k) => k.slice(0, -1)), null, 2)};
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const quelle = karteQuelle(karteBerechnen());
  const ziel = join(RACINE, KARTE_REL);
  if (process.argv.includes("--check")) {
    const alt = existsSync(ziel) ? readFileSync(ziel, "utf8") : "";
    if (alt !== quelle) { console.error("echtzeitKarte.js ist veraltet — node scripts/echtzeit-karte.mjs"); process.exit(1); }
    console.log("echtzeitKarte.js aktuell");
  } else {
    writeFileSync(ziel, quelle);
    console.log("geschrieben:", KARTE_REL);
  }
}
