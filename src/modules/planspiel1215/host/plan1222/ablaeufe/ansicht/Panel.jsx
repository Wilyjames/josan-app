// PLANSPIEL · PLAN 1222 · ABLÄUFE — ce qui entre dans les panneaux de la ville : « Läuft » et la fiche d'un Ablauf.
import Kopf from "./Kopf.jsx";
import Strecken from "./Strecken.jsx";
import Fahrplan, { Trajekt, Verbindungen } from "./Fahrplan.jsx";
import { FolgenBand, FolgeWeg } from "./Folgen.jsx";
import Fiche from "./Fiche.jsx";
import { Vorgang } from "./gemeinsam.jsx";
import { useAblaeufe } from "./haken.js";
import { Hier } from "../../../einstellen/einfach1222/Hier.jsx";   // les Fristen et la Selbstständigkeit de CET Ablauf, sur place

export function Laeuft({ k }) {
  if (k.wahl) return <><button type="button" className="pab-verweis pab-zurueck" onClick={() => k.waehlen(null)}>Zurück zur Übersicht</button>{k.wahl.startsWith("folge.") ? <FolgeWeg k={k} typ={k.wahl.slice(6)} /> : k.wahl.startsWith("abl.") ? <AblaufWeg k={k} id={k.wahl.slice(4)} mitName /> : <Fiche k={k} />}</>;
  return <><Kopf k={k} /><FolgenBand k={k} /><Strecken k={k} /><details className="pab-mehr"><summary>Alle Abläufe und Ketten ansehen</summary><Fahrplan k={k} /></details></>;
}

export function AblaufWeg({ k, id, mitName = false }) {
  const m = useAblaeufe(k), modell = m.modelle.find((x) => x.id === id);
  if (!modell) return null;
  return <div className="pab-plan">
    {mitName ? <h3>{modell.name}</h3> : null}
    <p className="psd-quelle">Bringt voran: {modell.ort.zeileLabel} (vorgeschlagene Zuordnung).{modell.nieGespielt ? " Lohn: nur sichtbar, wird nie durchgespielt." : ""}{modell.alarm ? " Direkter Alarm an die Geschäftsführung." : ""}</p>
    <Trajekt modell={modell} punkte={m.punkte || []} fristen={m.fristen} k={k} />
    <Hier key={id} orte={[`abl.${id}`]} titel="Diesen Ablauf einstellen" />
    <Verbindungen m={m} modell={modell} waehlen={(x) => k.waehlen(`abl.${x}`)} />
  </div>;
}

export function AblaufVorgaenge({ k, id }) {
  const m = useAblaeufe(k), l = m.punkte && m.punkte.filter((p) => p.modell.ablauf === id);
  return <div className="pab-strecken"><h3>Gerade unterwegs</h3>
    {!l ? <p>Nicht gelesen.</p> : l.length ? <ul className="pab-liste">{l.map((p) => <Vorgang key={p.id} punkt={p} k={k} />)}</ul> : <p>Von diesem Ablauf läuft gerade kein Vorgang.</p>}</div>;
}
