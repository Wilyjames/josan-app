// PLAN 1222 · HAND — dans la fiche d'un objet, à l'intérieur d'un bâtiment (modell1222/bild/Fiche.jsx) : ses gestes, faits sur place.
//  Une Schicht a plusieurs places : on touche d'abord la place, puis le geste. Clé AUS, objet inconnu ou fenêtre absente : rien.
import { useEffect, useMemo, useState } from "react";
import { Knopf, Gesten } from "../design/Bauteile.jsx";
import HandGesten from "./HandGesten.jsx";
import { tagebuchNeu } from "./tagebuchNeu.js";
import { innenObjekte } from "./ausInnen.js";
import { handFuer } from "./gesten.js";
import { handAn, handFenster } from "./fenster.js";
import { handStilSetzen } from "./stil.js";

export default function HandInnen({ F, kw = "", an = handAn, fenster = handFenster, porten = null }) {
  const [platz, setPlatz] = useState(null), wahl = platz && platz.id === F.id ? platz.wahl : null, setWahl = (w) => setPlatz({ id: F.id, wahl: w }), [n, setN] = useState(0);
  const f = an() ? fenster() : null;
  const orte = useMemo(() => (f ? innenObjekte(F, { kw, fenster: f }).filter((o) => handFuer(o.objekt).length) : []), [F, kw, f, n]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { handStilSetzen(); }, []);
  if (!orte.length) return null;
  const fertig = () => { tagebuchNeu(); setN((x) => x + 1); };
  const einer = orte.length === 1 && !orte[0].name, o = einer ? orte[0] : orte.find((x) => x.schluessel === wahl) || null;
  return (
    <div className="hd-innen" data-hand-innen={F.id}>
      {einer ? null : <><strong>{o ? `${o.name}${o.neben ? `, ${o.neben}` : ""}` : "Welchen Platz willst du ändern?"}</strong>
        {o ? <Gesten><Knopf onClick={() => setWahl(null)}>Anderen Platz wählen</Knopf></Gesten>
          : <ul className="hd-plaetze">{orte.map((x) => <li key={x.schluessel}><Knopf data-hand-platz={x.schluessel} onClick={() => setWahl(x.schluessel)}>{x.name}{x.neben ? <span className="hd-neben">{x.neben}</span> : null}</Knopf></li>)}</ul>}</>}
      {o ? <HandGesten key={o.schluessel} objekt={o.objekt} porten={porten} onFertig={fertig} /> : null}
    </div>
  );
}
