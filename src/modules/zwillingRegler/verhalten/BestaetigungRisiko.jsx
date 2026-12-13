// ============================================================
//  Z1 · fix 5 (13.12.2026) — BESTÄTIGUNG : le risque à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien, rien lu).
//
//  Trois pièces pour le board « Wer hat nicht bestätigt » (UnbestaetigtBoard.jsx), posées sur des lignes existantes :
//   · useBestaetigungRisiko (useBestaetigungRisiko.js) — lit les réponses passées (state:conf2) seulement sous la clé, et calcule l'image du risque ;
//   · risikoReihe (bestaetigungRisiko.js) — les lignes du board, risque d'abord (AUS : les mêmes lignes, même ordre, même tableau) ;
//   · RisikoChip            — sur chaque ligne : « Risiko hoch / mittel », « Warum? » déplie les règles qui ont compté ;
//   · BestaetigungRisikoPanel (défaut) — « Vor Montag melden » : les Schichten qui ne tiendront pas, par jour.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { dayDate } from "../../../lib/dates.js";
import { RISIKO_WORT } from "./bestaetigungRisiko.js";
import { ZVH_CSS } from "./stil.js";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];


const TON = Object.freeze({ hoch: "rot", mittel: "orange", niedrig: "ok" });

/** La pastille d'une ligne, avec « Warum? ». Rien sans image. */
export function RisikoChip({ bild, zeile }) {
  const r = bild && zeile ? bild.risikoVon(zeile) : null;
  if (!r || r.stufe === "niedrig") return null;
  return (
    <details className="zvh-warum" data-anker="zwilling.bestaetigung-risiko" data-stufe={r.stufe}>
      <summary><span className="zvh-pille" data-ton={TON[r.stufe]}>{tt(RISIKO_WORT[r.stufe])}</span><span className="zvh-warum-t">{tt("Warum?")}</span></summary>
      <ul className="zvh-gruende" aria-label={tt("Warum?")}>{r.gruende.map((g, i) => <li key={i}>{tt(g)}</li>)}</ul>
    </details>
  );
}

const tagText = (e, monday) => {
  const d = monday ? dayDate(monday, e.tag) : null;
  const dm = d ? `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.` : "";
  return `${tt(TAGE[e.tag] || "")} ${dm}`.trim();
};
const GRUND_TEXT = Object.freeze({ "abgelehnt": "Abgelehnt — Ersatz nötig", "ohne Zusage, Risiko hoch": "Keine Zusage, Risiko hoch" });
const MAX = 8;

/** « Vor Montag melden » : les Schichten qui ne tiendront pas. Rien sans image ; calme vrai quand il n'y en a pas. */
export default function BestaetigungRisikoPanel({ bild, week }) {
  const [alle, setAlle] = useState(false);
  if (!bild || !week) return null;
  const n = bild.haeltNicht.length;
  const abgelehnt = bild.haeltNicht.filter((x) => x.grund === "abgelehnt").length;
  const sicht = alle ? bild.haeltNicht : bild.haeltNicht.slice(0, MAX);
  return (
    <section className="zvh no-print" data-anker="zwilling.vor-montag" aria-label={tt("Zwilling · Vor Montag")}>
      <style>{ZVH_CSS}</style>
      <div className="zvh-kopf">
        <div className="zvh-kopf-t">
          <span className="zvh-ueber">{tt("Zwilling · Vor Montag")}</span>
          <h3 className="zvh-titel">{n ? `${n} ${tt(n === 1 ? "Schicht hält voraussichtlich nicht" : "Schichten halten voraussichtlich nicht")}` : tt("Keine Schicht mit erkennbarem Risiko")}</h3>
          <p className="zvh-sub">{tt("Gereiht nach Absage, abgelaufener Frist, Beginn in weniger als 3 Tagen und der Antwortgewohnheit der letzten 8 Wochen.")}</p>
        </div>
      </div>
      {n || bild.zahl.hoch || bild.zahl.mittel ? (
        <ul className="zvh-zahlen" aria-label={tt("Kennzahlen")}>
          <li className="zvh-zahl" data-ton={bild.zahl.hoch ? "rot" : "ok"}><b>{bild.zahl.hoch}</b><span>{tt("Personen mit hohem Risiko")}</span></li>
          <li className="zvh-zahl" data-ton={bild.zahl.mittel ? "orange" : "ok"}><b>{bild.zahl.mittel}</b><span>{tt("Personen mit mittlerem Risiko")}</span></li>
          <li className="zvh-zahl" data-ton={abgelehnt ? "rot" : "ok"}><b>{abgelehnt}</b><span>{tt("Schichten abgelehnt")}</span></li>
        </ul>
      ) : null}
      {n ? (
        <ul className="zvh-liste" aria-label={tt("Schichten, die voraussichtlich nicht halten")}>
          {sicht.map((x, i) => (
            <li key={`${x.e.id || i}`} className="zvh-z" data-ton={x.grund === "abgelehnt" ? "rot" : "orange"}>
              <span className="zvh-tag">{tagText(x.e, week.monday)}{x.e.uhrzeit ? <small>{x.e.uhrzeit}</small> : null}</span>
              <span className="zvh-was"><b>{x.name}</b>{x.e.baustelle ? ` · ${x.e.baustelle}` : ""}</span>
              <span className="zvh-grund">{tt(GRUND_TEXT[x.grund] || x.grund)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {n > MAX ? <button type="button" className="zvh-k zvh-mehr" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}{alle ? "" : ` (${n})`}</button> : null}
    </section>
  );
}
