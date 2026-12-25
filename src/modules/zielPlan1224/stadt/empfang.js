// ZIEL → PLAN DANS LA VILLE · L'OREILLE (ZWILLING-SMART-4, 25.12.2026, clé zwilling:drei_plaene_stadt_1225).
import { vonDerSeite } from "../../planspielFassung/geste/vertrag.js";
import { darfPlanspiel } from "../../planspielFassung/rechte/planspielRechte.js";
import { ART, KANAL, MARKE, RUF, dreiStadtAn } from "./schalter.js";

/** `dossier: true` dans la demande : la page s'ouvre sur le dossier en main (zwilling:dossier_1225) ; sans lui, c'est une nouvelle Baustelle, quel que soit le dossier.
 *  L'oreille : pose la marque (sans elle la page n'a pas de bouton), n'écoute que la page de la ville. Rend la fonction qui arrête. */
export function dreiPlaeneAnschliessen(auf, { fenster = window, darf = () => darfPlanspiel("lesen"), an = dreiStadtAn } = {}) {
  let sp = null; try { sp = fenster.sessionStorage; } catch { /* sans mémoire : pas de bouton */ }
  const hoeren = (e) => { const d = e.data; if (d && d.kanal === KANAL && d.art === ART && vonDerSeite(e, fenster) && an() && darf() === true) auf(d.dossier === true); };
  //  le but dit dans la ville (satz.js) : `auf(false, ziel)` rend "auf" ou "wartet" ; sans le droit, personne ne répond
  const rufen = (e) => { const r = e.detail; if (r && r.ziel && an() && darf() === true) r.stand = auf(false, r.ziel) || "auf"; }; fenster.addEventListener(RUF, rufen);
  fenster.addEventListener("message", hoeren); try { if (sp) { if (an() && darf() === true) sp.setItem(MARKE, "1"); else sp.removeItem(MARKE); } } catch { /* rien */ }
  return () => { fenster.removeEventListener(RUF, rufen); fenster.removeEventListener("message", hoeren); try { if (sp) sp.removeItem(MARKE); } catch { /* rien */ } };
}
