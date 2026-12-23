// A2-TERRAIN · 23.12.2026 — INFO-STANDARD : la situation en une phrase, puis les causes, chacune dans la ligne commune (gemeinsam/info/InfoZeile.jsx).
import { tt } from "../../../i18n.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { InfoListe } from "../../gemeinsam/info/InfoZeile.jsx";
import { alsPunkt } from "../lageZuerst.js";

export default function LageZuerst({ lage, darf = false, busy = false, onListe, onAlle, onPraesenz }) {
  if (!lage) return null;
  const tu = ({ fall: f, einer }) => {
    if (einer) onListe({ ...f, eintraege: [einer] });
    else if (f.tun.art === "alle") onAlle(f); else if (f.tun.art === "praesenz") onPraesenz(f); else onListe(f);
  };
  return (
    <section className="sec" data-anker="df.lage-zuerst">
      <div className="sec-h"><span className="sec-n">{secIkone("📋")}</span><span className="sec-t">{tt("WAS JETZT ZÄHLT")}</span></div>
      <div className="sec-b">
        <p data-testid="df-lage-satz"><b>{tt(lage.satz)}</b></p>
        {lage.faelle.length > 0 && <InfoListe punkte={lage.faelle.map((f) => alsPunkt(f, { darf: !busy && (darf || f.tun.art === "liste") }))} oeffnen={tu} />}
      </div>
    </section>);
}
