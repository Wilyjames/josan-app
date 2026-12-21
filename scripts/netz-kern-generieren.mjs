// ============================================================
//  NETZ 1c — génère src/lib/zwilling/netzKern.gen.json : l'INSTANTANÉ du registre unique des signaux pour la
//  fonction edge `netz-vorschlaege` (Deno ne peut pas charger signalRegister.js, qui tire l'app entière).
//  Aucune copie à la main : ce fichier est DÉRIVÉ de signalRegister() ; le banc
//  src/lib/zwilling/__tests__/netz-lauf.test.js échoue si l'instantané diffère de ce que le code donne.
//    node scripts/netz-kern-generieren.mjs           → écrit l'instantané
//    node scripts/netz-kern-generieren.mjs --pruefen → code 1 si l'instantané est périmé
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { signalRegister, serverStarter } from "../src/lib/zwilling/signalRegister.js";   // M10 (04.12) lot T2 : + serverStarter (hier : signalRegister seul)

const ZIEL = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "zwilling", "netzKern.gen.json");
export function kernInhalt() {
  return JSON.stringify({
    _quelle: "GÉNÉRÉ par scripts/netz-kern-generieren.mjs depuis signalRegister() — ne pas éditer à la main",
    register: signalRegister().map((s) => ({ typ: s.typ, familie: s.familie, stand: s.stand, funktion_id: s.funktion_id, aufgabe: s.aufgabe })),
    // M10 (04.12) lot T2 : les démarreurs vus du serveur (hier : —) ; l'edge ne lit que `register` : ses propositions n'en dépendent pas
    starter: serverStarter().map((x) => ({ quelle: x.quelle, art: x.art, draht: x.draht, ablauf: x.ablauf, wirkung: x.wirkung, schalter: x.schalter, migration: x.migration, schutz: x.schutz })),
  }, null, 2) + "\n";
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const soll = kernInhalt();
  if (process.argv.includes("--pruefen")) {
    const ist = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
    if (ist !== soll) { console.error("netzKern.gen.json périmé : node scripts/netz-kern-generieren.mjs"); process.exit(1); }
    console.log("netzKern.gen.json à jour");
  } else { fs.writeFileSync(ZIEL, soll); console.log("écrit", path.relative(process.cwd(), ZIEL)); }
}
