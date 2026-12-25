// MA-3 (25.12.2026) — Die klaren Worte des Mitarbeiters stehen einmal in src/modules/notifications/klareWorte1225.js. Die Edge Function push-dispatch wird als EINE Datei
// ausgeliefert : dieses Skript schreibt den Block zwischen seine zwei Marken. Prüfbank : src/__tests__/ma3-1224/klare-worte-push-1225.test.js.
//   node scripts/ma3-1225/klare-worte-gen.mjs            schreibt
import { readFileSync, writeFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HIER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), QUELLE = path.join(HIER, "src/modules/notifications/klareWorte1225.js"), ZIEL = path.join(HIER, "supabase/functions/push-dispatch/index.ts");
export const A = "// <klare-worte> — GENERIERT aus src/modules/notifications/klareWorte1225.js (node scripts/ma3-1225/klare-worte-gen.mjs), nicht von Hand ändern", Z = "// </klare-worte>";
/** Der Teil ohne Anzeige-Zubehör, ohne `export` ; die Typen sagt eine Zeile, der Rest ist derselbe Text. */
export function block(quelle) {
  const s = quelle.replace(/\r\n/gu, "\n"), a = s.indexOf("const TITEL = "), z = s.indexOf("\nconst FERTIG = "); if (a < 0 || z < 0) throw new Error("klareWorte1225.js : Anfang oder Ende nicht gefunden");
  return s.slice(a, z).trim().replace(/^export /gmu, "").replace("const TITEL = ", "const TITEL: Record<string, string> = ").replace("const TITEL_MUSTER = ", "const TITEL_MUSTER: [RegExp, string][] = ").replace("const TEXT = ", "const TEXT: [RegExp, string][] = ").replace("const durch = (s, l)", "const durch = (s: string, l: [RegExp, string][])").replace("function klarerTitel(s)", "function klarerTitel(s: any)").replace("const klarerText = (s)", "const klarerText = (s: any)");
}
export function einsetzen(ts, quelle) { const a = ts.indexOf(A), z = ts.indexOf(Z); if (a < 0 || z < a) throw new Error("push-dispatch : die zwei Marken fehlen"); return `${ts.slice(0, a)}${A}\n${block(quelle)}\n${ts.slice(z)}`; }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { writeFileSync(ZIEL, einsetzen(readFileSync(ZIEL, "utf8").replace(/\r\n/gu, "\n"), readFileSync(QUELLE, "utf8"))); console.log("push-dispatch : Block geschrieben"); }
