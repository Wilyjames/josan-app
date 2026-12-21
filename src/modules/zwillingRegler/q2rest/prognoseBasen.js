// ============================================================
//  V2 · PROGNOSE GEGEN IST, DEUX BASES (compte 3, 20.12.2026, lot concept:v2_prognose_ist_1220) — concept 2.4 (l. 169) :
//  « Comparer séparément à un planning relu plus tard et à l'exécution documentée. Indiquer lequel est disponible. »
//  La carte d'hier (PrognoseIstKarte, clé n3:q2_reste_1213) compare la prévision gardée au plan RELU aujourd'hui, et à rien d'autre.
//  Ce fichier (PUR) met chaque semaine close en deux comparaisons SÉPARÉES par le moteur v2/bildschirme/bildschirme.js#prognoseGegenIst :
//    · « gegen den später gelesenen Plan » = l'Ist déjà calculé par la carte (prognoseIst.js) ;
//    · « gegen die dokumentierte Ausführung » = une lecture fournie par l'hôte (`ausfuehrung(art, montag)` → nombre | null) ;
//      AUCUNE lecture de l'exécution documentée n'existe à cet endroit aujourd'hui → « nicht gelesen », jamais 0, jamais le plan.
//  Valeurs : la lacune prévue (Schichten) pour la Deckung, les personnes sûrement absentes pour les Abwesenheiten (aucune heure inventée).
//  Clé concept:v2_prognose_ist_1220, livrée AUS, ET concept:v2_echte_daten_1217 AN. Fiche : docs/schalter/concept-v2-prognose-ist-1220.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../v2/anschluss/schalter.js";
import { prognoseGegenIst as zweiBasen, NICHT_GELESEN } from "../../v2/bildschirme/bildschirme.js";
import { PI_ARTEN, KEINE_PROGNOSE, VERGLICHEN } from "./prognoseIst.js";

export const PROGNOSE_IST_SCHALTER = "concept:v2_prognose_ist_1220";
/** Seul « an » allume, et seulement avec les données réelles (concept:v2_echte_daten_1217 AN). */
export const prognoseBasenAn = () => { try { return schalterAn(PROGNOSE_IST_SCHALTER) === true && v2EchteDatenAn() === true; } catch { return false; } };

export const BASEN_TEXT = Object.freeze({
  titel: "Zwei Vergleichsbasen",
  satz: "Die gespeicherte Prognose wird getrennt verglichen: mit dem später gelesenen Plan und mit der dokumentierten Ausführung. Beide Vergleiche werden nie zusammengezählt.",
  keine: "Noch keine Woche mit gespeicherter Prognose zum Vergleichen.",
  nicht_gelesen: "Prognose gegen Ist nicht gelesen",
  art: { abdeckung: "Deckung (Lücke in Schichten)", abwesenheit: "Abwesenheiten (sicher abwesende Personen)" },
});
const EINHEIT = Object.freeze({ abdeckung: "Schichten", abwesenheit: "Personen" });
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** La valeur comparée d'une semaine : prévision gardée / Ist du plan relu (même grandeur, même unité). */
const wertPrognose = (art, w) => (art === "abdeckung" ? zahl(w && w.defizit) : zahl(w && w.sicher && w.sicher.personen));

/**
 * @param v            le résultat de prognoseGegenIst de la carte (prognoseIst.js) : { stand, wochen:[{ montag, kw, arten }] } | { fehler } | null | undefined
 * @param ausfuehrung  (art, montag) → nombre (valeur documentée dans la même unité) | null (non lue) ; absent → rien n'est lu
 * @returns { stand, arten: [{ art, titel, wochen: [{ kw, montag, verfuegbar:[key], text, vergleiche:[{ key, titel, stand, text }] }] }], text }
 */
export function basenSicht(v, { ausfuehrung = null } = {}) {
  if (!v || typeof v !== "object" || v.fehler || !Array.isArray(v.wochen)) return { stand: NICHT_GELESEN, arten: [], text: BASEN_TEXT.nicht_gelesen };
  const arten = PI_ARTEN.map((art) => {
    const wochen = [];
    for (const w of v.wochen) {
      const e = w && w.arten && w.arten[art];
      if (!e || e.stand === KEINE_PROGNOSE) continue;   // pas de prévision gardée : la carte d'hier le dit déjà, rien à comparer
      const p = wertPrognose(art, e.prognose);
      const planWert = e.stand === VERGLICHEN ? wertPrognose(art, e.ist) : null;
      let ausWert = null;
      if (typeof ausfuehrung === "function") { try { ausWert = zahl(ausfuehrung(art, w.montag)); } catch { ausWert = null; } }
      const r = zweiBasen({
        prognose: p == null ? null : { stunden: p },
        plan: { stunden: planWert, gelesen: e.stand === VERGLICHEN && planWert != null },
        ausfuehrung: { stunden: ausWert, gelesen: ausWert != null },
        abgeschlossen: true, einheit: EINHEIT[art],
      });
      wochen.push({ kw: w.kw, montag: w.montag, verfuegbar: r.verfuegbar, text: r.text,
        vergleiche: r.vergleiche.map((x) => ({ key: x.key, titel: x.titel, stand: x.stand, text: x.text })) });
    }
    return { art, titel: BASEN_TEXT.art[art], wochen };
  });
  return { stand: "gelesen", arten, text: arten.some((a) => a.wochen.length) ? BASEN_TEXT.satz : BASEN_TEXT.keine };
}
