// 25.12.2026 · DER WEG IN DIE STADT UND ZURÜCK (Smart ; Vertrag lib/zwilling/dossier1225.js, Schalter zwilling:dossier_1225) : das Dossier, das mitkam, die Höhe der Seite, das Haus eines Dossiers.
import { dossierLesen } from "../../lib/zwilling/dossierSpeicher1225.js";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { dienstVon } from "../../lib/zwilling/loesen/vertrag.js";
import { dossierAn } from "../planspielFassung/direkt/dossierSchalter.js";
import { flaecheVon, hoeheSetzen } from "../zwillingNeu/mein/rollen.js";
import { HIER } from "./daten/smartDossier.js";

const FRIST = 6000, RUHE = 700, GESTEN = ["wheel", "touchstart", "pointerdown", "keydown"];
/** Das Dossier, mit dem diese Person von Smart in die Stadt gegangen ist ; ein anderes, ein fremdes oder keines : null. */
export function mitgebracht() { const d = dossierAn() ? dossierLesen(werJetzt()) : null; return d && d.zurueck && d.zurueck.view === HIER.view && d.zurueck.reiter === HIER.reiter ? d : null; }

const smart = () => (typeof document === "undefined" ? null : document.querySelector('[data-anker="wily.smart"]'));
export const hoeheVon = (el = smart()) => { const f = flaecheVon(el); return f ? Math.max(0, Math.round(f.scrollTop)) : 0; };
/** Zur Höhe von vorhin ; solange die Seite noch wächst, noch einmal. Die Person rollt oder tippt : es hört auf. → anhalten */
export function zurHoehe(el, hoehe, { frist = FRIST, ruhe = RUHE } = {}) {
  if (!el || !(hoehe > 0) || typeof window === "undefined") return undefined; const t0 = Date.now(); let gut = 0, uhr = null;
  const halt = () => { window.clearInterval(uhr); for (const g of GESTEN) window.removeEventListener(g, halt, true); };
  const schritt = () => { const t = Date.now(), f = flaecheVon(el); if (!el.isConnected || t - t0 > frist || (gut && t - gut > ruhe)) { halt(); return; } if (!f) return; if (Math.abs(f.scrollTop - hoehe) > 2) { hoeheSetzen(f, hoehe); gut = 0; } if (Math.abs(f.scrollTop - hoehe) <= 2) gut ||= t; };
  for (const g of GESTEN) window.addEventListener(g, halt, { capture: true, passive: true }); uhr = window.setInterval(schritt, 120); schritt(); return halt;
}

const HAUS = Object.freeze({ einsatzleiter: "wochenplan", fuhrpark: "fuhrpark", unterkunft: "unterkunft", material: "material", kraftstoff: "kraftstoff", fahrgemeinschaft: "fahrgemeinschaft", verwaltung: "verwaltung", qm: "qm", teamleiter: "berichte" });
/** Das Haus der Stadt, in dem dieses Dossier liegt, oder "" (dann kein Knopf). */
export const hausVon = (d) => (d ? (d.art === "niemand" ? "wochenplan" : d.art === "abwesend" ? "mitarbeiter" : HAUS[dienstVon(d.art, d.dinge)] || "") : "");
