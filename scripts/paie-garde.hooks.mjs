// Hooks de chargement (C, 19.12.2026) : un module de PAIE importé par du code non-paie (ex. src/lib/roles.js → lohnKontoProfile.js)
// n'est ni lu ni exécuté. Il est remplacé par un bouchon qui exporte les seuls NOMS que l'importeur (non-paie) déclare ; chaque
// export est une fonction qui lève « paie non chargée » si on l'appelle. Le fichier de paie n'est jamais ouvert.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const PAIE_ALT = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)src\/__tests__\/[^/]*lohn[^/]*\/|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
import { istPaie } from "./paie-garde.mjs";   // C2 1219e : règle LARGE (« lohn » n'importe où) ; PAIE_ALT n'est plus qu'un rappel
const PAIE = { test: (p) => PAIE_ALT.test(p) || istPaie(p) };
const echappe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function namenDesImporteurs(parentURL, spec) {
  let src = ""; try { if (parentURL && parentURL.startsWith("file:") && !PAIE.test(fileURLToPath(parentURL))) src = readFileSync(fileURLToPath(parentURL), "utf8"); } catch { src = ""; }
  const noms = new Set(); let defaut = false;
  const rx = new RegExp(`(?:import|export)\\s+([^;]*?)\\s+from\\s+["']${echappe(spec)}["']`, "g");   // import { a } / import d / export { a } from
  for (const m of src.matchAll(rx)) {
    const kl = m[1];
    const acc = kl.match(/\{([^}]*)\}/); if (acc) for (const n of acc[1].split(",")) { const nom = n.trim().split(/\s+as\s+/)[0].trim(); if (nom) noms.add(nom); }
    if (/^\s*[A-Za-z_$][\w$]*\s*(,|$)/.test(kl)) defaut = true;
  }
  return { noms: [...noms], defaut };
}
export async function resolve(spec, ctx, next) {
  const r = await next(spec, ctx);
  if (r.url.startsWith("file:") && PAIE.test(fileURLToPath(r.url))) {
    const { noms, defaut } = namenDesImporteurs(ctx.parentURL, spec);
    const q = new URLSearchParams({ n: noms.join(","), d: defaut ? "1" : "" });
    return { url: `paie-bouchon:${q}`, shortCircuit: true };
  }
  return r;
}
export async function load(url, ctx, next) {
  if (!url.startsWith("paie-bouchon:")) return next(url, ctx);
  const q = new URLSearchParams(url.slice("paie-bouchon:".length));
  const zu = "() => { throw new Error('paie non chargée (garde de paie)'); }";
  const noms = (q.get("n") || "").split(",").filter(Boolean);
  const src = noms.map((n) => `export const ${n} = ${zu};`).join("\n") + (q.get("d") ? `\nexport default ${zu};` : "");
  return { format: "module", source: src, shortCircuit: true };
}
