// HOTFIX BUREAU (le propriétaire 11.11 13:45Z) — le sélecteur Tag / KW / Monat du
// Leitstand Kraftstoff. Le choix est un confort de l'écran : gardé par poste
// (localStorage, sous try/catch), jamais une donnée.
import { tt } from "../../../i18n.js";
import { ZEIT_EINHEITEN } from "../zeitOrdnung.js";

export default function ZeitOrdnungWahl({ wert, onWahl, anker, label = "Ordnen nach" }) {
  return (
    <div className="aufg-filter no-print" role="group" aria-label={tt(label)} data-anker={anker}>
      <span className="lnp-hinweis" style={{ margin: 0 }}>{tt(label)}:</span>
      {ZEIT_EINHEITEN.map((e) => (
        <button key={e.id} type="button" className={"chip-pick" + (wert === e.id ? " on" : "")} aria-pressed={wert === e.id}
          data-wert={e.id} onClick={() => onWahl(e.id)}>{tt(e.label)}</button>
      ))}
    </div>
  );
}
