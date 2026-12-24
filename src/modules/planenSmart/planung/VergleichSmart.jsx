// S6-PLANEN (V5 §7.4.5) — sous « Vergleich » : la charge du mois, le Lohn estimé d'une variante, et les variantes gardées.
import { tt } from "../../../i18n.js";
import { stundenText } from "../../../lib/planung/wochenLots.js";
import { STRATEGIE_LABEL } from "../../einsatzsteuerung/logic.js";
import { monatsLast, planAbdruck, variantenBleiben } from "./vergleich.js";
import { variantenKosten, siehtVariantenKosten } from "./variantenKosten.js"; import { euro } from "../../../lib/format.js";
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
/** Le Lohn estimé des Schichten proposées, pour qui voit déjà « Lohn ≈ » au Wochenplan ; sinon rien. Ce qui manque se dit, jamais 0. */
export function VariantenKosten({ week, vorschlag, stammdaten }) {
  if (!siehtVariantenKosten()) return null;
  const k = variantenKosten({ week, vorschlag, stammdaten });
  return (
    <p className="ps-satz" data-anker="planung.variante-kosten">
      {tt("Lohn der vorgeschlagenen Schichten")}: {!k || k.euro == null ? tt("nicht berechnet") : `≈ ${euro(k.euro)}`}
      {k && k.ohneSatz.length ? <span className="ps-offen"> · {tt("Stundensatz fehlt")}: {k.ohneSatz.join(", ")}</span> : null}
      {` · ${tt("ohne Fahrt und Unterkunft")}`}
    </p>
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
          <b>{tt(STRATEGIE_LABEL[x.strategie] || x.strategie)} · {new Date(x.um).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })}</b>
          <p className="ps-satz">{x.zahlen.besetzt} / {x.zahlen.besetzt + x.zahlen.leer} {tt("Posten besetzt")} · {stundenText(x.zahlen.minuten)}{x.machbar ? ` · ${x.zahlen.km == null ? tt("Kilometer nicht gelesen") : `${x.zahlen.km} km`} · ${x.zahlen.naechte} ${tt(x.zahlen.naechte === 1 ? "Nacht" : "Nächte")}` : ""}</p>
          {x.abdruck !== jetzt ? <p className="ps-satz ps-offen">{tt("Der Plan hat sich seitdem geändert. Bitte neu rechnen.")}</p> : null}
          <button type="button" className="pa2-btn" onClick={() => gemerkt.weg(x.id)}>{tt("Entfernen")}</button>
        </div>))}
      <p className="ps-satz">{tt(variantenBleiben(week.tag) ? "Gemerkt für dich auf diesem Gerät. Beträge werden nicht gespeichert." : "Gemerkt bis zum Schließen der App.")}</p>
    </div>
  );
}
