// ============================================================
//  LE BILAN DU BLOC BE : ou en sont les 469 fonctions, profil par profil.
//
//  Lit le plan (BE-PLAN.json) et les registres du lauf BE
//  (docs/AUTOPILOT/VT2609/PROBE/BEWEIS-BE-*.jsonl), et rend l etat de
//  chaque fonction : PASS, FAIL, BLOCKED, ou jamais jouee. C est ce que le
//  pupitre relit entre deux tours pour savoir ce qu il reste a reprendre,
//  et c est le chiffre qu on compare a l ecran Diagnose apres coup.
//
//  IL NE MESURE RIEN LUI-MEME. Il ne fait que compter des verdicts deja
//  rendus a l ecran par les recettes. Un chiffre lu ici n est pas une
//  preuve : la preuve est la ligne du registre, avec son `lu`.
//
//  Usage : node scripts/v10/kampagne/be-bilan.mjs [--profil <nom>] [--offen] [--json]
// ============================================================
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..");
const PLAN = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-PLAN.json");
const REGISTRE = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE");

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const drapeau = (n) => process.argv.includes(`--${n}`);

/** Le dernier verdict de chaque ancre, tous registres BE confondus. */
export function verdikteLesen() {
  const nach = new Map();
  if (!existsSync(REGISTRE)) return nach;
  for (const f of readdirSync(REGISTRE)) {
    if (!/^BEWEIS-BE-.*\.jsonl$/.test(f)) continue;
    for (const l of readFileSync(join(REGISTRE, f), "utf8").split("\n")) {
      if (!l.trim()) continue;
      let o; try { o = JSON.parse(l); } catch { continue; }
      const anker = (o.ref && o.ref.anker) || (o.be || [])[0];
      if (!anker) continue;
      const alt = nach.get(anker);
      if (alt && String(alt.zeit || "") > String(o.zeit || "")) continue;
      nach.set(anker, o);
    }
  }
  return nach;
}

const plan = JSON.parse(readFileSync(PLAN, "utf8"));
const verdikte = verdikteLesen();
const NUR = arg("profil");

const zeilen = plan.zeilen
  .filter((z) => !NUR || z.profil === NUR)
  .map((z) => {
    const v = verdikte.get(z.anker);
    return { ...z, statut: v ? v.statut : "nie gespielt", grund: v ? String(v.grund || "").slice(0, 200) : "", zeit: v ? v.zeit : null };
  });

const parProfil = {};
for (const z of zeilen) {
  const p = (parProfil[z.profil] = parProfil[z.profil] || { n: 0, PASS: 0, FAIL: 0, BLOCKED: 0, offen: 0 });
  p.n++;
  if (z.statut === "PASS") p.PASS++;
  else if (z.statut === "FAIL") p.FAIL++;
  else if (z.statut === "BLOCKED") p.BLOCKED++;
  else p.offen++;
}
const summe = { funktionen: zeilen.length, PASS: zeilen.filter((z) => z.statut === "PASS").length };
summe.rest = summe.funktionen - summe.PASS;
summe.quote = summe.funktionen ? Math.round((summe.PASS / summe.funktionen) * 1000) / 10 : 0;

if (drapeau("json")) { console.log(JSON.stringify({ summe, parProfil, zeilen }, null, 1)); process.exit(0); }

console.log(`BLOC BE · ${summe.PASS}/${summe.funktionen} PASS (${String(summe.quote).replace(".", ",")} %) — il reste ${summe.rest}`);
console.log("profil".padEnd(18) + "tot".padStart(5) + "PASS".padStart(6) + "FAIL".padStart(6) + "BLOCK".padStart(7) + "jamais".padStart(8));
for (const [p, v] of Object.entries(parProfil).sort((a, b) => (b[1].n - b[1].PASS) - (a[1].n - a[1].PASS)))
  console.log(p.padEnd(18) + String(v.n).padStart(5) + String(v.PASS).padStart(6) + String(v.FAIL).padStart(6) + String(v.BLOCKED).padStart(7) + String(v.offen).padStart(8));

if (drapeau("offen")) {
  console.log("\nCE QUI N EST PAS VERT :");
  for (const z of zeilen.filter((x) => x.statut !== "PASS"))
    console.log(`  ${z.statut.padEnd(12)} S${String(z.pdf).padStart(3)} ${z.profil.padEnd(16)} ${z.anker.padEnd(42)} ${z.titel.slice(0, 54)}${z.grund ? "\n               — " + z.grund : ""}`);
}
