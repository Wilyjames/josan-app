// Recompte les candidats « sans signes » (même règle que le banc n337) et
// réécrit la digue PLAFOND du banc — vers le BAS seulement : une digue ne
// monte jamais. S'arrête et nomme la langue si un compte dépasse la digue.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const B = "C:/Users/wilfr/josan-app/src/modules/koordination/__tests__/n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen.test.js";
const m = await import(pathToFileURL("C:/Users/wilfr/josan-app/src/i18n.auto.js").href + "?x=" + Date.now());
const auto = m.AUTO || m.default || m;
const DIAC = /[À-ÖØ-öø-ÿĀ-ſȘșȚțİıĞğŞş]/;
const sansSignes = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[ıİ]/g, (c) => (c === "ı" ? "i" : "I")).replace(/[ğĞ]/g, (c) => (c === "ğ" ? "g" : "G"))
  .replace(/[şŞșȘ]/g, (c) => (/[şș]/.test(c) ? "s" : "S")).replace(/[țȚ]/g, (c) => (c === "ț" ? "t" : "T"))
  .replace(/[łŁ]/g, (c) => (c === "ł" ? "l" : "L"));
const motsDe = (s) => String(s).split(/[^A-Za-zÀ-ÖØ-öø-ÿĀ-ſȘșȚțİıĞğŞş]+/).filter((w) => w.length >= 4);
const compte = {};
for (const langue of ["fr", "tr", "pl", "ro"]) {
  const dict = auto[langue] || {};
  const entrees = Object.entries(dict);
  const accentue = new Map(); const nuLegitime = new Set();
  for (const [, v] of entrees) {
    const porte = DIAC.test(v);
    for (const w of motsDe(v)) { const nu = sansSignes(w).toLowerCase(); if (DIAC.test(w)) { if (!accentue.has(nu)) accentue.set(nu, w); } else if (porte) nuLegitime.add(w.toLowerCase()); }
  }
  let n = 0;
  for (const [cle, val] of entrees) {
    if (DIAC.test(val)) continue;
    const casses = motsDe(val).filter((w) => { const nu = w.toLowerCase(); const ref = accentue.get(nu); return ref && ref.toLowerCase() !== nu && !nuLegitime.has(nu); });
    if (casses.length) { n++; console.log(`  ${langue} · ${cle} → ${val} [${casses.join(", ")}]`); }
  }
  compte[langue] = n;
}
let src = readFileSync(B, "utf8");
const mm = /const PLAFOND = \{ fr: (\d+), tr: (\d+), pl: (\d+), ro: (\d+) \};/.exec(src);
if (!mm) throw new Error("PLAFOND introuvable");
const alt = { fr: +mm[1], tr: +mm[2], pl: +mm[3], ro: +mm[4] };
console.log("digue actuelle", JSON.stringify(alt), "→ compte", JSON.stringify(compte));
for (const l of Object.keys(alt)) if (compte[l] > alt[l]) { console.log("DÉPASSE :", l); process.exit(1); }
const neu = `const PLAFOND = { fr: ${compte.fr}, tr: ${compte.tr}, pl: ${compte.pl}, ro: ${compte.ro} };`;
if (neu !== mm[0]) {
  src = src.replace(mm[0], `// 30.09.2026 — la digue baisse : les traductions saisies sans leurs signes\n// (unites, Cerceve, Nieprawidlowa, cofnieta, leza/dlugo, czesciowa, Data\n// invalida, Incheiati, finante, unitati, Urmatorul, parasesc) les ont retrouvés.\n${neu}`);
  writeFileSync(B, src, "utf8");
  console.log("PLAFOND réécrit :", neu);
} else console.log("PLAFOND inchangé");
