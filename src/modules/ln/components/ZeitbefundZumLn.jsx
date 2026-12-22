// V2 · §4.2 [T10] (clé concept:v2_parcours_1222) — la ligne « Zeitbefund offen » du LN-Management. AUS : null, aucun hook.
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { parcoursAn } from "../../../lib/parcours1222.js";
import { zeitbefundLnAn } from "../zeitbefundLnRegel1214.js";
import { zeitbefundFaelle, fallStand } from "../zeitbefundZumLn1222.js";

const DD = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

export default function ZeitbefundZumLn(props) {
  return parcoursAn() && zeitbefundLnAn() ? <Innen {...props} /> : null;
}

export function Innen({ weeks, ist, lnState, wi, setWi, setSeg, zumLn, heute = berlinTag(new Date()), fallStart = null }) {
  const [fall, setFall] = useState(fallStart);
  const faelle = useMemo(() => zeitbefundFaelle({ weeks, ist, ln: lnState, heute }), [weeks, ist, lnState, heute]);
  const name = (x) => `${x.baustelle} · ${tt("Woche ab")} ${DD(x.montag)}`;
  const woche = (i) => { if (setWi && i >= 0 && i !== wi) setWi(i); };
  if (fall) {
    const stand = fallStand(fall, faelle);
    return (
      <div className="geld-banner no-print reihe" role="status" data-anker="ln.zeitbefund-rueckweg" data-stand={stand}>
        <b>⏱ {name(fall)}</b>
        <span className={"wchip " + (stand === "frei" ? "green" : "amber")} style={{ textTransform: "none", letterSpacing: "normal" }}>{stand === "frei" ? tt("Zeitbefund freigegeben — der LN kann raus") : stand === "offen" ? tt("Zeitbefund noch offen") : tt("Zeitbefund nicht gelesen")}</span>
        <button type="button" className="linkbtn" data-geste="zum-ln" onClick={() => { woche(fall.wi); setFall(null); zumLn(fall.lnKey); }}>← {tt("Zurück zum Leistungsnachweis")}</button>
      </div>
    );
  }
  if (faelle === null) return <div className="fns" role="status" data-anker="ln.zeitbefund-offen" data-stand="nicht_gelesen">{tt("Zeitbefund nicht gelesen")}</div>;
  if (!faelle || !faelle.length) return null;
  return (
    <details className="no-print" data-anker="ln.zeitbefund-offen">
      <summary className="wchip amber" style={{ textTransform: "none", letterSpacing: "normal" }}>⏱ {tt("Vor dem Versand freigeben")}: {faelle.length}</summary>
      <ul className="fns">{faelle.map((x) => (
        <li key={x.id}>{name(x)} · {x.n} {tt(x.n === 1 ? "Schicht" : "Schichten")} <button type="button" className="linkbtn" data-geste="zeitbefund-oeffnen"
          onClick={() => { setFall(x); woche(x.wi); setSeg("praesenz"); }}>{tt("Zeitbefund öffnen")}</button></li>))}</ul>
    </details>
  );
}
