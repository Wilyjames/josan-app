// Z2, 25.12.2026 — das Loch einer offenen Zahl und der Knopf, der es schließt (../zahlLoch1225.js). Die Knöpfe : components/loesen/Loesungen.jsx ; ein Druck, dann steht an derselben Stelle, was getan ist, mit « Rückgängig ».
import { useState } from "react"; import { tt } from "../../../i18n.js"; import { euro } from "../../../lib/format.js"; import { anzeigeTag } from "../../../lib/dates.js";
import Loesungen from "../../../components/loesen/Loesungen.jsx"; import { dreiQuellenNeuLesen } from "../hooks.js";

const ZUERST = 6, geld2 = (x) => euro(Math.round((+x || 0) * 100) / 100);

export function Loch({ loch, onErledigt, ohneKopf = false }) {
  const [alle, setAlle] = useState(false), { ursache, dinge, betrag, n } = loch, viele = dinge.length > 1, zeigt = alle ? dinge : dinge.slice(0, ZUERST);
  return (
    <section className="zt-loch" data-anker="statistik.zahl-loch" data-ursache={ursache}>
      {ohneKopf ? null : <h4>{tt(loch.wort)}: {n}{betrag ? ` · ${geld2(betrag)}` : ""}</h4>}
      {!viele && dinge[0].name && (ursache !== "lohn" || dinge[0].hinweis) ? <p>{dinge[0].name}{dinge[0].tag ? ` · ${anzeigeTag(dinge[0].tag)}` : ""}</p> : null}
      {loch.jeZeile ? null : <Loesungen ursache={ursache} dinge={dinge} onErledigt={onErledigt} />}
      {viele ? <ul>{zeigt.map((d) => <li key={d.id} className="zt-loch-z"><span className="zt-wort"><span>{d.name}</span>{d.tag ? <small>{ursache === "zahlung" ? `${tt("fällig")} ` : ""}{anzeigeTag(d.tag)}</small> : d.hinweis ? <small>{tt(d.hinweis)}</small> : null}</span>{d.betrag ? <span className="zt-geld">{geld2(d.betrag)}</span> : null}<Loesungen klein ursache={ursache} dinge={[d]} onErledigt={onErledigt} /></li>)}</ul> : null}
      {dinge.length > ZUERST ? <button type="button" className="btn ghost sm" aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (${dinge.length})`}</button> : null}
    </section>
  );
}

/** `loecher` : loecherVon(…). Ein Loch, an dem hier gedrückt wurde, bleibt stehen, auch wenn die Zahl inzwischen neu gelesen ist : dort steht « Rückgängig ». */
export default function ZahlLoch({ loecher = [], nachher = null }) {
  const [fest, setFest] = useState({}), da = [...loecher.map((l) => fest[l.ursache] || l), ...Object.values(fest).filter((l) => !loecher.some((x) => x.ursache === l.ursache))];
  return da.map((l) => <Loch key={l.ursache} loch={l} onErledigt={(r) => { if (!r.getan.length) return; setFest((f) => ({ ...f, [l.ursache]: l })); dreiQuellenNeuLesen(); if (nachher) nachher(); }} />);
}
