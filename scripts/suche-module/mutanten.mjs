// 09.11.2026 · SUCHE-MODULE — un mutant (au moins) par module : on casse une garde de la source,
// on rejoue son banc, la ligne doit être ROUGE. Le fichier est TOUJOURS restauré. Code 0 = tous rouges.
// Usage : node scripts/suche-module/mutanten.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const M = [
  { modul: "Personal · garde santé", datei: "src/modules/verwaltung/sucheQuellen.js",
    alt: "if (!t || sensibel(t.kategorie)) return [];", neu: "if (!t) return [];",
    banc: "src/modules/verwaltung/__tests__/suche-quellen-personal.test.js" },
  { modul: "Personal · corbeille", datei: "src/modules/verwaltung/sucheQuellen.js",
    alt: "const lebt = (o) => !!o && !o.deletedAt;", neu: "const lebt = (o) => !!o;",
    banc: "src/modules/verwaltung/__tests__/suche-quellen-personal.test.js" },
  { modul: "Personal · droits du menu", datei: "src/modules/verwaltung/sucheQuellen.js",
    alt: "const offen = (q) => !Array.isArray(menu) ||", neu: "const offen = (q) => true ||",
    banc: "src/modules/verwaltung/__tests__/suche-quellen-personal.test.js" },
  { modul: "Commun · cible à usage unique", datei: "src/modules/suche/ziel.js",
    alt: "  wartend = null;\n  return jetzt", neu: "  return jetzt",
    banc: "src/modules/suche/__tests__/ziel.test.js" },
  { modul: "Commun · cellule → ligne", datei: "src/modules/suche/ziel.js",
    alt: '(treffer.tagName === "TD" && treffer.closest && treffer.closest("tr")) || treffer', neu: "treffer",
    banc: "src/modules/suche/__tests__/ziel.test.js" },
  { modul: "LN · boxes qui ne comptent pas", datei: "src/modules/ln/sucheQuellen.js",
    alt: "filter((b) => b && b.zaehlt && s(b.key))", neu: "filter((b) => b && s(b.key))",
    banc: "src/modules/ln/__tests__/suche-quellen-ln.test.js" },
  { modul: "LN · A-Nr des jours de la box", datei: "src/modules/ln/sucheQuellen.js",
    alt: "[s(o.anr), ...liste(o.tage).map((t) => s(t && t.anr))]", neu: "[s(o.anr)]",
    banc: "src/modules/ln/__tests__/suche-quellen-ln.test.js" },
  { modul: "Unterkunft · rattaché à une maison vivante", datei: "src/modules/unterkunft/sucheQuellen.js",
    alt: "filter((z) => z && s(z.id) && !z.deletedAt && haus.has(s(z.unterkunftId)))", neu: "filter((z) => z && s(z.id) && !z.deletedAt)",
    banc: "src/modules/unterkunft/__tests__/suche-quellen-unterkunft.test.js" },
  { modul: "Kraftstoff · Kennzeichen du véhicule", datei: "src/modules/kraftstoff/sucheQuellen.js",
    alt: "felder: (a) => [a.name, ...baustellenVon(a), kennzeichen(a),", neu: "felder: (a) => [a.name, ...baustellenVon(a),",
    banc: "src/modules/kraftstoff/__tests__/suche-quellen-kraftstoff.test.js" },
  { modul: "Controlling · Eigene Kosten effacées", datei: "src/modules/statistik/sucheQuellen.js",
    alt: "filter((k) => k && s(k.id) && !k.deletedAt)", neu: "filter((k) => k && s(k.id))",
    banc: "src/modules/statistik/__tests__/suche-quellen-controlling.test.js" },
];
let gruen = 0;
for (const m of M) {
  const orig = readFileSync(m.datei, "utf8");
  if (!orig.includes(m.alt)) { console.log(`?     ${m.modul} — motif introuvable`); gruen++; continue; }
  try { writeFileSync(m.datei, orig.replace(m.alt, m.neu)); const r = spawnSync("npx", ["vitest", "run", m.banc], { encoding: "utf8" });
    const rot = r.status !== 0; if (!rot) gruen++; console.log(`${rot ? "ROUGE" : "VERT "}  ${m.modul}`);
  } finally { writeFileSync(m.datei, orig); }
}
console.log(`mutants : ${M.length} · VERTS ${gruen}`); process.exit(gruen ? 1 : 0);
