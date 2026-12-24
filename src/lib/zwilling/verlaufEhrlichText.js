// ============================================================
//  Z1 · V394 (13.12.2026) — les MOTS et les SEUILS de la clé zwilling:verlauf_ehrlich_1213 (voir verlaufEhrlich.js).
//  Fichier PUR, sans aucun import : le jumeau (Worker) et les calculs purs peuvent le lire. Il ne lit pas la clé.
// ============================================================
export const VERLAUF_EHRLICH_SCHALTER = "zwilling:verlauf_ehrlich_1213";

// ORDRE DU CHEF, 24.12.2026 : aucun nombre minimal inventé. ①, ③ et PROJEKTE montrent la prévision dès la première valeur (hier : 3 Baustellen, 14 jours,
//  3 LN) et disent sur combien elle repose. Sans aucune valeur : pas de prévision, et l'écran le dit.
// ② NETZ — le rejeu des 4 dernières semaines. En dessous de DEUX semaines couvertes, chaque jour ouvré n'a été vu qu'une
//  fois et une Frist de quelques Werktage n'a pas eu le temps d'aller jusqu'à l'échéance ET à la relance : le résultat est
//  dit, mais signalé comme trop mince.
export const NETZ_MINDEST_WOCHEN = 2;

const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** ① MATÉRIEL : la base (« Ø aus n ähnlichen Baustellen ») est écrite sur chaque proposition ; ici, le texte quand aucune Baustelle semblable n'est connue. */
export const materialVerlaufText = () => "Noch kein Verlauf: diese Baustelle wurde noch nie mit Material geplant — keine Prognose.";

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
    warnung: zuWenig ? `Noch zu wenig Verlauf: ${ab.wochen >= 1 ? plural(ab.wochen, "Woche", "Wochen") : plural(ab.tage, "Tag", "Tage")} – ein belastbarer Test braucht mindestens ${mindest} Wochen. Das Ergebnis zeigt nur diesen kurzen Ausschnitt.` : "" };
}

/** ② « Simuliert: vier Wochen nachgespielt » ne doit pas mentir quand le Verlauf en couvre moins. */
export function nachgespieltText(ab) {
  if (!ab || !(ab.fenster > 0) || ab.kein || ab.wochen >= ab.fenster) return null;
  return ab.wochen >= 1 ? `${ab.wochen} von ${ab.fenster} Wochen nachgespielt` : `${plural(ab.tage, "Tag", "Tage")} von ${ab.fenster} Wochen nachgespielt`;
}

// ③ WIRTSCHAFT — la Prognose d'une Baustelle projette le rythme couru (Kosten et Erlöse par jour) sur les jours restants, dès le premier jour.
//  WIRTSCHAFT_SIGNAL_TAGE : la couleur et la cloche (« Prognose fällt auf … ») ne suivent la Prognose qu'à partir de 14 jours, comme hier : montrer un
//  chiffre et alerter quelqu'un sont deux choses.
export const WIRTSCHAFT_SIGNAL_TAGE = 14;
export const WIRTSCHAFT_OHNE_TAG = "Noch kein Verlauf: noch kein Tag gelaufen – keine Prognose.";
export const wirtschaftBasisText = (tage) => `aus ${plural(tage, "gelaufenem Tag", "gelaufenen Tagen")}`;

// PROJEKTE — « Reichweite », « Erschöpft voraussichtlich » et « NT-Bedarf » viennent des LN payés datés.
export const PROJEKT_OHNE_LN = "Noch kein Verlauf: kein bezahlter LN mit Datum – keine Prognose für Reichweite und Nachtrag-Bedarf.";
export const projektBasisText = (n) => `Prognose für Reichweite und Nachtrag-Bedarf aus ${plural(n, "bezahltem LN", "bezahlten LN")}.`;
