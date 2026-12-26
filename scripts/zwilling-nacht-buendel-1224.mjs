// 24.12.2026 (ZWILLING-SMART-3) — le paquet de la fonction `zwilling-nacht` : le calcul de l'app (zwillingNacht/probe.js), tel quel, en UN fichier.
// Même méthode que scripts/ks-waechter-buendel-1224.mjs : magasin du navigateur, client, écrans et paquets npm remplacés par du vide.
//   node scripts/zwilling-nacht-buendel-1224.mjs            écrit le fichier
//   node scripts/zwilling-nacht-buendel-1224.mjs --pruefen  échoue s'il n'est plus à jour
import fs from "node:fs"; import path from "node:path"; import process from "node:process"; import { fileURLToPath } from "node:url";
import { rolldown } from "rolldown";
const RACINE = fileURLToPath(new URL("..", import.meta.url)), DOSSIER = path.join(RACINE, "supabase/functions/zwilling-nacht");
export const ZIEL = path.join(DOSSIER, "rechner.gen.js");
const VIDE = "\0zwilling-nacht:vide";
/** Les réglages de construction de l'app (build-schalter.json) : le serveur compte avec les mêmes que l'écran. */
const BAU = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(RACINE, "build-schalter.json"), "utf8"))).filter(([k]) => k.startsWith("VITE_")));
export async function buendel() {
  const b = await rolldown({ input: path.join(DOSSIER, "eingang.js"), platform: "neutral", shimMissingExports: true, logLevel: "silent",
    plugins: [{ name: "zwilling-nacht", resolveId(id, von) {
      if (id === VIDE) return id;
      const voll = id.startsWith(".") && von ? path.resolve(path.dirname(von), id) : id, rel = path.relative(RACINE, voll).split(path.sep).join("/");
      if (rel === "src/lib/storage.js" || rel === "src/supabase.js" || rel === "src/data/queryClient.js" || rel === "src/lib/verlauf.js"   // verlauf.js : le journal s’inscrit au chargement ; la nuit n’en écrit pas (26.12.)
        || (!id.startsWith(".") && !path.isAbsolute(id)) || /\.(jsx|css|png|svg)(\?|$)/.test(id) || /\?/.test(id)) return VIDE;
      return null;
    }, resolveDynamicImport() { return VIDE; }, load(id) { return id === VIDE ? "export default undefined;" : null; } }],
    transform: { define: { "import.meta.env": `(${JSON.stringify(BAU)})` } } });
  const { output } = await b.generate({ format: "esm", codeSplitting: false, minify: { compress: true, mangle: true, codegen: true }, comments: false });
  await b.close();
  if (process.env.ZEIGEN) for (const o of output) console.log(Math.round(o.code.length / 1024), "KB", Object.entries(o.modules).map(([m, x]) => [Math.round(x.renderedLength / 1024), path.relative(RACINE, m)]).sort((a, c) => c[0] - a[0]).slice(0, 20));
  if (output.length !== 1) throw new Error(`${output.length} parts au lieu d'une`);
  return `// ERZEUGT von scripts/zwilling-nacht-buendel-1224.mjs. Nicht von Hand ändern.\n/* eslint-disable */\n${output[0].code}`;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const neu = await buendel();
  if (process.argv.includes("--pruefen")) { const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : ""; if (alt !== neu) { console.error("rechner.gen.js n'est pas à jour : node scripts/zwilling-nacht-buendel-1224.mjs"); process.exit(1); } console.log("à jour"); }
  else { fs.writeFileSync(ZIEL, neu); console.log(`${path.relative(RACINE, ZIEL)} : ${Math.round(neu.length / 1024)} KB`); }
}
