// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — L'EN-TÊTE (maquette v22) : sous la
//  salutation, « Mo., 09.11.2026 · KW 46 » et, quand il est actif, « 🌙 Nicht
//  stören » (réglage serveur du lot ma-checkin-ns : nicht_stoeren_lesen).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { nichtStoerenLesen } from "../../notifications/nichtStoeren.js";
import { kopfDatum } from "../logic.js";
import { stilEinsetzen } from "../stil.js";

export default function KopfZeile({ jetzt }) {
  const [ns, setNs] = useState(null);
  useEffect(() => { stilEinsetzen(); let lebt = true; nichtStoerenLesen().then((r) => { if (lebt) setNs(r); }, () => {}); return () => { lebt = false; }; }, []);
  return (
    <div className="mc-kw" data-anker="ma-kopf-datum">{kopfDatum(jetzt || new Date())}
      {ns && ns.moeglich && ns.an ? <span className="mc-ns" data-anker="ma-kopf-nicht-stoeren" title={tt("Nicht stören außerhalb meiner Schichten")}> · 🌙 {tt("Nicht stören")}</span> : null}</div>
  );
}
