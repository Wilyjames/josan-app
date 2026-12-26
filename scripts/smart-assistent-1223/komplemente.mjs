// GARDES 1223 (Z2) — la liste FERMÉE de ce que les lots Josan du 23.12 ont changé dans AssistentFrage.jsx, que sept bancs figent à l'octet.
//   node scripts/smart-assistent-1223/komplemente.mjs            écrit src/__tests__/smart-assistent-1223/_komplemente.gen.js
//   node scripts/smart-assistent-1223/komplemente.mjs --pruefen  rc 1 si la liste n'est plus celle du fichier
// À relancer après chaque changement VOULU du fichier, dans le même commit : le diff de la liste montre alors mot pour mot ce qui a bougé.
// Les bancs ne lisent que la liste. Un changement oublié les laisse rouges : c'est leur rôle. Paires [aujourd'hui, avant], dans l'ordre, chacune une seule fois.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), DATEI = "src/modules/assistent/components/AssistentFrage.jsx", ZIEL = "src/__tests__/smart-assistent-1223/_komplemente.gen.js";
const VORHER = "c8df5beecde";   // le fichier d'avant les lots du 23.12, le même qu'en production (h96d)
const git = (...a) => execFileSync("git", a, { cwd: W, encoding: "utf8", maxBuffer: 1 << 26 }), zahl = (t, x) => t.split(x).length - 1;

/** Les morceaux changés, chacun réduit au plus court texte qui n'existe qu'une fois à son tour. */
export function paare(neu, alt, diff) {
  const N = neu.split("\n"), A = alt.split("\n"), out = []; let t = neu;
  for (const m of diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
    const [as, an, ns, nn] = [Number(m[1]), m[2] === undefined ? 1 : Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
    const ni = nn ? ns - 1 : ns, ai = an ? as - 1 : as, vorN = A.slice(0, ai).join("\n") + (ai ? "\n" : "");   // à gauche, les paires d'avant sont déjà défaites : c'est le texte de VORHER
    const n = N.slice(ni, ni + nn).map((z) => z + "\n").join(""), a = A.slice(ai, ai + an).map((z) => z + "\n").join("");
    let p = 0; while (p < n.length && p < a.length && n[p] === a[p]) p++; let s = 0; while (s < n.length - p && s < a.length - p && n[n.length - 1 - s] === a[a.length - 1 - s]) s++;
    const links = vorN + n.slice(0, p), nk = n.slice(p, n.length - s), ak = a.slice(p, a.length - s), rechts = n.slice(n.length - s) + N.slice(ni + nn).join("\n"); let l = 0, r = 0;
    const paar = () => { const x = links.slice(links.length - l), y = rechts.slice(0, r); return [x + nk + y, x + ak + y]; };
    while (!paar()[0] || zahl(t, paar()[0]) !== 1 || paar()[0].length < 12) { if (l < links.length && l <= r + 40) l = Math.min(links.length, l + 10); else r += 10; if (l > 4000) throw new Error(`Stelle nicht eindeutig: Zeile ${ns}`); }
    const q = paar(); t = t.replace(q[0], () => q[1]); out.push(q);
  }
  if (t !== alt) throw new Error("NICHT BEWIESEN: ohne die Paare ist die Datei nicht die von vorher");
  return out;
}
export function text() {
  const l = paare(fs.readFileSync(path.join(W, DATEI), "utf8"), git("show", `${VORHER}:${DATEI}`), git("diff", "--no-color", "--no-ext-diff", "-U0", VORHER, "--", DATEI));
  return `// ERZEUGT von scripts/smart-assistent-1223/komplemente.mjs — nicht von Hand ändern.\n// AssistentFrage.jsx, 23.12.2026: ${l.length} Paare [heute, vorher], in dieser Reihenfolge, jedes genau einmal.\nexport const ASSISTENT_FRAGE = Object.freeze([\n${l.map((p) => `  Object.freeze([${JSON.stringify(p[0])},\n    ${JSON.stringify(p[1])}]),`).join("\n")}\n]);\n`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const neu = text(), da = fs.existsSync(path.join(W, ZIEL)) ? fs.readFileSync(path.join(W, ZIEL), "utf8") : "";
  if (process.argv.includes("--pruefen")) { if (neu !== da) { console.log(`${ZIEL} ist nicht mehr aktuell: Skript ohne --pruefen starten`); process.exit(1); } console.log("aktuell"); }
  else { fs.writeFileSync(path.join(W, ZIEL), neu); console.log(`${ZIEL}: ${(neu.match(/^ {2}Object/gm) || []).length} Paare`); }
}
