// SMART-1 · 26.12.2026 — l'effet d'un réglage sur les autres Bahnhöfe, en lignes (quer1226.js calcule ; clé zwilling:quer_wirkung_1226). Pas de `quer` : rien.
import { tt } from "../../../../../i18n.js";
import "./quer1226.css";

export default function QuerWirkung({ quer }) {
  if (!quer) return null;
  return (
    <div className="qw26" data-quer="" data-anker="zwilling.regler.quer">
      <p className="qw26-titel">{tt(quer.titel)}{quer.grund ? <>: <span>{tt(quer.grund)}</span></> : null}</p>
      {quer.zeilen.length ? <dl>{quer.zeilen.map((z) => <div key={z.nr} data-quer-ort={z.ort} data-ohne={z.stunden == null ? "" : undefined}><dt>{tt(z.name)}</dt><dd>{z.text}</dd></div>)}</dl> : null}
      {quer.saetze.map((t) => <p key={t} className="qw26-satz">{tt(t)}</p>)}
    </div>
  );
}
