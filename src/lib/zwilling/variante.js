// ============================================================
//  S7 · LA VARIANTE TRACÉE DE « MACHBARKEIT PRÜFEN » (Wortlaut 268, 274).
//
//  Concept concret v1 §1 : « La Geschäftsführung peut enregistrer une
//  variante, demander les informations manquantes ou accepter l'Auftrag sous
//  des conditions explicites. Le plan réel change seulement après la décision
//  autorisée. » Entreprise vivante v1 §8 : « Chacune conserve ses hypothèses,
//  les faits de départ, les règles appliquées et les conséquences calculées.
//  Une simulation ne modifie pas le réel. »
//
//  CE FICHIER EST LÉGER ET PUR. La porte du projet (projekte/repository.js)
//  l'importe : il ne tire donc ni les juges du planning, ni le Material, ni
//  l'Unterkunft dans le morceau du repository. La simulation vit dans
//  `machbarkeit.js`, qui RÉEXPORTE ces fonctions pour ses lecteurs.
//
//  Une variante n'écrit RIEN dans `state:weeks` : elle vit au projet
//  (`varianten`). Qui l'enregistre, quand et pourquoi entrent au Verlauf par
//  la porte ; ici on ne fait que composer l'enregistrement et dire, en une
//  phrase, pourquoi il serait refusé.
// ============================================================
import { clean } from "../format.js";

const text = (v) => String(v == null ? "" : v).trim();
/** Une copie JSON : aucune référence vivante ne quitte la simulation. */
const kopie = (o) => (o == null ? null : JSON.parse(JSON.stringify(o)));

/** Les options du §1. La lettre est celle du concept ; « plan » est la
 *  variante sans option (le tableau tel qu'il est). */
export const OPTIONEN = Object.freeze(["A", "B", "C", "plan"]);

/** Les trois états d'une variante. « verworfen » n'efface rien : la trace de
 *  ce qui a été montré au moment du choix reste lisible. */
export const VARIANTE_STATUS = Object.freeze(["erfasst", "angenommen", "verworfen"]);

/** La phrase du contrat, une fois pour la simulation et pour la variante. */
export const PLAN_UNVERAENDERT = "Der Wochenplan ändert sich erst nach der genehmigten Entscheidung, in einem eigenen Schritt.";

/** Le motif d'un refus, ou `null`. Lu par la porte ET par l'écran : une seule
 *  règle pour les deux côtés. */
export function varianteFehler(v) {
  const x = v && typeof v === "object" ? v : null;
  if (!x) return "Variante fehlt";
  if (!OPTIONEN.includes(text(x.option))) return "Unbekannte Option";
  if (!clean(x.grund)) return "Grund ist Pflicht";
  return null;
}

/** L'acceptation sous conditions EXPLICITES : sans condition écrite, il n'y a
 *  pas d'acceptation conditionnelle — il y aurait une acceptation tout court,
 *  et ce n'est pas ce que le §1 propose. */
export function annahmeFehler({ bedingungen, grund } = {}) {
  const b = (Array.isArray(bedingungen) ? bedingungen : []).map(clean).filter(Boolean);
  if (!b.length) return "Mindestens eine Bedingung ist Pflicht";
  if (!clean(grund)) return "Grund ist Pflicht";
  return null;
}

/** Ce que la variante garde de la simulation : de quoi relire, plus tard, ce
 *  qui a été montré au moment du choix (§8). Aucun objet vivant, aucune
 *  référence au plan. `null` quand il n'y a pas eu de tableau. */
