// ============================================================
//  V2 · PROPAGATION · signalEintraege.js (lot C2-SIGNALE, compte 2, 19.12) — CONCEPT 12.3, RÈGLES DE NOTIFICATION :
//  LES ENTRÉES DE SIGNAL DEMANDÉES PAR LA VAGUE 1, PRÊTES À BRANCHER DANS signale1216/signalPlan.js.
//
//  Clé concept:v2_signal_eintraege_1219 (AUS). PUR : des données et deux lectures, aucun envoi, aucune écriture.
//  AJOUT SEULEMENT : index.js n'est pas touché (le moteur propagation, aktiviert, rend exactement la même sortie).
//  signalPlan.js (zone du compte 1) est LU, jamais modifié : la forme de chaque entrée est celle de son `T(...)`
//  (typ, name, ablauf, an, kanal, wann, moment, frist, vorher, grund), pour que le compte 1 n'ait qu'un import à poser.
//
//  Règles 12.3 tenues par chaque entrée :
//   1. ce qui a changé (`name`), qui agit (`an`, un PROFIL, jamais une personne), avant quand (`frist`), lieu = le dossier
//      autorisé dans « Mein Zwilling » (`ort`) ;
//   2. une entrée = UN fait ; les informatifs passent en `digest` ou `still`, l'action en `sofort` ;
//   3. l'état du signal reste les quatre marques de benachrichtigung.js (rien ici ne les confond) ;
//   4. `ende` : la réponse utile qui ferme la demande et annule les rappels ;
//   5. aucune entrée n'emprunte la voie prioritaire (alerte grave du terrain) : `vorrang` reste au terrain.
//  Paie : aucune entrée ne vise « lohn », ne lit ni ne nomme la paie. Projekte : aucune entrée ne crée ni n'allume rien.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_SIGNAL_EINTRAEGE_SCHALTER = "concept:v2_signal_eintraege_1219";

/** Vrai seulement si la clé dit « an » (carte fournie, sinon la carte read_from déjà lue). */
export function v2SignalEintraegeAn(karte) {
  try {
    if (karte && typeof karte === "object") return karte[V2_SIGNAL_EINTRAEGE_SCHALTER] === "an";
    return schalterAn(V2_SIGNAL_EINTRAEGE_SCHALTER) === true;
  } catch { return false; }
}

const E = (typ, name, ablauf, an, kanal, wann, rest) => Object.freeze({
  typ, name, ablauf, an: Object.freeze([...an]), kanal, wann, ort: "mein_zwilling", vorher: Object.freeze([]), ...rest,
});

