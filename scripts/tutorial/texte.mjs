// Tous les textes du Tutorial qui passent par le dictionnaire : ceux des
// chapitres (des données) et ceux de ses trois écrans (des appels tt("…")).
// Sert au banc des six langues et à la préparation des traductions.
//   node scripts/tutorial/texte.mjs            → la liste, en JSON
//   node scripts/tutorial/texte.mjs --fehlend  → ceux qu'une langue ne porte pas
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const laden = (rel) => import(pathToFileURL(path.join(WURZEL, rel)).href);

export async function tutorialTexte() {
  const { alleKapitel, PROFIL_TEXT } = await laden("src/lib/tutorial/kapitel/index.js");
  const out = new Set();
  for (const k of alleKapitel()) {
    out.add(k.titel); out.add(k.wozu);
    // 02.10.2026 · Wortlaut 373 : la feuille affiche le nom du module de chaque chapitre.
    if (k.modul) out.add(k.modul);
    for (const s of k.schritte) out.add(s.satz);
    for (const m of k.merke || []) out.add(m);
    for (const m of k.fehler || []) out.add(m);
  }
  for (const p of Object.values(PROFIL_TEXT)) { out.add(p.name); for (const z of p.zeilen) out.add(z); }
  for (const f of ["TutorialSpieler.jsx", "TutorialStart.jsx", "TutorialHost.jsx"]) {
    const q = fs.readFileSync(path.join(WURZEL, "src/modules/tutorial", f), "utf8");
    for (const m of q.matchAll(/\btt\("((?:[^"\\]|\\.)+)"\)/g)) out.add(m[1]);
  }
  for (const w of ["Neu", "Gesehen", "Wiederholt", "Tutorial"]) out.add(w);
  return [...out];
}

const direkt = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direkt) {
  const texte = await tutorialTexte();
  if (process.argv.includes("--fehlend")) {
    const auto = (await laden("src/i18n.auto.js")).default;
    const hand = fs.readFileSync(path.join(WURZEL, "src/i18n.js"), "utf8");
    const fehlend = texte.filter((t) => ["fr", "en", "tr", "pl", "ro"].some((l) => !(auto[l] && t in auto[l])) && !hand.includes(JSON.stringify(t) + ":"));
    process.stdout.write(JSON.stringify(fehlend, null, 1) + "\n");
  } else process.stdout.write(JSON.stringify(texte, null, 1) + "\n");
}
