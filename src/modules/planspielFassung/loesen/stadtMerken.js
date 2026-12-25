// ZWILLING-SMART-2 (25.12.2026) · Was in der Stadt gedrückt wurde, steht auch bei Wily und in Smart an seiner Stelle, mit Beweis und « Rückgängig » : sofort (empfang.js) oder erst, wenn das Netz wieder da ist (warten1225.js).
//  Die Stadt nennt dieselbe Sache manchmal anders (« absage » statt « person ») oder löst nur einen Teil : es zählt das Dossier in der Hand.
import { beweisWeg, erledigtLegen, schluessel } from "../../../components/loesen/erledigt.js";
import { dossierLesen } from "../../../lib/zwilling/dossierSpeicher1225.js";
/** → die Stelle, oder "" : Schalter aus, oder nichts getan. */
export function stadtMerken(ursache, dinge, wer, r, { an, mappe = dossierLesen }) {
  if (!an() || !r || !r.getan.length) return ""; const d = mappe(wer), da = new Set(d ? d.dinge.map((x) => x.id) : []), sein = dinge.length > 0 && dinge.every((x) => da.has(x.id)), art = sein ? d.art : ursache, ort = schluessel(art, dinge, wer);
  beweisWeg(ort); erledigtLegen(ort, sein ? { ...r, stadt: { dossier: d.id, ursache: art, dinge } } : r); return ort;
}
