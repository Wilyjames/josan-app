// ============================================================
//  PUPITRE · PROBE (clé planspiel:pupitre_probe_1218, AUS) — le bloc « Probe vor dem Übernehmen » : règle actuelle, modification,
//  données utilisées, ce qui change Ablauf par Ablauf et pas par pas, limites (dont PROBE_GRENZE). Monté par des lignes
//  EXISTANTES complétées de PultRegler.jsx, MotorPult.jsx et StoppLeiste.jsx, à l'intérieur de leur dialogue de confirmation.
//  Calcul : ./probe.js (pur). Styles : SA feuille (id ps-pult-probe-stil), posée seulement quand une Probe s'affiche ; rem.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../../i18n.js";
import { STUFE_NAME } from "../../lesen/pupitre.js";
import { PROBE_TEXT } from "./probe.js";

export const PROBE_CSS = `.ps-pult .pp-probe{margin:.5rem 0;display:flex;flex-direction:column;gap:.375rem;font-size:var(--fs-sm,.875rem);color:#E8F0F6}
.ps-pult .pp-probe dl{display:grid;grid-template-columns:minmax(6rem,auto) 1fr;gap:.25rem .75rem;margin:0}
.ps-pult .pp-probe dt{color:#B9CEDC}
.ps-pult .pp-probe dd{margin:0;min-width:0;overflow-wrap:anywhere}
.ps-pult .pp-probe ul{margin:0;padding-left:1.125rem;display:flex;flex-direction:column;gap:.25rem}
.ps-pult .pp-probe li{overflow-wrap:anywhere}
.ps-pult .pp-probe .pp-probe-grenze{border-left:.1875rem solid var(--ps-gold,#FFD27A);padding-left:.5rem}
@media (max-width:30rem){.ps-pult .pp-probe dl{grid-template-columns:1fr}}`;
function probeStil() {
  if (typeof document === "undefined" || document.getElementById("ps-pult-probe-stil")) return;
  const s = document.createElement("style"); s.id = "ps-pult-probe-stil"; s.textContent = PROBE_CSS; document.head.appendChild(s);
}

const SEITE = 8;
const stufe = (n) => (Number.isInteger(n) ? `${n} · ${tt(STUFE_NAME[n] || "")}` : tt("nicht gemessen"));

export function ProbeBlick({ probe }) {
  const [zeigen, setZeigen] = useState(SEITE);
  useEffect(() => { probeStil(); }, []);
  if (!probe) return null;
  return (
    <div className="pp-probe" data-anker="planspiel-pupitre.probe" role="region" aria-label={tt(probe.titel)}>
      <b>{tt(probe.titel)}</b>
      <dl>
        <dt>{tt(PROBE_TEXT.regel)}</dt><dd data-probe="regel">{tt(probe.regel)}</dd>
        <dt>{tt(PROBE_TEXT.aenderung)}</dt><dd data-probe="aenderung">{tt(probe.aenderung)}</dd>
        <dt>{tt(PROBE_TEXT.daten)}</dt><dd data-probe="daten">{probe.daten.map(tt).join(" · ")}</dd>
      </dl>
      <span>{tt(PROBE_TEXT.folgen)}{probe.zeilen.length ? ` · ${probe.zeilen.length} ${tt(probe.zeilen.length === 1 ? "Ablauf" : "Abläufe")}` : ""}{probe.unveraendert ? ` · ${probe.unveraendert} ${tt("unverändert")}` : ""}</span>
      {probe.zeilen.length ? (
        <ul data-probe="folgen">
          {probe.zeilen.slice(0, zeigen).map((z) => (
            <li key={z.id} data-probe-ablauf={z.id}>
              <b>{tt(z.titel)}</b>{`: ${tt(z.vorherText)} → ${tt(z.nachherText)}`}
              {z.schritte.length ? <> · {z.schritte.map((x) => `${tt(x.text || x.id)} ${stufe(x.vorher)} → ${stufe(x.nachher)}${x.gedeckelt ? ` (${tt("gedeckelt auf")} ${x.deckel})` : ""}`).join(" · ")}</> : null}
            </li>
          ))}
        </ul>
      ) : <p className="pp-meldung" data-probe="nichts">{tt(PROBE_TEXT.nichts)}</p>}
      {probe.zeilen.length > zeigen ? <button type="button" className="pp-knopf" onClick={() => setZeigen(zeigen + SEITE)}>{`${tt("Mehr zeigen")} (${probe.zeilen.length - zeigen})`}</button> : null}
      {probe.offen != null ? <p className="pp-meldung" data-probe="offen">{`${tt("Offene Aufträge in diesen Abläufen")}: ${probe.offen}`}</p> : null}
      <ul data-probe="grenzen" aria-label={tt(PROBE_TEXT.grenzen)}>
        {probe.grenzen.map((g, i) => <li key={g} className={i === 0 ? "pp-probe-grenze" : undefined}>{tt(g)}</li>)}
      </ul>
    </div>
  );
}
