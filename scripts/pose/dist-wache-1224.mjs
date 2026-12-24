// K7 · S3 (24.12, audit du serveur) — LA GARDE DU PAQUET : ce qui part au navigateur ne porte ni clé secrète, ni adresse
// interne, ni carte des sources. Elle joue à chaque `npm run build` et arrête la construction.
//   node scripts/pose/dist-wache-1224.mjs [dist]
// Noms de personnes : ils ne sont JAMAIS dans le dépôt. NAMEN_TABELLE=<fichier hors dépôt, [{ "von": "…" }]> les fait
// chercher aussi ; la garde ne dit alors qu'un numéro d'entrée, jamais le nom.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const TEXTE = /\.(m?js|cjs|html|json|css|txt|svg|webmanifest|xml|map)$|(^|\/)_(headers|redirects)$/i;
const GEHEIM = [
  ["clé secrète Supabase", /\bsb_secret_[A-Za-z0-9_-]{8,}/],
  ["jeton GitHub", /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ["clé Anthropic", /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ["clé privée", /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----\s*[A-Za-z0-9+/]{40}/],
  ["clé AWS", /(?<![A-Za-z0-9+/=])AKIA[0-9A-Z]{16}(?![A-Za-z0-9+/=])/],
];
// `localhost` (nu, :9999, ou un banc `*.localhost`) ne désigne que la machine du lecteur : valeurs de repli des
// bibliothèques, et l'adresse de banc citée dans les registres de la Diagnose (des preuves, qu'on ne retouche pas).
const INTERN = [
  ["adresse privée", /https?:\/\/(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|127\.0\.0\.1)/],
  ["hôte interne", /https?:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(internal|local|lan|intranet|corp)(?![a-z0-9.-])/i],
];
const JWT = /eyJ[A-Za-z0-9_-]{8,}\.(eyJ[A-Za-z0-9_-]{8,})\.[A-Za-z0-9_-]{8,}/g;

export function befundeIn(name, text, namen = []) {
  const aus = [];
  for (const [was, re] of [...GEHEIM, ...INTERN]) if (re.test(text)) aus.push(`${name} : ${was}`);
  for (const m of text.matchAll(JWT)) {
    let rolle = ""; try { rolle = JSON.parse(Buffer.from(m[1], "base64url").toString("utf8")).role || ""; } catch { /* pas un jeton */ }
    if (rolle === "service_role") aus.push(`${name} : jeton service_role`);
  }
  if (/\/[\/*]# sourceMappingURL=data:/.test(text)) aus.push(`${name} : carte des sources dans le fichier`);
  namen.forEach((n, i) => { const roh = String(n || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (roh.length >= 4 && new RegExp(`(?<![\\p{L}\\p{N}])${roh}(?![\\p{L}\\p{N}])`, "u").test(text)) aus.push(`${name} : nom n° ${i + 1} de la table`); });
  return aus;
}

export function distPruefen(wurzel, namen = []) {
  const aus = []; let gelesen = 0;
  const gehen = (ordner) => { for (const e of fs.readdirSync(ordner, { withFileTypes: true })) {
    const p = path.join(ordner, e.name), rel = path.relative(wurzel, p).split(path.sep).join("/");
    if (e.isDirectory()) { gehen(p); continue; }
    if (/\.map$/i.test(e.name)) aus.push(`${rel} : carte des sources`);
    if (!TEXTE.test(rel)) continue;
    gelesen++; aus.push(...befundeIn(rel, fs.readFileSync(p, "utf8"), namen));
  } };
  gehen(wurzel);
  return { befunde: aus, gelesen };
}

export function distWacheLancer(wurzel) {
  const namen = process.env.NAMEN_TABELLE ? JSON.parse(fs.readFileSync(process.env.NAMEN_TABELLE, "utf8")).map((e) => e.von) : [];
  const { befunde, gelesen } = distPruefen(wurzel, namen);
  if (befunde.length || !gelesen) { console.error(`✗ Garde du paquet : ${gelesen} fichiers lus\n  ` + (befunde.join("\n  ") || "aucun fichier à lire")); process.exit(1); }
  console.log(`✓ Garde du paquet : ${gelesen} fichiers lus, rien à redire`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) distWacheLancer(process.argv[2] || "dist");
