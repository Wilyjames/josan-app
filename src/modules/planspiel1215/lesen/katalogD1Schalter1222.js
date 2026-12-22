// ============================================================
//  C2-ROUGES p14 (22.12.2026, décision COORD2 « D1 = A ») — clé client fix:planspiel_katalog_d1_1222 (AUS).
//  D1.json est réassemblé depuis ses parts (d1-zusammenfuehren.mjs : 476 → 488 gestes) ; la cascade refait le catalogue 1217
//  du Planspiel (ablaeufeKatalog1217.gen.json : 700 → 705 Abläufe) et le pupitre (pupitre.gen.json).
//  AN  → les fichiers générés d'aujourd'hui (scripts/planspiel-1218/katalog1217-bauen.mjs, scripts/pupitre-1217/bauen.mjs).
//  AUS → les fichiers d'hier, gelés À L'OCTET (prod h87 88d03b4bd2) : *.gestern-1222.json — leur empreinte sha256 est
//        vérifiée par le banc __tests__/katalog-d1-1222.test.js. Clé absente, illisible ou ≠ « an » → AUS.
//  Pur : ni réseau, ni écriture ; la carte des clés est lue à chaque appel (readFromKarte).
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";
import K1217_NEU from "./ablaeufeKatalog1217.gen.json";
import K1217_GESTERN from "./ablaeufeKatalog1217.gestern-1222.json";
import PUPITRE_NEU from "./pupitre.gen.json";
import PUPITRE_GESTERN from "./pupitre.gestern-1222.json";

export const KATALOG_D1_SCHALTER = "fix:planspiel_katalog_d1_1222";

/** « an » (casse ignorée, espaces retirés) seulement ; tout le reste, et toute erreur de lecture → false. */
export function katalogD1An(karte = readFromKarte) {
  try {
    const k = typeof karte === "function" ? karte() : karte;
    const v = k && typeof k === "object" ? k[KATALOG_D1_SCHALTER] : null;
    return typeof v === "string" && v.trim().toLowerCase() === "an";
  } catch { return false; }
}

/** Le catalogue 1217 brut (avant la traduction des « schirm », p9) : AN → aujourd'hui, AUS → hier (même référence à chaque appel). */
export function katalog1217Roh(karte) { return katalogD1An(karte) ? K1217_NEU : K1217_GESTERN; }
/** Le pupitre (pupitre.gen.json) : AN → aujourd'hui, AUS → hier (même référence à chaque appel). */
export function pupitreGen(karte) { return katalogD1An(karte) ? PUPITRE_NEU : PUPITRE_GESTERN; }

/** Bancs : les quatre objets, pour prouver AN ≠ AUS et AUS = hier. */
export const KATALOG_D1_QUELLEN = Object.freeze({ K1217_NEU, K1217_GESTERN, PUPITRE_NEU, PUPITRE_GESTERN });
