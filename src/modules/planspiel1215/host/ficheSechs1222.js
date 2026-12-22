// ============================================================
//  C2-KONZEPT · 22.12.2026 — l'hôte des six gestes de la fiche (clé planspiel:fiche_sechs_gesten_1222, livrée AUS).
//  Fiche : docs/schalter/planspiel-fiche-sechs-gesten-1222.md. « Was wäre, wenn? » ouvre LA simulation unique de la ville
//  (host/wennEins1222.js) avec l'événement déjà choisi ; « Frage an Josan » ouvre le vrai assistant, la phrase écrite, non envoyée ;
//  le bouton de retour (host/rueckweg1222.js) ramène à l'objet. Rien n'est écrit.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { adresseBauen } from "../../../lib/navigation/adresse.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { startFrageLegen } from "../../assistent/startFrage.js";

export const FICHE_SECHS_SCHALTER = "planspiel:fiche_sechs_gesten_1222";
export const ficheSechsAn = (an = schalterAn) => { try { return an(FICHE_SECHS_SCHALTER) === true; } catch { return false; } };
/** Ce que la fiche permet à ce profil ; AUS : null (la fiche d'hier). */
export const sechsFuer = (rechte, an = schalterAn) => (ficheSechsAn(an) ? Object.freeze({ verlauf: Array.isArray(rechte) && rechte.includes("verlauf"), josan: Array.isArray(rechte) && rechte.includes("assistent") }) : null);

/** Une fiche posée sans modèle d'hôte (Autopilot, Uploads) : les mêmes droits, lus du profil de la ville. AUS : null. */
export function sechsHier(f = typeof window !== "undefined" ? window : null, an = schalterAn) { try { return ficheSechsAn(an) ? sechsFuer(ansichtenVon((f && f.PL_APP && f.PL_APP._profil) || "") || [], an) : null; } catch { return null; } }

const fensterStd = () => (typeof window !== "undefined" ? window : null);
const simVon = (f) => (f && f.PL_APP && f.PL_APP.wennSim && f.PL_APP.wennSim.liste ? f.PL_APP.wennSim : null);   // `liste` = l'entrée unique (WENN-EINS)
export const wennAn = (f = fensterStd()) => !!simVon(f);
/** Ferme le bâtiment et ouvre la simulation, `wunsch` = { frage, ref, name, montag } choisi d'avance. → true si elle s'ouvre. */
export function wennZum(wunsch, f = fensterStd()) {
  const W = simVon(f); if (!W || !f.PL || typeof f.PL.ruf !== "function") return false;
  W.montieren(null); W.merk.wunsch = wunsch; if (wunsch.montag) W.merk.montag = wunsch.montag;
  if (f.PL_SEITE && f.PL_SEITE.innenZu) f.PL_SEITE.innenZu();
  f.PL.ruf("frage", "wenn"); return true;
}
/** Le vœu devient l'événement de la simulation, une fois la semaine lue : par id, sinon par nom ; introuvable : la question seule, et on le dit. */
export function wunschEinloesen(merk, b, { auswahl, ereignis }) {
  const w = merk && merk.wunsch; if (!w || !b || !b.gelesen) return false;
  merk.wunsch = null; merk.frage = w.frage; merk.hinweis = null; merk.ergebnis = null; merk.ereignisse = [];
  if (w.ref == null) return true;
  const l = auswahl(b, w.frage), x = l.eintraege.find((e) => String(e.id) === String(w.ref)) || (w.name ? l.eintraege.filter((e) => e.name === w.name).length === 1 && l.eintraege.find((e) => e.name === w.name) : null);
  if (x) merk.ereignisse = [ereignis(w.frage, x.id)]; else merk.hinweis = l.gelesen ? `${w.name || "Dieser Eintrag"} kommt in dieser Woche ab jetzt nicht mehr vor. Wähle hier etwas anderes.` : l.grund;
  return true;
}
/** Ouvre l'assistant avec la phrase ; `oeffnen` = host/rueckweg1222.js#schirmOeffnen (le retour rend l'objet). */
export function josanZum(text, oeffnen) {
  if (!startFrageLegen(text)) return false;
  if (oeffnen(adresseBauen({ view: "assistent" }))) return true;
  startFrageLegen(""); return false;
}
