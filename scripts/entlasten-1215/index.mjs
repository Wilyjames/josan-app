// hotfix:entlasten_1215 — écrit docs/captures/entlasten-1215/index.md (AVANT / APRÈS côte à côte) depuis mesures.json,
// et copie les paires les plus parlantes vers un dossier (argument 1, facultatif) : NN-ecran-largeur-theme-avant.png / -apres.png.
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const DIR = path.join(WURZEL, "docs/captures/entlasten-1215");
const M = JSON.parse(fs.readFileSync(path.join(DIR, "mesures.json"), "utf8"));
const zahl = (n) => new Intl.NumberFormat("de-DE").format(n);
const z = [];
z.push("# Captures AVANT (clé AUS) / APRÈS (clé AN) — hotfix:entlasten_1215", "");
z.push("Même monde factice (harnais `?dev=dispo` / `?dev=ma`), carte de prod + clés du train, horloge mardi 15.12.2026 14:30",
  "Europe/Berlin, Chromium, Inter. Lage et Wochenplan : page entière ; Mitarbeiter : l'écran. Prénom inventé : « Maren (erfunden) ».",
  "Dans les pages entières, le menu latéral (bureau) et la barre d'onglets (téléphone) sont fixes : la capture les montre",
  "à leur place dans le premier écran (AVANT comme APRÈS). Requêtes hors 127.0.0.1 : " + M.fremd.length + ".", "");
z.push("| écran | largeur | thème | hauteur AVANT | hauteur APRÈS | accueil APRÈS | plis | AVANT | APRÈS |", "|---|---|---|---|---|---|---|---|---|");
for (const r of M.zeilen.filter((x) => x.mass)) {
  z.push(`| ${r.titel} | ${r.breite} | ${r.dunkel ? "sombre" : "clair"} | ${zahl(r.mass.aus.h)} | ${zahl(r.mass.an.h)} | ${r.mass.an.gruss || "—"} | ${r.mass.an.falten} | ![](avant/${r.name}) | ![](apres/${r.name}) |`);
}
z.push("", "## Un bloc replié, puis déplié (APRÈS, 1440)", "", "| bloc | thème | replié | déplié |", "|---|---|---|---|");
for (const r of M.zeilen.filter((x) => x.falte)) z.push(`| ${r.falte} | ${r.dunkel ? "sombre" : "clair"} | ![](apres/${r.name}-replie.png) | ![](apres/${r.name}-deplie.png) |`);
fs.writeFileSync(path.join(DIR, "index.md"), z.join("\n") + "\n");
console.log("index.md", z.length, "lignes");

const ziel = process.argv[2];
if (ziel) {
  fs.mkdirSync(ziel, { recursive: true });
  const PAARE = [
    ["lage", 1440, "clair"], ["lage", 390, "clair"], ["lage", 2560, "sombre"], ["lage", 1440, "sombre"], ["lage", 390, "sombre"],
    ["wochenplan", 1440, "clair"], ["wochenplan", 390, "clair"], ["wochenplan", 2560, "sombre"], ["wochenplan", 1440, "sombre"],
    ["ma", 390, "clair"], ["ma", 390, "sombre"],
  ];
  let n = 0;
  for (const [s, b, t] of PAARE) {
    n += 1; const nn = String(n).padStart(2, "0"); const name = `${s}-${b}-${t}.png`;
    fs.copyFileSync(path.join(DIR, "avant", name), path.join(ziel, `${nn}-${s}-${b}-${t}-avant.png`));
    fs.copyFileSync(path.join(DIR, "apres", name), path.join(ziel, `${nn}-${s}-${b}-${t}-apres.png`));
  }
  n += 1; const nn = String(n).padStart(2, "0");   // la paire 12 : un bloc replié (avant) puis déplié (après)
  fs.copyFileSync(path.join(DIR, "apres", "lage-falte-1440-clair-replie.png"), path.join(ziel, `${nn}-lage-falte-1440-clair-avant.png`));
  fs.copyFileSync(path.join(DIR, "apres", "lage-falte-1440-clair-deplie.png"), path.join(ziel, `${nn}-lage-falte-1440-clair-apres.png`));
  console.log(n, "paires dans", ziel);
}
