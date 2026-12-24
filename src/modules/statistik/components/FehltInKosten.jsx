// 24.12.2026 (Chef, par COORD) — la ligne calme en haut de Statistik : « In diesen Kosten fehlt: Material (13 Ausgaben ohne Preis), … ». Règles : ../fehltInKosten1224.js.
//  Chaque mot ouvre l'écran où on le saisit ; un profil sans cet écran lit le mot, sans bouton. Rien ne manque : rien. `liste` : useFehltInKosten.
import { tt } from "../../../i18n.js"; import "./wirtschaftLageStil.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { grundText } from "../fehltInKosten1224.js";

export default function FehltInKosten({ liste, drole, goto }) {
  if (!liste || !liste.length) return null;
  const darf = new Set(drole ? ansichtenVon(drole) : []);
  return (
    <p className="fehlt-kosten" role="note" data-anker="statistik.fehlt-in-kosten">
      <b>{tt("In diesen Kosten fehlt:")}</b>{" "}
      {liste.map((x, i) => <span key={x.key}>{goto && darf.has(x.view)
        ? <button type="button" data-ziel={x.view} title={tt("Hier eintragen")} onClick={() => goto(x.view, x.tab ? { tab: x.tab } : undefined)}>{tt(x.wort)}</button> : <span>{tt(x.wort)}</span>} ({grundText(x, tt)}){i < liste.length - 1 ? ", " : ". "}</span>)}
      {tt("Der wirkliche Gewinn kann deshalb niedriger sein.")}
    </p>
  );
}
