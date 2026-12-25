// 24.12.2026 — le paquet du serveur pour `lohnkosten-rechnen` : les fonctions de paie de l'app, telles quelles, en UN fichier
// (supabase/functions/lohnkosten-rechnen/rechner.gen.js). Seuls le magasin du navigateur (lib/storage.js), le client (supabase.js),
// les écrans et les paquets npm sont remplacés : les clés viennent de l'appelant, rien ne s'écrit.
//   node scripts/lohn-server-buendel-1224.mjs            écrit le fichier
//   node scripts/lohn-server-buendel-1224.mjs --pruefen  échoue s'il n'est plus à jour (après un changement du calcul de la paie)
import fs from "node:fs"; import path from "node:path"; import process from "node:process"; import { fileURLToPath } from "node:url";
import { rolldown } from "rolldown";
const RACINE = fileURLToPath(new URL("..", import.meta.url)), ZIEL = path.join(RACINE, "supabase/functions/lohnkosten-rechnen/rechner.gen.js"), VIRTUELL = "\0lohn-server:";
const STORAGE = `
let werte = {}; export function werteSetzen(w) { werte = w || {}; }
const kopie = (x) => (x === undefined || x === null ? x : structuredClone(x));
export async function sGet(key, repli) { if (!(key in werte)) throw new Error("Quelle nicht übergeben: " + key); const v = werte[key]; return v == null ? repli : kopie(v); }
export async function sGetViele(keys, repli) { const o = {}; for (const k of keys) o[k] = await sGet(k, repli); return o; }
export async function sSet() { throw new Error("Der Server-Rechner schreibt nicht"); } export const sDel = sSet, sSetBestaetigt = sSet;
export const DEMO = false; export const istTeamModus = () => true, istGlobalDemo = () => false, istVerweigert = () => false;
export const aufRejeu = () => () => {}, aufSchreiben = () => () => {}, dualSchreiben = () => false, zeilenZuerst = () => false;
export const zeilenTuerSetzen = () => {}, offlineSensibelSetzen = () => {}, schreibQuittungTeamSetzen = () => {}, nachPruefungSetzen = () => {};
export const seriellesRepository = (_k, r) => r, seriell = (_k, f) => f;
`;
/** Ohne Rolle für die Summe : Glocken, Chat, Signale, v2-Schirme, Demo. Riefe die Rechnung sie doch, bräche sie ab (kein Betrag statt ein falscher). */
const OHNE = /^src\/(modules\/(notifications|signale1216|v2\/(?!kern\/appTor)[^/]+|chat|zwillingZustand|zwillingRegler|planspielFassung)|lib\/(demo|dispo(?!\/wocheErsetzenPlan)))\//;
const LEER = "export default undefined;", ABFRAGEN = "export const queryClient = { invalidateQueries() {}, getQueryData() {}, setQueryData() {}, clear() {} }; export const cacheQuelle = () => {};";
export async function buendel() {
  const b = await rolldown({ input: path.join(RACINE, "supabase/functions/lohnkosten-rechnen/eingang.js"), platform: "neutral", shimMissingExports: true, logLevel: "silent",
    plugins: [{ name: "lohn-server", resolveId(id, von) {
      if (id.startsWith(VIRTUELL)) return id;
      const voll = id.startsWith(".") && von ? path.resolve(path.dirname(von), id) : id, rel = path.relative(RACINE, voll).split(path.sep).join("/");
      if (rel === "src/lib/storage.js") return VIRTUELL + "storage"; if (rel === "src/data/queryClient.js") return VIRTUELL + "abfragen";
      if (rel === "src/supabase.js" || OHNE.test(rel) || rel === "src/modules/bestaetigung/repository.js" || (!id.startsWith(".") && !path.isAbsolute(id)) || /\.(jsx|css|json|png|svg)(\?|$)/.test(id) || /\?/.test(id)) return VIRTUELL + "leer";
      return null;
    }, resolveDynamicImport(id, von) { return /\/statistik\/lohnPforte\.js$/.test(von || "") ? null : VIRTUELL + "leer"; }, load(id) { if (id === VIRTUELL + "storage") return STORAGE; if (id === VIRTUELL + "abfragen") return ABFRAGEN; if (id === VIRTUELL + "leer") return LEER; return null; } }],
    transform: { define: { "import.meta.env": "({})" } } });
  const { output } = await b.generate({ format: "esm", codeSplitting: false, minify: { compress: true, mangle: true, codegen: true }, comments: false });
  await b.close();
  if (process.env.ZEIGEN) for (const o of output) console.log(o.fileName, Math.round(o.code.length / 1024), "KB", (o.moduleIds || []).length, "Module", (o.moduleIds || []).map((m) => path.relative(RACINE, m)).slice(0, 400).join(" "));
  if (output.length !== 1) throw new Error(`${output.length} Teile statt eines : ${output.map((o) => o.fileName).join(", ")}`);
  return `// ERZEUGT von scripts/lohn-server-buendel-1224.mjs. Nicht von Hand ändern.\n/* eslint-disable */\n${output[0].code}`;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const neu = await buendel();
  if (process.argv.includes("--pruefen")) { const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : ""; if (alt !== neu) { console.error("rechner.gen.js ist nicht aktuell : node scripts/lohn-server-buendel-1224.mjs"); process.exit(1); } console.log("aktuell"); }
  else { fs.writeFileSync(ZIEL, neu); console.log(`${path.relative(RACINE, ZIEL)} : ${Math.round(neu.length / 1024)} KB`); }
}
