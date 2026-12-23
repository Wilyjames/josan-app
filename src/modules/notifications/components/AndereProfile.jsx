// C2-EINSTELLEN K1 (23.12.2026, glocke:alle_profile_1223) — en tête de la cloche : les messages non lus des AUTRES profils du compte.
// Une ligne par profil (nom, nombre, « Profil wechseln ») ; ouverte, ses messages. Un clic sur un message change de profil et ouvre sa chose.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { prioKlasse } from "../../../lib/aktionen.js";
import { relZeit } from "../logic.js";
import "./andereProfile.css";

const ERSTE = 5;
function Gruppe({ g, onWechseln, onOeffnen }) {
  const [auf, setAuf] = useState(false);
  const [alle, setAlle] = useState(false);
  const name = tt(DROLE_LABEL[g.profil] || g.profil), id = "nc-ap-" + g.profil;
  const zeigen = alle ? g.list : g.list.slice(0, ERSTE);
  return (
    <li className="nc-ap-g" data-profil={g.profil}>
      <div className="nc-ap-z">
        <button type="button" className="nc-ap-auf" aria-expanded={auf} aria-controls={id} onClick={() => setAuf((x) => !x)}>
          <span className={"nc-ap-p" + (auf ? " auf" : "")}><LinienIcon name="chevron" size={16} /></span>
          <span className="nc-ap-n">{name}</span>
          <span className="nc-ap-k">{g.anzahl} {tt("ungelesen")}{g.wichtig ? ` · ${g.wichtig} ${tt("wichtig")}` : ""}</span>
        </button>
        <button type="button" className="nc-akt" aria-label={`${tt("Profil wechseln")}: ${name}`} onClick={() => onWechseln(g.profil)}>{tt("Profil wechseln")}</button>
      </div>
      {auf && <ul id={id} className="nc-ap-l">
        {zeigen.map((n) => (
          <li key={n.id}>
            <button type="button" className={"nc-ap-m p-" + prioKlasse(n.prioritaet)} onClick={() => onOeffnen(n, g.profil)}>
              <b>{tt(n.titel || "")}</b>
              {n.text ? <span>{tt(n.text)}</span> : null}
              <i>{relZeit(n.created_at)}</i>
            </button>
          </li>))}
        {g.list.length > zeigen.length && <li><button type="button" className="linkbtn" onClick={() => setAlle(true)}>{tt("Alle anzeigen")} ({g.list.length})</button></li>}
      </ul>}
    </li>
  );
}

export default function AndereProfile({ stand, onWechseln, onOeffnen }) {
  if (stand.fehler) return <div className="nc-ap" role="status"><span>{tt("Die Meldungen deiner anderen Profile sind gerade nicht erreichbar.")}</span> <button type="button" className="linkbtn" onClick={stand.refresh}>{tt("Erneut versuchen")}</button></div>;
  if (!stand.gruppen.length) return null;
  return (
    <section className="nc-ap" aria-label={tt("Deine anderen Profile")} data-anker="glocke.andere-profile">
      <h3>{tt("Deine anderen Profile")}</h3>
      <ul>{stand.gruppen.map((g) => <Gruppe key={g.profil} g={g} onWechseln={onWechseln} onOeffnen={onOeffnen} />)}</ul>
    </section>
  );
}
