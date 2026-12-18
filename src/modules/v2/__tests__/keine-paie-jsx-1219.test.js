// C2-PAIE-JSX (compte 2, lot interne I40) · Les ÉCRANS V2 (.jsx/.tsx) et la paie, même transitivement.
// Même règle que keine-paie.test.js (même expression PAIE, même aide reinheit.js, mêmes exclusions __tests__), étendue aux
// fichiers .jsx/.tsx de src/modules/v2/** — le trou relevé par LANGSAM-C1 (P6) : keine-paie.test.js:11 ne prend que .m?js.
// Garde paie : reinheit(…, { halt }) reconnaît un fichier de paie par son CHEMIN et ne l'ouvre JAMAIS.
//
// Cas :
//   · it        : écran sans aucune chaîne vers la paie → doit le rester (une chaîne nouvelle = rouge) ;
//   · it.fails  : écran dont une chaîne atteint AUJOURD'HUI la paie (relevé du 19.12 sur pose-1218-m, c2-integration-1219 et
//                 pose-1218-n-essai, rapport docs/plan-1217/audit/PAIE-JSX.md). Le nom dit le propriétaire du premier pas
//                 hors v2 (compte 1, ou 1+2) et une sortie. Dès qu'une chaîne est coupée, le cas devient rouge : le passer en `it`.
// Aucun seuil, aucune exclusion : la liste ne peut que rétrécir.
import { describe, it, expect } from "vitest";
import { readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { reinheit } from "../kern/__tests__/reinheit.js";

const V2 = resolve(__dirname, "..");
const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
const NIE_OEFFNEN = (p) => PAIE.test(p) || /\/lohn[^/]*$/.test(p);   // jamais lu (lohn* sous toute extension)
const ecrans = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  if (statSync(p).isDirectory()) return n === "__tests__" ? [] : ecrans(p);
  return /\.(jsx|tsx)$/.test(n) ? [p] : [];
});

