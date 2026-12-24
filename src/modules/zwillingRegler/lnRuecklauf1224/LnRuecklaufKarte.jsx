// JUMEAU-3 (24.12.2026) — la carte « Leistungsnachweise: wie schnell kommen sie zurück? » (clé zwilling:ln_ruecklauf_karte_1224 ; éteinte : null, rien n'est lu).
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { lnKarteAn, lnKarteLesen } from "./modell.js";
import "./lnRuecklauf1224.css";

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

export default function LnRuecklaufKarte({ rpc = echtesRpc }) {
  const an = lnKarteAn();
  const [b, setB] = useState(undefined);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    lnKarteLesen(rpc, { heute: berlinTag(new Date()) }).then((x) => { if (lebt) setB(x); }, () => { if (lebt) setB({ gelesen: false, text: "nicht gelesen" }); });
    return () => { lebt = false; };
  }, [an, rpc]);
  return an && b ? <LnRuecklaufBild b={b} /> : null;
}

/** Ce que la carte montre pour une lecture donnée (exportée pour l'essai). */
export function LnRuecklaufBild({ b }) {
  const h7 = b.gelesen ? b.horizonte.find((h) => h.tage === 7) : null;
  return (
    <section className="zpl-karte lnr" aria-label={tt("Rücklauf der Leistungsnachweise")} data-anker="zwilling.regler.glieder.ln-ruecklauf" data-ln-ruecklauf="">
      <header className="lnr-kopf"><span>{tt("Leistungsnachweise")}</span><h3>{tt("Wie schnell kommen sie zurück?")}</h3></header>
      {!b.gelesen ? <p className="lnr-fuss" data-fehlt="">{tt(b.text)}</p> : !b.stuecke ? <p className="lnr-fuss" data-leer="">{tt("Gelesen: noch kein Leistungsnachweis mit Leistungstag. Sobald einer da ist, steht hier, nach wie vielen Tagen er zurückkommt.")}</p> : (
        <>
          <ul className="lnr-zahlen">
            <li><span>{tt("Median")}</span><b>{b.medianText || "—"}</b><small>{tt(b.median == null ? "keine erste Einreichung gelesen" : "nach der Leistung, erste Einreichung")}</small></li>
            <li><span>{tt("Innerhalb 7 Tagen")}</span><b>{h7 && h7.bewertbar ? `${h7.drin} ${tt("von")} ${h7.bewertbar}` : "—"}</b><small>{tt(h7 && h7.bewertbar ? "der Nachweise, die schon 7 Tage alt sind" : "noch nicht messbar")}</small></li>
            <li><span>{tt("Ohne Eingang")}</span><b>{b.offen}</b><small>{`${tt("von")} ${b.stuecke} ${tt("gelesenen Nachweisen")}`}</small></li>
          </ul>
          {b.wochen.length ? (
            <details data-ln-wochen="">
              <summary>{`${tt("Je Leistungswoche")} (${b.wochen.length})`}</summary>
              <ul className="lnr-wochen">{b.wochen.map((w) => <li key={w.montag} data-ln-woche={w.montag}><b>{w.kw}</b><span>{tt(w.eingang)}</span><em>{tt(w.medianText)}</em></li>)}</ul>
            </details>
          ) : null}
          {b.korrigiertText ? <p className="lnr-fuss">{tt(b.korrigiertText)}</p> : null}
        </>
      )}
    </section>
  );
}
