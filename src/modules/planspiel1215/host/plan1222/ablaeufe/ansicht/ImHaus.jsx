// PLANSPIEL · PLAN 1222 · ABLÄUFE — dans l'intérieur d'un Ablauf (lesen/innen/ansicht/AblaufAnsicht.jsx) : son trajet et ce qui y roule.
//  Chargé clé planspiel:plan_konzept_1222 AN seulement ; rien n'est retiré de la vue existante. Rien à dire → rien.
import { ablaufInnenId } from "../../../../lesen/innen/ablauf.js";
import { kontextJetzt } from "../stadt.jsx";
import { Trajekt } from "./Fahrplan.jsx";
import { Vorgang } from "./gemeinsam.jsx";
import { useAblaeufe } from "./haken.js";

function Inhalt({ k, ablaufId }) {
  const m = useAblaeufe(k), modell = m.modelle.find((x) => ablaufInnenId(x.id) === ablaufId);
  const l = m.punkte && m.punkte.filter((p) => ablaufInnenId(p.ablauf) === ablaufId);
  return <div className="psd-wurzel pab-wurzel" data-nacht="">
    <div className="pab-strecken"><h3>Gerade unterwegs</h3>{!l ? <p>Nicht gelesen.</p> : l.length ? <ul className="pab-liste">{l.map((p) => <Vorgang key={p.id} punkt={p} k={k} />)}</ul> : <p>Von diesem Ablauf läuft gerade kein Vorgang.</p>}</div>
    {modell ? <div className="pab-plan"><h3>Der Weg</h3><Trajekt modell={modell} punkte={m.punkte || []} fristen={m.fristen} k={k} /></div> : null}
  </div>;
}
export default function ImHaus({ ablaufId }) {
  const k = kontextJetzt();
  return k ? <Inhalt k={k} ablaufId={ablaufId} /> : null;
}
