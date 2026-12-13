// ============================================================
//  Z1 · LIGNE 90 (13.12.2026) — LE PRÉ-PLAN D'UN NOUVEAU CHANTIER, dans l'Akte, section « Neue Baustelle aus dem
//  Auftrag » (clé zwilling:concept_reste_1213 ; AUS : rien n'est calculé, aucun nœud — la section d'hier au caractère près).
//  Quatre semaines lues dans le plan existant (vorplan.js) : qui est déjà eingeplant, qui reste frei toute la semaine,
//  et la Sollbesetzung du chantier d'origine couverte ou non par ces personnes. Rien n'est écrit, rien n'est proposé
//  au plan : c'est une lecture, la décision reste dans la chaîne « neuer Auftrag ».
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { isoDay } from "../../../lib/dates.js";
import { conceptResteAn } from "./schalter.js";
import { vorplanNeueBaustelle, VORPLAN_WOCHEN } from "./vorplan.js";

const mit = (satz, n) => tt(satz).replace("{n}", String(n));
const datum = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };

const CSS = `
.akt-vorplan{display:flex;flex-direction:column;gap:8px;min-width:0}
.akt-vorplan-kopf{margin:0;font-size:var(--fs-sm);line-height:1.45;overflow-wrap:anywhere}
.akt-vorplan .akt-tab td{white-space:normal;overflow-wrap:anywhere}
.akt-vorplan-soll{display:flex;flex-wrap:wrap;gap:4px 10px;margin:0;padding:0;list-style:none}
.akt-vorplan-soll li[data-gedeckt=nein]{font-weight:700}
.akt-vorplan details summary{cursor:pointer;min-height:28px;display:inline-flex;align-items:center}
.akt-vorplan details ul{margin:4px 0 0;padding-left:18px}
.akt-vorplan-zeit{white-space:nowrap}
@media (max-width:600px){
.akt-vorplan .akt-tab-wrap{overflow-x:visible}
.akt-vorplan .akt-tab,.akt-vorplan .akt-tab tbody,.akt-vorplan .akt-tab tr,.akt-vorplan .akt-tab td{display:block;width:auto}
.akt-vorplan .akt-tab thead{display:none}
.akt-vorplan .akt-tab tr{padding:8px 0;border-bottom:1px solid var(--line,rgba(127,127,127,.3))}
.akt-vorplan .akt-tab td{display:grid;grid-template-columns:minmax(0,11em) minmax(0,1fr);gap:8px;padding:3px 8px;border-bottom:0}
.akt-vorplan .akt-tab td::before{content:attr(data-l);font-weight:700;font-size:var(--fs-xs)}
}
`;

/** @param {{ weeks: Array, kasten: object|null, heute?: string }} p — `heute` : bancs et scènes (jour ISO). */
export default function VorplanNeueBaustelle({ weeks = [], kasten = null, heute = "" }) {
  const an = conceptResteAn();
  const ab = heute || isoDay(new Date());
  const soll = kasten && Array.isArray(weeks) && weeks[kasten.wi] && weeks[kasten.wi].blocks && weeks[kasten.wi].blocks[kasten.bi]
    ? weeks[kasten.wi].blocks[kasten.bi].soll || null : null;
  const v = useMemo(() => (an ? vorplanNeueBaustelle(weeks, { ab, soll }) : null), [an, weeks, ab, soll]);
  if (!an || !v) return null;
  return (
    <div className="akt-vorplan" data-anker="akte.vorplan">
      <style>{CSS}</style>
      <p className="akt-vorplan-kopf"><b>{tt("Vorplan")}</b> · {mit("{n} Wochen aus dem bestehenden Plan gelesen", VORPLAN_WOCHEN)} · {mit("{n} Personen im Plan der letzten und nächsten Wochen", v.vivier)}</p>
      <div className="akt-tab-wrap">
        <table className="akt-tab">
          <thead><tr>
            <th scope="col">{tt("KW")}</th>
            <th scope="col">{tt("Eingeplant")}</th>
            <th scope="col">{tt("Mindestens frei pro Tag")}</th>
            <th scope="col">{tt("Die ganze Woche frei")}</th>
            <th scope="col">{tt("Sollbesetzung")}</th>
          </tr></thead>
          <tbody>
            {v.wochen.map((w) => (
              <tr key={w.von} data-kw={w.kw}>
                <td data-l={tt("KW")}><span>{tt("KW")} {w.kw} <span className="akt-klein akt-vorplan-zeit">{datum(w.von)}–{datum(w.bis)}</span></span></td>
                <td data-l={tt("Eingeplant")}><span>{mit("{n} Personentage", w.geplant)}</span></td>
                <td data-l={tt("Mindestens frei pro Tag")}><span>{w.freiMin}</span></td>
                <td data-l={tt("Die ganze Woche frei")}><span>{w.freiImmer.length
                  ? <details><summary>{mit("{n} Personen", w.freiImmer.length)}</summary>
                    <ul>{w.freiImmer.map((p, i) => <li key={i}>{p.name}{p.funktion ? ` · ${p.funktion}` : ""}</li>)}</ul></details>
                  : tt("niemand")}</span></td>
                <td data-l={tt("Sollbesetzung")}><span>{w.deckung
                  ? <ul className="akt-vorplan-soll">{w.deckung.map((d) => (
                    <li key={d.funktion} data-gedeckt={d.gedeckt ? "ja" : "nein"}>
                      {d.funktion} {d.frei}/{d.anzahl} {d.gedeckt ? tt("gedeckt") : mit("{n} fehlen", d.anzahl - d.frei)}
                    </li>))}</ul>
                  : <span className="akt-klein">{tt("keine Sollbesetzung hinterlegt")}</span>}</span></td>
              </tr>))}
          </tbody>
        </table>
      </div>
      <p className="akt-klein">{tt("Gelesen wird nur der Plan (stornierte Schichten zählen nicht). Abwesenheiten, Schulungen, Personalakte und Ruhezeiten prüft die Machbarkeit.")}</p>
    </div>
  );
}
