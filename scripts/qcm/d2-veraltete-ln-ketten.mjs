#!/usr/bin/env node
// ============================================================
//  QCM D2 (30.10.2026) — DIE LISTE DER VERALTETEN LN-KETTEN. NUR LESEND.
//
//  Antwort des Inhabers, wörtlich : « a) Liste en lecture seule, puis mise à
//  jour chaîne par chaîne par le LN-Management ».
//
//  DIESES WERKZEUG HAT KEIN `--anwenden`, UND DAS IST DER PUNKT. Die anderen
//  Datenlauf-Werkzeuge des Hauses (z. B. scripts/v10/balayage/
//  plandatum-reparatur.mjs) haben « nichts tun » als Standard und ein
//  `--anwenden` daneben. Hier gibt es das zweite nicht: die Antwort verlangt
//  eine Liste und danach die Pflege KETTE FÜR KETTE durch das
//  LN-Management, durch die Türen, die das Haus schon hat
//  (`lib/ketten/repository.js` — « AUCUN EFFET SANS UN OUI »). Ein
//  Sammel-Nachzug wäre genau das Ja, das niemand gegeben hat.
//  Wer trotzdem `--anwenden` schreibt, bekommt einen Refus mit Grund,
//  statt dass das Werkzeug es stillschweigend ignoriert.
//
//  SICHERUNG UND RÜCKWEG : es gibt nichts zu sichern und nichts
//  zurückzunehmen, weil nichts geschrieben wird. Das ist hier kein Mangel,
//  sondern die Antwort. `--json <datei>` schreibt den Befund NEBEN die
//  Daten, damit das LN-Management ihn abarbeiten kann; die Daten selbst
//  bleiben unberührt.
//
//  Usage :
//    node scripts/qcm/d2-veraltete-ln-ketten.mjs staging
//    node scripts/qcm/d2-veraltete-ln-ketten.mjs production
//    node scripts/qcm/d2-veraltete-ln-ketten.mjs production --tage 45 --json befund.json
//
//  Ausgang 0 = gelesen (auch wenn die Liste leer ist) ; 1 = Refus oder Bank
//  kaputt. Eine nicht leere Liste ist KEIN Fehler : sie ist das Ergebnis.
//  Bank : src/__tests__/qcm/d2-veraltete-ln-ketten.test.js
// ============================================================
import process from "node:process";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { veralteteKetten, veralteteZaehlung, KETTE_VERFALL_TAGE } from "../../src/lib/ketten/veraltet.js";

export const SCHALTER = Object.freeze(["--tage", "--json"]);

/** Der Refus, oder null. Rein, für die Bank. */
export function argumenteFehler({ welt, tage = null, unbekannt = [], anwenden = false } = {}) {
  if (!["staging", "production"].includes(welt)) return "Welt muss staging oder production sein";
  if (anwenden) {
    return "Dieses Werkzeug schreibt nichts. Der Inhaber hat zu D2 entschieden: "
      + "« Liste en lecture seule, puis mise à jour chaîne par chaîne par le LN-Management ». "
      + "Die Ketten werden einzeln vom LN-Management nachgezogen, nicht im Sammellauf.";
  }
  if (unbekannt.length) return `Unbekannte Angabe: ${unbekannt.join(" ")}`;
  if (tage != null && !(Number.isFinite(tage) && tage > 0)) return "--tage braucht eine Zahl grösser 0";
  return null;
}

/** Die Kommandozeile, rein. */
export function argumenteLesen(argv = []) {
  const rest = [...argv];
  const welt = rest.find((a) => !a.startsWith("--")) || "";
  const nimm = (name) => {
    const i = rest.indexOf("--" + name);
    return i >= 0 ? rest[i + 1] : null;
  };
  const tageRoh = nimm("tage");
  const unbekannt = rest.filter((a) => a.startsWith("--")
    && !SCHALTER.includes(a) && a !== "--anwenden" && a !== "--produktion-bestaetigt");
  return {
    welt,
    tage: tageRoh == null ? null : Number(tageRoh),
    json: nimm("json"),
    anwenden: rest.includes("--anwenden") || rest.includes("--produktion-bestaetigt"),
    unbekannt,
  };
}

/** Der Bericht, rein: aus den Ketten und der Uhr, ohne I/O. */
export function bericht(ketten, { jetzt = Date.now(), tage = KETTE_VERFALL_TAGE } = {}) {
  const grenze = tage * 24 * 60 * 60 * 1000;
  return {
    frist_tage: tage,
    gelesen_am: new Date(jetzt).toISOString(),
    zaehlung: veralteteZaehlung(ketten, jetzt, grenze),
    ketten: veralteteKetten(ketten, jetzt, grenze),
    naechster_schritt: "Kette für Kette durch das LN-Management (QCM D2). "
      + "Dieses Werkzeug schreibt nichts.",
  };
}

async function hauptlauf(argv) {
  const a = argumenteLesen(argv);
  const fehler = argumenteFehler(a);
  if (fehler) { console.error("REFUS: " + fehler); return 1; }
  const { ketten } = await import("./d2-quelle.mjs").catch(() => ({ ketten: null }));
  if (typeof ketten !== "function") {
    console.error("REFUS: keine Lesequelle. `scripts/qcm/d2-quelle.mjs` muss `ketten(welt)` "
      + "ausführen und die Dossiers aus `state:ketten` NUR LESEND liefern. "
      + "Sie gehört in die Deploy-Sitzung, die die Zugänge hat.");
    return 1;
  }
  const liste = await ketten(a.welt);
  const b = bericht(Array.isArray(liste) ? liste : [], { tage: a.tage || KETTE_VERFALL_TAGE });
  console.log(`QCM D2 · ${a.welt} · Frist ${b.frist_tage} Tage`);
  console.log(`  Ketten gesamt ${b.zaehlung.ketten} · offen ${b.zaehlung.offen} · veraltet ${b.zaehlung.veraltet}`);
  for (const [k, n] of Object.entries(b.zaehlung.jeKette)) console.log(`  ${k} : ${n}`);
  for (const z of b.ketten)
    console.log(`  ${z.id} · ${z.kette} · ${z.stand} · ${z.tageOhneBewegung} Tage ohne Bewegung · offen: ${z.offeneCodes.join(",") || "-"}`);
  if (a.json) { writeFileSync(a.json, JSON.stringify(b, null, 1)); console.log(`  Befund: ${a.json}`); }
  console.log("  Nichts geschrieben. " + b.naechster_schritt);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  hauptlauf(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(e); process.exit(1); });
}
