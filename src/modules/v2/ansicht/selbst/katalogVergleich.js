// ============================================================
//  V2 · SELBST · katalogVergleich.js (compte 3, 20.12.2026) — concept 2.5 (l.175) : « 1 535 / 3 116 / 765 : comparer les
//  identifiants avant tout taux de couverture ». PUR. Deux lectures EXISTANTES du serveur, par identifiants :
//    · le catalogue (zwilling_katalog_lesen → zeilen[{ id }]) ;
//    · les réglages d'autonomie (zwilling_autonomie_lesen → zeilen[{ id }]).
//  Le moteur est bildschirme.js `katalogeVergleichen` (inchangé). Une lecture absente ou en échec → « nicht gelesen », jamais 0.
//  Les lignes de paie ne sont jamais comptées : exclues des DEUX listes avant tout calcul (même prédicat que gesten/autonomie.js).
//  Aucun identifiant n'est rendu : seulement des nombres et des phrases. Clé : concept:v2_kataloge_vergleich_1220 (./katalogVergleichSchalter.js).
// ============================================================
import { katalogeVergleichen, NICHT_GELESEN } from "../../bildschirme/bildschirme.js";

export const KATALOG_NAME = "Katalog";
export const AUTONOMIE_NAME = "Autonomie-Einstellungen";
export const EINHEIT = "Katalogzeilen";

const paieZeile = (z) => !!z && (z.m === "lohn" || z.d === "lohn" || (Array.isArray(z.v) && z.v[0] === "lohn"));

/** Les identifiants d'une lecture { zeilen: [{ id }] } ; null si la lecture manque ou a échoué. */
export function idsAus(roh) {
  if (!roh || typeof roh !== "object" || roh.fehler || !Array.isArray(roh.zeilen)) return null;
  return roh.zeilen.filter((z) => z && typeof z === "object" && !paieZeile(z) && typeof z.id === "string" && z.id.trim() !== "").map((z) => z.id);
}

/**
 * @param katalogRoh   la réponse de zwilling_katalog_lesen (ou null)
 * @param autonomieRoh la réponse de zwilling_autonomie_lesen (ou null)
 * → { stand, text, zeilen: [{ key, titel, text }], quote, hinweise, gelesen: { katalog, autonomie } }
 */
export function vergleichLesen(katalogRoh, autonomieRoh) {
  const k = idsAus(katalogRoh), a = idsAus(autonomieRoh);
  const gelesen = { katalog: k != null, autonomie: a != null };
  const r = katalogeVergleichen(k ? { name: KATALOG_NAME, einheit: EINHEIT, ids: k } : null, a ? { name: AUTONOMIE_NAME, einheit: EINHEIT, ids: a } : null);
  if (r.stand !== "gelesen") {
    const fehlt = [!gelesen.katalog ? "Katalog" : null, !gelesen.autonomie ? "Autonomie-Einstellungen" : null].filter(Boolean).join(" und ");
    return { stand: NICHT_GELESEN, text: `${fehlt}: ${NICHT_GELESEN}`, zeilen: [], quote: { wert: null, text: "nicht gemessen" }, hinweise: [], gelesen };
  }
  const nK = r.gemeinsam + r.nurA, nA = r.gemeinsam + r.nurB;
  return {
    stand: "gelesen", text: r.text, gelesen, quote: r.quote, hinweise: r.hinweise,
    zeilen: [
      { key: "katalog", titel: KATALOG_NAME, text: `${nK} Zeilen` },
      { key: "autonomie", titel: AUTONOMIE_NAME, text: `${nA} Zeilen` },
      { key: "gemeinsam", titel: "in beiden", text: `${r.gemeinsam} Zeilen` },
      { key: "nurKatalog", titel: `nur im ${KATALOG_NAME}`, text: `${r.nurA} Zeilen` },
      { key: "nurAutonomie", titel: `nur in den ${AUTONOMIE_NAME}`, text: `${r.nurB} Zeilen` },
    ],
  };
}
