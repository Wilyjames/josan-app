// EINE BITTE STATT EINER SACKGASSE (Z3, 24.12.2026 ; ordre du Chef, 23:08). Wer den Kontrollbogen ausfüllt, ihn aber nicht anlegen darf, bittet mit einem Druck die Einsatzleitung.
// Une cloche, un seul id par Schicht : deux appuis n'en font pas deux. Rückgängig la retire. Aucun droit ne change.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { schreibFehlerText } from "../../../lib/storage.js";
import { bitteId } from "../../../lib/audit/nkBeschreibung1224.js";

export default function BogenBitte({ kennung, wo, speicher = notificationsRepository, uhr = () => new Date() }) {
  const [stand, setStand] = useState({ laeuft: false, um: "", fehler: "" });
  const tu = async (f) => { setStand((s) => ({ ...s, laeuft: true, fehler: "" })); try { setStand({ laeuft: false, um: await f(), fehler: "" }); } catch (e) { setStand((s) => ({ ...s, laeuft: false, fehler: schreibFehlerText(e) })); } };
  const bitten = () => tu(async () => { await speicher.sende({ id: bitteId(kennung), an: "dispo:einsatzleiter", typ: "kontrolle", prioritaet: "wichtig", titel: "Kontrollbogen bitte anlegen", text: `${wo}. Das Qualitätsmanagement füllt ihn danach aus.`, ziel: { view: "postfach" } }); return uhr().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }); });
  return (
    <div className="kvb-akt" data-anker="kontrolle.bitte">
      {stand.um ? <><span role="status">{tt("Einsatzleitung gebeten")}, {stand.um}</span><button className="btn-ghost" type="button" disabled={stand.laeuft} data-testid="kvb-bitte-zurueck" onClick={() => tu(async () => { await speicher.zurueckziehen(bitteId(kennung)); return ""; })}>{tt("Rückgängig")}</button></>
        : <button className="btn-prim" type="button" disabled={stand.laeuft} data-testid="kvb-bitte" onClick={bitten}>{tt(stand.laeuft ? "Wird gesendet …" : "Einsatzleitung um den Bogen bitten")}</button>}
      {stand.fehler ? <span role="alert">{tt(stand.fehler)}</span> : null}
    </div>);
}
