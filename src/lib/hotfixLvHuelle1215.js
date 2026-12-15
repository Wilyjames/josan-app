// ============================================================
//  hotfix:lv_huelle_gemessen_1215 — le faux 0 de la tuile « Hülle reicht nicht » (Zwilling · Projekte).
//  Clé CLIENT, livrée AUS : `read_from["hotfix:lv_huelle_gemessen_1215"] = "an"`. Sans elle, chaque fonction rend son
//  entrée telle quelle (même objet) : l'app de 8483d8f83e, à l'octet.
//  Le défaut : projekteBefund comptait « 0 Hülle reicht nicht » et titrait « Alle Projekte bleiben in ihrer LV-Hülle »
//  même quand la LV-Hülle d'aucun projet n'était mesurée (pas de Soll/LV, pas d'Ist lisible, pas de prévision).
//  Clé AN : la tuile et le Nachtrag ne comptent que les projets MESURÉS ; aucun mesuré → « nicht gemessen », jamais 0,
//  et pas de « Alle Projekte bleiben … » ; une partie seulement → « x von y Projekten gemessen ».
//  Chaque fonction est sous `try` : ne lève jamais, rend la valeur d'aujourd'hui en cas de doute.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const LV_HUELLE_SCHALTER = "hotfix:lv_huelle_gemessen_1215";
export const NICHT_GEMESSEN = "nicht gemessen";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function lvHuelleAn() {
  try { return schalterAn(LV_HUELLE_SCHALTER) === true; } catch { return false; }
}

const de = (n) => Number(n).toLocaleString("de-DE");
const projekteWort = (n) => (n === 1 ? "Projekt" : "Projekten");

/**
 * La LV-Hülle de ce projet est-elle mesurée ? Il faut un Stand (Ist lisible), un Soll (LV), et de quoi trancher :
 * déjà dépassée, une prévision, ou le chantier fini (l'Ist est alors le final). Pure, indépendante de la clé.
 */
export function lvGemessen1215(st, projekt, heute = "") {
  try {
    if (!st || st.soll == null) return false;
    if (st.ueber || st.prognoseUeber || st.prognose != null) return true;
    const bis = projekt && projekt.zeitraum && projekt.zeitraum.bis;
    return !!(bis && String(bis) < String(heute));
  } catch { return false; }
}

/**
 * Le Befund de projekteBefund (après R7 de hotfix:chiffres_ressourcen_1215), corrigé selon la mesure.
 * @param {object} b  le Befund { titel, ruhig, ruhigText, zahlen:[Hülle, Nachtrag, außerhalb LV], … }
 * @param {{gesamt:number, gemessen:number, huelle:number, nachtrag:number, ausserhalb:number}} m
 */
export function lvHuelle1215(b, m) {
  try {
    if (!b || !lvHuelleAn() || !m || !Array.isArray(b.zahlen) || b.zahlen.length < 2) return b;
    const gesamt = Math.max(0, Math.round(+m.gesamt || 0)), gemessen = Math.max(0, Math.round(+m.gemessen || 0));
    if (gesamt > 0 && gemessen >= gesamt) return b; // tout est mesuré : le 0 et « Alle Projekte … » sont justes
    const ausserhalb = Math.max(0, Math.round(+m.ausserhalb || 0));
    const ohneAusserhalb = "keine geplante Funktion außerhalb des LV";
    const zahlen = b.zahlen.slice();
    if (gemessen === 0) {
      const grund = gesamt ? `LV-Hülle ${NICHT_GEMESSEN} (0 von ${de(gesamt)} ${projekteWort(gesamt)} mit Soll, Ist und Prognose)`
        : `LV-Hülle ${NICHT_GEMESSEN} (kein aktives Projekt)`;
      zahlen[0] = { ...zahlen[0], n: NICHT_GEMESSEN, text: "Hülle bis zum Ende", ton: "info" };
      zahlen[1] = { ...zahlen[1], n: NICHT_GEMESSEN, text: "Nachtrag-Bedarf", ton: "info" };
      const aus = { ...b, zahlen };
      if (b.ruhig) return { ...aus, titel: grund, ruhigText: `${grund} — ${ohneAusserhalb}` };
      return (m.huelle || 0) > 0 ? aus : { ...aus, titel: `${b.titel} — ${grund}` };
    }
    const teil = `${de(gemessen)} von ${de(gesamt)} ${projekteWort(gesamt)} gemessen`;
    const huelle = Math.max(0, Math.round(+m.huelle || 0)), nachtrag = Math.max(0, Math.round(+m.nachtrag || 0));
    zahlen[0] = { ...zahlen[0], n: huelle, text: `Hülle reicht nicht · ${teil}`, ton: huelle ? "orange" : "info" };
    zahlen[1] = { ...zahlen[1], n: nachtrag, text: `Nachtrag vorbereiten · ${teil}`, ton: nachtrag ? "orange" : "info" };
    const aus = { ...b, zahlen };
    if (b.ruhig) {
      const satz = `Die gemessenen Projekte bleiben bis zum Ende in ihrer LV-Hülle (${teil})`;
      return { ...aus, titel: `Gemessene Projekte bleiben in ihrer LV-Hülle (${teil})`, ruhigText: `${satz} — ${ohneAusserhalb}` };
    }
    return huelle > 0 || ausserhalb === 0 ? aus : { ...aus, titel: `${b.titel} — LV-Hülle: ${teil}` };
  } catch { return b; }
}
