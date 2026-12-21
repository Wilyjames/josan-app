// ============================================================
//  P-V2-DOSSIER-INNEN · 21.12.2026 (lot L4 de la carte PLANSPIEL-CARTE-CONCEPT-1221, ordre n°138) — le dossier V2 DANS le
//  Planspiel. Clé planspiel:v2_dossier_innen_1221, livrée AUS.
//   · AUS : rien n'est chargé, aucune porte, aucun niveau ; l'hôte (innenMotor.jsx) rend exactement ce qu'il rendait.
//   · AN : dans l'intérieur de « Netz der Abläufe » (et des autres lieux du Zwilling) et de chaque Ablauf, la barre porte un
//     bouton « Dossier » ; il ouvre un niveau de plus dans la pile (« Stadt › … › Dossier ») qui MONTE les écrans V2 qui
//     existent déjà ailleurs (Mein Zwilling, Zwilling-Steuerung) : aucun n'est réécrit, chacun garde SA clé, SES droits,
//     SES lectures et SES portes de gestes (aucune écriture nouvelle).
//  Ce fichier est PUR : la clé, la liste des parties (une par écran monté, avec les sections du concept qu'il porte) et l'état
//  des clés de chaque partie, lu sur la carte (`an`). Une partie dont une clé de lecture est AUS n'est pas montée : la vue dit
//  « Ausgeschaltet … nichts gelesen » — jamais une donnée inventée.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_DOSSIER_INNEN_SCHALTER = "planspiel:v2_dossier_innen_1221";
/** Le niveau ouvert par le bouton (onZiel) et le domaine de sa vue (innenAnsichten : jamais dans la table de la ville). */
export const DOSSIER_ZIEL = "v2dossier";
export const DOSSIER_DOMAENE = "v2dossier";
/** Les intérieurs dont la barre porte le bouton « Dossier » : les lieux du Zwilling (dont « Netz der Abläufe ») et chaque Ablauf. */
export const DOSSIER_TUER_DOMAENEN = Object.freeze(["zwilling", "ablauf"]);
export const DOSSIER_TITEL = "Dossier";

const sicher = (an, k) => { try { return an(k) === true; } catch { return false; } };
export const dossierInnenAn = (an = schalterAn) => sicher(an || schalterAn, V2_DOSSIER_INNEN_SCHALTER);

/**
 * Les parties du niveau, dans l'ordre de lecture. `id` = l'écran monté (DossierInnen1221.jsx#MONTAGE) ; `paragraphen` = les
 * sections du concept V2 qu'il porte ; `pflicht` = les clés sans lesquelles l'écran ne lit rien (AUS → pas monté) ; `dazu` =
 * les clés qui ajoutent une ligne à l'écran (dites, non exigées) ; `woSonst` = où le même écran est déjà dans l'app.
 */
