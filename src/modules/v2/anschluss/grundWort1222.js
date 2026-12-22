// ============================================================
//  V2 · ANSCHLUSS · grundWort1222.js (C2-SIM-KERN, 22.12.2026) — un besoin que l'app n'a pas enregistré est « zu prüfen » (audit §6, point 7).
//  Personne n'a dit qu'il ne fallait pas de véhicule, de logement ou de matériel : l'écran ne doit pas le laisser croire.
//  Le verdict et son état ne bougent pas ; seul le mot change. Clé commune planspiel:plan_konzept_1222 AUS : le texte d'hier, au caractère près.
//  Sans React : gesamtEcht.js est aussi chargé par le Worker du calcul.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const GRUND_WORT_SCHALTER = "planspiel:plan_konzept_1222";
const an = () => { try { return schalterAn(GRUND_WORT_SCHALTER) === true; } catch { return false; } };
/** « kein … erfasst » → « zu prüfen: kein … erfasst » ; « … nicht gelesen » reste tel quel (une autre réponse). */
export const grundWort = (grund) => (/^keine? /.test(String(grund || "")) && an() ? `zu prüfen: ${grund}` : grund);
