// 24.12.2026 (ZWILLING-SMART-3) — le paquet de la fonction `zwilling-ersatz` : les règles de l’app pour un Ersatz, telles quelles, en UN fichier.
// Même méthode que scripts/ks-waechter-buendel-1224.mjs : magasin du navigateur, client, écrans et paquets npm remplacés par du vide.
//   node scripts/zwilling-ersatz-buendel-1224.mjs            écrit le fichier
//   node scripts/zwilling-ersatz-buendel-1224.mjs --pruefen  échoue s'il n'est plus à jour
import fs from "node:fs"; import path from "node:path"; import process from "node:process"; import { fileURLToPath } from "node:url";
import { rolldown } from "rolldown";
const RACINE = fileURLToPath(new URL("..", import.meta.url)), DOSSIER = path.join(RACINE, "supabase/functions/zwilling-ersatz");
export const ZIEL = path.join(DOSSIER, "rechner.gen.js");
const VIDE = "\0zwilling-ersatz:vide", KETTE = /src\/lib\/ketten\/[^/]+\.js$/;
const SPEICHER = new Set(["src/lib/storage.js", "src/data/queryClient.js", "src/lib/verlauf.js", "src/data/backendFlag.js", "src/data/repositories/planung.js", "src/modules/abwesenheit/repository.js", "src/modules/einsatzsteuerung/planSenden.js"]);
/** Les réglages de construction de l'app (build-schalter.json) : le serveur compte avec les mêmes que l'écran. */
const BAU = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(RACINE, "build-schalter.json"), "utf8"))).filter(([k]) => k.startsWith("VITE_")));
export async function buendel() {
  const b = await rolldown({ input: path.join(DOSSIER, "eingang.js"), platform: "neutral", shimMissingExports: true, logLevel: "silent",
    plugins: [{ name: "zwilling-ersatz", resolveId(id, von) {
      if (id === VIDE) return id;
      const voll = id.startsWith(".") && von ? path.resolve(path.dirname(von), id) : id, rel = path.relative(RACINE, voll).split(path.sep).join("/");
      if (rel === "src/lib/verlauf.js" || (SPEICHER.has(rel) && von && KETTE.test(von))) return path.join(DOSSIER, "speicher.js");   // la chaîne « Ersatz » : un magasin en mémoire, rien ne part
      if (rel === "src/lib/storage.js" || rel === "src/supabase.js" || rel === "src/data/queryClient.js"
        || (!id.startsWith(".") && !path.isAbsolute(id)) || /\.(jsx|css|png|svg)(\?|$)/.test(id) || /\?/.test(id)) return VIDE;
      return null;
    }, resolveDynamicImport(id, von) { const rel = typeof id === "string" && von ? path.relative(RACINE, path.resolve(path.dirname(von), id)).split(path.sep).join("/") : ""; return von && KETTE.test(von) && SPEICHER.has(rel) ? path.join(DOSSIER, "speicher.js") : VIDE; }, load(id) { return id === VIDE ? "export default undefined;" : null; } }],
    transform: { define: { "import.meta.env": `(${JSON.stringify(BAU)})` } } });
  const { output } = await b.generate({ format: "esm", codeSplitting: false, minify: { compress: true, mangle: true, codegen: true }, comments: false });
  await b.close();
  if (process.env.ZEIGEN) for (const o of output) console.log(Math.round(o.code.length / 1024), "KB", Object.entries(o.modules).map(([m, x]) => [Math.round(x.renderedLength / 1024), path.relative(RACINE, m)]).sort((a, c) => c[0] - a[0]).slice(0, 20));
  if (output.length !== 1) throw new Error(`${output.length} parts au lieu d'une`);
  return `// ERZEUGT von scripts/zwilling-ersatz-buendel-1224.mjs. Nicht von Hand ändern.\n/* eslint-disable */\n${output[0].code}`;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const neu = await buendel();
  if (process.argv.includes("--pruefen")) { const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : ""; if (alt !== neu) { console.error("rechner.gen.js n'est pas à jour : node scripts/zwilling-ersatz-buendel-1224.mjs"); process.exit(1); } console.log("à jour"); }
  else { fs.writeFileSync(ZIEL, neu); console.log(`${path.relative(RACINE, ZIEL)} : ${Math.round(neu.length / 1024)} KB`); }
}
