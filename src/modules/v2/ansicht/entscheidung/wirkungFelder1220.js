// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN · wirkungFelder1220.js (C3, 20.12.2026, RESTE-CONCEPT 14-05, concept 14.1 « Variantes ») — LES CHAMPS PROPRES
//  de la variante : impact local, impact transversal, réserves. Le concept (14.1) : « Variantes : hypothèses, solutions rejetées et
//  motifs, impacts locaux et transversaux, coûts et réserves ». Hypothèses, solutions rejetées et coûts ont déjà leur champ dans
//  la variante (dossier/entscheidung.js) ; impacts et réserves n'en avaient pas.
//  Clé concept:v2_dossier_wirkung_felder_1220 (AUS) : `wirkungAn` faux → ni champ de saisie, ni texte, `dossierBauen` rend le
//  dossier d'hier (même appel). AUCUNE écriture nouvelle : les trois textes voyagent dans `ergebnis` de la variante (un objet libre
//  du dossier, stocké en jsonb par zwilling_entscheidung_speichern, sans changement du serveur ni migration).
//  Coûts : jamais inventés (« Kosten: nicht gemessen », « Preis nicht festgelegt » : aucun prix n'existe). Texte saisi par le
//  bureau : jamais un identifiant, jamais un montant de paie, jamais un motif d'absence (le serveur refuse déjà ces clés).
//  PUR : aucune lecture, aucune écriture, aucune horloge.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const WIRKUNG_SCHALTER = "concept:v2_dossier_wirkung_felder_1220";
export const wirkungAn = (karte = schalterAn) => { try { return karte(WIRKUNG_SCHALTER) === true; } catch { return false; } };

export const MAX_FELD = 300;
export const FELDER = Object.freeze([
  { key: "lokal", ergebnis: "wirkungLokal", label: "Lokale Auswirkung" },
  { key: "quer", ergebnis: "wirkungQuer", label: "Übergreifende Auswirkung" },
  { key: "reserven", ergebnis: "reserven", label: "Vorbehalte" },
]);
const txt = (v) => (v == null ? "" : String(v)).trim().slice(0, MAX_FELD);

/** Du formulaire (option { lokal, quer, reserven }) au `ergebnis` de la variante : seulement les champs remplis ({} si aucun). */
export function wirkungErgebnis(x) {
  const e = {};
  for (const f of FELDER) { const t = txt(x && x[f.key]); if (t) e[f.ergebnis] = t; }
  return e;
}

/** Ce que dit un dossier stocké d'une option : [{ label, text|null }] — absent = null (l'écran dit « nicht gelesen »). */
export function wirkungLesen(option) {
  const erg = option && option.ergebnis && typeof option.ergebnis === "object" ? option.ergebnis : {};
  return FELDER.map((f) => ({ label: f.label, text: txt(erg[f.ergebnis]) || null }));
}

/** Le texte de coût d'une option : jamais un prix inventé. */
export function kostenText(option) {
  const k = option && option.kosten && typeof option.kosten === "object" ? option.kosten : null;
  return k && Number.isFinite(k.wert) ? "Kosten: Preis nicht festgelegt" : "Kosten: nicht gemessen";
}
