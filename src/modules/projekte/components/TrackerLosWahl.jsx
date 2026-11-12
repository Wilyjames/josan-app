// ============================================================
//  T51 · W3 — E16 : le choix du Los dans le formulaire « Nachtrag frei erfassen », SOUS AN seulement
//  (read_from["projekte:nachtrag_tracker"]). ProjekteBereich le monte quand l'interrupteur est AN. Sous AUS,
//  il n'est pas monté, et le formulaire d'aujourd'hui crée sans Los, à l'identique.
//  La règle est `losPflicht` (../trackerStatus.js) : tant qu'aucun Los n'est choisi, le bouton « Erfassen »
//  est grisé et ce message s'affiche.
// ============================================================
import { tt } from "../../../i18n.js";
import { losName, losPflicht } from "../trackerStatus.js";

export default function TrackerLosWahl({ lose = [], value = "", onChange }) {
  const fehler = losPflicht({ losId: value }, lose);
  return (
    <label className="f2" data-tracker="los-wahl">{tt("Los")} *
      <select className="inp" value={value || ""} onChange={(e) => onChange && onChange(e.target.value)}>
        <option value="">{tt("— Los wählen —")}</option>
        {(lose || []).map((l) => <option key={l.id} value={l.id}>{losName(l)}</option>)}
      </select>
      {fehler && <span className="hint rot" data-los-pflicht="1">{tt(fehler)}</span>}
    </label>
  );
}
