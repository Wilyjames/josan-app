// ============================================================
//  V2 · ÉCRANS · pilotbranche/PassageFreigabe.jsx (lot 26, compte 3, 20.12.2026) — concept 17.4 l. 1346.
//  La section « Freigabe je Rolle » de la carte Pilot (PilotBranche.jsx), montée SEULEMENT sous concept:v2_pilot_passage_1220
//  AN (clé AUS : jamais rendue, la carte reste identique). Modèle pur : src/modules/v2/pilot/passage1220.js.
//  Aucun nom : le profil du point, « ja » / « nein » / « nicht gemessen », la date TT.MM.JJJJ. Boutons pour le seul profil du point.
// ============================================================
import { tt } from "../../../../i18n.js";
import { meinPunkt } from "../../pilot/passage1220.js";

const NG = ({ w = "nicht gemessen" }) => <span className="v2e-ng">{tt(w)}</span>;
const WERT_TEXT = { true: "ja", false: "nein" };

export function PassageFreigabe({ passage, profil = null }) {
  const { modell: pm, setzen, meldung } = passage;
  const mein = meinPunkt(profil);
  return (
    <section data-pilot="branche-freigabe" data-freigabe={pm.stand} aria-label={tt("Freigabe je Rolle")}>
      <h4>{tt("Freigabe je Rolle")}</h4>
      {pm.stand === "laedt" ? <p className="v2e-leise">{tt("wird gelesen")}</p>
        : pm.stand === "nicht_hinterlegt" ? <p><NG w="nicht hinterlegt" /></p>
          : pm.stand === "nicht_gelesen" ? <p><NG w="nicht gelesen" /></p>
            : <ul>{pm.punkte.map((p) => (
              <li key={p.key} data-freigabe-punkt={p.key} data-wert={p.wert == null ? "offen" : String(p.wert)}>
                {tt(p.text)} · {tt(p.profilName)}: {p.wert == null ? <NG /> : <b>{tt(WERT_TEXT[p.wert])}</b>}{p.tag ? <span className="v2e-leise"> · {p.tag}</span> : null}
              </li>))}</ul>}
      {pm.stand === "gelesen" && mein ? (
        <p data-freigabe-mein={mein}>
          <button type="button" className="v2e-knopf" data-geste="v2-pilot-freigabe-ja" onClick={() => setzen(mein, true)}>{tt("Ja, freigeben")}</button>{" "}
          <button type="button" className="v2e-knopf" data-geste="v2-pilot-freigabe-nein" onClick={() => setzen(mein, false)}>{tt("Nein")}</button>
        </p>) : null}
      {meldung ? <p role="status" data-freigabe-meldung="">{tt(meldung)}</p> : null}
    </section>
  );
}
