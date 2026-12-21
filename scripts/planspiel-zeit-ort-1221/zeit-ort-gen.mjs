#!/usr/bin/env node
// ============================================================
//  L3 P-V2-ZEIT-ORT (planspiel:v2_zeit_ort_1221) — génère src/modules/planspiel1215/host/zeitOrt1221.gen.json :
//   · §2.3 : les deux libellés §10.2 (v2/ansicht/libellen/modell.js) et ce que chaque chiffre mesure (v2/zeit/lage.js
//     deckungUndMachbarkeit : misst / fehlt / erklaerung) — textes du moteur, aucun chiffre lu ;
//   · §16.8 : le tableau unique v2/anschluss/neuberechnen.js ZEILEN_168, et la décision du moteur (entscheidung168) pour la clé
//     fix:v2_neubewerten_einheit_1220 AN.
//  Pourquoi un fichier généré : V2_HOSTS (zeit.test.js) est gelé (n°146) ; hors de src/modules/v2, la vue n'importe pas la V2.
//  La V2 est lue ICI, comme scripts/planspiel-rundgang-1221/referenzen-gen.mjs. Le banc zeit-ort-1221 exige l'égalité avec la V2 vivante.
//  Usage : node scripts/planspiel-zeit-ort-1221/zeit-ort-gen.mjs [--pruefen]   (--pruefen : code 1 si le fichier committé ne correspond plus)
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deckungLibell, machbarkeitLibell } from "../../src/modules/v2/ansicht/libellen/modell.js";
import { deckungUndMachbarkeit } from "../../src/modules/v2/zeit/lage.js";
import { ZEILEN_168, entscheidung168, ENTSCHEIDUNG_168, V2_NEUBEWERTEN_EINHEIT_SCHALTER } from "../../src/modules/v2/anschluss/neuberechnen.js";

const R = join(dirname(fileURLToPath(import.meta.url)), "../..");
const ZIEL = join(R, "src/modules/planspiel1215/host/zeitOrt1221.gen.json");
/** Ce que le moteur 16.8 décide, en mots. */
const WORT = { neu_rechnen: "neu rechnen", neue_zustimmung: "neue Zustimmung einholen", beibehalten: "bleibt, wie es ist" };

/** Le contenu, calculé maintenant par la V2. Exporté pour le banc. */
export function zeitOrtDaten() {
  const r = deckungUndMachbarkeit({ deckung: { personentageFehlen: 0, kw: 0 }, machbarkeit: { offen: 0 } });   // seulement misst / fehlt / erklaerung
  const je = Object.fromEntries(r.zeilen.map((z) => [z.key, { misst: z.misst, fehlt: z.fehlt }]));
  const teil23 = { zeilen: [{ key: "deckung", libell: deckungLibell({}), ...je.deckung }, { key: "machbarkeit", libell: machbarkeitLibell({}), ...je.machbarkeit }], erklaerung: r.erklaerung };
  const zeilen = (einheit) => Object.keys(ZEILEN_168).map((k) => {
    const z = ZEILEN_168[k], e = ENTSCHEIDUNG_168[k] || {};
    const regel = einheit ? [WORT[entscheidung168([k])], e.folgen ? `${WORT[entscheidung168([k], { folgenGeaendert: true })]}, wenn sich die Folgen ändern` : ""].filter(Boolean).join(" · ") : null;
    return { key: k, aenderung: z.aenderung, invalidierung: z.invalidierung, entscheidung: z.entscheidung, regel };
  });
  return JSON.parse(JSON.stringify({ quelle: "scripts/planspiel-zeit-ort-1221/zeit-ort-gen.mjs", einheitSchalter: V2_NEUBEWERTEN_EINHEIT_SCHALTER, teil23, teil168: { aus: zeilen(false), an: zeilen(true) } }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const daten = zeitOrtDaten();
  if (process.argv.includes("--pruefen")) {
    let alt = null; try { alt = JSON.parse(readFileSync(ZIEL, "utf8")); } catch { /* absent */ }
    if (!alt || JSON.stringify(alt) !== JSON.stringify(daten)) { console.error("zeitOrt1221.gen.json veraltet : node scripts/planspiel-zeit-ort-1221/zeit-ort-gen.mjs"); process.exit(1); }
    console.log("zeitOrt1221.gen.json à jour");
  } else { writeFileSync(ZIEL, JSON.stringify(daten, null, 1) + "\n"); console.log("zeitOrt1221.gen.json écrit"); }
}
