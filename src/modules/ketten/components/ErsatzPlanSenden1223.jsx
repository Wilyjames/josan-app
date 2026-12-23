// Z5 (23.12.2026, ketten:ersatz_plan_senden_1223, AUS) — « Als Nächstes » quand le remplaçant n'a pas encore reçu son plan.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { ersatzPlanSenden } from "../ersatzPlanSenden1223.js";

export default function ErsatzPlanSenden({ lage = { name: "" }, senden = null, laeuft = false, onGesendet = null }) {
  const [los, setLos] = useState(false);
  const klick = async () => {
    if (los) return;
    setLos(true);
    try { if (await ersatzPlanSenden({ ...senden, name: lage.name }) && onGesendet) onGesendet(lage.name); }
    catch (e) { if (senden && typeof senden.toast === "function") senden.toast(e && e.message ? e.message : String(e), "err"); }
    finally { setLos(false); }
  };
  if (!lage) return null;
  return (
    <div className="kf-item orange" data-anker="kette.ersatz-plan-senden">
      <div className="kf-item-h"><b className="kf-item-t">{tt("Als Nächstes")}: {tt("Plan senden an")} {lage.name}</b></div>
      <div className="kf-item-g">{tt("Die Person sieht die Schicht noch nicht und kann sie deshalb nicht bestätigen. Danach geht es mit Schritt 2 weiter.")}</div>
      {lage.zweiGleiche
        ? <div className="kf-item-g">{tt("Zwei Personen tragen diesen Namen. Bitte im Wochenplan unter „Plan senden“ senden.")}</div>
        : <div className="kf-lt-akt no-print" style={{ marginTop: 6 }}>
          <button type="button" className="btn-prim" disabled={los || laeuft} title={los || laeuft ? tt("Der Plan wird gerade gesendet.") : undefined} onClick={klick}>{tt("Plan senden an")} {lage.name}</button>
        </div>}
    </div>);
}
