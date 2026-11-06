// ============================================================
//  K3/fn-datencenter : DAS PANNEAU « ZIEL ZUORDNEN ».
//  Deux listes, AUCUNE valeur d'avance : la cible (celles que le Datencenter
//  sait nommer) et le sens du lien. Le bouton reste fermé tant que les deux
//  ne sont pas choisis, puis il ne fait qu'OUVRIR le plan — rien n'est écrit
//  ici ni au chargement.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { ZIEL_ART_LABEL, ZEIGER_ROLLE_LABEL } from "../blicke.js";
import { ZEIGER_ROLLEN } from "../../../lib/dokument/register.js";

export default function ZielWahl({ stueck, kandidaten = [], onPlan, onSchliessen }) {
  const [zielKey, setZielKey] = useState("");
  const [rolle, setRolle] = useState("");
  if (!stueck) return null;
  const gruppen = ["person", "fahrzeug", "kasten"].map((a) => [a, kandidaten.filter((k) => k.art === a)]).filter(([, l]) => l.length);
  return (
    <section className="dc-teil" data-anker="datencenter.zielwahl">
      <div className="dc-teil-h">
        <b>{tt("Ziel zuordnen")}</b>
        <span className="grow" />
        <button type="button" className="btn-ghost sm dc-tap" data-anker="datencenter.zielwahl.schliessen"
          onClick={onSchliessen}>{tt("Schließen")}</button>
      </div>
      <div className="fns">{tt("Dokument")}: <b>{stueck.name || stueck.wurzel}</b></div>
      {!kandidaten.length
        ? <div className="empty vw-leer">{tt("Nicht gemessen: das Datencenter kennt noch keine Ziele (Personal, Fuhrpark, Plan nicht gelesen).")}</div>
        : <>
          <label className="field"><span>{tt("Ziel")}</span>
            <select className="inp" value={zielKey} onChange={(e) => setZielKey(e.target.value)} data-anker="datencenter.zielwahl.ziel">
              <option value="">{tt("— bitte wählen —")}</option>
              {gruppen.map(([art, liste]) => (
                <optgroup key={art} label={tt(ZIEL_ART_LABEL[art] || art)}>
                  {liste.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}
                </optgroup>
              ))}
            </select></label>
          <label className="field"><span>{tt("Bedeutung")}</span>
            <select className="inp" value={rolle} onChange={(e) => setRolle(e.target.value)} data-anker="datencenter.zielwahl.rolle">
              <option value="">{tt("— bitte wählen —")}</option>
              {ZEIGER_ROLLEN.map((r) => <option key={r} value={r}>{tt(ZEIGER_ROLLE_LABEL[r] || r)}</option>)}
            </select></label>
          <div className="dc-akt">
            <button type="button" className="btn-prim sm dc-tap" data-anker="datencenter.zielwahl.plan"
              disabled={!zielKey || !rolle} onClick={() => onPlan && onPlan({ zielKey, rolle })}>{tt("Plan ansehen")}</button>
          </div>
        </>}
    </section>
  );
}
