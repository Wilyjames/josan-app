// ============================================================
//  09.11.2026 · KOMM-12 · lot ⑤ — « Nachrichteninfo » d'un message à moi dans un groupe (le propriétaire : « on doit pouvoir voir
//  qui a vu le message dans le groupe » ; « ça doit être comme ça… premium » — capture de la messagerie) :
//  une PAGE plein écran, ← Nachrichteninfo ; la bulle sur le fond du fil ; « Gesehen von » (✓✓ bleu) puis
//  « N verbleibend », « Zugestellt an » (✓✓ gris) — une ligne par personne : avatar, nom, « Heute, 18:17 ».
//  Rendue sous body (portail unique de KommTeam) ; ses couleurs sont les siennes, claires et sombres.
//  10.11 · lot ⑤b : dans un groupe Team (ohneZustellung), pas de « Zugestellt an » — « Gesehen von », puis « Noch nicht gesehen ».
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { Ic } from "./kommTeile.jsx";
import { initialen } from "./kommAnsicht.js";
import { infoZeit, infoFarbe } from "./nachrichtenInfo.js";

function Person({ x, jetzt }) {
  return <li className="km-ni-person">
    <span className="km-ni-av" style={{ "--ab": infoFarbe(x.name) }} aria-hidden="true">{initialen(x.name || "?")}</span>
    <span className="km-ni-wer"><b>{x.name}</b>{x.am && <small>{infoZeit(x.am, jetzt)}</small>}</span>
  </li>;
}

function Abschnitt({ titel, haken, leute, rest = 0, anker, jetzt }) {
  return <section className="km-ni-abschnitt" data-anker={anker}>
    <h3><span>{tt(titel)}</span><Ic n="checks" c={haken} /></h3>
    {leute.length ? <ul>{leute.map((x, i) => <Person key={(x.name || "") + i} x={x} jetzt={jetzt} />)}</ul> : <p className="km-ni-leer">{tt("Noch niemand")}</p>}
    {rest > 0 && <p className="km-ni-rest">{rest + " " + tt("verbleibend")}</p>}
  </section>;
}

export default function NachrichtenInfo({ text, ts = null, gelesen = [], zugestellt = [], offen = [], ohneZustellung = false, onZu, jetzt: jetzt0 = null }) {
  const [jetzt] = useState(() => jetzt0 || Date.now());
  useEffect(() => { const k = (e) => { if (e.key === "Escape") onZu(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onZu]);
  const nichtGelesen = zugestellt.length + offen.length;
  const uhr = ts ? infoZeit(ts, jetzt).split(", ").pop() : "";
  return (
    <div className="km-ni" role="dialog" aria-modal="true" aria-label={tt("Nachrichteninfo")} data-anker="team.nachrichteninfo">
      <header className="km-ni-kopf">
        <button type="button" className="km-ni-zurueck" aria-label={tt("Zurück")} onClick={onZu} data-anker="team.nachrichteninfo.zurueck"><Ic n="back" /></button>
        <h2>{tt("Nachrichteninfo")}</h2>
      </header>
      <div className="km-ni-inhalt">
        <div className="km-ni-fond"><div className="km-ni-blase"><span className="km-ni-text">{text}</span>
          <span className="km-ni-meta">{uhr}<Ic n="checks" c={nichtGelesen ? "grau" : "blau"} /></span></div></div>
        <Abschnitt titel="Gesehen von" haken="blau" leute={gelesen} rest={nichtGelesen} anker="team.nachrichteninfo.gelesen" jetzt={jetzt} />
        {!ohneZustellung && <Abschnitt titel="Zugestellt an" haken="grau" leute={zugestellt} anker="team.nachrichteninfo.zugestellt" jetzt={jetzt} />}
        {offen.length > 0 && <section className="km-ni-abschnitt" data-anker="team.nachrichteninfo.offen">
          <h3><span>{tt(ohneZustellung ? "Noch nicht gesehen" : "Noch nicht zugestellt")}</span></h3>
          <ul>{offen.map((x, i) => <Person key={(x.name || "") + i} x={x} jetzt={jetzt} />)}</ul></section>}
      </div>
    </div>);
}
