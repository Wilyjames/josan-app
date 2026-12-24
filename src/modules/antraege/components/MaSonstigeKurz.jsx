// ============================================================
//  MA-3 · MEINE SACHEN · 23.12.2026 — VORSCHUSS UND TAUSCH IN « ANTRÄGE ».
//  Vu au banc : un Vorschuss envoyé, puis « ← Zurück », et l'écran disait
//  « Noch keine Anträge. » Les deux vivent dans leur propre magasin
//  (state:sonstige_antraege) et la liste ne lisait que l'autre. Ici, une ligne
//  par demande, qui ouvre son espace ; et la demande d'un collègue qui attend
//  MA réponse. Lecture seule : rien ne s'écrit ici.
// ============================================================
import { tt } from "../../../i18n.js";
import WartetAufNetz from "../../../components/WartetAufNetz.jsx";
import { NOCH_AUF_TELEFON } from "../../ma-design/infoSatz.js";
import { useSonstigeAntraege } from "../hooks.js";
import { sonstigeKurz } from "../sonstigeKurz.js"; import RueckfrageAntworten from "./RueckfrageAntworten.jsx";

export default function MaSonstigeKurz({ me, mitarbeiter = [], onOeffnen, onAntworten = null, nurLesen = false, leer = null }) {
  const sa = useSonstigeAntraege();
  const zeilen = sonstigeKurz(sa.antraege, me && me.id, mitarbeiter);
  if (!zeilen.length) return sa.laedt && leer ? <div className="hint" role="status">{tt("Wird geladen …")}</div> : leer;
  return (
    <div className="antr-list" data-testid="antr-sonstige-kurz">
      {zeilen.map((z) => (
        <div key={z.id} className="antr-item">
          <span className="antrag-ic sm">{z.ic}</span>
          <div className="grow"><b>{tt(z.titel)}</b><span className="antr-detail">{z.detail}</span>{z.info && <div className="hint" data-anker="ma-antrag-info"><WartetAufNetz schluessel="state:sonstige_antraege" id={z.id} liste="antraege" klasse="" wort={NOCH_AUF_TELEFON}>{tt(z.info)}</WartetAufNetz></div>}<RueckfrageAntworten kurz antrag={z.frage} onAntworten={onAntworten} nurLesen={nurLesen} /></div>
          <button type="button" className="btn-ghost sm" data-anker="ma-antrag-bereich-oeffnen" aria-label={`${tt(z.titel)}: ${tt(z.knopf)}`} onClick={() => onOeffnen(z.bereich)}>{tt(z.knopf)}</button>
          <WartetAufNetz schluessel="state:sonstige_antraege" id={z.id} liste="antraege"><span className={"st-chip " + z.klasse} data-status={z.status}>{tt(z.wort)}</span></WartetAufNetz>
        </div>))}
    </div>);
}
