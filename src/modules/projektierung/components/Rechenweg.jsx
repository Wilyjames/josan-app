// ============================================================
//  PROJEKTIERUNG · UN RECHENWEG À L'ÉCRAN
//
//  La forme que le propriétaire a montrée (16.11.2026) : la formule en titre,
//  « Gegeben: » (chaque valeur et d'où elle vient), « Berechnung: » en étapes
//  numérotées, « Ergebnis » mis en valeur, puis l'arrondi et les majorations,
//  chacun avec sa condition et sa source, et la valeur finale. Le calcul est
//  dans rechenweg.js ; ici, seulement l'affichage.
// ============================================================
import { tt } from "../../../i18n.js";
import { zahlText } from "../rechenweg.js";

const RUNDUNG = { auf: "aufgerundet", ab: "abgerundet" };
const zahl = (x, einheit) => (x == null ? "—" : zahlText(x, einheit === "km" ? 3 : 2));

/** « Gegeben » : valeur, d'où elle vient (plan lu, saisie, règle), source. */
export function RechenwegEingaben({ eingaben }) {
  if (!eingaben || !eingaben.length) return null;
  return (
    <div className="table-scroll" data-anker="projektierung-rechenweg-eingaben"><table className="tbl"><tbody>{eingaben.map((e, i) => (
      <tr key={i}><td>{tt(e.name)}:</td><td className="tnum">{zahl(e.wert)}{e.einheit ? ` ${e.einheit}` : ""}</td>
        <td><span className={e.eigen ? "kf-chip orange" : "kf-chip grau"}>{tt(e.herkunft)}</span></td><td className="fns">{e.quelle}</td></tr>))}
    </tbody></table></div>
  );
}

function Zeile({ s }) {
  return (
    <li>
      <strong>{tt(s.titel)}:</strong>{" "}<span className="tnum">{s.eingesetzt} {s.zeichen || "="} {zahl(s.ergebnis, s.einheit)} {s.einheit}</span>
      {s.rundung && <>{" "}<span className="kf-chip grau">{tt(RUNDUNG[s.rundung] || s.rundung)}</span></>}
      {s.gegenprobe && <>{" "}<span className="kf-chip grau">{tt("Nebenrechnung")}</span></>}
      <div className="fns">{s.formel}{s.bedingung ? ` · ${tt("Bedingung")}: ${s.bedingung}` : ""}{" · "}{tt("Quelle")}: {s.quelle || "—"}</div>
    </li>
  );
}

/**
 * @param {{schritte: Array<{titel:string, formel:string, eingesetzt:string, ergebnis:any, einheit:string, quelle:string, zeichen?:string, rundung?:string, bedingung?:string, gegenprobe?:boolean, block?:string}>,
 *   formel?:string, gegeben?:Array, roh?:{wert:number, einheit:string}|null, ergebnis?:number, einheit?:string, anmerkung?:string|null}} props
 */
export function Rechenweg({ schritte, formel, gegeben, roh, ergebnis, einheit, anmerkung }) {
  if (!schritte || !schritte.length) return <div className="hint">{tt("Kein Rechenweg vorhanden.")}</div>;
  const berechnung = schritte.filter((s) => s.block !== "rundung");
  const danach = schritte.filter((s) => s.block === "rundung");
  return (
    <div data-anker="projektierung-rechenweg-schritte">
      {formel && <p data-anker="projektierung-rechenweg-formel"><strong>{formel}</strong></p>}
      {anmerkung && <div className="hint">{tt(anmerkung)}</div>}
      {gegeben && gegeben.length > 0 && <><p><strong>{tt("Gegeben:")}</strong></p><RechenwegEingaben eingaben={gegeben} /></>}
      <p><strong>{tt("Berechnung:")}</strong></p>
      <ol>{berechnung.map((s, i) => <Zeile key={i} s={s} />)}</ol>
      {roh && <div className="kpis"><div className="kpi" data-anker="projektierung-rechenweg-ergebnis"><div className="kv tnum">{zahl(roh.wert, roh.einheit)} {roh.einheit}</div><div className="kl">{tt("Ergebnis der Formel")}</div></div></div>}
      {danach.length > 0 && <><p><strong>{tt("Rundung und Zuschläge:")}</strong></p>
        <ol start={berechnung.length + 1}>{danach.map((s, i) => <Zeile key={i} s={s} />)}</ol></>}
      {ergebnis != null && <div className="kpis"><div className="kpi" data-anker="projektierung-rechenweg-endwert"><div className="kv tnum">{zahl(ergebnis, einheit)} {einheit}</div><div className="kl">{tt("Endwert des Rechenwegs")}</div></div></div>}
    </div>
  );
}

export default Rechenweg;
