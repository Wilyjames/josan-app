// ROUGE d2-banc (18.12) · le SUIVI de D2 après sa lecture : D2.json et registre-lecture.json citent le code de la BASIS
// (4d59a255eb, assemblage D2bis : LECTURE INTÉGRALE PROUVÉE). Depuis, des lots posés ont changé des lignes du périmètre.
// D2.json reste tel quel (ses fichier:ligne sont des clés du catalogue rassemblé et de KATALOG : les changer ferait bouger
// le catalogue). Ce script calcule, de la BASIS au code posé :
//   · le report des lignes inchangées (ancienne ligne → ligne actuelle) ;
//   · chaque morceau changé (hunk) avec son constat de lecture, tiré de d2-nachlauf-befunde.json (écrit par un lecteur,
//     lignes lues dans le code ; paie exclue, jamais ouverte) ;
//   · chaque ligne d'appel candidate dans un morceau changé : « wie » = le même appel que la ligne D2 d'avant (même suite
//     d'appels dans le même morceau), ou la classe donnée par le lecteur (befunde.appels).
// Le banc tests/ablaeufe-1216/d2-banc.test.mjs lit D2 à travers ce report : il exige que chaque appel ACTUEL soit couvert et
// que le registre (report + constats) couvre chaque ligne ACTUELLE.
//   node docs/ablaeufe-1216/dissection/d2-nachlauf.mjs          → écrit d2-nachlauf.json (refuse s'il manque un constat)
//   node docs/ablaeufe-1216/dissection/d2-nachlauf.mjs --check  → code 1 si d2-nachlauf.json n'est pas à jour
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fichiersLecture, MOTIF } from "../../../tests/ablaeufe-1216/d2-appels.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(HIER, "../../..");
const BASIS = "4d59a255eb";
const AUS = path.join(HIER, "d2-nachlauf.json");
const BEF = JSON.parse(readFileSync(path.join(HIER, "d2-nachlauf-befunde.json"), "utf8"));
const git = (args) => execFileSync("git", args, { cwd: RACINE, encoding: "utf8", maxBuffer: 1e9 });
const zeilen = (t) => { const l = t.split("\n"); if (t.endsWith("\n")) l.pop(); return l; };
function rufe(l) {   // même règle que appels() de d2-appels.mjs
  const t = l.trim();
  if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*")) return [];
  const m = [...l.matchAll(MOTIF)].map((x) => x[0]).filter((x) => !(x === 'rpc("' && /function\s+rpc\(/.test(l)));
  return [...new Set(m)];
}

const basisDateien = new Set(git(["ls-tree", "-r", "--name-only", BASIS]).split("\n").filter(Boolean));
const dateien = {}, appelsAus = {}, fehlt = [];
for (const f of fichiersLecture(RACINE)) {
  const jetzt = zeilen(readFileSync(path.join(RACINE, f), "utf8"));
  const alt = basisDateien.has(f) ? zeilen(git(["show", `${BASIS}:${f}`])) : null;
  if (alt && alt.length === jetzt.length && alt.every((z, i) => z === jetzt[i])) continue;
  const hunks = [];   // [altStart, altAnz, neuStart, neuAnz]
  if (alt) for (const m of git(["diff", "-U0", "--no-color", BASIS, "--", f]).matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm))
    hunks.push([+m[1], m[2] === undefined ? 1 : +m[2], +m[3], m[4] === undefined ? 1 : +m[4]]);
  else hunks.push([0, 0, 1, jetzt.length]);
  // report des lignes inchangées : séries [altDebut, altFin, neuDebut]
  const zuordnung = []; let a = 1, n = 1;
  for (const [as, aa, ns, na] of hunks) {
    const altVor = aa ? as : as + 1, neuVor = na ? ns : ns + 1;   // première ligne du morceau (ou la suivante si vide)
    if (altVor > a) zuordnung.push([a, altVor - 1, n]);
    a = altVor + aa; n = neuVor + na;
  }
  if (alt && a <= alt.length) zuordnung.push([a, alt.length, n]);
  // morceaux changés : constat obligatoire ; appels appariés ou classés
  const bef = BEF.dateien[f] || [];
  const neu = [];
  for (const [as, aa, ns, na] of hunks) {
    if (!na) continue;
    const ende = ns + na - 1;
    const c = bef.find((b) => b[0] <= ns && b[1] >= ende);
    if (!c) { fehlt.push(`${f}:${ns}-${ende} : constat manquant`); continue; }
    neu.push([ns, ende, c[2]]);
    const altRufe = []; for (let i = as; i < as + aa; i++) if (alt && rufe(alt[i - 1]).length) altRufe.push(i);
    const neuRufe = []; for (let i = ns; i <= ende; i++) if (rufe(jetzt[i - 1]).length) neuRufe.push(i);
    const gleich = altRufe.length === neuRufe.length && altRufe.every((i, k) => rufe(alt[i - 1]).join(" ") === rufe(jetzt[neuRufe[k] - 1]).join(" "));
    neuRufe.forEach((i, k) => {
      const r = `${f}:${i}`, gegeben = (BEF.appels || {})[r];
      if (gegeben) appelsAus[r] = gegeben;
      else if (gleich) appelsAus[r] = { wie: `${f}:${altRufe[k]}`, grund: "même appel, ligne modifiée dans le même morceau (même suite d'appels)" };
      else fehlt.push(`${r} : appel nouveau sans classe (befunde.appels)`);
    });
  }
  // les constats d'un morceau doivent se recouper exactement avec les morceaux (pas de constat orphelin)
  for (const b of bef) if (!neu.some((x) => x[0] >= b[0] && x[1] <= b[1])) fehlt.push(`${f}:${b[0]}-${b[1]} : constat sans morceau changé`);
  dateien[f] = { basis: alt ? "geändert" : "neu", lignes_alt: alt ? alt.length : 0, lignes: jetzt.length, zuordnung, neu };
}
for (const f of Object.keys(BEF.dateien)) if (!dateien[f]) fehlt.push(`${f} : constats pour un fichier inchangé`);
for (const r of Object.keys(BEF.appels || {})) if (!appelsAus[r]) fehlt.push(`${r} : classe donnée pour une ligne sans appel nouveau`);
if (fehlt.length) { console.error(`REFUSÉ : ${fehlt.length}\n - ${fehlt.join("\n - ")}`); process.exit(1); }

