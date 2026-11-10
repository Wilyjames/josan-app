// ============================================================
//  paie A1 (10.11.2026) — LA RECETTE DU LOHN-MONAT, HORS ÉCRAN.
//
//  L'écran Lohn-Monat (LohnBereich.jsx l. 449-455) passe à `berechneLohnMonat`
//  DIX choses : Einsätze, barème, Konfig, Ist, carte des confirmations,
//  catégories payées (SANS le Büro — n°143, paie séparée), carte des
//  Zeitbefunde (Konstat, décompte du Lohn-Manager), Sonderfälle du plancher
//  8 h, AZK-Geld du mois, Ausgleich d'un mois rouvert.
//
//  Le livre « Lohn » de la Dokumentation se disait « calculé EXACTEMENT comme
//  l'écran » et n'en passait que SIX — et ajoutait les jours Büro. Mesuré sur
//  un monde inventé (Teilzeit 80 h, 14,00 €/h) :
//   · octobre, 88 h travaillées : écran 1 120,00 € (8 h d'Aufbau retenues,
//     −112,00 €) — livre 1 232,00 € ;
//   · novembre, 40 h : écran 672,00 € (+112,00 € du compte) — livre 560,00 € ;
//   · un jour Büro validé (8 h × 15,00 €) d'un Mitarbeiter de chantier :
//     écran 120,00 € — livre 240,00 € (le jour compté ici ET à sa paie Büro).
//
//  Cette fonction EST la recette, écrite une fois pour qui n'a pas de hooks :
//  elle prend les LECTURES brutes des magasins et rend `(monat) => res`. Les
//  briques sont celles de l'écran (`kategorienJeMaBauer`, `azkAuszahlungBauer`,
//  `lohnAusgleichBauer`, `lohnMonatArgumente`, `befundKarte`) — aucun calcul ici.
// ============================================================
import { schluesselKarteNormalisieren } from "../../lib/format.js";
import { befundKarte } from "../zeitbefund/leser.js";
import { berechneLohnMonat } from "./logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente, lohnAusgleichBauer } from "./lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "./azkAuszahlungMonat.js";

/** Les magasins que la recette lit — pour que l'appelant sache quoi charger. */
export const LOHN_MONAT_LAGER = Object.freeze({
  ist: "state:ist", anwesen: "state:anwesen", durchfuehrung: "state:durchfuehrung", antraege: "state:antraege",
  conf2: "state:conf2", zeitbefunde: "state:zeitbefunde", azkEinstellungen: "state:azkeinstellungen",
  merk: "state:nachweis", azkKorrekturen: "state:azkkorrektur", abschluesse: "state:monatsabschluss",
});

/** `lager` : { ist, anwesen, durchfuehrung, antraege, conf2, zeitbefunde, verwaltung (uebersicht),
 *  azkEinstellungen, merk, azkKorrekturen, abschluesse, sonderfaelle (carte de sonderfallRepository.alle()) }.
 *  Un magasin non donné reste « non donné » pour la carte des Zeitbefunde (elle le dit, `magazine`). */
export function lohnMonatRechner({ einsaetze = [], sd, konfig, statusMap = null, lager = {} } = {}) {
  const L = lager || {};
  const ist = L.ist || {};
  const befund = befundKarte({ anwesen: L.anwesen ?? null, ist, antraege: L.antraege ?? null, conf: L.conf2 ?? null, zusatz: L.zeitbefunde ?? null,
    durchfuehrung: L.durchfuehrung == null ? null : schluesselKarteNormalisieren(L.durchfuehrung) });
  const sonderfaelle = L.sonderfaelle ?? undefined;
  const kategorienJeMaFuer = kategorienJeMaBauer({ antraege: L.antraege || null, verwaltung: L.verwaltung || null, sd, einsaetze });
  const azkAuszahlungFuer = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist, befund,
    azkEinstellungen: L.azkEinstellungen || [], merk: L.merk || {}, azkKorrekturen: L.azkKorrekturen || [] });
  const altQuellen = { antraege: L.antraege || null, verwaltung: L.verwaltung || null, ...azkAuszahlungFuer.quellen };
  const ausgleichFuer = lohnAusgleichBauer({ abschluesse: L.abschluesse || null, altQuellen, einsaetze, sd, konfig, ist, statusMap,
    kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer });
  const rechne = (monat) => berechneLohnMonat(lohnMonatArgumente({ einsaetze, sd, konfig, ist, monat, statusMap,
    kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer }));
  rechne.befund = befund;
  return rechne;
}
