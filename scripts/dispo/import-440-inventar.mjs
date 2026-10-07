// ============================================================
//  WORTLAUT 440 : L'INVENTAIRE À BLANC DE TOUT LE CLASSEUR DE LA DISPO.
//
//  Ce que le lecteur (`dispoLesen`) ne pose nulle part, onglet par onglet,
//  cellule par cellule, mot pour mot : les cellules « à classifier » (dans un
//  Kasten, sans règle), les cellules « kein Kasten » (avant tout titre de leur
//  jour), les cellules hors de tout groupe de colonnes, les onglets hors
//  format. Rien n'est écrit nulle part ; le rapport sort sur la sortie
//  standard, et en JSON avec `--json=<fichier>`.
//
//  La lecture est celle de l'ÉCRAN (`leseWorkbook`, `cellDates: true`) ;
//  `--sans-dates` rejoue celle des scripts (`kw41-42-ersetzen.mjs`).
//
//  USAGE
//    node scripts/dispo/import-440-inventar.mjs [classeur.xlsx] [--von=2025-12-29] [--bis=2027-01-10]
//         [--json=f.json] [--liste] [--sans-dates]
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import * as XLSX from "xlsx";
import { dispoLesen, dispoErkennen, dispoTagGruppen } from "../../src/lib/dispoImport.js";

const KLASSOR = "C:/Users/wilfr/Downloads/Einsatzplanung Dispo 2026 (3).xlsx";
const args = process.argv.slice(2);
const arg = (n, d = "") => { const a = args.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const datei = args.find((a) => !a.startsWith("--")) || KLASSOR;
const buf = readFileSync(datei);
const wb = args.includes("--sans-dates") ? XLSX.read(buf, { type: "buffer" })
  : XLSX.read(new Uint8Array(buf), { type: "array", cellDates: true });
const r = dispoLesen(wb, { von: arg("von", "2025-12-29"), bis: arg("bis", "2027-01-10") });
const erkannt = new Set(dispoErkennen(wb).map((e) => e.blatt));
const spalteNr = (s) => { let c = 0; for (const ch of s) c = c * 26 + ch.charCodeAt(0) - 64; return c; };

const bericht = { datei, lesart: args.includes("--sans-dates") ? "script" : "ecran", statistik: r.statistik,
  ausserFormat: wb.SheetNames.filter((n) => !erkannt.has(n)), blaetter: [] };
for (const w of r.wochen) {
  const ws = wb.Sheets[w.blatt];
  const gruppen = dispoTagGruppen(ws, new Date(`${w.montag}T00:00:00`));
  const inGruppe = (c) => gruppen.some((g) => c >= g.b && c < g.b + 6);
  const ausserhalb = [];
  for (const k of Object.keys(ws)) {
    const m = /^([A-Z]+)(\d+)$/.exec(k);
    if (!m || inGruppe(spalteNr(m[1]))) continue;
    const v = ws[k] && ws[k].v;
    if (v == null || String(v).trim() === "") continue;
    ausserhalb.push({ adresse: k, wert: v instanceof Date ? v.toISOString().slice(0, 10) : String(v) });
  }
  const unklar = w.zellen.filter((z) => z.art === "unbekannt" && z.regel === "zu klassifizieren")
    .map((z) => ({ adresse: z.adresse, wert: String(z.wert), baustelle: z.baustelle, datum: z.datum }));
  const ohneKasten = w.zellen.filter((z) => z.regel === "kein Kasten")
    .map((z) => ({ adresse: z.adresse, wert: String(z.wert), art: z.art }));
  bericht.blaetter.push({ blatt: w.blatt, montag: w.montag, kaesten: w.week.blocks.length,
    gruppen: gruppen.length, statistik: w.statistik, absenzen: w.absenzen.length,
    unklar, ohneKasten, ausserhalb });
}
if (arg("json")) writeFileSync(arg("json"), JSON.stringify(bericht, null, 1));
console.log(`Lecture « ${bericht.lesart} » de ${datei}`);
console.log(`Onglets lus : ${bericht.blaetter.length} ; hors format : ${bericht.ausserFormat.join(", ")}`);
console.log(`Comptes : ${JSON.stringify(r.statistik)}`);
console.log("\nonglet                  Kästen  groupes  à classifier  kein Kasten  hors groupes");
for (const b of bericht.blaetter)
  console.log(`${b.blatt.padEnd(22)}  ${String(b.kaesten).padStart(6)}  ${String(b.gruppen).padStart(7)}  ${String(b.unklar.length).padStart(12)}  ${String(b.ohneKasten.length).padStart(11)}  ${String(b.ausserhalb.length).padStart(12)}`);
if (args.includes("--liste")) for (const b of bericht.blaetter) {
  for (const z of b.unklar) console.log(`${b.blatt}\t${z.adresse}\tà classifier\t${JSON.stringify(z.wert)}\t${z.baustelle}`);
  for (const z of b.ohneKasten) console.log(`${b.blatt}\t${z.adresse}\tkein Kasten\t${JSON.stringify(z.wert)}`);
  for (const z of b.ausserhalb) console.log(`${b.blatt}\t${z.adresse}\thors groupes\t${JSON.stringify(z.wert)}`);
}
