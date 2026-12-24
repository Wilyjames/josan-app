// ============================================================
//  Z1 · V394 (13.12.2026) — les MOTS et les SEUILS de la clé zwilling:verlauf_ehrlich_1213 (voir verlaufEhrlich.js).
//  Fichier PUR, sans aucun import : le jumeau (Worker) et les calculs purs peuvent le lire. Il ne lit pas la clé.
// ============================================================
export const VERLAUF_EHRLICH_SCHALTER = "zwilling:verlauf_ehrlich_1213";

// 24.12.2026, ordre du Chef : plus aucun minimum. Une prévision se montre dès la première donnée ; les textes disent sur quoi elle repose.
// ① MATÉRIEL — combien de Baustellen semblables avant de proposer une quantité (avant : trois).
export const MATERIAL_MINDEST = 1;

// ② NETZ — le rejeu des 4 dernières semaines : sous une semaine couverte, l'écran dit que l'extrait est court (avant : sous deux).
export const NETZ_MINDEST_WOCHEN = 1;

const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** ① Le texte quand l'historique du matériel ne suffit pas. faelle : la plus grande base trouvée pour un article. */
export function materialVerlaufText({ faelle = 0, ohnePrognose = 0, mitPrognose = 0, mindest = MATERIAL_MINDEST } = {}) {
  if (!(faelle > 0)) return "Noch kein Verlauf: diese Baustelle wurde noch nie mit Material geplant — keine Prognose.";
  if (!mitPrognose) return `Noch zu wenig Verlauf: ${plural(faelle, "ähnliche Baustelle", "ähnliche Baustellen")} – Prognose ab ${mindest}.`;
  return `${plural(ohnePrognose, "Artikel", "Artikel")} ohne Prognose: noch zu wenig Verlauf (unter ${mindest} ähnlichen Baustellen).`;
}

const TT_MM = (tag) => (typeof tag === "string" && /^\d{4}-\d{2}-\d{2}$/.test(tag) ? `${tag.slice(8, 10)}.${tag.slice(5, 7)}.` : "");

/**
 * ② La couverture du Verlauf (verlaufAbdeckung de reglerSimulation.js) en mots.
 *  → { text, warnung, kein, zuWenig } | null (pas de couverture lisible : l'écran garde ce qu'il dit déjà).
 */
export function netzAbdeckungText(ab, { mindest = NETZ_MINDEST_WOCHEN } = {}) {
  if (!ab || !(ab.fenster > 0)) return null;
  const von = `${ab.fenster} Wochen`;
  if (ab.kein) return { kein: true, zuWenig: true, text: `Verlauf: 0 von ${von}`,
    warnung: "Noch kein Verlauf: in diesem Zeitraum ist nichts geschehen, das sich nachspielen ließe — kein belastbares Ergebnis." };
  const seit = ab.beginn ? ` (seit ${TT_MM(ab.beginn)})` : "";
  const text = ab.wochen >= 1 ? `Verlauf: ${ab.wochen} von ${von}${seit}` : `Verlauf: ${plural(ab.tage, "Tag", "Tage")} von ${von}${seit}`;
  const zuWenig = ab.wochen < mindest;
  return { kein: false, zuWenig, text,
    warnung: zuWenig ? `Der Verlauf umfasst erst ${ab.wochen >= 1 ? plural(ab.wochen, "Woche", "Wochen") : plural(ab.tage, "Tag", "Tage")}. Das Ergebnis zeigt nur diesen kurzen Ausschnitt.` : "" };
}

/** ② « Simuliert: vier Wochen nachgespielt » ne doit pas mentir quand le Verlauf en couvre moins. */
export function nachgespieltText(ab) {
  if (!ab || !(ab.fenster > 0) || ab.kein || ab.wochen >= ab.fenster) return null;
  return ab.wochen >= 1 ? `${ab.wochen} von ${ab.fenster} Wochen nachgespielt` : `${plural(ab.tage, "Tag", "Tage")} von ${ab.fenster} Wochen nachgespielt`;
}

// ③ WIRTSCHAFT — la Prognose d'une Baustelle projette le RYTHME couru (Kosten et Erlöse par jour) sur les jours restants.
//  Dès le premier jour couru (avant : quatorze jours). Sans aucun jour couru il n'y a pas de rythme : on le dit.
export const WIRTSCHAFT_MINDEST_TAGE = 1;
export function wirtschaftVerlaufText(tage, mindest = WIRTSCHAFT_MINDEST_TAGE) {
  return `Noch zu wenig Verlauf: ${plural(Math.max(0, tage || 0), "Tag", "Tage")} gelaufen – Prognose ab ${plural(mindest, "Tag", "Tagen")}.`;
}

// PROJEKTE — le Tracker projette la consommation mensuelle (quantités des LN payés ÷ mois depuis le Projektbeginn) en
//  « Reichweite », « Erschöpft voraussichtlich » et « NT-Bedarf bis Projektende ». Dès le premier LN payé et daté
//  (avant : trois). Sans aucun LN payé il n'y a pas de rythme : pas de date, on le dit.
//  (Le NT-Vorschlag tiré du seuil d'alarme — Rest ≤ Alarm — ne dépend d'aucun historique : il reste.)
export const PROJEKT_MINDEST_LN = 1;
export function projektVerlaufText(n, mindest = PROJEKT_MINDEST_LN) {
  if (!(n > 0)) return "Noch kein Verlauf: kein bezahlter LN mit Datum – keine Prognose für Reichweite und Nachtrag-Bedarf.";
  return `Noch zu wenig Verlauf: ${plural(n, "bezahlter LN", "bezahlte LN")} – Prognose für Reichweite und Nachtrag-Bedarf ab ${mindest}.`;
}
