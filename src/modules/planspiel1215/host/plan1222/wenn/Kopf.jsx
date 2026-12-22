// PLANSPIEL 1222 · wenn/Kopf.jsx — la tête de la simulation : son départ (jour, heure), qui, quelle version, ce qui diffère du réel ; un vrai changement
// pendant le jeu est dit et ne recalcule rien sans la personne ; « Simulation beenden » ramène au lieu d'où l'on vient. Styles : .we (WennEins1222.jsx).
import { useEffect, useMemo, useRef } from "react";
import { modusStarten } from "../leben/modus.js";
import { wasAnders, wannText, uhrKurz } from "./sitzung.js";

export function Kopf({ start, titel, wer, unterschied, b, live, lesen, weg = 0, zurueck = null, beenden, neu, spielt = true }) {
  //  la ligne commune de la ville (leben/) : le mode, son titre, l'heure du départ ; « Zurück zu Jetzt » y appelle le même `beenden`
  const m = useRef(null), ende = useRef(beenden);
  useEffect(() => { ende.current = beenden; });
  const am = start ? start.am : null;
  useEffect(() => {
    if (!am || !spielt) return undefined;
    let still = false; m.current = modusStarten("simulation", { titel, uhr: wannText(am), stand: wannText(am), beenden: () => { if (!still) ende.current(); } });
    return () => { still = true; m.current.beenden(); m.current = null; };
  }, [am, spielt]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (m.current) m.current.aendern({ titel }); }, [titel]);
  const anders = useMemo(() => (start && live && live !== start.st ? wasAnders(b, lesen(live, start.uhr), start.st, live) : null), [b, live, start]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!start) return zurueck ? <div className="we-reihe" data-ws="offen"><button type="button" className="we-k" data-ws-zurueck="" onClick={beenden}>{`Zurück zu ${zurueck}`}</button></div> : null;
  return <section className="we-gruppe" aria-label="Diese Simulation" data-ws="laeuft" data-ws-nr={start.nr}>
    <p><b>Simulation.</b>{` Stand ${wannText(start.am)} · Rechnung ${start.nr}${wer ? ` · ${wer}` : ""}`}</p>
    {unterschied ? <p data-ws-unterschied="">{unterschied}</p> : null}
    {weg ? <p role="status" data-ws-weg="">{weg === 1 ? "Ein Ereignis gibt es im Plan dieser Woche nicht mehr. Es zählt nicht mit." : `${weg} Ereignisse gibt es im Plan dieser Woche nicht mehr. Sie zählen nicht mit.`}</p> : null}
    {anders ? <div className="wh" role="status" data-ws-anders=""><b>Der echte Plan hat sich geändert</b><p>{`Geändert seit ${uhrKurz(start.am)} Uhr: ${anders.text}. Diese Simulation rechnet noch mit dem alten Stand.`}</p><button type="button" className="we-haupt" data-ws-neu="" onClick={neu}>Mit dem neuen Stand rechnen</button></div> : null}
    <div className="we-reihe"><button type="button" className="we-k" data-ws-ende="" onClick={beenden}>{zurueck ? `Beenden, zurück zu ${zurueck}` : "Simulation beenden"}</button></div>
  </section>;
}
