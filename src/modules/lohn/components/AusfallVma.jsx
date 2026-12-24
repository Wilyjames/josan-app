// ============================================================
//  24.12.2026 · AUSFALLSCHICHTEN UND VMA IM LOHN-MONAT (clé lohn:ausfall_vor_ort_1224, fiche docs/schalter).
//  Chaque Ausfall payé dont le VMA dépend de la réponse « War vor Ort? » : le montant d'avant et le montant d'après, et ce
//  qui attend encore sa réponse (elle se donne dans le Wochenplan, sous le statut du jour). Lecture seule ; mois clos : les
//  questions ouvertes ne se montrent plus, rien n'y change.
// ============================================================
import { tt } from "../../../i18n.js";
import { euro, fmtH } from "../../../lib/format.js";
import { monthLabel } from "../../../lib/dates.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";

const datum = (iso) => iso.split("-").reverse().join(".");
/** Les jours à montrer, par personne puis par jour. */
const ausfallVmaZeilen = (rows, monatZu = false) => (rows || []).flatMap((A) => (A.vmaAusfall || [])
  .filter((x) => (x.offen ? !monatZu : x.vorher !== x.nachher || x.nachher > 0)).map((x) => ({ ...x, name: A.name })));

const antwort = (t) => (t.st === "offen" ? tt("noch offen") : t.st === "nein" ? tt("Nein") : `${tt("Ja")}, ${t.von}–${t.bis} (${fmtH(t.min)} h ${tt("ohne Pause")})`);

export default function AusfallVma({ rows, monat, monatZu = false, onZiel = null }) {
  const zeilen = ausfallVmaZeilen(rows, monatZu);
  if (!zeilen.length) return null;
  const summe = (f) => zeilen.reduce((s, z) => s + z[f], 0), offen = zeilen.filter((z) => z.offen).length;
  return (
    <section className="sec" data-testid="ausfall-vma">
      <div className="sec-h"><span className="sec-n">{secIkone("🍽")}</span><span className="sec-t">{tt("Ausfallschichten und VMA")} · {monthLabel(monat)}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Wer nicht vor Ort war, bekommt für eine bezahlte Ausfallschicht kein VMA. Wer schon da war, bekommt es nach den Stunden der Abwesenheit.")}</div>
        {offen > 0 && <div className="hint" role="status" data-testid="ausfall-vma-offen"><b>{offen === 1 ? tt("Eine Antwort fehlt noch.") : `${offen} ${tt("Antworten fehlen noch.")}`}</b> {tt("Bis dahin bleibt das VMA wie bisher. Die Frage steht im Wochenplan unter dem Status des Tages.")}</div>}
        <div className="table-scroll" style={{ marginTop: 12 }}><table className="tbl"><thead><tr>
          <th>{tt("Mitarbeiter")}</th><th>{tt("Tag")}</th><th>{tt("Baustelle")}</th><th>{tt("War vor Ort?")}</th><th className="r">{tt("VMA vorher")}</th><th className="r">{tt("VMA jetzt")}</th>
        </tr></thead><tbody>
          {zeilen.map((z) => (
            <tr key={`${z.name}|${z.tag}`} data-testid="ausfall-vma-zeile">
              <td className="b">{z.name}</td>
              <td data-lbl={tt("Tag")}>{datum(z.tag)}</td>
              <td data-lbl={tt("Baustelle")}>{z.teile.map((t) => t.baustelle).join(" · ")}</td>
              <td data-lbl={tt("War vor Ort?")}>{z.teile.map(antwort).join(" · ")}{z.offen && onZiel && <> <button type="button" className="btn-ghost sm no-print" style={{ marginLeft: 8 }} onClick={() => { const t = z.teile.find((x) => x.st === "offen"); onZiel({ view: "plan", weekTag: t.weekTag, bi: t.block, d: t.d }); }}>{tt("Im Wochenplan beantworten")}</button></>}</td>
              <td className="r tnum" data-lbl={tt("VMA vorher")}>{euro(z.vorher)}</td>
              <td className="r tnum b" data-lbl={tt("VMA jetzt")}>{euro(z.nachher)}</td>
            </tr>))}
          {zeilen.length > 1 && <tr><td className="b" colSpan={4}>{tt("Summe")}</td><td className="r tnum" data-lbl={tt("VMA vorher")}><b>{euro(summe("vorher"))}</b></td><td className="r tnum" data-lbl={tt("VMA jetzt")}><b>{euro(summe("nachher"))}</b></td></tr>}
        </tbody></table></div>
      </div>
    </section>
  );
}
