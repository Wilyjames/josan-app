// ============================================================
//  PLANSPIEL · L3 P-V2-ZEIT-ORT (compte 3, 21.12.2026) — le modèle de la vue du lieu « Zeit » (host/ZeitOrtAnsicht1221.jsx) :
//  §2.3 (les deux libellés §10.2 et ce que chaque chiffre mesure, textes du moteur zeit/lage.js ; aucun chiffre lu ici) et
//  §16.8 (le tableau unique anschluss/neuberechnen.js#ZEILEN_168 et la décision du moteur, fix:v2_neubewerten_einheit_1220 AN).
//  V2_HOSTS gelé (n°146) : aucun import de la V2 ici. Les textes du moteur arrivent par zeitOrt1221.gen.json, écrit par
//  scripts/planspiel-zeit-ort-1221/zeit-ort-gen.mjs ; le banc zeit-ort-1221 exige l'égalité avec la V2 vivante (--pruefen 0).
//  Chargé seulement avec la vue (clé planspiel:v2_zeit_ort_1221 AN, à l'ouverture du lieu).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import GEN from "./zeitOrt1221.gen.json";

export const AUS_TEXT = "nicht gelesen · Lesung aus";
export const NICHT_VERFUEGBAR = "nicht verfügbar";

/** fix:v2_neubewerten_einheit_1220 (même lecture que v2/anschluss/neuberechnen.js neubewertenEinheitAn). */
export const neubewertenEinheitAn = () => { try { return schalterAn(GEN.einheitSchalter) === true; } catch { return false; } };

/** §2.3 : les deux libellés et ce que chaque chiffre mesure ; aucun chiffre lu ici (« nicht gemessen »). */
export function teil23Modell(gen = GEN) { return gen.teil23; }

/** §16.8 : le tableau unique ; `einheit` = la décision du moteur (fix:v2_neubewerten_einheit_1220 AN). */
export function teil168Modell({ einheit = neubewertenEinheitAn() } = {}, gen = GEN) { return gen.teil168[einheit ? "an" : "aus"]; }