const OUT = JSON.stringify({
  _quelle: "docs/ablaeufe-1216/dissection/d2-nachlauf.mjs (ROUGE d2-banc, 18.12) — ne pas éditer à la main : régénérer. Constats : d2-nachlauf-befunde.json.",
  basis: BASIS,
  regel: "D2.json et registre-lecture.json citent le code de la basis ; zuordnung = séries de lignes inchangées [alt_debut, alt_fin, neu_debut] ; neu = lignes actuelles changées avec leur constat ; appels = lignes d'appel dans un morceau changé (wie = même appel que la ligne D2 citée, ou klasse donnée par le lecteur).",
  dateien, appels: appelsAus,
}, null, 1) + "\n";
if (process.argv.includes("--check")) {
  const ist = existsSync(AUS) ? readFileSync(AUS, "utf8") : "";
  if (ist !== OUT) { console.log("NICHT AKTUELL docs/ablaeufe-1216/dissection/d2-nachlauf.json"); process.exit(1); }
  console.log("d2-nachlauf : à jour");
} else {
  writeFileSync(AUS, OUT);
  console.log(`d2-nachlauf : ${Object.keys(dateien).length} fichiers suivis, ${Object.values(dateien).reduce((s, d) => s + d.neu.length, 0)} morceaux lus, ${Object.keys(appelsAus).length} lignes d'appel`);
}
