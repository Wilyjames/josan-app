// JUMEAU-2 26.12.2026 — der Lohn-Monat nennt die bestätigten Schichten ohne Feststellung und stellt sie auf Wunsch fest (konstatMonat1226.js).
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { dateLabel, monthLabel, DAYS_S } from "../../../lib/dates.js";
import { konstatFeststellen, konstatZuruecknehmen, namenMitZahl } from "../konstatMonat1226.js";
import { abgesagtSatz } from "../../durchfuehrung/absageTor1226.js";
import { durchfuehrungRepository } from "../../durchfuehrung/repository.js";
import "../konstatMonat1226.css";

const std = (min) => `${(Math.round(min / 6) / 10).toLocaleString("de-DE")} Std.`;
const anzahl = (n) => `${n} ${tt(n === 1 ? "Schicht" : "Schichten")}`;

export default function KonstatMonat({ wochen = [], monat, darf = false, wer = "", maIdVon, toast, onWoche = null, monate = [], onMonat = null, repo = durchfuehrungRepository }) {
  const [laeuft, setLaeuft] = useState(false), [fertig, setFertig] = useState(null);
  const alle = wochen.flatMap((w) => [...w.da, ...w.weg]), da = wochen.flatMap((w) => w.da), weg = wochen.flatMap((w) => w.weg);
  const sagen = (t, art) => toast && toast(t, art);
  const feststellen = async (liste) => {
    const l = liste.flatMap((w) => w.da), min = l.reduce((n, e) => n + (+e.net || 0), 0); if (!l.length || laeuft) return;
    if (!await frage({ titel: l.length === 1 ? tt("Hat diese Schicht stattgefunden?") : `${tt("Haben diese")} ${anzahl(l.length)} ${tt("stattgefunden?")}`, gefahr: false,
      text: `${std(min)} ${tt("zählen danach in den Lohn für")} ${monthLabel(monat)}.`, details: namenMitZahl(l), okLabel: tt("Ja, als durchgeführt feststellen") })) return;
    setLaeuft(true);
    try {
      const r = await konstatFeststellen({ wochen: liste, maIdVon, akteur: wer, repo });
      setFertig({ ...r, text: [r.posten.length ? `${anzahl(r.posten.length)} ${tt("festgestellt")}` : tt("Es wurde nichts festgestellt"), r.zu.length ? `${r.zu.length} ${tt("aus abgeschlossenen Monaten übersprungen")}` : "",
        abgesagtSatz(r.abgesagt), r.geaendert.length ? `${tt("inzwischen anders festgestellt")}: ${r.geaendert.map((z) => z.name).join(", ")}` : "", r.fehler ? tt(r.fehler) : ""].filter(Boolean).join(". ") + "." });
    } finally { setLaeuft(false); }
  };
  const zurueck = async () => {
    setLaeuft(true);
    try { const r = await konstatZuruecknehmen({ posten: fertig.posten, akteur: wer, grund: tt("Im Lohn-Monat zurückgenommen"), repo }); setFertig(null); sagen(`${anzahl(r.n)} ${tt("wieder offen")}${r.nicht.length ? ` · ${tt("nicht zurückgenommen")}: ${r.nicht.map((z) => z.name).join(", ")}` : ""}`, r.nicht.length ? "warn" : undefined); } finally { setLaeuft(false); }
  };
  const andere = monate.filter((m) => m.monat !== monat);
  if (!alle.length && !fertig && !andere.length) return null;
  return (
    <div className="km-block no-print" data-anker="lohn-konstat-monat" aria-busy={laeuft || undefined}>
      {alle.length > 0 && <p className="km-satz"><b>{alle.length} {tt(alle.length === 1 ? "bestätigte Schicht ohne Feststellung" : "bestätigte Schichten ohne Feststellung")}</b>{", "}{std(alle.reduce((n, e) => n + (+e.net || 0), 0))} {tt("sind deshalb nicht im Lohn.")}</p>}
      {fertig && <p className="km-fertig" role="status"><span>{fertig.text}</span>{fertig.posten.length > 0 && <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={zurueck}>{tt("Rückgängig")}</button>}</p>}
      {alle.length > 0 && <ul className="km-liste">{wochen.map((w) => (
        <li key={w.tag}>
          <details><summary><b>{w.tag}</b><span>{anzahl(w.da.length + w.weg.length)} · {std(w.minuten)}</span></summary>
            <ul>{[...w.da, ...w.weg].map((e) => <li key={e.id}>{e.name} · {tt(DAYS_S[e.tag])} {dateLabel(e.date)} · {e.uhrzeit} · {e.baustelle}{w.weg.includes(e) ? ` · ${tt("laut Antrag abwesend")}` : ""}</li>)}</ul></details>
          <span className="km-tun">{darf && w.da.length > 0 && wochen.length > 1 && <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => feststellen([w])}>{w.da.length} {tt("feststellen")}</button>}
            {onWoche && <button type="button" className="btn-ghost sm" onClick={() => onWoche(w.tag)}>{tt("Einzeln ansehen")}</button>}</span>
        </li>))}</ul>}
      {weg.length > 0 && <p className="km-neben">{anzahl(weg.length)} {tt("laut Antrag abwesend, bitte einzeln ansehen")}: {namenMitZahl(weg)}.</p>}
      {darf && da.length > 0 && <button type="button" className="btn sm km-alle" disabled={laeuft} onClick={() => feststellen(wochen)}>{da.length === 1 ? tt("Schicht als durchgeführt feststellen") : `${tt("Alle")} ${da.length} ${tt("als durchgeführt feststellen")}`}</button>}
      {onMonat && andere.length > 0 && <p className="km-fertig km-monate"><span>{tt("Auch noch offen")}:</span>{andere.map((m) => <button key={m.monat} type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => onMonat(m.monat)}>{monthLabel(m.monat)} ({m.n})</button>)}</p>}
      {!darf && alle.length > 0 && <p className="km-neben">{tt("Feststellen kann die Einsatzleitung oder die Lohnbuchhaltung.")}</p>}
    </div>
  );
}
