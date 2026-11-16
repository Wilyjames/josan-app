// ============================================================
//  PROJEKTIERUNG · TOUS LES PARAMÈTRES DU DOSSIER (une étape de la Planprüfung)
//
//  Un seul tableau, groupé par thème : chaque valeur qui entre dans le calcul
//  de CE dossier, sa valeur en vigueur, son origine, ses bornes, la source de
//  la règle, et l'étape où on la change. Calcul : parameterUebersicht.js.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { HERKUNFT, parameterUebersicht } from "../parameterUebersicht.js";

const HERKUNFT_CHIP = {
  [HERKUNFT.DOSSIER]: "kf-chip orange", [HERKUNFT.BLATT]: "kf-chip orange", [HERKUNFT.HAUS]: "kf-chip gruen",
  [HERKUNFT.PLAN]: "kf-chip gruen",
};
const FILTER = [["alle", "Alle"], ["offen", "Nicht festgelegt"], ["eingestellt", "Eingestellt"]];

export function ParameterAbschnitt({ dossier, plan, modell, haus, onZiel, zielWort }) {
  const [filter, setFilter] = useState("alle");
  const u = useMemo(() => (dossier && plan ? parameterUebersicht(dossier, plan, modell, { haus }) : null), [dossier, plan, modell, haus]);
  if (!u) return null;
  const passt = (z) => (filter === "offen" ? z.wert == null : filter === "eingestellt" ? z.herkunft === HERKUNFT.DOSSIER || z.herkunft === HERKUNFT.HAUS : true);
  const gruppen = u.gruppen.map((g) => ({ ...g, zeilen: g.zeilen.filter(passt) })).filter((g) => g.zeilen.length);
  return (
    <section className="sec" data-anker="projektierung-parameter">
      <div className="sec-h"><span className="sec-n">🎛️</span><span className="sec-t">{tt("ALLE PARAMETER DIESES DOSSIERS")} ({u.zahl.gesamt})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Jeder Wert, mit dem dieses Dossier gerechnet wird: geltender Wert, Herkunft, Grenzen der Regel, Quelle und die Stelle, an der er sich ändern lässt. Ein Wert ohne Festlegung wird nicht angenommen, er steht als „nicht festgelegt“ hier.")}</div>
        <div className="kpis">
          <div className="kpi"><div className="ka" style={{ background: C.blue }} /><div className="kpi-row"><div className="kv">{u.zahl.gesamt}</div></div><div className="kl">{tt("Parameter in der Berechnung")}</div></div>
          <div className="kpi"><div className="ka" style={{ background: u.zahl.offen ? C.amber : C.green }} /><div className="kpi-row"><div className="kv">{u.zahl.offen}</div></div><div className="kl">{tt("Nicht festgelegt")}</div></div>
          <div className="kpi"><div className="ka" style={{ background: C.blue }} /><div className="kpi-row"><div className="kv">{u.zahl.eingestellt}</div></div><div className="kl">{tt("Vom Haus oder im Dossier eingestellt")}</div></div>
        </div>
        <div className="seg no-print" data-anker="projektierung-parameter-filter">
          {FILTER.map(([k, w]) => <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{tt(w)}</button>)}
        </div>
        {!gruppen.length && <div className="hint">{tt("Kein Parameter in dieser Auswahl.")}</div>}
        {gruppen.map((g) => (
          <div key={g.id} data-anker={`projektierung-parameter-gruppe-${g.id}`}>
            <div className="hint"><b>{tt(g.titel)}</b> <span className="fns">· {g.zeilen.length} {tt(g.zeilen.length === 1 ? "Wert" : "Werte")}</span></div>
            <div className="table-scroll"><table className="tbl"><thead><tr>
              <th>{tt("Parameter")}</th><th className="r">{tt("Geltender Wert")}</th><th>{tt("Herkunft")}</th><th>{tt("Grenzen")}</th><th>{tt("Quelle der Regel")}</th><th className="no-print">{tt("Ändern in")}</th></tr></thead>
              <tbody>{g.zeilen.map((z) => (
                <tr key={z.id} data-anker={`projektierung-parameter-${z.id}`}>
                  <td>{tt(z.name)}{z.zusatz ? <div className="fns">{z.zusatz}</div> : null}</td>
                  <td className="r tnum">{z.wert == null ? <span className="kf-chip grau">{tt("nicht festgelegt")}</span> : <b>{tt(z.wertText)}</b>}</td>
                  <td><span className={HERKUNFT_CHIP[z.herkunft] || "kf-chip grau"}>{tt(z.herkunft)}</span></td>
                  <td className="fns tnum">{z.grenzen || "—"}</td>
                  <td className="fns">{z.quelle || "—"}</td>
                  <td className="no-print">{z.ziel && onZiel ? <button className="linkbtn" onClick={() => onZiel(z.ziel)}>{tt((zielWort && zielWort[z.ziel]) || z.ziel)}</button> : <span className="fns">{tt("fest")}</span>}</td>
                </tr>))}</tbody></table></div>
          </div>))}
      </div>
    </section>
  );
}

export default ParameterAbschnitt;
