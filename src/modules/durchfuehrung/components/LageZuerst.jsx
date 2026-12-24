// A2-TERRAIN · 23.12.2026 — INFO-STANDARD : la situation en une phrase, puis les causes, chacune dans la ligne commune (gemeinsam/info/InfoZeile.jsx).
import { tt } from "../../../i18n.js";
import GanzUnten from "../../gemeinsam/GanzUnten.jsx"; import { faelleZahl } from "../../../lib/entscheidungZeilen.js";   // Chef, 23.12, 23:05 : tout en bas de la page, fermée
import { InfoListe } from "../../gemeinsam/info/InfoZeile.jsx"; import { erster } from "../../gemeinsam/info/info.js";
import { alsPunkt } from "../lageZuerst.js";

export default function LageZuerst({ lage, darf = false, busy = false, onListe, onAlle, onPraesenz }) {
  if (!lage) return null;
  const tu = ({ fall: f, einer }) => {
    if (einer) onListe({ ...f, eintraege: [einer] });
    else if (f.tun.art === "alle") onAlle(f); else if (f.tun.art === "praesenz") onPraesenz(f); else onListe(f);
  };
  return (
    <GanzUnten anker="df.lage-zuerst" satz={lage.satz} zahl={lage.faelle.length} faelle={faelleZahl(lage.faelle)} zuerst={erster(lage.faelle.map((f) => alsPunkt(f, {})))}>
        <p data-testid="df-lage-satz"><b>{tt(lage.satz)}</b></p>
        {lage.faelle.length > 0 && <InfoListe punkte={lage.faelle.map((f) => alsPunkt(f, { darf: !busy && (darf || f.tun.art === "liste") }))} oeffnen={tu} />}
    </GanzUnten>);
}
