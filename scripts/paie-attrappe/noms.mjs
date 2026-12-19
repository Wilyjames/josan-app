// ============================================================
//  ATTRAPE DE PAIE (PLANSPIEL-2, 19.12.2026, ordre COORD2 10:22Z) — les NOMS exportés par chaque module de paie,
//  déduits UNIQUEMENT des fichiers NON-paie qui l'importent. Aucun fichier de paie n'est ouvert : un chemin de paie est
//  reconnu par son NOM (règle de C, scripts/paie-garde.mjs#PAIE_REGEL, recopiée ici à l'identique) et n'est jamais lu,
//  jamais parcouru. La résolution d'un import vers un fichier de paie n'utilise que existsSync/statSync (aucune lecture).
//  Sert à : setup.mjs (vi.doMock par nom pour vitest) et vite-plugin.mjs (module généré pour un serveur vite).
//  Usage : node scripts/paie-attrappe/noms.mjs            (résumé : modules de paie importés, nombre de noms)
//          node scripts/paie-attrappe/noms.mjs --json     (la table complète)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// Règle de C (paie-garde.mjs, 19.12) — insensible à la casse ; à garder ALIGNÉE avec elle (C : gardeFsStreng).
export const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const norm = (p) => String(p && p.href ? new URL(p.href).pathname : p).split(path.sep).join("/");
// Règle 13:18Z : « digita·lOhne » et « signa·lOhne » ne sont PAS de la paie. Liste fermée par chemin EXACT (relatif au dépôt, casse comprise) : ni regex, ni préfixe, ni dossier.
export const NICHT_PAIE_EXAKT = Object.freeze(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const relWurzel = (n) => (n.startsWith(WURZEL + "/") ? n.slice(WURZEL.length + 1) : n.replace(/^\.\//, ""));
export const istPaie = (p) => { const n = norm(p); if (NICHT_PAIE_EXAKT.includes(relWurzel(n))) return false; return PAIE_REGEL.test(n) || /lohn/i.test(n); };   // C3 19.12 (refus A3) : « lohn » n’importe où dans le chemin, milieu de nom compris

const ENDUNG = /\.(m?js|jsx)$/;
const KANDIDATEN = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx"];

function aufloesen(spez, vonDatei, wurzel) {
  let basis;
  if (spez.startsWith("./") || spez.startsWith("../")) basis = path.resolve(path.dirname(vonDatei), spez);
  else if (spez.startsWith("/src/")) basis = path.join(wurzel, spez);
  else return null;   // paquet : jamais de la paie de l'app
  basis = basis.split("?")[0];
  for (const k of KANDIDATEN) {
    const p = basis + k;
    try { if (fs.existsSync(p) && fs.statSync(p).isFile()) return p; } catch { /* rien */ }
  }
  return null;
}

/** Les fichiers source NON-paie sous `dossiers` (un chemin de paie n'est ni lu ni parcouru). */
export function quellen(wurzel = WURZEL, dossiers = ["src"]) {
  const aus = [];
  const lauf = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (istPaie(p)) continue;
      if (e.isDirectory()) { if (e.name !== "node_modules" && e.name !== "dist" && !e.name.startsWith(".")) lauf(p); }
      else if (ENDUNG.test(e.name)) aus.push(p);
    }
  };
  for (const d of dossiers) { const a = path.join(wurzel, d); if (fs.existsSync(a)) lauf(a); }
  return aus;
}

const IMPORT = /\bimport\s+([\w$*{}\s,]+?)\s+from\s*["']([^"']+)["']/g;
const REEXPORT = /\bexport\s+(\{[^}]*\}|\*(?:\s+as\s+[\w$]+)?)\s+from\s*["']([^"']+)["']/g;
const DYN = /(?:const|let|var)\s*\{([^}]*)\}\s*=\s*await\s+import\(\s*["']([^"']+)["']\s*\)/g;

function namenAusKlammer(k) {
  return k.replace(/[{}]/g, "").split(",").map((s) => s.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim()).filter((s) => s && s !== "default" && /^[\w$]+$/.test(s));
}

/**
 * Table { "<chemin relatif du module de paie>": { default: bool, namen: [..] } }.
 * Seuls les fichiers non-paie sont lus ; `gelesen` reçoit chaque chemin lu (preuve du banc).
 */
