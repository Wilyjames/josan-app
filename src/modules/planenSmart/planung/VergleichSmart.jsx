// S6-PLANEN (V5 §7.4.5) — sous « Vergleich » : la charge du mois, et les variantes gardées jusqu'à la fermeture de l'app.
import { tt } from "../../../i18n.js";
import { stundenText } from "../../../lib/planung/wochenLots.js";
import { STRATEGIE_LABEL } from "../../einsatzsteuerung/logic.js";
import { monatsLast, planAbdruck } from "./vergleich.js";
import "./planungSmart.css";

const monatText = (m) => { const [j, n] = m.split("-"); return `${n}/${j}`; };
export function MonatsLast({ week, vorschlag, ctxFuer }) {
  const mm = week && typeof ctxFuer === "function" ? (ctxFuer(new Date(week.monday)) || {}).monatsMinuten : null, l = monatsLast({ week, vorschlag, monatsMinuten: mm });
  if (!l) return <p className="ps-satz" data-anker="planung.monatslast">{tt("Stunden im Monat: nicht gelesen.")}</p>;
  const r = l.nachher;
  return (
    <div className="ps-luecke" data-anker="planung.monatslast">
      <b>{tt("Stunden im Monat")} ({l.monate.map(monatText).join(" + ")})</b>
      <p className="ps-satz">{tt("Am meisten")}: {r.max.name} ({stundenText(r.max.minuten)}) · {tt("am wenigsten")}: {r.min.name} ({stundenText(r.min.minuten)})</p>
      <p className="ps-satz">{tt("Abstand")}: {l.vorher.spanne !== r.spanne ? `${stundenText(l.vorher.spanne)} → ` : ""}{stundenText(r.spanne)}{vorschlag ? ` · ${tt("mit dem offenen Entwurf")}` : ""}</p>
    </div>
  );
}
export function Gemerkt({ week, gemerkt }) {
  if (!gemerkt.liste.length) return null;
  const jetzt = planAbdruck(week);
  return (
    <div className="ps-luecken" data-anker="planung.gemerkt">
      <b>{tt("Gemerkte Varianten")}</b>
      {gemerkt.liste.map((x) => (
        <div key={x.id} className="ps-luecke">
          <b>{tt(STRATEGIE_LABEL[x.strategie] || x.strategie)} · {new Date(x.um).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })}</b>
          <p className="ps-satz">{x.zahlen.besetzt} / {x.zahlen.besetzt + x.zahlen.leer} {tt("Posten besetzt")} · {stundenText(x.zahlen.minuten)}{x.machbar ? ` · ${x.zahlen.km == null ? tt("Kilometer nicht gelesen") : `${x.zahlen.km} km`} · ${x.zahlen.naechte} ${tt("Nächte")}` : ""}</p>
          {x.abdruck !== jetzt ? <p className="ps-satz ps-offen">{tt("Der Plan hat sich seitdem geändert. Bitte neu rechnen.")}</p> : null}
          <button type="button" className="pa2-btn" onClick={() => gemerkt.weg(x.id)}>{tt("Entfernen")}</button>
        </div>))}
      <p className="ps-satz">{tt("Gemerkt bis zum Schließen der App. Kosten: nicht berechnet, dafür bräuchte es die Löhne.")}</p>
    </div>
  );
}
