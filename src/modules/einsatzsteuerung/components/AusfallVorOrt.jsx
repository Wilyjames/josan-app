// ============================================================
//  24.12.2026 · « WAR VOR ORT? » À LA SAISIE D'UN AUSFALL PAYÉ (clé lohn:ausfall_vor_ort_1224, fiche docs/schalter).
//  Sous le statut du jour : une ligne par personne. Nein : pas de VMA. Ja : de quand à quand la personne était absente de
//  chez elle ; le VMA suit ces heures, comme un jour normal. La réponse voyage avec le jour du plan (lib/ausfallVorOrt1224.js).
//  AUS, ou un autre statut : rien n'est rendu.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { clean, fmtH, splitUhrzeit } from "../../../lib/format.js";
import { effektiveZelle } from "../../../lib/schichtKern.js";
import { ausfallOrtAn, istAusfallBezahltStatus, ortAntworten, ortMinuten, ortPerson } from "../../../lib/ausfallVorOrt1224.js";
import ZeitFeld from "../../../components/ZeitFeld.jsx";
import "./ausfallVorOrt.css";

const personenAm = (b, d) => {
  const m = new Map();
  for (const p of (b && b.pers) || []) { const x = effektiveZelle((p && p.perDay && p.perDay[d]) || {}), k = ortPerson(x); if (k && x.name && !m.has(k)) m.set(k, x.name); }
  return [...m];
};
export default function AusfallVorOrt({ b, d, datum, nurLesen, onAntwort }) {
  const D = (b && b.days && b.days[d]) || {};
  const [offen, setOffen] = useState({});   // « Ja » choisi, les heures pas encore complètes
  if (!ausfallOrtAn() || !istAusfallBezahltStatus(D.status) || !clean(D.sid)) return null;
  const leute = personenAm(b, d), je = ortAntworten(D);
  if (!leute.length) return null;
  const ohne = leute.filter(([k]) => !je[k] && !offen[k]);
  const zeit = (k, feld, wert) => {
    const [von, bis] = je[k] && je[k] !== "nein" ? je[k].split("-") : ["", ""];
    const neu = { von, bis, ...(offen[k] || {}), [feld]: wert };
    setOffen((o) => ({ ...o, [k]: neu }));
    if (neu.von && neu.bis && neu.von !== neu.bis) onAntwort({ [k]: `${neu.von}-${neu.bis}` });
  };
  const waehlen = (k, ja) => {
    if (ja) { setOffen((o) => ({ ...o, [k]: { von: (splitUhrzeit(D.uhrzeit) || [])[0] || "", bis: "" } })); return; }
    setOffen((o) => { const n = { ...o }; delete n[k]; return n; });
    onAntwort({ [k]: "nein" });
  };
  return (
    <div className="avo" data-testid="ausfall-vor-ort">
      <div className="avo-kopf">
        <span className="avo-t">{tt("War vor Ort?")}</span>
        <span className="hint">{tt("Nein: kein VMA. Ja: VMA nach den Stunden der Abwesenheit, wie an einem normalen Tag.")}</span>
        {!nurLesen && ohne.length > 1 && <button type="button" className="btn-ghost sm" onClick={() => onAntwort(Object.fromEntries(ohne.map(([k]) => [k, "nein"])))}>{tt("Niemand war vor Ort")}</button>}
      </div>
      {leute.map(([k, name]) => {
        const a = je[k], e = offen[k], ja = !!e || (!!a && a !== "nein"), nein = !ja && a === "nein";
        const [von, bis] = e ? [e.von, e.bis] : ja ? a.split("-") : ["", ""];
        const min = von && bis ? ortMinuten(`${von}-${bis}`, datum) : 0;
        return (
          <div className="avo-z" key={k} data-stand={nein ? "nein" : ja ? "ja" : "offen"}>
            <span className="avo-n">{name}</span>
            <div className="seg avo-w" role="radiogroup" aria-label={`${tt("War vor Ort?")} ${name}`}>
              <button type="button" role="radio" aria-checked={nein} className={nein ? "on" : ""} disabled={nurLesen} title={nurLesen ? tt("Hier kannst du nur lesen") : ""} onClick={() => waehlen(k, false)}>{tt("Nein")}</button>
              <button type="button" role="radio" aria-checked={ja} className={ja ? "on" : ""} disabled={nurLesen} title={nurLesen ? tt("Hier kannst du nur lesen") : ""} onClick={() => waehlen(k, true)}>{tt("Ja")}</button>
            </div>
            {ja && <span className="avo-h">
              <ZeitFeld className="inp" value={von} disabled={nurLesen} aria-label={`${tt("Abwesend von")} ${name}`} leerText={tt("von")} onChange={(x) => zeit(k, "von", x.target.value)} />
              <span aria-hidden="true">–</span>
              <ZeitFeld className="inp" value={bis} disabled={nurLesen} aria-label={`${tt("Abwesend bis")} ${name}`} leerText={tt("bis")} onChange={(x) => zeit(k, "bis", x.target.value)} />
              <span className="hint avo-s">{min ? `${fmtH(min)} h ${tt("ohne Pause")}` : tt("Zeiten eintragen")}</span>
            </span>}
            {!ja && !nein && <span className="hint avo-s">{tt("noch offen")}</span>}
          </div>);
      })}
    </div>
  );
}