// [fichier relatif à src/modules/v2, propriétaire du premier pas hors v2, une sortie relevée]   // têtes où la chaîne existe
const HEUTE = new Map([
  ["anschluss/EchtAnsicht.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["anschluss/Fortschritt.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["anschluss/QuellenBand.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["anschluss/SignalMarken.jsx", "1", "modules/v2/anschluss/SignalMarken.jsx → supabase.js"],   // m,c2i,n-essai
  ["ansicht/Teile.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/V2Dossier.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/V2Krise.jsx", "1+2", "modules/v2/ansicht/fristen/fristenHost.jsx → components/FaulerBildschirm.jsx"],   // m,c2i,n-essai
  ["ansicht/V2LageKopf.jsx", "1+2", "modules/v2/ansicht/stammqualitaet/stammHost.jsx → components/FaulerBildschirm.jsx"],   // m,c2i,n-essai
  ["ansicht/V2Selbst.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/V2Vergleich.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/V2WochenplanBand.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/ausfuehrung/V2Ausfuehrung.jsx", "1", "modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx → lib/vernetzung/ausfuehren.js"],   // m,n-essai
  ["ansicht/bedingungen/BedingungenLibell.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,n-essai
  ["ansicht/choix/Choix.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i,n-essai
  ["ansicht/ergebnis/V2Ergebniskontrolle.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/ergebnis/ergebnisHost.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/fristen/V2Fristen.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i
  ["ansicht/fristen/fristenHost.jsx", "1+2", "modules/v2/ansicht/fristen/fristenHost.jsx → components/FaulerBildschirm.jsx"],   // c2i
  ["ansicht/inverse/InverseEcht.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i
  ["ansicht/inverse/StrategieGF.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i,n-essai
  ["ansicht/karte/ListeKarte.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i,n-essai
  ["ansicht/krise/Krise1640.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/krise/KriseBelastung.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/krise/KriseChronik.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/lage/V2LageVoll.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/libellen/LibellZeile.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/libellen/PlanAbdeckung.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/mz/V2MeinZwilling.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/mz/host.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/nutzen/V2Nutzen.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i,n-essai
  ["ansicht/pilot/V2Pilot.jsx", "1+2", "modules/v2/ansicht/pilot/V2Pilot.jsx → lib/fixProfileSicht1216.js"],   // c2i,n-essai
  ["ansicht/pilot/pilotHost.jsx", "1+2", "modules/v2/ansicht/pilot/V2Pilot.jsx → lib/fixProfileSicht1216.js"],   // c2i,n-essai
  ["ansicht/pilotbranche/PilotBranche.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i
  ["ansicht/planHost.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/ressourcen/V2Nachweis.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i,n-essai
  ["ansicht/ressourcen/nachweisHost.jsx", "1+2", "modules/v2/ansicht/ressourcen/nachweisHost.jsx → components/FaulerBildschirm.jsx"],   // c2i,n-essai
  ["ansicht/selbst/SelbstFaelle.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/stadt/V2StadtSchicht.jsx", "1+2", "modules/v2/ansicht/fristen/fristenHost.jsx → components/FaulerBildschirm.jsx"],   // m,c2i,n-essai
  ["ansicht/stadt/stadtHost.jsx", "1+2", "modules/v2/ansicht/fristen/fristenHost.jsx → components/FaulerBildschirm.jsx"],   // m,c2i,n-essai
  ["ansicht/stammqualitaet/V2StammQualitaet.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i,n-essai
  ["ansicht/stammqualitaet/stammHost.jsx", "1+2", "modules/v2/ansicht/stammqualitaet/stammHost.jsx → components/FaulerBildschirm.jsx"],   // c2i,n-essai
  ["ansicht/tafel/V2Tafel.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i,n-essai
  ["ansicht/tafel/tafelHost.jsx", "1+2", "modules/v2/ansicht/tafel/tafelHost.jsx → components/FaulerBildschirm.jsx"],   // c2i,n-essai
  ["ansicht/terrain/V2TerrainLeitung.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/terrain/V2TerrainMa.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/tranchevgl/TrancheVergleich.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,n-essai
  ["ansicht/ueberwachung/V2Ueberwachung.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/warum/DossierWarum.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,c2i,n-essai
  ["ansicht/zeit/V2ZeitBand.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // c2i,n-essai
  ["ansicht/zwilling/BueroEcht.jsx", "1", "modules/v2/ansicht/zwilling/BueroEcht.jsx → supabase.js"],   // m,c2i,n-essai
  ["ansicht/zwilling/ReelModi.jsx", "1+2", "modules/v2/ansicht/zwilling/ReelModi.jsx → supabase.js"],   // c2i
  ["ansicht/zwilling/V2Zwilling.jsx", "1+2", "modules/v2/ansicht/fristen/fristenHost.jsx → components/FaulerBildschirm.jsx"],   // m,c2i,n-essai
  ["ansicht/zwilling/kriseFinition.jsx", "1", "modules/v2/anschluss/QuellenBand.jsx → modules/fuhrpark/logic.js"],   // m,n-essai
].map(([f, wer, aus]) => [f, { wer, aus }]));

const paieVon = (f) => reinheit(f, { halt: NIE_OEFFNEN, jsx: true }).dateien.filter((x) => PAIE.test(x));

describe("V2 · écrans .jsx sans paie, même transitivement (concept 16.1 · règle dure)", () => {
  const liste = ecrans(V2);
  it("il y a des écrans à contrôler", () => { expect(liste.length).toBeGreaterThan(40); });
  for (const f of liste) {
    const rel = f.slice(V2.length + 1);
    const h = HEUTE.get(rel);
    if (h) it.fails(`${rel} · chaîne vers la paie (compte ${h.wer} · ${h.aus})`, () => { expect(paieVon(f)).toEqual([]); });
    else it(rel, () => { expect(paieVon(f)).toEqual([]); });
  }
});
