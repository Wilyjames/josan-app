#!/usr/bin/env node
// ============================================================
//  L12 P-RUNDGANG-RECETTE (planspiel:rundgang_recette_1221) — génère src/modules/planspiel1215/host/pupitre/rundgang/rundgang.gen.json :
//   · le catalogue de recette V2 (src/modules/v2/recette/katalog.js : §3.3, §3.4, §18.1–18.5) et le dernier lauf par cas (geprueft) ;
//   · E1–E6 et H2 rejoués par la règle commune V2 (src/modules/v2/l0/regeln.js, kern/zeit.js), données FICTIVES de nachspielen.js.
//  Pourquoi un fichier généré : hors de src/modules/v2, aucun fichier de l'app n'importe la V2 sans être un hôte inscrit
//  (zeit.test.js V2_HOSTS, inchangé ; recette.test.js R33). La V2 est lue ICI, par ce script, comme referenzen-gen.mjs.
//  Le banc rundgang-recette-1221 recalcule tout avec la V2 vivante et exige l'égalité (--pruefen 0).
//  Usage : node scripts/planspiel-rundgang-1221/rundgang-gen.mjs [--pruefen]   (--pruefen : code 1 si le fichier committé
//  ne correspond plus ; la date du calcul n'est pas comparée).
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as K from "../../src/modules/v2/recette/katalog.js";
import * as REGELN from "../../src/modules/v2/l0/regeln.js";
import * as ZEIT from "../../src/modules/v2/kern/zeit.js";
import { regelnSetzen, NACHSPIEL, nachrechnen } from "../../src/modules/planspiel1215/host/pupitre/rundgang/nachspielen.js";
import { katalogDeutsch } from "../../src/modules/planspiel1215/host/pupitre/rundgang/faelleDe.js";   // C2-ROUGES-SUITE (21.12) : textes de l'écran en allemand

const R = join(dirname(fileURLToPath(import.meta.url)), "../..");
const ZIEL = join(R, "src/modules/planspiel1215/host/pupitre/rundgang/rundgang.gen.json");

/** Le contenu (sans la date), calculé maintenant par la V2. Exporté pour le banc. */
export function rundgangDaten() {
  regelnSetzen(REGELN, ZEIT);
  const roh = (x) => JSON.parse(JSON.stringify(x));
  const geprueft = {};
  for (const f of K.ALLE) { const g = K.geprueft(f.id); if (g) geprueft[f.id] = roh(g); }
  return {
    quelle: "scripts/planspiel-rundgang-1221/rundgang-gen.mjs",
    katalog: katalogDeutsch({ SECHS_VERSUCHE: roh(K.SECHS_VERSUCHE), HISTORISCH: roh(K.HISTORISCH), FAELLE: roh(K.FAELLE), LIEFERUNG: roh(K.LIEFERUNG) }),
    geprueft,
    nachspiel: Object.fromEntries(Object.keys(NACHSPIEL).map((id) => [id, nachrechnen(id)])),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const d = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
  const daten = { ...rundgangDaten(), datum: d };
  if (process.argv.includes("--pruefen")) {
    let alt = null; try { alt = JSON.parse(readFileSync(ZIEL, "utf8")); } catch { /* absent */ }
    const ohne = (x) => JSON.stringify({ ...x, datum: null });
    if (!alt || ohne(alt) !== ohne(daten)) { console.error("rundgang.gen.json veraltet : node scripts/planspiel-rundgang-1221/rundgang-gen.mjs"); process.exit(1); }
    console.log("rundgang.gen.json à jour");
  } else { writeFileSync(ZIEL, JSON.stringify(daten, null, 1) + "\n"); console.log(`rundgang.gen.json : ${Object.keys(daten.nachspiel).length} essais, ${Object.keys(daten.geprueft).length} laufs`); }
}