/** Les quatre entrées (ordre : vague 1 lernen, nutzen, ressourcen, puis equipe). Valeurs par défaut posées, source citée. */
export const V2_SIGNAL_EINTRAEGE = Object.freeze([
  E("lektion_revision", "Lektion zur Revision fällig", null, ["einsatzleiter", "statistiker"], "digest",
    "Am Revisionstag der Lektion (12 Wochen nach der Annahme, Europe/Berlin), einmal am Tag gesammelt",
    { moment: { art: "frist" }, frist: { wt: 5 }, ende: "Lektion bestätigt, angepasst oder zurückgezogen",
      ohneAblauf: "Gedächtnis des Zwillings (concept 15.2): die Revision einer Lektion ist kein Schritt im Katalog.",
      schalterQuelle: "concept:v2_gedaechtnis_1216",
      quelle: "reprise/c2-lernen-1219 @ 5923740ce6 (v2/gedaechtnis/voreinstellung.js): Revision +12 Wochen, verantwortlich einsatzleiter",
      grund: "Eine Lektion ohne Revision bleibt stillschweigend gültig: der Einsatzleiter entscheidet, die Statistik liefert die Zahlen; eine Information, kein Notfall." }),
  E("v2_falsch_bereit", "Als bereit gemeldet, war es nicht", "d1_app_dossier#4", ["einsatzleiter", "teamleiter"], "digest",
    "Wenn eine als „bereit“ gemeldete Lage sich als nicht bereit erweist, einmal am Tag gesammelt",
    { moment: { art: "daten" }, frist: { wt: 1 }, ende: "Dossier wieder geöffnet und die Ursache vermerkt",
      schalterQuelle: "concept:v2_messen_1219",
      quelle: "reprise/c2-nutzen-1219 @ ef229142d8 (v2/messen, concept 18.6): Soll 0 falsche „bereit“, GF auf der 3. Stufe",
      grund: "Jede falsche Bereitschaft ist ein Messfehler des Zwillings (Soll 0): Einsatzleitung und Teamleitung öffnen das Dossier wieder; die GF erst auf der 3. Stufe." }),
  E("v2_nachweis_neu_pruefen", "Machbarkeitsnachweis neu prüfen", "d1_app_dossier_abgleich#1", ["einsatzleiter", "teamleiter"], "still",
    "Wenn sich eine Annahme des Machbarkeitsnachweises ändert; 1 Werktag vor der ersten gefährdeten Frist",
    { moment: { art: "vor_frist", werktage: 1, bezug: "erste_gefaehrdete_frist" }, frist: { wt: 1 }, ende: "Nachweis neu gerechnet und bestätigt",
      schalterQuelle: "concept:v2_ressourcen_1219",
      quelle: "reprise/c2-ressourcen-1219 @ bbe5c5d568 (v2/ressourcen, concept 7.8/7.9): Empfänger Teamleiter/Einsatzleiter, Kanal still",
      grund: "Der Nachweis geht an die Disposition (Einsatzleitung trägt den Abgleich), die Teamleitung sieht mit; er steht schon im Bildschirm: ohne Ton, aber mit Frist vor der ersten gefährdeten Schicht." }),
  E("team_posten_ohne_loesung", "Posten ohne Lösung", "d1_app_ersatz_kette#1", ["einsatzleiter"], "sofort",
    "Bei der Feststellung; wieder 2 Werktage vor der Schicht, wenn noch ohne Lösung",
    { moment: { art: "vor_frist", werktage: 2 }, frist: { std: 8 }, ende: "Posten besetzt (Zusage) oder Schicht umgeplant",
      schalterQuelle: "concept:v2_equipe_1219",
      quelle: "reprise/c2-equipe-1219 @ 2a8daad3a8 (v2/personal/teamNachweis.js, concept 7.6/7.7); Rhythmus von schicht_ohne_ersatz",
      grund: "Gleicher Fall wie eine Schicht ohne Ersatz: sofort an die Einsatzleitung, wieder 2 Werktage vorher, die GF auf der 3. Stufe." }),
]);

const PAR_TYP = new Map(V2_SIGNAL_EINTRAEGE.map((e) => [e.typ, e]));

/** Les entrées pour signalPlan.js, clé AN ; AUS (ou carte illisible) → null (= comme aujourd'hui). */
export function v2SignalEintraege(karte) {
  if (!v2SignalEintraegeAn(karte)) return null;
  return V2_SIGNAL_EINTRAEGE;
}

/** Les paliers, même règle que signalPlan.paliersVon (frist en Std. → +0/+4/+8 Std., sinon +0/+1/+3 Werktage : porteur,
 *  Vertretung, GF). Recopiée ici et non importée : signalPlan.js importera ce fichier (BESOIN COMPTE 1), un import en retour
 *  ferait un cycle. Le banc prouve l'égalité avec paliersVon pour chaque entrée. */
function paliersVon(e) {
  if (e.frist && e.frist.std != null) return { einheit: "Std.", stufen: [{ nach: 0, an: "traeger" }, { nach: 4, an: "vertretung" }, { nach: 8, an: "chefin" }] };
  return { einheit: "Werktage", stufen: [{ nach: 0, an: "traeger" }, { nach: 1, an: "vertretung" }, { nach: 3, an: "chefin" }] };
}

/** Une entrée et ses paliers (GF au 3e palier). AUS → null. */
export function v2SignalEintrag(typ, karte) {
  if (!v2SignalEintraegeAn(karte)) return null;
  const e = PAR_TYP.get(typ);
  if (!e) return null;
  const p = paliersVon(e);
  return { ...e, paliers: p, gf: p.stufen.find((s) => s.an === "chefin") || null };
}
