// ============================================================
//  PLANSPIEL 1222 · K7 — L'AUTOPILOTE DANS LA VILLE (clé planspiel:ville_autopilot_1222 ; branché par host/pied1221/villeAutopilot.js).
//  En haut : dernier et prochain passage. Puis les 28 jours. Puis le bâtiment : ce qu'il a fait, pourquoi, avec quel résultat, et
//  la montée de niveau proposée, avec « Übernehmen » et « Rückgängig » (geste existant, Geschäftsführung seule).
//  Une seule lecture avec le moteur (../motor/speicher.js). Rien ne s'écrit sans un clic.
// ============================================================
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../../i18n.js";
import Ansicht1222 from "../../../lesen/innen/modell1222/bild/Ansicht.jsx";
import { MOTOR_SPEICHER } from "../motor/speicher.js";
import { namenDarf } from "../motor/MotorOrt.jsx";
import { autopilotModell } from "./modell.js";
import { verlaufText } from "./aufstieg.js";
import { autopilotLesen, stufeSetzen } from "./lesen.js";
import { TageBild } from "./TageBild.jsx";
import { Strasse } from "./Strasse.jsx";
import { Treppe } from "./Treppe.jsx";
import { treppeModell } from "./treppe.js";
import { strasseModell } from "./strasse.js";
import { autopilotOrt } from "./schalter.js";
import { AUTOPILOT_CSS } from "./stil.js";

function Durchgang({ l, onNeu }) {
  return <div className="va-lauf" data-ueberfaellig={l.letzter && l.letzter.ueberfaellig ? "" : undefined}>
    <dl><div><dt>{tt("Letzter Durchgang")}</dt><dd>{l.letzter ? l.letzter.zeitText : tt(l.nie ? "noch keiner" : "nicht gelesen")}</dd></div>
      <div><dt>{tt("Nächster Durchgang")}</dt><dd>{l.naechster ? `${tt("etwa")} ${l.naechster.zeitText}` : tt(l.letzter && l.letzter.ueberfaellig ? "überfällig" : "nicht gelesen")}</dd></div>
      <div><dt>{tt("Im letzten Durchgang")}</dt><dd>{l.imLauf == null ? tt("nicht gelesen") : `${l.imLauf} ${tt("ausgeführt")}${l.vorgeschlagenImLauf == null ? "" : `, ${l.vorgeschlagenImLauf} ${tt("vorgeschlagen")}`}`}</dd></div></dl>
    <button type="button" className="va-knopf" data-geste="autopilot-neu" onClick={onNeu}>{tt("Neu lesen")}</button>
    {l.testmodus === true ? <p>{tt("Testmodus: Der Motor rechnet, führt aber nichts aus.")}</p> : null}
  </div>;
}

