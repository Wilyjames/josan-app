// ============================================================
//  LAUF 4 · PHASE D — LIRE LE PAQUET DE M3, GROUPÉ PAR MODULE.
//
//    node scripts/lauf4-m6/harmonie-lesen.mjs [chemin] [--modul=<nom>]
//
//  Sans chemin, il cherche les deux fichiers que M3 annonce dans LAUF-4.
//  Avec `--modul`, il déplie les lignes de ce module-là pour que je les lise
//  une par une avant de toucher à quoi que ce soit.
//
//  CE QU'IL NE FAIT PAS : il ne décide pas. Le pré-tri par mots-clés range
//  pour que je lise dans le bon ordre ; un mot dans une phrase ne vaut pas
//  lecture du code, et une ligne qu'il ne sait pas classer est MONTRÉE, pas
//  rangée sous un nom inventé.
// ============================================================
import { harmonieLesen, vorsortieren, modulVon } from "../../src/__tests__/lauf4/_harmonie.js";

const args = process.argv.slice(2);
const wahl = (args.find((a) => a.startsWith("--modul=")) || "").slice(8);
const donnes = args.filter((a) => !a.startsWith("--"));
const CHEMINS = donnes.length ? donnes : [
  "docs/AUTOPILOT/VT2609/LAUF-4/SCHIRM-HARMONIE.jsonl",
  "docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-HARMONIE.jsonl",
];

const MOT = { css: "CSS", text: "TEXTE", "nicht-mein": "PAS À MOI", null: "À LIRE" };

let rienLu = true;
for (const chemin of CHEMINS) {
  const r = harmonieLesen(chemin);
  if (!r.gelesen) {
    console.log(`\n— ${chemin}\n  PAS LU : le fichier n'est pas là. Ce n'est pas « aucun défaut ».`);
    continue;
  }
  rienLu = false;
  console.log(`\n═══ ${chemin} · ${r.zeilen.length} ligne(s) ═══`);
  if (r.kaputt.length) {
    console.log(`  ⚠ ${r.kaputt.length} ligne(s) illisibles (JSON) :`);
    for (const k of r.kaputt) console.log(`    ligne ${k.zeile} — ${k.grund}`);
  }

  // Le pré-tri, par module, pour savoir où est le travail.
  for (const m of r.module) {
    const t = { css: 0, text: 0, "nicht-mein": 0, null: 0 };
    for (const z of m.zeilen) t[String(vorsortieren(z))] += 1;
    const parts = Object.entries(t).filter(([, n]) => n > 0)
      .map(([k, n]) => `${MOT[k]} ${n}`).join(" · ");
    console.log(`  ${String(m.anzahl).padStart(4)}  ${m.modul.padEnd(24)} ${parts}`);
  }
  if (r.ohneModul.length) {
    console.log(`  ${String(r.ohneModul.length).padStart(4)}  (AUCUN MODULE LISIBLE — à ranger à la main)`);
    for (const z of r.ohneModul.slice(0, 5)) console.log(`        ${JSON.stringify(z).slice(0, 160)}`);
  }

  // Le détail d'un module demandé.
  if (wahl) {
    const m = r.module.find((x) => x.modul === wahl);
    if (!m) { console.log(`\n  « ${wahl} » n'est pas dans ce paquet.`); continue; }
    console.log(`\n─── ${wahl} · ${m.anzahl} ligne(s), en détail ───`);
    for (const z of m.zeilen) {
      const k = MOT[String(vorsortieren(z))];
      const ou = [z.datei || z.file || "", z.zeile || z.line || ""].filter(Boolean).join(":");
      const quoi = z.befund || z.defaut || z.text || z.beschreibung || JSON.stringify(z);
      console.log(`  [${k}] ${z.breite ? z.breite + "px " : ""}${ou}\n        ${String(quoi).slice(0, 300)}`);
    }
  }
}

if (rienLu) {
  console.log("\nAucun paquet lu. M3 n'a pas encore poussé, ou le chemin a changé.");
  console.log("Le module d'une ligne se lit sur : " +
    "modul/module/bereich/schirm/ecran/view, sinon déduit de son fichier.");
  console.log("Témoin du lecteur : " + (modulVon({ datei: "src/modules/koordination/x.jsx" }) === "koordination"
    ? "il range bien un chemin de module." : "⚠ il ne range plus un chemin de module."));
}
