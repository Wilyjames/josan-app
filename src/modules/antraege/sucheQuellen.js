// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L5 — LES SOURCES DE RECHERCHE DES ANTRÄGE
//  (Tausch, Vorschuss : SonstigeAntraegeBereich).
//
//  À la forme de <ModulSuche> (gemeinsam/modulSuche.js). Elles lisent ce que
//  l'écran montre déjà (`antraegeFuer(sa.antraege, drole)`, filtré par les
//  types que le profil voit) : rien de neuf n'est lu, rien n'est écrit.
//  Cible : la carte, même « Bearbeitet » (le <details> s'ouvre).
// ============================================================
import { euro as euroFmt } from "../../lib/format.js";
const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const euro = (n) => (n == null || n === "" || Number.isNaN(+n) ? "" : euroFmt(n));

export const antragSchluessel = (a) => "antrag:" + s(a && a.id);

/**
 * @param antraege  antraegeFuer(...) (déjà réduits au profil)
 * @param typen     les types visibles (ANTRAG_TYP ∩ sichtbarTyp)
 * @param label     { typ(t), status(s), name(a), kollege(a) } — les libellés de l'écran
 * @param oeffnen   (schluessel, antrag) => void
 */
export function antragSuchQuellen({ antraege, typen = [], label = {}, oeffnen, mitBetrag = true } = {}) {   // audit 10.11 Écrans M2 : `mitBetrag` — l'Einsatzleitung ne cherche ni ne lit le montant d'un Vorschuss (G40)
  const L = { typ: (t) => s(t), status: (x) => s(x), name: (a) => s(a.name), kollege: () => "", ...label };
  return liste(typen).map((typ) => ({
    id: typ, titel: L.typ(typ),
    lesen: () => liste(antraege).filter((a) => a && s(a.id) && a.typ === typ),
    felder: (a) => [L.name(a), L.kollege(a), a.grund, L.status(a.status), a.typ === "vorschuss" && mitBetrag ? euro(a.betrag) : "", a.bearbeitungNotiz],
    zeile: (a) => ({ titel: L.name(a), art: L.status(a.status), bezug: [L.kollege(a), a.typ === "vorschuss" && mitBetrag ? euro(a.betrag) : "", s(a.grund)].filter(Boolean).join(" · ") }),
    schluessel: antragSchluessel,
    oeffnen: (a) => { if (oeffnen) oeffnen(antragSchluessel(a), a); },
  }));
}
