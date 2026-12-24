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
import { RISIKO_WORT, schichtBeginn } from "./bestaetigungRisiko.js";
import { ZVH_CSS } from "./stil.js"; import { ImBlock, Woher } from "../../gemeinsam/ImBlock.jsx";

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
/** « beginnt in 13 Std., danach fehlt die Person im Team » : le temps qui reste, seulement sous 48 h. */
function beginnWort(e, monday) {
  const h = (schichtBeginn(e, monday) - Date.now()) / 3600000;
  return h > 0 && h <= 48 ? ` · ${tt("beginnt in")} ${Math.max(1, Math.round(h))} ${tt("Std., sonst fehlt die Person im Team")}` : "";
}

/** « Vor Montag melden » : les Schichten qui ne tiendront pas. Rien sans image ; calme vrai quand il n'y en a pas. */
export default function BestaetigungRisikoPanel({ bild, week }) {
  const [alle, setAlle] = useState(false), [wahl, setWahl] = useState("");   // wahl : le chiffre touché ouvre exactement sa liste
  if (!bild || !week) return null;
  const n = bild.haeltNicht.length;
  const abgelehnt = bild.haeltNicht.filter((x) => x.grund === "abgelehnt").length;
  const liste = wahl === "abgelehnt" ? bild.haeltNicht.filter((x) => x.grund === "abgelehnt") : bild.haeltNicht;
  const sicht = alle ? liste : liste.slice(0, MAX);
  const personen = wahl === "hoch" || wahl === "mittel" ? bild.sortiert.filter((z) => bild.risikoVon(z).stufe === wahl) : [];
  const zahl = (k, menge, ton, wort) => (
    <li className="zvh-zahl" data-ton={menge ? ton : "ok"}><button type="button" className="zvh-k" data-anker={`zwilling.vor-montag-${k}`} aria-label={`${menge} ${tt(wort)}`} aria-pressed={wahl === k} disabled={!menge} title={!menge ? tt("Hier ist nichts zu zeigen.") : undefined} onClick={() => setWahl(wahl === k ? "" : k)}><b>{menge}</b></button><span>{tt(wort)}</span></li>);
  const titel = n ? `${n} ${tt(n === 1 ? "Schicht hält voraussichtlich nicht" : "Schichten halten voraussichtlich nicht")}` : tt("Keine Schicht mit erkennbarem Risiko");
  const wie = `${tt("Gereiht nach Absage, abgelaufener Frist, Beginn in weniger als 3 Tagen und der Antwortgewohnheit der letzten 8 Wochen.")}${bild.vorbei ? ` ${bild.vorbei} ${tt(bild.vorbei === 1 ? "Schicht ist schon vorbei oder läuft und zählt hier nicht." : "Schichten sind schon vorbei oder laufen und zählen hier nicht.")}` : ""}`;
  const tafel = (imBlock) => (
    <section className="zvh no-print" data-anker="zwilling.vor-montag" aria-label={tt("Zwilling · Vor Montag")}>
      <style>{ZVH_CSS}</style>
      <div className="zvh-kopf">
        <div className="zvh-kopf-t">
          <span className="zvh-ueber">{tt("Zwilling · Vor Montag")}</span>
          <h3 className="zvh-titel">{titel}</h3>
          {imBlock ? null : <p className="zvh-sub">{wie}</p>}
        </div>
      </div>
      {n || bild.zahl.hoch || bild.zahl.mittel ? (
        <ul className="zvh-zahlen" aria-label={tt("Kennzahlen")}>
          {zahl("hoch", bild.zahl.hoch, "rot", "Personen mit hohem Risiko")}
          {zahl("mittel", bild.zahl.mittel, "orange", "Personen mit mittlerem Risiko")}
          {zahl("abgelehnt", abgelehnt, "rot", "Schichten abgelehnt")}
        </ul>
      ) : null}
      {personen.length ? (
        <ul className="zvh-liste" data-anker="zwilling.vor-montag-personen">
          {personen.map((z) => <li key={z.schluessel || z.name} className="zvh-z" data-ton={TON[wahl]}><span className="zvh-was"><b>{z.name}</b></span><span className="zvh-grund">{bild.risikoVon(z).gruende.map((g) => tt(g)).join(" · ")}</span></li>)}
        </ul>
      ) : n ? (
        <ul className="zvh-liste" aria-label={tt("Schichten, die voraussichtlich nicht halten")}>
          {sicht.map((x, i) => (
            <li key={`${x.e.id || i}`} className="zvh-z" data-ton={x.grund === "abgelehnt" ? "rot" : "orange"}>
              <span className="zvh-tag">{tagText(x.e, week.monday)}{x.e.uhrzeit ? <small>{x.e.uhrzeit}</small> : null}</span>
              <span className="zvh-was"><b>{x.name}</b>{x.e.baustelle ? ` · ${x.e.baustelle}` : ""}</span>
              <span className="zvh-grund">{tt(GRUND_TEXT[x.grund] || x.grund)}{beginnWort(x.e, week.monday)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {!personen.length && liste.length > MAX ? <button type="button" className="zvh-k zvh-mehr" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}{alle ? "" : ` (${liste.length})`}</button> : null}
    </section>
  );
  return <ImBlock ueberall id="zwilling.vor-montag" meta={{ art: n ? "befund" : "gut", titel: "Vor Montag", satz: titel, zahl: n }} sonst={tafel(false)}>{tafel(true)}<Woher text={wie} /></ImBlock>;   // seite:ein_block_1224
}
