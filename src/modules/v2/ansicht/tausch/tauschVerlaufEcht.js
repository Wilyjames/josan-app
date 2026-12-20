// ============================================================
//  V2 · ANSICHT · tausch/tauschVerlaufEcht.js (compte 3, 20.12.2026, concept §4.1 l.250, « Planning ») — L'ÉCHANGE EN QUATRE ÉTATS
//  sur les vraies demandes : accord · inscription au plan · confirmation au salarié · résultat. Moteur : ausfuehrung/tauschVerlauf.js
//  (inchangé, 4 étapes, aucune sautée). Lecteur : tauschEcht.js (inchangé, demandes `antraege` déjà déposées dans appStand).
//  Clé `concept:v2_tausch_verlauf_1220`, livrée AUS ; agit seulement avec concept:v2_tausch_echt_1219 ET concept:v2_echte_daten_1217 AN.
//  Ce que l'app écrit : `genehmigt` = accord, `umgesetzt` = inscrit au plan (antraege/logic.js:82, cité sans importer ce fichier, dont
//  le graphe tire la paie). Aucune trace de la confirmation envoyée aux salariés ni du résultat réel n'est déposée dans appStand :
//  ces deux étapes se lisent « nicht gelesen » quand l'inscription est faite, « offen » avant (une confirmation ne précède jamais
//  l'inscription). Jamais un faux « bestätigt », jamais 0. AUS : `{ aus: true }`, rien lu. PUR hors lecture d'appStand.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { tauschEchtLesen, darfTausch } from "./tauschEcht.js";
import { tauschVerlauf, TAUSCH_SCHRITTE } from "../../ausfuehrung/tauschVerlauf.js";

export const V2_TAUSCH_VERLAUF = "concept:v2_tausch_verlauf_1220";
export const tauschVerlaufAn = () => { try { return schalterAn(V2_TAUSCH_VERLAUF) === true; } catch { return false; } };

export const SCHRITT_NAME = Object.freeze({
  zustimmung: "Zustimmung", eingetragen: "Im Plan", bestaetigt: "Bestätigung an die Mitarbeiter", ergebnis: "Ergebnis",
});
export const NICHT_GELESEN_SCHRITT = "nicht gelesen";

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Les quatre états d'un échange accepté. `imPlan` = statut « umgesetzt ». → [{ schritt, name, stand: "erreicht"|"offen"|"nicht gelesen", text }] */
export function vierStaende(imPlan) {
  const v = tauschVerlauf({ akzeptiert: true, imPlan: imPlan === true });
  const hinten = imPlan === true ? NICHT_GELESEN_SCHRITT : "offen";
  return TAUSCH_SCHRITTE.map((schritt) => {
    const stand = v.erreicht.includes(schritt) ? "erreicht" : (schritt === "bestaetigt" || schritt === "ergebnis") ? hinten : "offen";
    return { schritt, name: SCHRITT_NAME[schritt], stand, text: `${SCHRITT_NAME[schritt]}: ${stand === "erreicht" ? "erreicht" : stand}` };
  });
}

/** Le profil du compte connecté : le premier de ses profils qui a le droit (DETAIL.personal) ; sinon `""` (rien n'est lu). */
export function profilAusAkteur(ich) {
  let a = ich;
  if (a === undefined) { try { a = verlaufAkteur(); } catch { a = null; } }
  if (typeof a === "string" || a == null) a = a ? { drole: a } : null;
  const l = a ? (Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : []) : [];
  return l.map((d) => txt(d)).find((d) => darfTausch(d)) || "";
}

/** → { aus: true } | { aus: false, recht: false } | { aus: false, recht: true, gelesen: false, text } | { …, gelesen: true, text, zeilen: [{ tag, stand, abschluss, text, schritte }] } */
export function tauschVerlaufLesen({ profil = "", stand = undefined } = {}) {
  if (!tauschVerlaufAn()) return { aus: true };
  const r = tauschEchtLesen({ profil, stand });
  if (r.aus) return { aus: true };
  if (!r.recht) return { aus: false, recht: false };
  if (!r.gelesen) return r;
  return { ...r, zeilen: r.zeilen.map((z) => ({ ...z, schritte: vierStaende(z.abschluss === true) })) };
}
