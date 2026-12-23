// « Direkt zu … » : la rangée sous les onglets d'une Zentrale (./direktZu.js). Un clic ouvre l'onglet ET le panneau ; rien n'est écrit.
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { ueberlauf } from "../ueberlauf.js";
import { DIREKT_ZU, springe, zieleFuer } from "./direktZu.js";
import "./direktZu.css";

export default function DirektZu({ zentrale }) {
  const ziele = zentrale && schalterAn(DIREKT_ZU) ? zieleFuer(zentrale) : [];
  return ziele.length ? <Reihe ziele={ziele} /> : null;
}

function Reihe({ ziele }) {
  const [stand, setStand] = useState(null), lauf = useRef(0);
  useEffect(() => () => { lauf.current += 1; }, []);
  const hin = async (x) => {
    const n = ++lauf.current; setStand({ id: x.id, sucht: true });
    // l'écran peut changer de Zentrale en route : la rangée démontée arrête le chemin
    const da = await springe(x.weg, { ab: () => lauf.current !== n });
    if (lauf.current === n) setStand(da ? null : { id: x.id, wort: x.wort });
  };
  return (
    <div className="direkt-zu" data-anker="direkt-zu">
      <span className="direkt-zu-kopf" id="direkt-zu-kopf">{tt("Direkt zu")}</span>
      <ul ref={ueberlauf} aria-labelledby="direkt-zu-kopf">
        {ziele.map((x) => <li key={x.id}><button type="button" data-direkt={x.id} aria-busy={stand && stand.sucht && stand.id === x.id ? true : undefined} onClick={() => hin(x)}>{tt(x.wort)}</button></li>)}
      </ul>
      {stand && !stand.sucht ? <p role="status">„{tt(stand.wort)}“ {tt("gibt es hier gerade nicht.")}</p> : null}
    </div>
  );
}
