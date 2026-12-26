// ============================================================
//  VIER APPS · DIE ANKUNFT (SMART-3, 26.12.2026 ; clé zwilling:vier_apps_1226) — en tête du CONTENU de l'application où l'on arrive : la chose, son jour, « Zurück zu … », et les autres chemins.
//    <Ankunft app="team" />      `children(sache)` : ce que l'application sait de cette chose (Smart : « Verbunden »)
//  Personne n'est arrivé avec une chose : elle ne dessine rien. La croix l'enlève ; après une demi-heure elle s'en va seule.
// ============================================================
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { tt } from "../../i18n.js";
import LinienIcon from "../../modules/gemeinsam/LinienIcon.jsx";
import { fadenWaehlen, HAUS_TUEREN, heim } from "../../lib/vierApps/oeffnen.js";
import { reiseAbo, reiseFuer, reiseWeg } from "../../lib/vierApps/reise.js";
import { APPS, sacheWort } from "../../lib/vierApps/sache.js";
import Weiter from "./Weiter.jsx";
import "./vierApps.css";

const SORTE = { person: "Person", schicht: "Schicht", baustelle: "Baustelle", kunde: "Kunde", fahrzeug: "Fahrzeug", nachweis: "Nachweis", beleg: "Beleg", aufgabe: "Aufgabe" };
export default function Ankunft({ app, children = null, tueren = HAUS_TUEREN }) {
  const lies = useCallback(() => reiseFuer(app), [app]), r = useSyncExternalStore(reiseAbo, lies, () => null), [nein, setNein] = useState(false), kasten = useRef(null), nr = r ? r.nr : 0;
  useEffect(() => { const e = kasten.current; if (!e) return; const k = e.getBoundingClientRect(); if (k.top < 0 || k.top > window.innerHeight * .4) e.scrollIntoView({ block: "start", behavior: "instant" }); }, [nr]);   // wer mit einer Sache kommt, sieht sie zuerst
  if (!tueren.an() || !r || r.fenster) return null; const { sache: s, von } = r;
  return (
    <section ref={kasten} className="va-an no-print" data-anker="vier-apps.ankunft" data-app={app} aria-label={sacheWort(s)}>
      <div className="va-kopf">
        <p><small>{tt(SORTE[s.art])}</small><b>{sacheWort(s)}</b></p>
        <div className="va-tun">
          {von ? <button type="button" className="va-knopf va-zurueck" data-geste="weiter-zurueck" onClick={() => setNein(!heim(app))}><LinienIcon name="zurueck" size={16} />{`${tt(von.app === "zwilling" ? "Zurück zum" : "Zurück zu")} ${APPS[von.app]}`}</button> : null}
          <button type="button" className="va-zu" data-geste="weiter-zu" aria-label={tt("Schließen")} onClick={reiseWeg}><LinienIcon name="kreuz" size={16} /></button>
        </div>
      </div>
      {nein ? <p className="va-nein" role="status">{tt("Der Weg zurück ist nicht mehr da.")}</p> : null}
      {r.wahl ? <div className="va-wahl" role="group" aria-label={tt("Mit wem?")}><span className="va-wort">{tt("Mit wem?")}</span>{r.wahl.map((w) => <button key={w.faden} type="button" className="va-knopf" onClick={() => fadenWaehlen(r, w.faden, tueren)}>{w.name}</button>)}</div> : null}
      {r.satz ? <div className="va-wahl"><p className="va-satz" role="status">{tt(r.satz)}</p>{r.statt ? <button type="button" className="va-knopf" onClick={() => fadenWaehlen(r, r.statt.faden, tueren)}>{tt(r.statt.name)}</button> : null}</div> : null}
      {children ? children(s) : null}
      <Weiter von={app} sache={s} ohne={von ? [von.app] : []} tueren={tueren} />
    </section>
  );
}
