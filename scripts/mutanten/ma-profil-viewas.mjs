// ============================================================
//  08.11.2026 · B.c1-h · TABLE DES MUTANTS du Profil sous nurLesen (règle 27pw ; cets2 5m77/61ub, aud 5vs1, C xpfz/a7dz).
//  Pour CHAQUE garde interne (« if (nurLesen) return sperrHinweis() ») et CHAQUE absence (« {!nurLesen && … } ») de ProfilMaquette.jsx :
//  on retire la garde / on force l'absence à « présente », on rejoue le banc profil-maquette, et la ligne doit être ROUGE (exit ≠ 0).
//  Une ligne VERTE = une garde ou une absence que le banc n'éprouve pas. Le fichier est TOUJOURS restauré.
//  Usage : node scripts/mutanten/ma-profil-viewas.mjs [fichier.jsx [banc.test.jsx …]]   (défaut : ProfilMaquette + profil-maquette ; pour un autre fichier, seules les absences)
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
const DATEI = process.argv[2] || "src/modules/ma-profil/ProfilMaquette.jsx"; const BANK = process.argv.slice(3).join(" ").split(" ").filter(Boolean).length ? process.argv.slice(3) : ["src/modules/ma-profil/__tests__/profil-maquette.test.jsx"];
const PROFIL = /ProfilMaquette/.test(DATEI);
const orig = readFileSync(DATEI, "utf8"); const zeile = (i) => orig.slice(0, i).split("\n").length;
const lauf = (code) => { writeFileSync(DATEI, code); const r = spawnSync("node", ["node_modules/vitest/vitest.mjs", "run", ...BANK], { encoding: "utf8" }); return r.status; };
const M = [];
// 1) les gardes internes : « const NAME = … { » puis la 1re garde qui suit
const GARDEN = [["updMe", "const updMe = ", "if (nurLesen) return sperrHinweis();"], ["speichern", "const speichern = ", "if (nurLesen) return sperrHinweis();"], ["cycVerf", "const cycVerf = ", "if (nurLesen) return sperrHinweis();"],
  ["addQuali", "const addQuali = ", "if (nurLesen) return sperrHinweis();"], ["upFoto", "const upFoto = ", 'if (nurLesen) { e.target.value = ""; return sperrHinweis(); }'], ["fotoWeg", "const fotoWeg = ", "if (nurLesen) return sperrHinweis();"],
  ["savePassword", "const savePassword = ", "if (viewAs) return sperrHinweis();"], ["panneMelden", "const panneMelden = ", "if (nurLesen) return sperrHinweis();"], ["fahrzeugAnfragen", "const fahrzeugAnfragen = ", "if (nurLesen) return sperrHinweis();"],
  ["problemMelden", "const problemMelden = ", "if (nurLesen) return sperrHinweis();"], ["fgMelden", "const fgMelden = ", "if (nurLesen) return sperrHinweis();"], ["fgKomme", "const fgKomme = ", "if (nurLesen) return sperrHinweis();"],
  ["fgZurueck", "const fgZurueck = ", "if (nurLesen) return sperrHinweis();"], ["fgAbsagen", "const fgAbsagen = ", "if (nurLesen) return sperrHinweis();"]];
for (const [n, start, g] of (PROFIL ? GARDEN : [])) { const i = orig.indexOf(start); const j = i < 0 ? -1 : orig.indexOf(g, i); if (j < 0 || j - i > 400) { M.push({ art: "garde", name: n, fehlt: true }); continue; } M.push({ art: "garde", name: n, zeile: zeile(j), code: orig.slice(0, j) + orig.slice(j + g.length) }); }
// 2) les absences : chaque « !nurLesen && » (un par un) devient « présent »
for (const m of orig.matchAll(/!nurLesen && /g)) { const zl = orig.slice(orig.lastIndexOf("\n", m.index) + 1, orig.indexOf("\n", m.index)); if (/^\s*\/\//.test(zl)) continue;   // une ligne de commentaire n'est pas une absence
  const rest = orig.slice(m.index + m[0].length, m.index + m[0].length + 90).replace(/\s+/g, " "); M.push({ art: "absence", name: rest.slice(0, 58), zeile: zeile(m.index), code: orig.slice(0, m.index) + orig.slice(m.index + m[0].length) }); }
// 3) la case de Verfügbarkeit : l'affichage seul <div> est choisi par nurLesen
{ const m = /nurLesen\s*\? <div key=\{iso\}/.exec(orig); if (m) M.push({ art: "absence", name: "case Verfügbarkeit (div) → bouton", zeile: zeile(m.index), code: orig.slice(0, m.index) + "false ? <div key={iso}" + orig.slice(m.index + m[0].length) }); }
// 4) la porte unique d'une feuille Einreichen sous nurLesen (une seule ligne, aucune action) : « {nurLesen ? <p … » → « {false ? <p … »
{ const m = /\{nurLesen \? <p className="mx-lead" data-anker="ma-einreichen\.nur-ansicht">/.exec(orig); if (m) M.push({ art: "porte", name: "feuille d'une ligne (nur-ansicht) → actions de retour", zeile: zeile(m.index), code: orig.slice(0, m.index) + m[0].replace("{nurLesen ?", "{false ?") + orig.slice(m.index + m[0].length) }); }
let rot = 0, gruen = 0; const out = [];
try {
  for (const m of M) {
    if (m.fehlt) { out.push(`?     garde ${m.name} — introuvable`); gruen++; continue; }
    const st = lauf(m.code); const rotes = st !== 0; rotes ? rot++ : gruen++;
    out.push(`${rotes ? "ROUGE" : "VERT "}  ${m.art.padEnd(7)} L${String(m.zeile).padEnd(4)} ${m.name}`);
  }
} finally { writeFileSync(DATEI, orig); }
console.log(out.join("\n")); console.log(`\nmutants : ${M.length} · ROUGES ${rot} · VERTS ${gruen} (un VERT = garde/absence non éprouvée)`); process.exit(gruen ? 1 : 0);
