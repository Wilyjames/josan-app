// ============================================================
//  Z1 · fix 5 (13.12.2026) — BESTÄTIGUNG : le risque à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien, rien lu).
//
//  Trois pièces pour le board « Wer hat nicht bestätigt » (UnbestaetigtBoard.jsx), posées sur des lignes existantes :
//   · useBestaetigungRisiko (useBestaetigungRisiko.js) — lit les réponses passées (state:conf2) seulement sous la clé, et calcule l'image du risque ;
//   · risikoReihe (bestaetigungRisiko.js) — les lignes du board, risque d'abord (AUS : les mêmes lignes, même ordre, même tableau) ;
//   · RisikoChip            — sur chaque ligne : « Risiko hoch / mittel », « Warum? » déplie les règles qui ont compté ;
//   · BestaetigungRisikoPanel (défaut) — « Vor Montag melden » : les Schichten qui ne tiendront pas, par jour.
// ============================================================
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
      <summary title={tt("Warum?")}><span className="zvh-pille" data-ton={TON[r.stufe]}>{tt(RISIKO_WORT[r.stufe])}</span></summary>
      <ul className="zvh-gruende" aria-label={tt("Warum?")}>{r.gruende.map((g, i) => <li key={i}>{tt(g)}</li>)}</ul>
    </details>
  );
}

const tagText = (e, monday) => {
  const d = monday ? dayDate(monday, e.tag) : null;
  const dm = d ? `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.` : "";
  return `${tt(TAGE[e.tag] || "")} ${dm}`.trim();
};

/** « Vor Montag melden » : les Schichten qui ne tiendront pas. Rien sans image ; calme vrai quand il n'y en a pas. */
export default function BestaetigungRisikoPanel({ bild, week }) {
  if (!bild || !week) return null;
  const n = bild.haeltNicht.length;
  return (
    <section className="zvh no-print" data-anker="zwilling.vor-montag" aria-label={tt("Zwilling · Vor Montag")}>
      <style>{ZVH_CSS}</style>
      <div className="zvh-kopf">
        <span className="zvh-marke">{tt("Zwilling")}</span>
        <span className="zvh-titel">{n ? `${tt("Vor Montag gemeldet")}: ${n} ${tt(n === 1 ? "Schicht hält voraussichtlich nicht" : "Schichten halten voraussichtlich nicht")}` : tt("Vor Montag: keine Schicht mit erkennbarem Risiko")}</span>
        {bild.zahl.hoch ? <span className="zvh-pille" data-ton="rot">{bild.zahl.hoch} {tt("Risiko hoch")}</span> : null}
        {bild.zahl.mittel ? <span className="zvh-pille" data-ton="orange">{bild.zahl.mittel} {tt("Risiko mittel")}</span> : null}
      </div>
      <p className="zvh-sub">{tt("Die Liste unten steht nach Risiko: abgelehnt, Frist abgelaufen, Schicht in weniger als 3 Tagen und die Antwortgewohnheit der letzten 8 Wochen.")}</p>
      {n ? (
        <ul className="zvh-liste" aria-label={tt("Schichten, die voraussichtlich nicht halten")}>
          {bild.haeltNicht.slice(0, 12).map((x, i) => (
            <li key={`${x.e.id || i}`} className="zvh-z">
              <span className="zvh-tag">{tagText(x.e, week.monday)}</span>
              <span className="zvh-was">{[x.e.uhrzeit, x.e.baustelle, x.name].filter(Boolean).join(" · ")}</span>
              <span className="zvh-pille" data-ton={x.grund === "abgelehnt" ? "rot" : "orange"}>{tt(x.grund)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {n > 12 ? <p className="zvh-sub">{tt("und")} {n - 12} {tt("weitere")}</p> : null}
    </section>
  );
}
