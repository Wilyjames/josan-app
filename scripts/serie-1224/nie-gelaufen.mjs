#!/usr/bin/env node
// SÉRIE DE TESTS (24.12.2026) — nomme les fichiers que vitest note « passed » alors que leurs essais n'ont pas tourné.
//  Quand un processus tombe (mémoire, arrêt), le JSON de vitest laisse le fichier « passed » et ses essais « pending » ; seul le journal dit
//  « Unhandled Errors ». Vu dans lauf4/liens : 11 essais, aucun joué, fichier compté vert.
//    node scripts/serie-1224/nie-gelaufen.mjs <resultats/*.json>
//  Le journal du même nom (t27.json → t27.log), s'il est là, est lu aussi. Sortie 0 : tout a tourné ; 1 : au moins un fichier à rejouer ;
//  2 : rien à lire. Lancer vitest avec --reporter=json --reporter=default --outputFile.json=t27.json > t27.log 2>&1
//  Les essais sautés exprès (skip, todo) sont comptés à part : ils ne rougissent pas.
import { readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ENDE = new Set(["passed", "failed", "skipped", "todo", "disabled"]);

/** Un résultat JSON de vitest (objet) et son journal (texte ou null) → ce qui n'a pas tourné. */
export function pruefen(j, log = null) {
  const nie = [], gesprungen = []; let gelaufen = 0;
  for (const t of j.testResults || []) {
    const a = t.assertionResults || [], offen = a.filter((x) => !ENDE.has(x.status)).length;
    gelaufen += a.filter((x) => x.status === "passed" || x.status === "failed").length;
    if (offen) nie.push({ datei: t.name, status: t.status, grund: `${offen} essai(s) sur ${a.length} jamais joués` });
    else if (!a.length && t.status !== "failed") nie.push({ datei: t.name, status: t.status, grund: "aucun essai dans le fichier" });
    else if (a.length && t.status !== "failed" && a.every((x) => x.status !== "passed" && x.status !== "failed")) gesprungen.push(t.name);
  }
  const warnung = [], l = log === null ? null : log.replace(/\u001b\[[0-9;]*m/g, "");
  if (l !== null) {
    if (/Unhandled Errors?\b/.test(l)) warnung.push("« Unhandled Errors » dans le journal" + (/Worker exited unexpectedly/.test(l) ? " : un processus est tombé" : ""));
    const z = [...l.matchAll(/^\s*Test Files\s+(.+?)\s*\((\d+)\)\s*$/gm)].pop();
    if (!z && /JSON report written to/.test(l)) { /* lancé avec le seul rapport JSON : la course est finie, elle n'écrit pas ce total */ }
    else if (!z) warnung.push("pas de ligne « Test Files » : la course ne s'est pas terminée");
    else {
      const summe = [...z[1].matchAll(/(\d+) (?:passed|failed|skipped|todo)/g)].reduce((s, m) => s + Number(m[1]), 0);
      if (summe !== Number(z[2])) warnung.push(`« Test Files » : ${summe} fichiers rendus sur ${z[2]}`);
    }
  }
  return { nie, gesprungen, gelaufen, warnung, dateien: (j.testResults || []).length };
}

function main(pfade) {
  if (!pfade.length) { console.error("Usage : node scripts/serie-1224/nie-gelaufen.mjs <resultats/*.json>"); return 2; }
  let schlecht = 0, nie = 0, dateien = 0, gelaufen = 0; const gesprungen = [];
  for (const p of pfade) {
    let j;
    try { j = JSON.parse(readFileSync(p, "utf8")); } catch (e) { console.log(`${p} : ILLISIBLE (${e.code || e.message}) — la course n'a rien rendu`); schlecht += 1; continue; }
    const lp = p.replace(/\.json$/, ".log"), hat = lp !== p && existsSync(lp), r = pruefen(j, hat ? readFileSync(lp, "utf8") : null);
    dateien += r.dateien; gelaufen += r.gelaufen; nie += r.nie.length; gesprungen.push(...r.gesprungen);
    if (r.nie.length || r.warnung.length || !r.dateien) schlecht += 1;
    if (!r.dateien) console.log(`${p} : aucun fichier de test`);
    for (const w of r.warnung) console.log(`${p} : ${w}`);
    for (const n of r.nie) console.log(`${p} : À REJOUER ${n.datei} (noté « ${n.status} » ; ${n.grund})`);
    if (!hat) console.log(`${p} : pas de journal à côté, seul le JSON est lu`);
  }
  for (const f of gesprungen) console.log(`sauté exprès en entier : ${f}`);
  console.log(`${pfade.length} résultat(s), ${dateien} fichiers, ${gelaufen} essais joués ; ${nie} fichier(s) à rejouer, ${gesprungen.length} sauté(s) exprès en entier`);
  return schlecht ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));
