// ============================================================
//  T51 · W3 — E4 : la saisie de la MENGE GENEHMIGT au pas « genehmigt », SOUS AN seulement
//  (read_from["projekte:nachtrag_tracker"]). ProjekteBereich le monte en face du bouton « → Genehmigt » d'un
//  Nachtrag à positions (la garde est au montage). Une ligne par position, préremplie avec la Menge demandée. Le geste reste celui de
//  la carte, la commande `nachtragEinreichen` (src/lib) : elle transmet `mengenGenehmigt` au dépôt.
//  AUS : pas monté, le pas d'aujourd'hui (Menge demandée) à l'identique.
// ============================================================
import { tt } from "../../../i18n.js"; import { mengeDe } from "../trackerDaten.js";
import { mengenFuerEntscheid, mengenGenehmigtAnwenden, betragGenehmigtVorschau } from "../trackerStatus.js";

const eur = (x) => (x == null ? "—" : (+x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €");

export default function TrackerMengeGenehmigt({ n, value, onChange }) {
  const mengen = mengenFuerEntscheid(n, value);
  if (!mengen) return <div className="hint" data-tracker="menge-genehmigt">{tt("Ohne Positionen: es gilt der Betrag des Nachtrags.")}</div>;   // ProjekteBereich ne le monte qu'avec des positions
  let fehler = null;
  try { mengenGenehmigtAnwenden(n, mengen); } catch (e) { fehler = e.message; }
  const summe = betragGenehmigtVorschau(n, mengen);
  return (
    <div className="kf-item" data-tracker="menge-genehmigt">
      <b className="kf-item-t">{tt("Menge genehmigt")}</b>
      <div className="tbl-wrap">
        <table className="tbl tbl-mg"><thead><tr>
          <th>{tt("Position")}</th><th>{tt("Kurztext")}</th><th>{tt("Menge beantragt")}</th><th>{tt("Menge genehmigt")}</th>
        </tr></thead><tbody>
          {(n.positionen || []).map((p) => {
            const nr = String(p.nr || "").trim();
            return (
              <tr key={nr} data-position={nr}>
                <td data-lbl={tt("Position")}>{nr}</td><td data-lbl={tt("Kurztext")}>{p.kurztext || "?"}</td><td data-lbl={tt("Menge beantragt")}>{p.menge == null || p.menge === "" ? p.menge : mengeDe(p.menge)}</td>
                <td data-lbl={tt("Menge genehmigt")}><input className="inp" inputMode="decimal" aria-label={tt("Menge genehmigt") + " " + nr} value={mengen[nr]} onChange={(e) => onChange && onChange({ ...mengen, [nr]: e.target.value })} /></td>
              </tr>);
          })}
        </tbody></table>
      </div>
      {fehler ? <div className="hint rot" data-menge-fehler="1">{tt(fehler)}</div>
        : <div className="hint">{tt("Betrag genehmigt netto")}: {eur(summe)}</div>}
    </div>
  );
}
