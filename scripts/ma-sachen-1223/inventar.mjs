// MA-3 · 23.12.2026 — la liste des écrans et des gestes de « Meine Sachen », calculée depuis le code (lecture seule).
// Usage : node scripts/ma-sachen-1223/inventar.mjs [--liste]
import fs from "node:fs"; import path from "node:path";
const W = path.resolve(import.meta.dirname, "../.."), lies = (p) => fs.readFileSync(path.join(W, p), "utf8");
const dir = (d) => fs.readdirSync(path.join(W, d)).filter((f) => f.endsWith(".jsx")).map((f) => d + "/" + f);
const SCHIRME = {
  Profil: dir("src/modules/ma-profil"), Anträge: ["src/modules/antraege/components/MaSonstigeAntraege.jsx", "src/modules/antraege/components/MaSonstigeKurz.jsx", ...dir("src/modules/ma-einreichen")],
  Tank: dir("src/modules/maB3").filter((f) => /Tank|Kraftstoff/.test(f)), Fahrzeug: ["src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", "src/modules/fuhrpark/components/SchadenMelden.jsx"],
  Chat: dir("src/modules/maTeamB1"), Suche: dir("src/modules/ma-suche"), Glocke: ["src/components/NotificationBell.jsx", "src/modules/notifications/components/NotificationBell.jsx"].filter((f) => fs.existsSync(path.join(W, f))),
};
for (const [n, dateien] of Object.entries(SCHIRME)) {
  const t = dateien.map(lies).join("\n"), z = (re) => (t.match(re) || []).length;
  const anker = [...new Set([...t.matchAll(/data-(?:anker|a)="([^"]+)"/g)].map((m) => m[1]))].sort();
  console.log(`${n} : ${dateien.length} fichiers, ${z(/onClick=/g)} boutons, ${z(/<(?:input|textarea|select|JosanWahl|DatumFeld|DatumZeitFeld)\b/g)} champs, ${anker.length} repères`);
  if (process.argv.includes("--liste")) console.log("  " + anker.join(" · "));
}
