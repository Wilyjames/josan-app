// ZWILLING NEU · Z1 — un ordre « unklar » : l'appareil qui l'exécutait s'est arrêté au milieu ; une personne vérifie et tranche (migration 20261223211000).
// Rien n'est lu ni écrit ici. « Ist erledigt » n'écrit rien d'autre ; « Noch einmal ausführen » relance le geste. Une seule réponse gagne, le serveur en décide.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { ZnKnopf } from "../kern/Karten.jsx";
import { zahl } from "./auftraege.js";
import { mitAntwort, wo } from "./Reihe.jsx";
const VORN = 1;
export default function Unklar({ unklar, laeuft, meldung = null, onKlaeren, onZiel }) {
  const [alle, setAlle] = useState(false), zeig = alle ? unklar.zeilen : unklar.zeilen.slice(0, VORN);
  return <>
    <ul className="zn-liste" data-anker="zn.unklar">{mitAntwort("unklar", zeig, (u, i) => (
      <li key={u.id} className="zn-karte zn-unklar" data-ton="gelb" data-unklar={u.id}>
        <div>
          <p className="zn-satz"><b>{tt("Ist das schon passiert?")}</b></p>
          <strong>{tt(u.was)}</strong>
          {u.worauf ? <p className="zn-ort">{u.worauf}</p> : null}
          <p className="zn-satz">{tt("Der Zwilling hat damit angefangen")}{u.wann ? ` (${u.wann})` : ""}{tt(", dann brach die Verbindung zum Gerät ab. Niemand weiß, ob es fertig wurde.")}</p>
          <p className="zn-satz"><b>{tt("Prüfen:")}</b> {u.ort ? <>{tt("Sieh nach unter")} {tt(u.ort.name)}. <button type="button" className="zn-link zn-inline" data-geste="zn-pruefen" onClick={() => onZiel({ pfad: u.ort.pfad }, u, wo("unklar", u.id, i))}>{tt("Öffnen")}</button></> : tt("Sieh an der Stelle nach, die der Auftrag nennt.")}</p>
        </div>
        {u.entscheidet ? <p className="zn-hinweis" data-entscheidet="">{tt(u.entscheidet)}</p> : <span className="zn-paar"><ZnKnopf disabled={laeuft} data-geste="zn-erledigt" onClick={() => onKlaeren(u.auftrag, "erledigt", wo("unklar", u.id, i))}>{tt("Ist erledigt")}</ZnKnopf> <ZnKnopf disabled={laeuft} data-geste="zn-noch-einmal" onClick={() => onKlaeren(u.auftrag, "noch_einmal", wo("unklar", u.id, i))}>{tt("Noch einmal ausführen")}</ZnKnopf></span>}
      </li>), meldung)}</ul>
    {!alle && unklar.zeilen.length > VORN ? <ZnKnopf data-geste="zn-unklar-alle" onClick={() => setAlle(true)}>{tt("Alle ansehen")}: {zahl(unklar.anzahl, "unklarer Auftrag", "unklare Aufträge")}</ZnKnopf> : null}
    {alle && unklar.anzahl > unklar.zeilen.length ? <p className="zn-hinweis">{unklar.zeilen.length} {tt("von")} {zahl(unklar.anzahl, "Auftrag", "Aufträgen")} {tt("gelesen, die neuesten zuerst.")}</p> : null}
  </>;
}
