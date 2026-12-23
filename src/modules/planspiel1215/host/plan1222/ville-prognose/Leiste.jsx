// PLANSPIEL 1222 · VILLE-PROGNOSE — sur la carte : le bouton « Vorschau » à côté de la semaine ; ouvert : la voie du temps, ce qui est attendu,
// pour quand, avec quelle fiabilité, et l'entrée du bâtiment concerné. « Zurück zu Jetzt » rend la ville du direct.
import { Strecke } from "./Strecke.jsx";
import { guete, horizontSatz, profilName } from "./worte.js";
import { serviceOrt } from "./karte.js";
import { bedarfAus, bedarfKurz } from "./bedarf.js";
import { MOTOR_SPEICHER } from "../motor/speicher.js";
import { berlinTeile } from "../../../../v2/kern/zeit.js";

export function Leiste({ s, offen, t }) {
  const start = <button type="button" className="vpg-start" data-geste="vorschau-an" aria-expanded={offen} onClick={offen ? t.zu : t.auf}><span aria-hidden="true">↷</span> Vorschau</button>;
  if (!offen) return start;
  const T = s.tafel, h = T ? T.horizonte.find((x) => x.key === s.horizont) : null, z = h && h.haupt ? h.stationen[h.haupt - 1] : null;
  // seulement si la ville a déjà lu les Meldungen (motor/) : le panneau ne lance aucune lecture
  const M = MOTOR_SPEICHER.stand(), brauch = h && M && M.stoerungen ? bedarfKurz(bedarfAus(M.stoerungen, h, berlinTeile(T.stand).tag)) : null;
  return <>{start}
    <section className="vpg-leiste" aria-label="Vorschau">
      <div className="vpg-kopf"><b>Was erwartet wird</b><button type="button" className="vpg-knopf" data-geste="vorschau-aus" onClick={t.zu}>Zurück zu Jetzt</button></div>
      {!T ? <p role="status">{s.grund || "Die Vorschau wird gerechnet …"}</p> : <>
        <Strecke tafel={T} wahl={s.horizont} onWahl={t.waehlen} />
        <div aria-live="polite"><p className="vpg-wann">{h.name}, {h.text}</p><p>{horizontSatz(h)}</p>
          {z ? <p className="vpg-leise">Am meisten bei „{z.name}“. {guete(z)}</p> : null}</div>
        <div className="vpg-reihe">
          <button type="button" className="vpg-knopf haupt" data-geste="vorschau-haus" onClick={t.haus}>Warum? Haus öffnen</button>
          {z ? <button type="button" className="vpg-knopf" data-geste="vorschau-dienst" onClick={() => t.dienst(serviceOrt(z.profil))}>{profilName(z.profil)} zeigen</button> : null}
        </div>
        <p className="vpg-leise">Gerechnet: {T.standText}.{s.veraltet ? <> Seitdem gibt es neue Daten. <button type="button" className="vpg-text" onClick={t.neu}>Neu rechnen</button></> : null}</p>
        <div className="vpg-mehr">{brauch ? <button type="button" className="vpg-text" data-geste="vorschau-bedarf" title={brauch.text} onClick={t.bedarf}>Fällig bis dahin: {brauch.zahl}</button> : null}<button type="button" className="vpg-text" data-geste="vorschau-war" onClick={t.war}>Wie gut war sie bisher?</button></div>
      </>}
    </section></>;
}
