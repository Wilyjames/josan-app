// 24.12.2026 — le paquet de la fonction `ks-schaetz-waechter` : la règle de l'app, telle quelle, en UN fichier
// (supabase/functions/ks-schaetz-waechter/rechner.gen.js). Sans lui, le déploiement envoie tout le graphe de src/ (refus 413).
// Le magasin du navigateur (lib/storage.js), le client (supabase.js), les écrans et les paquets npm sont remplacés par du vide :
// les sources viennent de serverQuellen.js, et la règle qui appellerait le vide s'arrête (rien n'est écrit).
//   node scripts/ks-waechter-buendel-1224.mjs            écrit le fichier
//   node scripts/ks-waechter-buendel-1224.mjs --pruefen  échoue s'il n'est plus à jour
import fs from "node:fs"; import path from "node:path"; import process from "node:process"; import { fileURLToPath } from "node:url";
import { rolldown } from "rolldown";
const RACINE = fileURLToPath(new URL("..", import.meta.url)), DOSSIER = path.join(RACINE, "supabase/functions/ks-schaetz-waechter");
export const ZIEL = path.join(DOSSIER, "rechner.gen.js");
const VIDE = "\0ks-waechter:vide";
/** Les réglages de construction de l'app (build-schalter.json) : le serveur compte avec les mêmes que l'écran. */
const BAU = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(RACINE, "build-schalter.json"), "utf8"))).filter(([k]) => k.startsWith("VITE_")));
export async function buendel() {
  const b = await rolldown({ input: path.join(DOSSIER, "eingang.js"), platform: "neutral", shimMissingExports: true, logLevel: "silent",
    plugins: [{ name: "ks-waechter", resolveId(id, von) {
      if (id === VIDE) return id;
      const voll = id.startsWith(".") && von ? path.resolve(path.dirname(von), id) : id, rel = path.relative(RACINE, voll).split(path.sep).join("/");
      if (rel === "src/lib/storage.js" || rel === "src/supabase.js" || rel === "src/data/queryClient.js"
        || (!id.startsWith(".") && !path.isAbsolute(id)) || /\.(jsx|css|png|svg)(\?|$)/.test(id) || /\?/.test(id)) return VIDE;
      return null;
    }, resolveDynamicImport() { return VIDE; }, load(id) { return id === VIDE ? "export default undefined;" : null; } }],
    transform: { define: { "import.meta.env": `(${JSON.stringify(BAU)})` } } });
  const { output } = await b.generate({ format: "esm", codeSplitting: false, minify: { compress: true, mangle: true, codegen: true }, comments: false });
  await b.close();
  if (process.env.ZEIGEN) for (const o of output) console.log(Math.round(o.code.length / 1024), "KB", Object.entries(o.modules).map(([m, x]) => [Math.round(x.renderedLength / 1024), path.relative(RACINE, m)]).sort((a, c) => c[0] - a[0]).slice(0, 20));
  if (output.length !== 1) throw new Error(`${output.length} parts au lieu d'une`);
  return `// ERZEUGT von scripts/ks-waechter-buendel-1224.mjs. Nicht von Hand ändern.\n/* eslint-disable */\n${output[0].code}`;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const neu = await buendel();
  if (process.argv.includes("--pruefen")) { const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : ""; if (alt !== neu) { console.error("rechner.gen.js n'est pas à jour : node scripts/ks-waechter-buendel-1224.mjs"); process.exit(1); } console.log("à jour"); }
  else { fs.writeFileSync(ZIEL, neu); console.log(`${path.relative(RACINE, ZIEL)} : ${Math.round(neu.length / 1024)} KB`); }
}
