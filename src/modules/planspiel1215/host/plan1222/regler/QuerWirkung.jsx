// SMART-1 · 26.12.2026 — l'effet d'un réglage sur les autres Bahnhöfe (quer1226.js calcule ; clé zwilling:quer_wirkung_1226). Pas de `quer` : rien.
// La phrase utile et les Bahnhöfe d'abord ; comment c'est compté, sous « Warum? » (COORD, 26.12.) : `saetze` = les phrases de l'effet, `children` = ce que l'écran ajoute.
import { useId, useState } from "react";
import { tt } from "../../../../../i18n.js";
import { querGruende } from "./quer1226.js";
import "./quer1226.css";

export default function QuerWirkung({ quer, saetze = [], children = null }) {
  const [auf, setAuf] = useState(false), id = useId();
  if (!quer) return null;
  const gruende = [...saetze, ...querGruende(quer)];
  return (
    <div className="qw26" data-quer="" data-anker="zwilling.regler.quer">
      <p className="qw26-titel">{tt(quer.titel)}{quer.grund ? <>: <span>{tt(quer.grund)}</span></> : null}</p>
      {quer.zeilen.length ? <dl>{quer.zeilen.map((z) => <div key={z.nr} data-quer-ort={z.ort} data-ohne={z.stunden == null ? "" : undefined}><dt>{tt(z.name)}</dt><dd>{z.kurz || z.text}</dd></div>)}</dl> : null}
      {gruende.length || children ? <button type="button" className="qw26-warum" aria-expanded={auf} aria-controls={id} onClick={() => setAuf(!auf)}>{tt("Warum?")}</button> : null}
      {auf ? <div id={id} className="qw26-gruende">{gruende.map((t) => <p key={t}>{tt(t)}</p>)}{children}</div> : null}
    </div>
  );
}
