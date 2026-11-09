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
  { modul: "Abwesenheiten · ligne sans nom", datei: "src/modules/abwesenheit/sucheQuellen.js",
    alt: "filter((z) => z && s(z.name))", neu: "filter((z) => z)",
    banc: "src/modules/abwesenheit/__tests__/suche-quellen-abwesenheit.test.js" },
  { modul: "Durchführung · horaire cherché", datei: "src/modules/durchfuehrung/sucheQuellen.js",
    alt: "L.tag(z), z.uhrzeit, L.status(z.status)]", neu: "L.tag(z), L.status(z.status)]",
    banc: "src/modules/durchfuehrung/__tests__/suche-quellen-durchfuehrung.test.js" },
  { modul: "Entscheidungen · objets du fait", datei: "src/modules/koordination/sucheQuellen.js",
    alt: "e.text, ...liste(e.objekte), e.baustelle", neu: "e.text, e.baustelle",
    banc: "src/modules/koordination/__tests__/suche-quellen-entscheidungen.test.js" },
  { modul: "Bestätigungen · Baustelle du Schicht", datei: "src/modules/bestaetigung/sucheQuellen.js",
    alt: "felder: (z) => [z.name, ...baustellenVon(z),", neu: "felder: (z) => [z.name,",
    banc: "src/modules/bestaetigung/__tests__/suche-quellen-bestaetigung.test.js" },
  { modul: "Anträge · type du groupe", datei: "src/modules/antraege/sucheQuellen.js",
    alt: "s(a.id) && a.typ === typ)", neu: "s(a.id))",
    banc: "src/modules/antraege/__tests__/suche-quellen-antraege.test.js" },
  { modul: "Projekte · Nachtrag d'un projet effacé", datei: "src/modules/projekte/sucheQuellen.js",
    alt: "!n.deletedAt && titel.has(s(n.projektId)))", neu: "!n.deletedAt)",
    banc: "src/modules/projekte/__tests__/suche-quellen-projekte.test.js" },
  { modul: "QM · fait compté deux fois", datei: "src/modules/audit/sucheQuellen.js",
    alt: "if (e && s(e.id) && !gesehen.has(s(e.id))) gesehen.set(s(e.id), { e, raum: s(r.wort) });", neu: "if (e && s(e.id)) gesehen.set(s(e.id) + Math.random(), { e, raum: s(r.wort) });",
    banc: "src/modules/audit/__tests__/suche-quellen-qm.test.js" },
  { modul: "Material · Baustelle de la position", datei: "src/modules/material/sucheQuellen.js",
    alt: "felder: ({ m, baustelle }) => [m.name, baustelle,", neu: "felder: ({ m, baustelle }) => [m.name,",
    banc: "src/modules/material/__tests__/suche-quellen-material.test.js" },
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
