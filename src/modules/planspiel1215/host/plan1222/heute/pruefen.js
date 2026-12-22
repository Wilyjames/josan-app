// ============================================================
//  PLANSPIEL 1222 · heute/ — LA VILLE EST-ELLE EN RETARD SUR L'APP ? Compare ce que la ville montre (clé AN) au code du jour.
//  Rend la liste des écarts, en phrases ; vide = à jour. Lancé par scripts/c2-plan-heute/stand.mjs --pruefen et par le banc.
//  Jamais chargé par l'app.
// ============================================================
import { SIGNALE } from "../../../../signale1216/signalPlan.js";
import KAT from "../../../lesen/ablaeufeKatalog1217.gen.json";
import { DROLE_LABEL, ansichtenVon } from "../../../../../lib/roles.js";
import { MODUL_KARTE } from "../../../../zwillingRegler/etape5/modulKarte.js";
import MODELLE from "../../../../../lib/zwilling/katalogModelle-1204.gen.json";
import { KETTEN_DEFINITIONEN } from "../../../../../lib/ketten/repository.js";
import { heuteBauen } from "./einbauen.js";
import { BELEG_WEGE, NICHT_GEZEIGT } from "../belege/wege.js";

const paar = (was, code, stadt, aus) => {
  const c = new Set(code), s = new Set(stadt), fehlt = [...c].filter((x) => !s.has(x)), zuviel = [...s].filter((x) => !c.has(x));
  if (fehlt.length) aus.push(`${was} : manque dans la ville : ${fehlt.join(", ")}`);
  if (zuviel.length) aus.push(`${was} : n'existe plus dans l'app : ${zuviel.join(", ")}`);
};
/** @param daten docs/planspiel-1215/daten.json */
export function stadtPruefen(daten) {
  const L = daten.listen, aus = [], h = heuteBauen({ karte: null, kat: KAT });
  const A = { signale: () => L.signale, ablaeufe: () => L.ablaeufe, rattachement: () => L.rattachement, bedingungen: () => daten.bedingungen };
  h.einbauen({ adapter: A, gen: null, zs: null });
  paar("Signaux", SIGNALE.map((s) => s.typ), A.signale().map((s) => s.typ), aus);
  paar("Abläufe", KAT.ablaeufe.map((a) => a.id), [...A.ablaeufe(), ...h.lohn].map((a) => a.id), aus);
  paar("Modules", Object.keys(MODUL_KARTE), L.module.map((m) => m.view), aus);
  for (const m of L.module) { const k = MODUL_KARTE[m.view]; if (k && (k.modul !== m.modul || k.bereich !== m.bereich)) aus.push(`Module ${m.view} : la ville dit « ${m.bereich}, ${m.modul} », l'app « ${k.bereich}, ${k.modul} »`); }
  paar("Écrans des profils sans module", [], [...new Set(Object.keys(DROLE_LABEL).flatMap((p) => [...(ansichtenVon(p) || [])]))].filter((v) => !MODUL_KARTE[v]), aus);
  paar("Profils", Object.entries(DROLE_LABEL).map((x) => x.join(" = ")), Object.entries(L.profile).map((x) => x.join(" = ")), aus);
  paar("Fonctions", MODELLE.funktionen.map((x) => `${x.id} → ${x.abteilung}`), L.funktionen.map((x) => `${x.id} → ${x.abteilung}`), aus);
  paar("Chaînes", Object.keys(KETTEN_DEFINITIONEN), L.ketten.map((k) => k.code), aus);
  return aus;
}
/** Les champs de fichier du code (`felder` : chemins src/…, sans les bancs) contre la table des chemins (plan1222/belege/wege.js). */
export function belegePruefen(felder) {
  const aus = [], kurz = (d) => d.replace(/^src\/modules\//, "");
  paar("Champs de fichier (belege/wege.js)", felder.map(kurz), [...BELEG_WEGE.flatMap((w) => w.dateien), ...Object.keys(NICHT_GEZEIGT)], aus);
  return aus;
}
export const zahlenJetzt = () => ({ ...heuteBauen({ karte: null, kat: KAT }).zahlen, module: Object.keys(MODUL_KARTE).length, profile: Object.keys(DROLE_LABEL).length, funktionen: MODELLE.funktionen.length, ketten: Object.keys(KETTEN_DEFINITIONEN).length, belegWege: BELEG_WEGE.length });