export function VilleAutopilot({ ort: start, app = null, profil = "", onZiel = null, speicher = MOTOR_SPEICHER, laden = autopilotLesen, setzen = stufeSetzen }) {
  // la rue : dans « Alle Autopiloten », un clic entre dans la maison d'un autopilote, « Alle Autopiloten » en ressort (rien n'est relu)
  const [haus, setHaus] = useState(null), kopf = useRef(null), ort = useMemo(() => (haus && autopilotOrt(haus)) || start, [haus, start]);
  const gehe = (id) => { setHaus(id); setTag(null); setMeldung(null); requestAnimationFrame(() => { const k = kopf.current; if (k) { k.focus({ preventScroll: true }); k.scrollIntoView({ block: "start" }); } }); };
  useEffect(() => speicher.halten({ profil, namen: namenDarf(profil), app }), [speicher, profil, app]);
  const motor = useSyncExternalStore(speicher.abonnieren, speicher.stand, speicher.stand);
  const [dazu, setDazu] = useState(null), [tag, setTag] = useState(null), [meldung, setMeldung] = useState(null), [laeuft, setLaeuft] = useState(false), [mal, setMal] = useState(0);
  const lebt = useRef(true); useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);
  useEffect(() => { let da = true; laden({ profil, schon: mal ? null : (app && app._q) || null }).then((r) => { if (da) setDazu(r); }, () => { if (da) setDazu({}); }); return () => { da = false; }; }, [profil, app, laden, mal]);
  const m = useMemo(() => { const q = motor && speicher.quellen(); return q ? autopilotModell({ ...q, ...(dazu || {}) }, { jetzt: motor.jetzt, ort, tag }) : null; }, [motor, speicher, dazu, ort, tag]);
  const strasse = useMemo(() => { const q = motor && !start.bereich && !haus && speicher.quellen(); return q ? strasseModell({ ...q, ...(dazu || {}) }, { jetzt: motor.jetzt }) : null; }, [motor, speicher, dazu, start, haus]);
  const treppe = useMemo(() => { const q = motor && speicher.quellen(); return q ? treppeModell(q.autonomie, { bereich: ort.bereich }) : null; }, [motor, speicher, ort]);
  const innen = useMemo(() => (m ? { modell1222: m.haus } : null), [m]);
  const neu = () => { speicher.neu(); setMal((n) => n + 1); };
  const stelle = async ({ id, titel, von, nach, grund, zurueck = false }) => {
    if (laeuft) return; setLaeuft(true); setMeldung(null);
    let r; try { r = await setzen({ id, stufe: nach, grund }, { profil, darf: m.aufstieg.darf }); } catch { r = { ok: false, text: "Nicht gespeichert. Bitte erneut versuchen." }; }
    if (!lebt.current) return; setLaeuft(false);
    if (r.ok) { setMeldung({ text: `${titel}: Stufe ${von} → ${nach} gespeichert.`, zurueck: zurueck ? null : { id, titel, von: nach, nach: von } }); neu(); } else setMeldung({ fehler: true, text: `${titel}: ${r.text}` });
  };
  const ficheZusatz = (F) => {
    const x = F.aufstieg; if (!x || (x.art !== "hoch" && x.art !== "runter")) return null;
    if (!m.aufstieg.darf) return <p className="el-wer">{tt("Die Stufe stellt nur die Geschäftsführung ein.")}</p>;
    return <button type="button" className="el-geste" data-geste="autopilot-stufe" disabled={laeuft} onClick={() => stelle({ id: x.id, titel: x.titel, von: x.stufe, nach: x.ziel, grund: `Verlauf: ${verlaufText(x.verlauf)}` })}>{`${tt("Übernehmen")}: ${tt("Stufe")} ${x.ziel}`}</button>;
  };
  return (
    <section className="va" aria-label={ort.titel} data-ort={ort.ort} data-anker="planspiel.ville-autopilot-1222">
      <style>{AUTOPILOT_CSS}</style>
      {!m ? <p role="status">{tt("Der Autopilot wird gelesen …")}</p> : <>
        {haus ? <button type="button" className="va-knopf va-raus" data-geste="autopilot-alle" onClick={() => gehe(null)}><span aria-hidden="true">←</span> {tt(start.titel)}</button> : null}
        <h3 ref={kopf} tabIndex={-1}>{tt(ort.titel)}</h3>
        <Durchgang l={m.lauf} onNeu={neu} />
        <div aria-live="polite">{meldung ? <p className="va-meldung" data-fehler={meldung.fehler ? "" : undefined}><span>{meldung.text}</span>
          {meldung.zurueck ? <button type="button" className="va-knopf" data-geste="autopilot-zurueck" disabled={laeuft} onClick={() => stelle({ ...meldung.zurueck, grund: "Rückgängig", zurueck: true })}>{tt("Rückgängig")}</button> : null}</p> : null}</div>
        {strasse ? <Strasse m={strasse} onHaus={gehe} /> : null}
        <TageBild key={ort.ort} tage={m.tage} teil={m.teil} tag={tag} onTag={setTag} />
        <Ansicht1222 key={`a:${ort.ort}`} innen={innen} leiste={false} ficheZusatz={ficheZusatz} onZiel={onZiel} thema="dunkel" />
        {treppe ? <Treppe key={`t:${ort.ort}`} m={treppe} /> : null}
      </>}
    </section>
  );
}