export function paieNamen({ wurzel = WURZEL, dossiers = ["src"], gelesen = null } = {}) {
  const t = new Map();
  const eintrag = (p) => { const r = path.relative(wurzel, p).split(path.sep).join("/"); if (!t.has(r)) t.set(r, { default: false, namen: new Set() }); return t.get(r); };
  for (const datei of quellen(wurzel, dossiers)) {
    if (istPaie(datei)) continue;   // double sûreté
    const s = fs.readFileSync(datei, "utf8");
    if (gelesen) gelesen.push(datei);
    for (const m of s.matchAll(IMPORT)) {
      const ziel = aufloesen(m[2], datei, wurzel); if (!ziel || !istPaie(ziel)) continue;
      const e = eintrag(ziel); const klausel = m[1].trim();
      const ns = klausel.match(/\*\s*as\s+([\w$]+)/);
      if (ns) { for (const n of s.matchAll(new RegExp(`\\b${ns[1].replace(/\$/g, "\\$")}\\.([\\w$]+)`, "g"))) e.namen.add(n[1]); }
      const kl = klausel.match(/\{[^}]*\}/); if (kl) for (const n of namenAusKlammer(kl[0])) e.namen.add(n);
      if (/^[\w$]+\s*(,|$)/.test(klausel)) e.default = true;
      if (/\{[^}]*\bdefault\b/.test(klausel)) e.default = true;
    }
    for (const m of s.matchAll(REEXPORT)) {
      const ziel = aufloesen(m[2], datei, wurzel); if (!ziel || !istPaie(ziel)) continue;
      const e = eintrag(ziel); if (m[1].startsWith("{")) for (const n of namenAusKlammer(m[1])) e.namen.add(n);
    }
    for (const m of s.matchAll(DYN)) {
      const ziel = aufloesen(m[2], datei, wurzel); if (!ziel || !istPaie(ziel)) continue;
      for (const n of namenAusKlammer(m[1])) eintrag(ziel).namen.add(n);
    }
  }
  return new Map([...t].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, { default: v.default, namen: [...v.namen].sort() }]));
}

// Valeur de bouchon par NOM (jamais un montant, jamais une donnée de paie) : prédicat → false, liste → [], CSS → "",
// constante de clé → une chaîne neutre, autre constante → [], composant (et export par défaut) → rend null,
// fonction → undefined. Quelques noms précisés (COORD 09:34Z).
const GENAU = { kontoProfile: "() => []", istLohnRecht: "() => false", lohnEntscheidAn: "() => false", lohnEntscheideQuelle: "() => ({})", lohnGruppeQuelleSetzen: "() => {}" };
export function bouchonQuelle(n) {
  if (GENAU[n]) return GENAU[n];
  if (/^[A-Z0-9_$]+$/.test(n)) return /_CSS$/.test(n) ? '""' : /(SCHALTER|_KEY|_SCHLUESSEL)$/.test(n) ? JSON.stringify("paie-attrappe:" + n.toLowerCase()) : "Object.freeze([])";
  if (/^[A-Z][a-z]/.test(n)) return "() => null";   // composant React : ne rend rien
  if (/^(ist|hat|darf|kann|soll)[A-Z]/.test(n)) return "() => false";
  return "() => undefined";
}

/** Le code ES d'un module de bouchon pour une entrée de la table (servi par le plugin vite). */
export function bouchonModul(eintrag) {
  const z = ["// paie-attrappe : module de paie remplacé (aucune lecture)", "export default function PaieAttrappe() { return null; }"];
  for (const n of (eintrag && eintrag.namen) || []) z.push(`export const ${n} = ${bouchonQuelle(n)};`);
  return z.join("\n") + "\n";
}

/** L'objet de bouchon (pour vi.doMock). */
export function bouchonObjekt(eintrag) {
  const o = { default: function PaieAttrappe() { return null; } };
  for (const n of (eintrag && eintrag.namen) || []) o[n] = new Function(`return (${bouchonQuelle(n)});`)();
  return o;
}

if (process.argv[1] && process.argv[1].endsWith(path.join("paie-attrappe", "noms.mjs"))) {
  const t = paieNamen();
  if (process.argv.includes("--json")) console.log(JSON.stringify(Object.fromEntries(t), null, 1));
  else { let n = 0; for (const v of t.values()) n += v.namen.length; console.log(`paie-attrappe : ${t.size} modules de paie importés, ${n} noms (aucune paie lue)`); }
}
