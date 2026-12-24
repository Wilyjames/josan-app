// ============================================================
//  V2 · LAGE · fuenfFragen1220.js (C3 ordre n°70, L1, 20.12.2026) — concept 1.1 (l.94-100) : le premier écran aide à
//  répondre à CINQ questions, dans cet ordre. Clé concept:v2_fuenf_fragen_1220 (AUS : rien, à l'octet).
//  Fiche : docs/schalter/concept-v2-fuenf-fragen-1220.md.
//  Les questions et leur ordre viennent de versprechen.js (fuenfFragen, concept:v2_versprechen_1219) ; chaque réponse est tirée
//  de ce que la Lage a DÉJÀ calculé (en-tête lageKopf, liste des Einsätze, volet « Ausgewählte Entscheidung », chaîne des
//  maillons). Rien n'est recalculé ni inventé : une réponse sans donnée lue dit « nicht gelesen » (fuenfFragen).
//  PUR : aucune horloge, aucune écriture, aucun nom, aucun motif d'absence, aucune paie.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js"; import { ohneQuelle } from "../../../../lib/keineQuelle1221.js";   // fix:keine_quelle_1221 (AUS : le texte tel quel)
import { fuenfFragen } from "../../versprechen/versprechen.js";

export const V2_FUENF_FRAGEN = "concept:v2_fuenf_fragen_1220";
export const fuenfFragenAn = () => { try { return schalterAn(V2_FUENF_FRAGEN) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
const LAGE = "Lage";

/**
 * Les réponses de la Lage aux cinq questions.
 * @param o.kopf        résultat de lageKopf (gemessen, satz, zahl, folge)
 * @param o.liste       résultat de einsatzListe (gruppen, gesamt)
 * @param o.glieder     les sept maillons (kette7) : le 2 « Geplant »
 * @param o.hindernis   le volet `entscheidung` du premier Einsatz non prêt (ou null)
 * @param o.gelesen     la Lage est-elle lue (Wochenplan « gelesen » ou copie) ?
 * @returns la liste ORDONNÉE de fuenfFragen (1 → 5)
 */
export function lageFuenfFragen({ kopf = null, liste = null, glieder = [], hindernis = null, gelesen = false, art = null } = {}) {   // C2 22.12 : `art` = auftragArt1222.js#artZeile (clé planspiel:konzept_auftrag_daten_1222) ; absent → le texte d'hier
  const a = {};
  if (gelesen && liste) {
    const g2 = (Array.isArray(glieder) ? glieder : []).find((g) => g && g.nr === 2);
    const geplant = g2 && g2.gemessen ? txt(g2.wert) : "nicht gemessen";
    a.zusichern = { text: ((s) => (typeof art === "string" && art ? `${s}${art}` : ohneQuelle(`${s}Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen`)))(`Geplant: ${geplant} · ${liste.gesamt} ${liste.gesamt === 1 ? "Einsatz" : "Einsätze"} · `), quelle: LAGE };
    const teile = (Array.isArray(liste.gruppen) ? liste.gruppen : []).filter((g) => g.gemessen !== false).map((g) => `${g.eintraege.length} ${txt(g.text)}`);
    if (teile.length) a.zusammen = { text: `Einsätze: ${teile.join(" · ")}`, quelle: LAGE };
    a.hindernis = hindernis
      ? { text: [`Baustelle ${txt(hindernis.ort)}`, txt(hindernis.zeit), hindernis.rolleTitel ? `${hindernis.rolleTitel}: ${txt(hindernis.rolle)}` : `Offene Rolle: ${txt(hindernis.rolle)}`, txt(hindernis.frist)].filter(Boolean).join(" · "), quelle: LAGE }
      : { text: "Kein Hindernis in diesem Umfang", quelle: LAGE };
  }
  if (kopf && kopf.gemessen) a.ergebnis = { text: [txt(kopf.satz), txt(kopf.zahl), txt(kopf.folge)].filter(Boolean).join(" · "), quelle: LAGE };
  // 4 « Was ändert jede Option ? » : les variantes ne sont calculées que dans le dossier — LAGE KLAR 23.12 : dire où, pas « nicht gelesen ».
  if (gelesen && liste) a.optionen = { text: "Wird gerechnet, sobald du unten bei einem Einsatz „Varianten öffnen“ wählst.", quelle: LAGE };
  return fuenfFragen(a);
}

/** Le premier Einsatz non prêt, dans l'ordre affiché des groupes (le plus grave d'abord), sinon null. */
export function erstesHindernis(liste) {
  for (const g of liste && Array.isArray(liste.gruppen) ? liste.gruppen : []) {
    if (g.key === "bereit") continue;
    if (g.eintraege && g.eintraege.length) return g.eintraege[0];
  }
  return null;
}
