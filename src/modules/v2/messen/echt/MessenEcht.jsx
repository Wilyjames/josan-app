// ============================================================
//  V2 · MESSEN · echt/MessenEcht.jsx (compte 3, K-MESSEN-ECHT, 19.12) — l'écran Nutzen (ansicht/nutzen/V2Nutzen.jsx, relais
//  nutzenDazu, ligne existante complétée) reçoit les faits RÉELS du §18.6 :
//   · `messenEchtDazu(el)` : clé concept:v2_messen_echt_1219 AUS → `el` LUI-MÊME (octet) ; AN → l'hôte qui lit une fois
//     (v2_messen_lesen_1219, par la porte commune appSupabase) puis rend `el` avec `eingaben`, et dessous « Live gelesen »
//     et « Was für die Messung noch fehlt » (FEHLT_ECHT).
//  Le relais n'est monté que pour la Geschäftsführung et l'Administrator (darfNutzenSehen) : un Mitarbeiter ne voit rien.
//  Lecture seule : rien n'est écrit ni envoyé. Source non lue → « nicht gelesen » / « nicht gemessen », jamais 0.
// ============================================================
import { cloneElement, useEffect, useState } from "react";
import { tt } from "../../../../i18n.js";
import { appSupabase } from "../../kern/appTor.js";
import { messenEchtAn } from "./schalter.js";
import { messenLesen, FEHLT_ECHT } from "./lesen.js";
import { INDIKATOREN } from "../../gedaechtnis/nutzen.js";

/** Le client serveur par la porte commune (aucun import de src/supabase.js) ; porte vide → erreur → « nicht gelesen ». */
async function echtesRpc(name, args) {
  const supabase = appSupabase();
  if (!supabase) return { fehler: true };
  const { data, error } = await supabase.rpc(name, args);
  return error || data == null ? { fehler: true } : data;
}
const standardLesen = () => messenLesen({ rpc: echtesRpc });
const TITEL = Object.fromEntries(INDIKATOREN.map((i) => [i.key, i.titel]));

export function MessenEchtHost({ kind, lesen = standardLesen, anfang = null }) {
  const [r, setR] = useState(anfang);
  useEffect(() => {
    if (anfang) return undefined;
    let lebt = true;
    Promise.resolve().then(lesen).then((x) => { if (lebt) setR(x || { gelesen: false, eingaben: { spur: null, register: null } }); })
      .catch(() => { if (lebt) setR({ gelesen: false, eingaben: { spur: null, register: null } }); });
    return () => { lebt = false; };
  }, [lesen, anfang]);
  const e = r ? r.eingaben : { spur: null, register: null };
  const quelle = (name, x) => <span className="v2e-chip" data-gelesen={x ? "ja" : "nein"}>{tt(name)}: {tt(x ? x.text : r ? "nicht gelesen" : "wird gelesen")}</span>;
  return (
    <>
      {cloneElement(kind, { eingaben: { ...(kind.props.eingaben || {}), spur: e.spur, register: e.register } })}
      <div className="v2e-karte" data-v2-messen-echt={r ? (r.gelesen ? "gelesen" : "nicht-gelesen") : "laedt"}>
        <h3>{tt("Live gelesen")}</h3>
        <div className="v2e-quellen">{quelle("Autopilot-Spur", e.spur)}{quelle("Entscheidungsregister", e.register)}</div>
        <details data-v2-messen-fehlt="">
          <summary>{tt("Was für die Messung noch fehlt")} ({Object.keys(FEHLT_ECHT).length})</summary>
          <ul>{Object.entries(FEHLT_ECHT).map(([k, t]) => <li key={k} data-indikator={k}><b>{tt(TITEL[k] || k)}</b> · {tt(t)}</li>)}</ul>
        </details>
        <p className="v2e-leise">{tt("Nur Lesen. Lohn wird nicht gelesen; Entscheidungen aus dem Lohnbereich werden nur gezählt.")}</p>
      </div>
    </>
  );
}

/** Le relais : AUS → `el` lui-même (même objet) ; AN → l'hôte qui lit puis rend `el` avec les faits réels. */
export function messenEchtDazu(el, { an = messenEchtAn, lesen = undefined } = {}) {
  if (!an()) return el;
  return <MessenEchtHost kind={el} {...(lesen ? { lesen } : {})} />;
}