export function varianteSchnappschuss(ergebnis, { option = "plan" } = {}) {
  const e = ergebnis && typeof ergebnis === "object" ? ergebnis : null;
  if (!e || !Array.isArray(e.zeilen) || !e.stand) return null;
  const opt = e.optionen;
  return kopie({
    option,
    gelesenAm: e.stand.gelesenAm,
    zeitraum: e.stand.zeitraum,
    fehlendeQuellen: [...e.stand.fehlendeQuellen],
    grenzen: Array.isArray(e.stand.grenzen) ? [...e.stand.grenzen] : [],
    zeilen: e.zeilen.map((z) => ({ art: z.art, label: z.label || null, status: z.status, text: z.text,
      luecken: Array.isArray(z.luecken) ? [...z.luecken] : [] })),
    option_A: option === "A" && opt ? opt.A.map((l) => ({ iso: l.iso, code: l.code,
      kandidaten: l.kandidaten.map((k) => ({ name: k.name, ursprung: k.ursprung.map((u) => ({
        baustelle: u.baustelle, funktion: u.funktion, einsatzId: u.einsatzId,
        ersatz: u.ersatzAmUrsprung.sicher + u.ersatzAmUrsprung.zuBestaetigen })) })) })) : null,
    option_B: option === "B" && opt ? opt.B.map((b) => ({ code: b.code, schichten: b.schichten,
      preisJeSchicht: b.preisJeSchicht, kosten: b.kosten })) : null,
    option_C: option === "C" && opt && opt.C ? { naechte: [...opt.C.naechte],
      zuBestaetigen: [...opt.C.zuBestaetigen], erloes: opt.C.erloes.wert } : null,
    wirtschaft: e.wirtschaft ? {
      pendeln: e.wirtschaft.spalten.pendeln.ergebnis, unterkunft: e.wirtschaft.spalten.unterkunft.ergebnis,
      preisProNacht: e.wirtschaft.preisProNacht, preisQuelle: e.wirtschaft.preisQuelle,
      entfernungKm: e.wirtschaft.entfernungKm, vorbehalte: [...e.wirtschaft.vorbehalte],
    } : null,
  });
}

/** L'enregistrement d'une variante, tel que la porte le range au projet.
 *  PUR : l'identifiant, l'heure et la personne viennent de l'appelant ;
 *  `anfrage` est le cliché des hypothèses (`anfrageSchnappschuss`, dans
 *  machbarkeit.js). Le statut part à « erfasst » ; l'acceptation est un
 *  SECOND geste. Rend `{ fehler }` quand la variante n'est pas recevable. */
export function varianteBauen({ id, option, grund, ergebnis, anfrage = null, von = null, am }) {
  const fehler = varianteFehler({ option, grund });
  if (fehler) return { fehler };
  const schnapp = varianteSchnappschuss(ergebnis, { option: text(option) });
  if (!schnapp) return { fehler: "Keine Simulation — zuerst „Machbarkeit prüfen“" };
  return {
    variante: {
      id: text(id), option: text(option), grund: clean(grund),
      status: "erfasst", erfasstVon: von, erfasstAm: text(am),
      schnappschuss: schnapp, anfrage: kopie(anfrage),
      bedingungen: [], angenommenVon: null, angenommenAm: null, annahmeGrund: null,
      // La phrase du contrat, gardée AVEC la variante : un lecteur qui l'ouvre
      // dans un an lit aussi que rien n'a été écrit au plan.
      planHinweis: PLAN_UNVERAENDERT,
    },
  };
}

/** L'acceptation sous conditions, appliquée à une variante existante. PUR.
 *  Une variante déjà acceptée ne l'est pas une seconde fois (la première
 *  décision garde ses conditions et son nom), une variante écartée non plus. */
export function varianteAnnehmenAnwenden(variante, { bedingungen, grund, von = null, am } = {}) {
  if (!variante || typeof variante !== "object") return { fehler: "Variante nicht gefunden" };
  if (variante.status === "angenommen") return { fehler: "Diese Variante ist bereits angenommen" };
  if (variante.status === "verworfen") return { fehler: "Diese Variante ist verworfen" };
  const fehler = annahmeFehler({ bedingungen, grund });
  if (fehler) return { fehler };
  return {
    variante: {
      ...variante, status: "angenommen",
      bedingungen: bedingungen.map(clean).filter(Boolean),
      annahmeGrund: clean(grund), angenommenVon: von, angenommenAm: text(am),
    },
  };
}

/** La phrase du Verlauf pour une variante : un affichage, jamais un objet ni
 *  une date ISO (« vorher et nachher sont un affichage »). */
export function varianteText(v) {
  // Une variante absente n'est pas « Variante » : elle n'a pas de phrase.
  if (!v || typeof v !== "object" || !OPTIONEN.includes(text(v.option))) return null;
  const opt = text(v.option);
  return opt === "plan" ? "Variante ohne Option" : `Variante ${opt}`;
}