export const TEILE = Object.freeze([
  Object.freeze({ id: "dossier", titel: "Ein Fall, zwei Baustellen", paragraphen: ["5.4", "19.3"],
    satz: "Dieselbe Woche für Leitung und Disposition: wer auf zwei Baustellen eingeplant ist, was eine Verstärkung oder ein Tausch ändert und was noch zu bestätigen ist. Eine Kopie behält ihre eigene Kennung und zeigt, woher sie stammt.",
    pflicht: ["concept:v2_ecran_dossier_1217"], dazu: ["concept:v2_echte_daten_1217"], woSonst: "Mein Zwilling › Lage › Dossier" }),
  Object.freeze({ id: "entscheidung", titel: "Entscheidung anlegen", paragraphen: ["14.1"],
    satz: "Ein Dossier je Entscheidung: Gegenstand, zwei bis drei Möglichkeiten, Vorprüfung, dann die Entscheidung mit Grund. Jeder Schritt geht durch die bestehende Tür der App.",
    pflicht: ["concept:v2_entscheidung_anlegen_1219", "concept:v2_dossier_1218"], dazu: ["concept:v2_dossier_folge_1220", "concept:v2_dossier_wirkung_felder_1220", "concept:v2_gesten_natur_1220", "concept:v2_dossier_mehrere_auftraege_1220"], woSonst: "Mein Zwilling › Entscheidung" }),
  Object.freeze({ id: "ausfuehrung", titel: "Ausführung und Lebenszyklus", paragraphen: ["14.2", "14.4", "19.3"],
    satz: "Was beschlossen wurde, was wirklich ausgeführt ist und wo jedes Dossier im Lebenszyklus steht. Ein Auftrag, der nur zum Teil durchging, wird ausdrücklich wieder aufgenommen oder korrigiert.",
    pflicht: ["concept:v2_ausfuehrung_1218", "concept:v2_dossier_1218"], dazu: ["concept:v2_dossier_phasen_1220", "concept:v2_wiederaufnahme_1220", "concept:v2_storno_bedingungen_1220", "concept:v2_ausfuehrung_bleibt_1220"], woSonst: "Mein Zwilling › Ausführung" }),
  Object.freeze({ id: "krise", titel: "Chronik und Verantwortliche", paragraphen: ["9.5", "11.1"],
    satz: "Die Chronik einer Entscheidung, Minute für Minute, und für jedes Ergebnis genau eine verantwortliche Stelle mit ihrer Bestätigung.",
    pflicht: ["concept:v2_ecran_krise_1217"], dazu: ["concept:v2_bestaetigung_verantwortlich_1219", "concept:v2_inverse_1219"], woSonst: "Zwilling-Steuerung › Szenarien" }),
  Object.freeze({ id: "signale", titel: "Ein Dossier je Vorfall", paragraphen: ["12.2"],
    satz: "Je Baustelle die Signale der Woche: ein Dossier je Vorfall, und eine vorgeschlagene Zuordnung wird erst nach „Zuordnung bestätigen“ übernommen.",
    pflicht: ["concept:v2_echte_daten_1217"], dazu: ["concept:v2_zuordnung_bestaetigen_1220", "concept:v2_dossier_akte_1220", "concept:v2_dossier_vier_sichten_1220"], woSonst: "Mein Zwilling › Wochenplan (V2) › Signale" }),
  Object.freeze({ id: "selbst", titel: "Selbst-Fälle", paragraphen: ["14.7"],
    satz: "Was der Zwilling selbst getan hat, je Bereich: die Handlung und, getrennt davon, das Ergebnis mit seinem Nachweis.",
    pflicht: ["concept:v2_ecran_selbst_1217"], dazu: ["concept:v2_selbst_faelle_liste_1220", "concept:v2_geste_nachweis_1220"], woSonst: "Zwilling-Steuerung › Autonomie" }),
]);

/** Les sections du concept que le niveau porte (9 : le lot L4). */
export const PARAGRAPHEN = Object.freeze([...new Set(TEILE.flatMap((t) => t.paragraphen))].sort((a, b) => {
  const [a1, a2] = a.split(".").map(Number), [b1, b2] = b.split(".").map(Number); return a1 - b1 || a2 - b2;
}));

/**
 * Le modèle du niveau : { titel, teile: [{ …partie, schalter: [{ name, an, pflicht }], bereit }] }. `bereit` = toutes les
 * clés `pflicht` AN (sinon l'écran n'est pas monté). Lu sur la carte à l'ouverture ; rien d'autre n'est lu ici.
 */
export function dossierModell({ an = schalterAn } = {}) {
  const k = an || schalterAn;
  return {
    titel: DOSSIER_TITEL,
    teile: TEILE.map((t) => {
      const schalter = [...t.pflicht.map((n) => ({ name: n, an: sicher(k, n), pflicht: true })), ...t.dazu.map((n) => ({ name: n, an: sicher(k, n), pflicht: false }))];
      return { ...t, schalter, bereit: schalter.filter((s) => s.pflicht).every((s) => s.an) };
    }),
  };
}

/** Ce que l'hôte rend pour le niveau : la clé AUS → « aus » (rien lu) ; AN → la vue du dossier. */
export function dossierLesen({ an = schalterAn } = {}) {
  if (!dossierInnenAn(an)) return { art: "aus", domaene: DOSSIER_DOMAENE };
  return { art: "innen", domaene: DOSSIER_DOMAENE, modell: dossierModell({ an }) };
}
