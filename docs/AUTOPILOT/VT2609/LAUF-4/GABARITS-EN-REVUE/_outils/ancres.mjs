// Vérifie, pour chaque gabarit d'un dossier, que ses ancres et sélecteurs se retrouvent dans src/.
// Usage : node ancres.mjs <dossier de gabarits>...
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
const SRC = process.cwd() + "/src";
const grepF = (s) => { try { execFileSync("grep", ["-rqF", "--include=*.jsx", "--include=*.js", "--exclude-dir=__tests__", s, SRC]); return true; } catch { return false; } };
const istSel = (s) => /^[.#[]/.test(s) || /[\s>~+[\]():="]/.test(s);
const fautes = [];
for (const dir of process.argv.slice(2)) for (const f of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
  const r = JSON.parse(readFileSync(join(dir, f), "utf8"));
  for (const [i, s] of (r.schritte || []).entries()) {
    const art = Object.keys(s).find((k) => ["klick", "doppelklick", "fuelle", "waehle", "warte", "lies"].includes(k));
    if (!art) continue;
    const a = String(s[art]);
    if (a.startsWith("$eingabe.")) { fautes.push(`${f} pas ${i}: ancre tirée de eingabe (${a}) — invérifiable`); continue; }
    if (a.includes("$eingabe")) { fautes.push(`${f} pas ${i}: INTERPOLATION non supportée : ${a}`); continue; }
    if (!istSel(a)) {
      const ok = [`data-anker="${a}"`, `data-anker='${a}'`, `data-anker={"${a}"}`, `data-testid="${a}"`, `id="${a}"`, `anker="${a}"`, `anker:"${a}"`, `"${a}"`].some(grepF);
      if (!ok) fautes.push(`${f} pas ${i}: ancre introuvable dans src : ${a}`);
      continue;
    }
    for (const m of a.matchAll(/:has-text\("([^"]+)"\)|:text-is\("([^"]+)"\)|:text\("([^"]+)"\)/g)) { const t = m[1] || m[2] || m[3]; if (!grepF(t)) fautes.push(`${f} pas ${i}: texte introuvable dans src : « ${t} »`); }
    for (const m of a.matchAll(/\.([a-zA-Z][\w-]*)/g)) { if (!grepF(m[1])) fautes.push(`${f} pas ${i}: classe introuvable dans src : .${m[1]}`); }
    for (const m of a.matchAll(/\[(data-anker|data-testid|aria-label|placeholder|name|list|title)="([^"]+)"\]/g)) { if (!grepF(m[2])) fautes.push(`${f} pas ${i}: attribut ${m[1]} introuvable : ${m[2]}`); }
  }
}
console.log(fautes.length ? fautes.join("\n") : "toutes les ancres se retrouvent dans src/");
