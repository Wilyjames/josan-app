// ============================================================
//  ZULETZT GELÖST (ZWILLING-SMART-3, 25.12.2026 ; Dossier 1225, Versuch 10 ; Schlüssel zwilling:dossier_1225). Unter der Liste : was mit einem Knopf gelöst und danach nachgelesen wurde, mit der Uhrzeit, auch am Tag danach.
//  Nichts gelöst, oder der Schlüssel ist aus : nichts. Was wieder offen ist, steht oben in der Liste, nicht hier. Ort und Tag kommen aus dem Plan ; gemerkt ist nur die Kennung (lib/zwilling/loesen/geprueft.js).
// ============================================================
import { useState, useSyncExternalStore } from "react";
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { tt } from "../../i18n.js";
import { schichtOrt, teile } from "../../lib/zwilling/loesen/geprueft.js";
import { geprueftAbonnieren, geprueftListe } from "../../lib/zwilling/loesen/geprueft-speicher.js";
import { AUFGABE_WORT } from "../../lib/zwilling/loesen/u-aufgabe.js";
import { uhr } from "../../lib/zwilling/loesen/vertrag.js";
import { erledigtAbonnieren, wiederOffen } from "./erledigt.js";
import { memJetzt } from "./speicher.js";
import "./loesungen.css";

const WORT = { person: "Schicht besetzt", zusage: "Zusage da", doppelt: "Nicht mehr doppelt geplant", ln: "Leistungsnachweis da", beleg: "Tankbeleg da", rechnung: "Rechnung eingetragen", zahlung: "Zahlung eingetragen", bett: "Bett eingetragen", durch: "Arbeitstag eingetragen", stunden: "Stunden entschieden", ja: "Antrag entschieden", abwesend: "Antrag entschieden" };
const lesen = () => JSON.stringify(geprueftListe() || []), offen = () => Object.keys(wiederOffen()).sort().join("\n");
const wann = (am, jetzt) => { const d = new Date(am), t = berlinTag(d), h = berlinTag(jetzt); return `${t === h ? "heute" : t === berlinTagPlus(h, -1) ? "gestern" : `am ${anzeigeTag(t)}`} um ${uhr(d)}`; };
/** PUR. → [{ id, was, wann }], das Neueste zuerst ; dieselbe Stelle steht einmal da. */
export function zeilenVon(liste, weg, weeks, jetzt = new Date()) {
  const da = new Set(), aus = []; for (const e of [...liste].sort((a, b) => String(b.am).localeCompare(String(a.am)))) {
    if (weg.has(e.id)) continue; const { ursache, ding } = teile(e.id), o = schichtOrt(ding, weeks), was = [o ? [o.ort, o.tag && anzeigeTag(o.tag)].filter(Boolean).join(", ") : "", WORT[ursache] || AUFGABE_WORT[ursache]].filter(Boolean).join(": "), w = wann(e.am, jetzt); if (!was || da.has(`${was}|${w}`)) continue; da.add(`${was}|${w}`); aus.push({ id: e.id, was, wann: w }); }
  return aus;
}
export default function Geloest() {
  const roh = useSyncExternalStore(geprueftAbonnieren, lesen, lesen), weg = useSyncExternalStore(erledigtAbonnieren, offen, offen), [alle, setAlle] = useState(false); if (roh === "[]") return null;
  const l = zeilenVon(JSON.parse(roh), new Set(weg.split("\n")), memJetzt().weeks); if (!l.length) return null;
  return (
    <section className="loes-geloest" data-anker="zn.geloest" aria-label={tt("Zuletzt gelöst")}>
      <h3>{tt("Zuletzt gelöst")}</h3>
      <ul>{(alle ? l : l.slice(0, 3)).map((x) => <li key={x.id}><b>{x.was}</b><span>{`Gelöst ${x.wann} · geprüft`}</span></li>)}</ul>
      {l.length > 3 ? <button type="button" className="zn-knopf" aria-expanded={alle} onClick={() => setAlle(!alle)}>{alle ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (${l.length})`}</button> : null}
    </section>
  );
}
