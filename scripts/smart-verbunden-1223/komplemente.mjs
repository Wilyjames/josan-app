// S4-VERBUNDEN · 23.12.2026 — régénère la liste fermée des compléments (src/__tests__/smart-verbunden-1223/_komplementeVerbunden.js) :
// chaque ligne d'un fichier épinglé changée depuis la base du lot, mot pour mot [après, avant]. Refuse une ligne ajoutée ou ôtée.
//   node scripts/smart-verbunden-1223/komplemente.mjs [base]
import fs from "node:fs"; import { execFileSync } from "node:child_process";
const BASIS = process.argv[2] || "9e00eb3b0ba", DATEIEN = ["src/legacy/App.jsx", "src/modules/projekte/components/AkteAnsicht.jsx", "src/modules/lohn/components/LohnBereich.jsx",
  "src/modules/smart/components/Lage.jsx", "src/modules/koordination/components/GfCockpit.jsx", "src/modules/statistik/components/StatistikBereich.jsx"];
const mal = (t, s) => t.split(s).length - 1, aus = {};
for (const f of DATEIEN) {
  const neu = fs.readFileSync(f, "utf8"), alt = execFileSync("git", ["show", `${BASIS}:${f}`], { encoding: "utf8", maxBuffer: 1 << 28 });
  const N = neu.split("\n"), O = alt.split("\n"); if (N.length !== O.length) throw new Error(`${f} : ${N.length} lignes, base ${O.length}`);
  aus[f] = N.flatMap((n, z) => { const o = O[z]; if (n === o) return [];
    let i = 0, j = 0; while (i < Math.min(n.length, o.length) && n[i] === o[i]) i++; while (j < Math.min(n.length, o.length) - i && n.at(-1 - j) === o.at(-1 - j)) j++;
    let c = 0; while (mal(neu, n.slice(Math.max(0, i - c), n.length - j)) !== 1) c += 8;
    return [[n.slice(Math.max(0, i - c), n.length - j), o.slice(Math.max(0, i - c), o.length - j)]]; });
  if (aus[f].reduce((t, [a, b]) => t.replace(a, () => b), neu) !== alt) throw new Error(`${f} : les compléments ne rendent pas la base`);
}
fs.writeFileSync("src/__tests__/smart-verbunden-1223/_komplementeVerbunden.js", `// S4-VERBUNDEN · 23.12.2026 — LISTE FERMÉE des compléments de « Verbunden » et « Audit-Probe » (josan:zwilling_eins_1223) dans les fichiers
// épinglés par d'autres lots, mot pour mot [après, avant]. Des lignes EXISTANTES complétées, aucune ajoutée. Tous présents, chacun une
// fois → retirés ; aucun → inchangé ; tout autre compte lève ; une ligne changée ailleurs reste dans le texte, la garde tombe.
// Écrit par scripts/smart-verbunden-1223/komplemente.mjs (base ${BASIS}).
export const VERBUNDEN_HOTE = Object.freeze(${JSON.stringify(aus, null, 1)});
/** Les commits du lot qui complètent App.jsx, nommés un par un (garde de ma-optionen) ; l'état final est prouvé à l'octet par la liste ci-dessus. */
export const VERBUNDEN_COMMITS_APP = Object.freeze(["6e4146956dc076541e77b3bf0def3d8ad2a462d5", "30e0ee0041897cf32bdf5d5bd41e517fa9ed1e98", "c73b1c54be47db2cb4a2bc8a0959d905ad591d6e", "f8390eefb9f21c2c94c38162e1a0a85542ef52f6", "134517c654fa9f3d4fb96ce98f9bb155db986578"]);
export function ohneVerbunden(text, pfad = "src/legacy/App.jsx") {
  const t = String(text), p = String(pfad).replace(/\\\\/g, "/"), k = Object.keys(VERBUNDEN_HOTE).find((h) => p === h || p.endsWith("/" + h));
  if (!k) return t;
  const n = VERBUNDEN_HOTE[k].map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(\`\${pfad} : complément inconnu de S4-VERBUNDEN (\${n.join(", ")})\`);
  return VERBUNDEN_HOTE[k].reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
}
`);
console.log(Object.entries(aus).map(([f, p]) => `${f}: ${p.length}`).join("\n"));
