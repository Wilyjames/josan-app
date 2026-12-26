// ZWILLING NACH PLANSPIEL 1223 · Z3 — LES DÉCISIONS DU LOHN À L'ÉCRAN. Rendu PUR : faelle.js range, l'hôte lit et ouvre. Une ligne par décision ; la toucher montre
// ce qui s'est passé, la proposition, l'effet et UN bouton, qui ouvre l'écran où la personne décide. Rien n'est écrit ici. Sans le droit à l'écran Lohn : rien.
import { useInsertionEffect, useState } from "react";
import VorschlagMarke from "../../../gemeinsam/VorschlagMarke1226.jsx"; import { NICHTS_GETAN } from "../../../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../../../i18n.js";
import { PROFIL_NAME } from "../modell.js";
import { stilSetzen } from "../stil.js";
import { lohnSicht } from "./faelle.js";

const HOECHSTENS = 5, STAND = { offen: "läuft noch", bereit: "bereit", blockiert: "noch nicht bereit", geschlossen: "abgeschlossen" };
const Wert = ({ name, wert }) => (wert ? <><dt>{tt(name)}</dt><dd data-nicht={wert === "nicht gelesen" ? "" : undefined}>{tt(wert)}</dd></> : null);

function Zeile({ f, auf, onAuf, onZiel, offen }) {
  const id = `znl-${f.id}`;
  return (
    <li className="zne-fall" data-fall={f.id} data-dringend={f.blockiert ? "" : undefined}>
      <button type="button" className="zne-zeile" aria-expanded={auf} aria-controls={id} onClick={onAuf}>
        <span className="zne-titel">{auf ? tt(f.titel) : <><span className="zne-was">{tt(f.titel)}</span>{f.wer ? <small><span>{f.wer}</span></small> : null}</>}</span><span className="zne-tun">{tt(auf ? "Schließen" : "Ansehen")}</span>
      </button>
      {auf ? <div className="zne-innen" id={id}>
        <p className="zne-satz">{tt(f.geschehen)}</p>
        <p className="zne-vorschlag" data-vorschlag=""><VorschlagMarke noch={NICHTS_GETAN} /><b>{tt(f.vorschlag)}</b></p>
        {f.geste && offen(f.geste.ziel) ? <button type="button" className="zne-knopf" data-art="prim" data-geste="zne-lohn" onClick={() => onZiel(f.geste.ziel, f)}>{tt(f.geste.name)}</button> : null}
        <dl className="zne-werte zne-fragen"><Wert name="Entscheidet" wert={PROFIL_NAME[f.dran] || ""} /><Wert name="Danach" wert={f.wirkung} /><Wert name="Sonst" wert={f.sonst} /></dl>
      </div> : null}
    </li>
  );
}

/** @param monate [lohnFaelle(…)] du plus ancien au plus récent ; undefined = on lit encore ; null = nicht gelesen. @param onZiel ({ view, tab, name, monat }, fall) ; @param offen (ziel) → l'écran est ouvert à ce profil */
export default function LohnEntscheidungen({ profil, monate, onZiel = () => {}, offen = () => true, startFall = null }) {
  useInsertionEffect(() => { stilSetzen(); }, []);
  const [offenId, setAuf] = useState(startFall), [alle, setAlle] = useState(false);
  if (!lohnSicht(profil)) return null;
  const l = Array.isArray(monate) ? monate.filter((m) => m && m.name) : [], faelle = l.flatMap((m) => m.faelle), sicht = alle ? faelle : faelle.slice(0, HOECHSTENS), nicht = l.filter((m) => m.nichtGelesen.length);
  return (
    <section className="zne zne-teil" data-anker="zne.lohn">
      <header className="zne-kopf"><h2>{tt("Lohn")}</h2><span>{l.map((m) => `${tt(m.name)}: ${tt(STAND[m.stand] || "nicht gelesen")}`).join(" · ")}</span></header>
      {monate === undefined ? <p className="zne-ruhe" role="status">{tt("Wird gelesen …")}</p>
        : !l.length ? <p className="zne-nicht" role="status">{tt("nicht gelesen")}: {tt("Lohn")}</p>
          : faelle.length ? <ol className="zne-liste">{sicht.map((f) => <Zeile key={f.id} f={f} auf={f.id === offenId} onAuf={() => setAuf(f.id === offenId ? null : f.id)} onZiel={onZiel} offen={offen} />)}</ol>
            : nicht.length ? null : <p className="zne-ruhe">{tt("Im Lohn ist gerade nichts zu entscheiden.")}</p>}
      {faelle.length > sicht.length ? <button type="button" className="zne-knopf" data-art="text" onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({faelle.length})</button> : null}
      {nicht.map((m) => <p className="zne-nicht" role="status" key={m.monat} data-anker="zne.lohn-nicht">{tt("nicht gelesen")}: {m.nichtGelesen.map((x) => tt(x)).join(", ")} ({tt(m.name)})</p>)}
    </section>
  );
}
