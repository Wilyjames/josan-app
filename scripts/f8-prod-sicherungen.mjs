// =============================================================================
// QCM F8 · 30.10.2026 — WELCHE PRODUKTIONS-SICHERUNGEN NOCH IM DEPOT LIEGEN.
//
// Inhaber-Entscheid (ID F8): « Les retirer des fichiers actuels, avec une
// copie hors du dépôt. »
//
// DIESES WERKZEUG LÖSCHT NICHTS UND SCHREIBT NICHTS. Es zählt, nennt und
// sagt, was zu tun ist. Der Grund steht in scripts/lib/sicherungAblage.mjs:
// die Bedingung des Entscheids ist die Kopie AUSSERHALB des Depots, und die
// kann nur jemand anlegen, der einen bleibenden Ort hat. Ein Bauzweig in
// einem Container, der nach der Sitzung verschwindet, hat keinen. Würde er
// die Dateien hier löschen, wäre die einzige Kopie fort — genau das, was der
// Entscheid verhindert.
//
// Aufruf:
//   node scripts/f8-prod-sicherungen.mjs              → Liste und Anleitung
//   node scripts/f8-prod-sicherungen.mjs --nur-namen   → nur die Pfade
//   node scripts/f8-prod-sicherungen.mjs --pruefen     → Exit 1, wenn welche
//                                                        im Depot liegen
//
// `--pruefen` ist für die Wache: sobald das Depot wieder frei ist, hält
// dieser Aufruf den Zustand fest (Exit 0), und eine neue Sicherung im Depot
// macht ihn rot.
// =============================================================================
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prodSicherungenIn, sicherungsOrdner, ORDNER_ENV } from "./lib/sicherungAblage.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Die Dateien, die git im Depot führt. */
function depotDateien() {
  const aus = execFileSync("git", ["-C", WURZEL, "ls-files"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return aus.split("\n").filter(Boolean);
}

const argv = process.argv.slice(2);
const nurNamen = argv.includes("--nur-namen");
const pruefen = argv.includes("--pruefen");

const treffer = prodSicherungenIn(depotDateien());

if (nurNamen) {
  for (const t of treffer) console.log(t);
  process.exit(0);
}

if (pruefen) {
  if (!treffer.length) {
    console.log("QCM F8 : keine Produktions-Sicherung im Depot. 0");
    process.exit(0);
  }
  console.error(`QCM F8 : ${treffer.length} Produktions-Sicherung(en) liegen im Depot.`);
  for (const t of treffer) console.error(`  · ${t}`);
  console.error("Entscheid F8 des Inhabers: sie gehören außerhalb. Siehe scripts/f8-prod-sicherungen.mjs ohne Flag.");
  process.exit(1);
}

const ordner = sicherungsOrdner({ wurzel: WURZEL });
console.log("QCM F8 — Produktions-Sicherungen im Depot");
console.log("=========================================");
console.log("");
if (!treffer.length) {
  console.log("Keine. Das Depot ist frei. Neue Läufe schreiben bereits außerhalb");
  console.log(`(scripts/lib/sicherungAblage.mjs, Ordner: ${ordner}).`);
  process.exit(0);
}
console.log(`${treffer.length} Datei(en). Sie tragen Produktionsdaten und liegen im Quellbaum:`);
console.log("");
for (const t of treffer) console.log(`  · ${t}`);
console.log("");
console.log("NEUE Läufe schreiben schon nicht mehr hierher: die fünf Schreibstellen der");
console.log("Dispo gehen über sicherungZiel() und damit nach");
console.log(`  ${ordner}`);
console.log(`(oder nach ${ORDNER_ENV}, wenn gesetzt).`);
console.log("");
console.log("WAS NOCH ZU TUN IST — nur in der Deploy-Sitzung, und in dieser Reihenfolge:");
console.log("");
console.log("  1. Kopie anlegen, AUSSERHALB des Depots, und sie nachlesen:");
console.log(`       mkdir -p "$${ORDNER_ENV}"`);
console.log(`       node scripts/f8-prod-sicherungen.mjs --nur-namen | while read -r f; do cp -n "$f" "$${ORDNER_ENV}/"; done`);
console.log(`       node scripts/f8-prod-sicherungen.mjs --nur-namen | while read -r f; do cmp -s "$f" "$${ORDNER_ENV}/$(basename "$f")" || echo "ABWEICHUNG $f"; done`);
console.log("     Steht eine ABWEICHUNG da: anhalten. Nichts entfernen.");
console.log("");
console.log("  2. ERST DANN aus dem Depot nehmen (die Geschichte behält sie, das ist gewollt:");
console.log("     « nichts wegwerfen », Inhaber 18:42Z — sie sind nur nicht mehr im Baum):");
console.log("       node scripts/f8-prod-sicherungen.mjs --nur-namen | xargs git rm --cached --");
console.log("     und die Pfade in .gitignore aufnehmen, damit sie nicht wiederkommen.");
console.log("");
console.log("  3. EINE ABHÄNGIGKEIT ZUERST PRÜFEN, sonst bricht eine Sonde:");
console.log("       scripts/handbuch/wortlaut-511-baustelle-wahl-sonde.mjs:27 liest");
console.log("       docs/AUTOPILOT/CLAUSE-377-SAUVEGARDE-prod-2026-10-07T21-29-53-262Z.json");
console.log("       fest, wenn WELT=prod. Diese Sonde braucht vorher den neuen Pfad.");
console.log("");
console.log("  4. Zum Schluss `node scripts/f8-prod-sicherungen.mjs --pruefen` → muss 0 geben.");
process.exit(0);
