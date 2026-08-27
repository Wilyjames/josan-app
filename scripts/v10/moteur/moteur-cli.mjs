// ============================================================
//  V10 · LE PONT DU SUPERVISEUR — les decisions pures, appelables du
//  PowerShell. La serie (serie.ps1) ne recopie AUCUNE logique : elle
//  appelle ce CLI, et la verite vit dans logik.mjs, testee au banc.
//
//  Gestes :
//    schleuse-nimm <D|MESS> <wer>     exit 0 = prise (stdout JSON)
//    schleuse-gib  <D|MESS> <wer>     exit 0 = rendue
//    klassifiziere <code>             lit la sortie du worker sur stdin,
//                                     rend la classe en JSON
//    warte-ms <stunde> <minute>       ms jusqu'a l'heure locale donnee
//    fehler-warte-ms <n>              ms d'attente apres n echecs de suite
//    worker-wahl <typ> <dossier> <n>  modele + charge pour ce travail
//                                     (Wortlaut 178), en JSON
// ============================================================

import process from "node:process";
import { readFileSync } from "node:fs";
import { nimm, gib } from "./schleuse.mjs";
import { klassifiziereSortie, warteBisMs, wartezeitNachFehler, workerWahl } from "./logik.mjs";

const [geste, ...rest] = process.argv.slice(2);

async function stdinLesen() {
  const morceaux = [];
  for await (const c of process.stdin) morceaux.push(c);
  return Buffer.concat(morceaux).toString("utf8");
}

if (geste === "schleuse-nimm") {
  const r = nimm(rest[0], rest[1] || "serie");
  console.log(JSON.stringify(r));
  process.exit(r.genommen ? 0 : 1);
} else if (geste === "schleuse-gib") {
  process.exit(gib(rest[0], rest[1] || "serie") ? 0 : 1);
} else if (geste === "klassifiziere") {
  const ausgabe = await stdinLesen();
  const r = klassifiziereSortie({ code: +(rest[0] ?? 1), ausgabe });
  console.log(JSON.stringify(r));
} else if (geste === "warte-ms") {
  const ms = warteBisMs({ stunde: +rest[0], minute: +(rest[1] || 0) }, new Date());
  console.log(String(ms ?? 0));
} else if (geste === "fehler-warte-ms") {
  console.log(String(wartezeitNachFehler(+rest[0] || 1)));
} else if (geste === "worker-wahl") {
  let dossierText = "";
  try { dossierText = readFileSync(rest[1] || "", "utf8"); } catch { }
  console.log(JSON.stringify(workerWahl(rest[0] || "revier", { dossierText, fehlerVorher: +(rest[2] || 0) })));
} else {
  console.error("moteur-cli: geste inconnu — schleuse-nimm|schleuse-gib|klassifiziere|warte-ms|fehler-warte-ms|worker-wahl");
  process.exit(2);
}
